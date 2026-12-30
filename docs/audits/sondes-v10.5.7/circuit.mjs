// circuit IA seul, N saisons
const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {career,seeded}=await import(T+'tests/helpers/browser.mjs');
const seed=+process.argv[2],N=+process.argv[3];const s=career('A','a');
const lvl=o=>{const K=['serve','firstServe','secondServe','power','precision','concentration','return','agility','speed','tactics','forehand','backhand','consistency','endurance','mental'];return K.reduce((x,k)=>x+o.attrs[k],0)/15;};
seeded(seed,()=>{const rows=[];let champs={};
 const snap=lab=>{const r=[...s.opponents].sort((a,b)=>a.ranking-b.ranking);const at=n=>r[n-1];const L=r.map(lvl);const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);
  const corr=(()=>{const n=r.length,x=r.map((_,i)=>i),y=L;const mx=x.reduce((a,b)=>a+b)/n,my=y.reduce((a,b)=>a+b)/n;let a=0,b=0,c=0;for(let i=0;i<n;i++){a+=(x[i]-mx)*(y[i]-my);b+=(x[i]-mx)**2;c+=(y[i]-my)**2;}return (-a/Math.sqrt(b*c)).toFixed(2);})();
  rows.push({s:lab,n1:at(1).points,n10:at(10).points,n50:at(50).points,n100:at(100).points,n250:at(250).points,n500:at(500).points,nivMax:Math.max(...L).toFixed(0),nivTop10:av(L.slice(0,10)),nivTop100:av(L.slice(0,100)),nivTous:av(L),nouveaux:r.filter(o=>/-s/.test(o.id)).length,nouvTop100:r.slice(0,100).filter(o=>/-s/.test(o.id)).length,ageMoy:av(r.map(o=>o.age)),ageMax:Math.max(...r.map(o=>o.age)),corr,ecartLevelAttrs:Math.max(...r.map(o=>Math.abs(o.level-lvl(o)))).toFixed(1)});};
 snap(0);for(let y=1;y<=N;y++){for(let w=0;w<52;w++){E.advanceWorldWeek(s);s.player.injury=null;}if(y<=5||y%5===0)snap(y);}
 console.log('graine',seed);console.table(rows);
 const o=s.opponents.slice().sort((a,b)=>a.ranking-b.ranking).slice(0,8).map(o=>({id:o.id,rang:o.ranking,age:o.age,niv:lvl(o).toFixed(0),V:o.wins,D:o.losses}));console.table(o);
 // champions
});process.exit();
