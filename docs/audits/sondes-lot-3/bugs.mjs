// reproductions ciblées. node bugs.mjs <app>
const T='file://'+process.argv[2]+'/';const H=await import(T+'tests/helpers/lot2.mjs');const {seeded,career}=await import(T+'tests/helpers/browser.mjs');const E=await import(T+'src/engine.js');
const tab=await H.open(H.ready('WTT Futures 25',{rank:300}));const s=tab.api.state,p=s.player;tab.api.enterTournament(s.tournaments.find(t=>t.id===H.byLevel('WTT Futures 25').id).id);tab.stop();
p.stress=2;H.finish(tab,true);console.log('stress 2, victoire →',p.stress);H.next(tab);H.finish(tab,true);console.log('stress 0, victoire →',p.stress);
p.stress=0;p.energy=50;tab.api.navigate('training');tab.document.querySelector('[data-rest="1"]').click();console.log('stress 0, repos 1 jour →',p.stress);
// courbe de classement
p.rankingHistory=Array.from({length:100},(_,i)=>({dayIndex:i*7,week:i%52+1,season:1+Math.floor(i/52),ranking:500-i*4,points:i}));for(const v of ['ranking','player','home','stats']){tab.api.navigate(v);const pl=[...tab.document.querySelectorAll('polyline,svg path.spark,.spark')].map(x=>(x.getAttribute('points')||x.getAttribute('d')||x.outerHTML).slice(0,160));if(pl.length)console.log(v,pl[0]);}
// équipe : effet du préparateur mental
const st=f=>seeded(9,()=>{let w=0;for(let i=0;i<3000;i++){const q=E.makePlayer({});q.attrs=Object.fromEntries(Object.keys(E.DEFAULT_ATTRS).map(k=>[k,55]));q.history=[];f(q);const o={...E.makeOpponent(9),style:'allround',attrs:{...q.attrs},form:50,confidence:50,energy:100,adaptation:{}};const m=E.createMatch(q,o,'hard',3);E.finishMatchSafely(q,o,m,{strategy:'balanced'});w+=m.winner===0;}return (w/30).toFixed(1);});
console.log('équipe : sans',st(()=>{}));for(const r of ['coach','physio','fitness','mental','nutrition'])console.log(r,'note 5',st(q=>{q.staff={[r]:{rating:5}}}));
// blessures : fréquence
let inj=0,days=0,max=0;seeded(3,()=>{for(let c=0;c<20;c++){const z=career('A','a');let was=false;for(let w=0;w<52;w++){z.eventCooldownUntil=z.week+1;for(let d=0;d<7;d++){E.advanceWorldDay(z);}if(z.player.injury&&!was)inj++;was=!!z.player.injury;}}});console.log('sans jouer, 20 saisons : blessures',inj);
process.exit();
