// matchs réels point par point : validité des scores + stats + winChance vs réel
const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {seeded}=await import(T+'tests/helpers/browser.mjs');const {playPlanToTactics}=await import(T+'src/match-screen.js');
const N=+process.argv[2]||3000,seed=+process.argv[3]||1;
const okSet=(s)=>{const [a,b]=s.games,h=Math.max(a,b),l=Math.min(a,b);if(s.tie){const[x,y]=s.tiePoints;const H=Math.max(x,y),L=Math.min(x,y);return h===7&&l===6&&H>=7&&(H===7?L<=5:H-L===2);}return (h===6&&l<=4)||(h===7&&l===5);};
seeded(seed,()=>{const rows=[];let bad=0,srvBad=0,tot=0,maxPts=0,nTB=0,sets=0;
 for(const surf of ['hard','clay','grass','indoor'])for(const [me,opp] of [[50,50],[55,50],[50,55],[60,50],[70,50]])for(const bo of (me===50&&opp===50?[3,5]:[3])){
  let w=0,pred=0,hold=[0,0],games=[0,0],ace=[0,0],df=[0,0],sp=[0,0],spw=[0,0],pts=0,f1=[0,0];
  for(let i=0;i<N;i++){const p=E.makePlayer({attrs:Object.fromEntries(Object.keys(E.DEFAULT_ATTRS).map(k=>[k,me]))});p.style='allround';const o={...E.makeOpponent(300),style:'allround',attrs:Object.fromEntries(Object.keys(E.DEFAULT_ATTRS).map(k=>[k,opp])),level:opp,form:50,confidence:50,energy:100,adaptation:{}};
   const m=E.createMatch(p,o,surf==='indoor'?'hard':surf,bo,{indoor:surf==='indoor'});if(!i)pred=E.winChance(p,o,m,'balanced');
   const tac=playPlanToTactics('baseline');let g=0;while(!m.finished&&g++<5000){const srv=m.server,set=m.sets.at(-1),gBefore=set.games.reduce((a,b)=>a+b),nS=m.sets.length,tie=set.tie;E.playPointResolved(p,o,m,tac);const L=m.lastPoint;sp[srv]++;if(L.winner===srv)spw[srv]++;if(L.kind==='ace')ace[0]++;if(L.kind==='ace-against')ace[1]++;if(L.kind==='double-fault')df[srv]++;if(L.server!==srv)srvBad++;
     const g2=set.games.reduce((a,b)=>a+b);if(g2!==gBefore&&!tie){games[srv]++;if(L.winner===srv)hold[srv]++;if(m.server===srv&&!m.finished)srvBad++;}}
   if(!m.finished)bad++;for(const s of m.sets){sets++;if(!okSet(s))bad++;if(s.tie)nTB++;}
   const W=m.sets.filter(s=>s.winner===m.winner).length;if(W!==m.setsToWin)bad++;pts+=m.pointNo;maxPts=Math.max(maxPts,m.pointNo);w+=m.winner===0;tot++;}
  rows.push({surf,duel:me+'/'+opp,BO:bo,affiche:pred,reel:+(w/N*100).toFixed(1),ecart:+(w/N*100-pred).toFixed(1),tenueMoi:(hold[0]/games[0]*100).toFixed(0),tenueAdv:(hold[1]/games[1]*100).toFixed(0),ptsSrvMoi:(spw[0]/sp[0]*100).toFixed(1),ptsSrvAdv:(spw[1]/sp[1]*100).toFixed(1),aceMoi:(ace[0]/sp[0]*100).toFixed(1),aceAdv:(ace[1]/sp[1]*100).toFixed(1),dfMoi:(df[0]/sp[0]*100).toFixed(1),dfAdv:(df[1]/sp[1]*100).toFixed(1),ptsMatch:(pts/N).toFixed(0)});}
 console.log('matchs',tot,'sets',sets,'tie-breaks',nTB,'scores invalides',bad,'anomalies serveur',srvBad,'max points',maxPts,'erreur std ~',(50/Math.sqrt(N)).toFixed(1));console.table(rows);});process.exit()
