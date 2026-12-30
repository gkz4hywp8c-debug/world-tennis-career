const T=new URL('../../../app/',import.meta.url).href;await import(T+'tests/helpers/tab-loader.mjs');
const {career,makeStorage,openTab,seeded}=await import(T+'tests/helpers/browser.mjs');const {encodeSave}=await import(T+'src/save-codec.js');const E=await import(T+'src/engine.js');
const K='wtc-v60-career';const open=async(f,n='A')=>{const s=career(n,'a');s.player.money=1e6;f?.(s);const st=makeStorage({seed:{[K]:encodeSave(s)}});return {st,...await openTab(st)};};
const at=(s,w,se=1)=>{s.season=se;s.week=w;s.dayIndex=(se-1)*364+(w-1)*7;s.dayOfYear=(w-1)*7+1;};
const force=(api,w)=>{const m=api.match;m.finished=true;m.winner=w?0:1;m.sets=[0,1].map(()=>({games:w?[6,4]:[4,6],points:[0,0],tiePoints:[0,0],tie:false,winner:w?0:1}));m.pointTotals=[60,50];m.pointNo=110;api.completeMatch();api.notices.length=0;api.state.pendingMatchContinue=null;api.match=null;};
const title=(api,id)=>{api.enterTournament(id);let g=0;while(api.match&&g++<9){api.state.player.injury=null;force(api,true);if(!api.state.activeTournament)break;api.startNextTournamentMatch();}};
const L=(n,...a)=>console.log('\n## '+n+'\n',...a);
await seeded(11,async()=>{
{ // H1 fenêtre 364 jours
 const {api,stop}=await open(s=>{at(s,10);s.player.pointHistory=[];});const t=E.TOURNAMENTS.find(x=>x.week===10&&/Futures 25/.test(x.level))||E.TOURNAMENTS.find(x=>x.week===10&&/Futures/.test(x.level));
 title(api,t.id);const p1=api.state.player.points,r1=api.state.player.ranking;for(let i=0;i<52;i++){api.advanceWeek();api.notices.length=0;api.state.player.injury=null;}
 const s=api.state;const avant=s.player.points,d=s.dayIndex;s.player.energy=100;title(api,t.id);const ap=s.player.points,rk=s.player.ranking,best=s.player.bestRanking;const hist=JSON.stringify(s.player.pointHistory);api.advanceWeek();
 L('H1 même tournoi gagné 2 années de suite',t.level,{pointsApresTitre1:p1,rang1:r1,jour:d,avantTitre2:avant,apresTitre2:ap,rang:rk,hist,semaineSuivante:api.state.player.points,rangSuivant:api.state.player.ranking,best:api.state.player.bestRanking});stop();}
{ // H3 énergie 0
 const s=career('A','a');s.player.energy=0;s.player.form=0;const r=E.migrateSaveData(JSON.parse(JSON.stringify(s)));L('H3 énergie/forme 0 après migration',r.player.energy,r.player.form);}
{ // H8 invitation : faible classé dans Majeur ?
 const {api,stop}=await open(s=>{at(s,3);});const out={};for(let w=1;w<=52;w++){const s=api.state;at(s,w);s.invitationAvailable=true;s.invitationTournamentId=null;s.activeTournament=null;api.navigate('tournaments');const id=s.invitationTournamentId;const t=s.tournaments.find(x=>x.id===id);if(t)out[t.level]=(out[t.level]||0)+1;}L('H8 niveaux proposés au #'+api.state.player.ranking,out);stop();}
{ // H8b silence événements fin de saison
 let quiet=[];for(let k=0;k<1;k++){const s=career('A','a');at(s,50);s.eventCooldownUntil=53;let first=null;for(let i=0;i<200;i++){const r=E.advanceWorldWeek(s);if(r.surprise&&first===null&&i>0){first=`S${s.season} semaine ${r.startWeek}, ${i+1} semaines après`;break;}}quiet.push(first);}L('H8b imprévu en semaine 50 → prochain imprévu possible',quiet);}
{ // abandon : avancer la semaine en cours de tournoi
 const {api,stop}=await open(s=>at(s,10));const t=E.TOURNAMENTS.find(x=>x.week===10&&/Futures/.test(x.level));api.enterTournament(t.id);force(api,true);force; const before={active:!!api.state.activeTournament,round:api.state.activeTournament?.round,pts:api.state.player.points};
 api.advanceWeek();const s=api.state;const after={sem:s.week,active:!!s.activeTournament,id:s.activeTournament?.id,round:s.activeTournament?.round,statut:s.tournaments.find(x=>x.id===t.id).status};api.notices.length=0;
 const r=api.startNextTournamentMatch();const jouable=!!api.match;const w=s.week;L('Abandon: 1 victoire puis semaine suivante',before,after,'match suivant relançable en semaine',w,jouable,r);
 if(api.match){api.match=null;}api.state.activeTournament=JSON.parse(JSON.stringify(api.state.activeTournament));
 const t2=E.weeklyTournamentOffers(s.tournaments,s.week,s.player.ranking,999)[0];s.player.energy=100;api.enterTournament(t2.id);L('inscription suivante',t2.name,!!api.match,'actif',s.activeTournament?.id,'statut ancien',s.tournaments.find(x=>x.id===t.id).status,'points gagnés',s.player.points-before.pts);stop();}
{ // repos pendant un tournoi / match
 const {api,document,stop}=await open(s=>{at(s,10);s.player.energy=60;s.player.fatigueLoad=50;});const t=E.TOURNAMENTS.find(x=>x.week===10&&/Futures/.test(x.level));api.enterTournament(t.id);const s=api.state;const m=api.match;const d0=s.dayIndex;api.navigate('training');const b=document.querySelector('[data-rest="3"]');b.onclick();b.onclick?.();b.onclick?.();
 L('Repos 3×3 jours match en cours',{jours:s.dayIndex-d0,semaine:s.week,matchToujoursLa:api.match===m,energie:s.player.energy,energieDansMatch:m.fatigue[0],tournoiActif:s.activeTournament?.id});
 const f=m.fatigue[0];stop();}
{ // repos entre deux tours = énergie gratuite
 const {api,document,stop}=await open(s=>{at(s,10);s.player.energy=90;s.player.fatigueLoad=0;});const t=E.TOURNAMENTS.find(x=>x.week===10&&/Futures/.test(x.level));api.enterTournament(t.id);force(api,true);const s=api.state;const a=[s.player.energy.toFixed(0),s.dayIndex,s.week];for(let i=0;i<4;i++){api.navigate('training');document.querySelector('[data-rest="1"]').onclick();}
 L('4 jours de repos entre deux tours',a,'→',[s.player.energy.toFixed(0),s.dayIndex,s.week],'tournoi actif',!!s.activeTournament);const r=api.startNextTournamentMatch();L('…puis tour suivant joué',r,'semaine',s.week,'tournoi semaine',t.week);stop();}
{ // presse illimitée
 const {api,document,stop}=await open(s=>{});api.navigate('team');const offer=()=>/<b>([^<]*€) \/ semaine/.exec(document.querySelector('#content').innerHTML)?.[1];const o0=offer(),pop0=api.state.player.popularity;for(let i=0;i<40;i++){api.navigate('news');document.querySelector('[data-press-tap="ambitious"]').onclick();}api.navigate('team');
 L('40 interviews la même semaine',{pop0,pop:api.state.player.popularity,rep:api.state.player.pressReputation,stress:api.state.player.stress,offreAvant:o0,offreApres:offer(),pressHistory:api.state.pressHistory.length});stop();}
{ // récupération payante illimitée
 const {api,document,stop}=await open(s=>{s.player.energy=10;});const a=api.state.player.attrs.recovery;for(let i=0;i<60;i++){api.navigate('training');const b=document.querySelector('[data-training="recovery"]');if(b.hasAttribute('disabled'))break;b.onclick();api.notices.length=0;document.querySelectorAll('.notice').forEach(n=>n.remove());}
 L('60 soins la même semaine',{recupAvant:a,apres:api.state.player.attrs.recovery,energie:api.state.player.energy,argent:api.state.player.money});stop();}
{ // tournoi par équipes
 const {api,stop,texts}=await open(s=>{at(s,1);s.player.pointHistory=[{dayIndex:0,points:2000}];});api.enterTournament('alliance-cup-w1');const act=api.state.activeTournament;let n=0;while(api.match&&n++<6){force(api,true);if(!api.state.activeTournament)break;api.startNextTournamentMatch();}
 L('Alliance Cup',{format:act&&act.draw.size,matchs:n,titres:api.state.player.stats.titles,troph:api.state.player.trophyHistory,pts:api.state.player.history[0]?.points});stop();}
});process.exit();
