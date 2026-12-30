const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {career,seeded}=await import(T+'tests/helpers/browser.mjs');const {playPlanToTactics}=await import(T+'src/match-screen.js');
const mode=process.argv[2];const N=250;seeded(9,()=>{const rows=[];
 for(const [sk,rk] of [[45,501],[50,501],[55,500],[60,500],[65,500],[70,300],[80,60],[90,10]]){const row={niveau:sk,rang:rk};for(const L of ['WTT Futures 25','WTT Contender 50','WTT 250','Majeur']){const t=E.TOURNAMENTS.find(x=>x.level===L);if(rk>t.maxRank){continue;}const s=career('A','a');for(const k in s.player.attrs)s.player.attrs[k]=sk;const w={};let win1=0,adv=0,title=0;
  for(let i=0;i<N;i++){const p=s.player;p.energy=100;p.fatigueLoad=0;p.stress=20;p.form=50;p.confidence=50;p.history=[];const d=E.createTournamentDraw(t,p,s.opponents,rk);let ids=d.bracket.flatMap(m=>m.players);let r=0,alive=true,sz=1;
   // adversaire du 1er tour ; puis bloc suivant (parcours : adversaire médian du bloc)
   const o1=s.opponents.find(o=>o.id===ids.find(x=>x!=='a'));adv+=o1.level;
   for(let a=1;a<ids.length&&alive;a*=2){const block=ids.slice(a,a*2);const o={...s.opponents.find(o=>o.id===block[Math.floor(Math.random()*block.length)])};if(!o.id)break;o.adaptation={};const m=E.createMatch(p,o,t.surface,t.bestOf);E.finishMatchSafely(p,o,m,{...playPlanToTactics('baseline'),strategy:'balanced'});const v=m.winner===0;if(a===1)win1+=v;if(mode==='frais')p.energy=100;else p.energy=Math.max(8,p.energy-(t.bestOf===5?36:24));if(!v)alive=false;}
   title+=alive;}
  row[L.replace('WTT ','')]=`adv ${(adv/N).toFixed(0)} · 1er tour ${(win1/N*100).toFixed(0)}% · titre ${(title/N*100).toFixed(1)}%`;}
  rows.push(row);}
 console.log(mode==='frais'?'Énergie remise à 100 entre les tours':'Énergie normale (−24/−36 par match)');console.table(rows);});process.exit();
