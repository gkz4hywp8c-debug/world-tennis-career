const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {career,seeded}=await import(T+'tests/helpers/browser.mjs');
seeded(3,()=>{ // fenêtre 364 : Majeur gagné 2 fois
 for(const [lvl,pts] of [['Contender 50',118],['WTT 250',300],['Majeur',2000]]){const s=career('A','a');for(let i=0;i<9;i++)E.advanceWorldWeek(s);const d=s.dayIndex;E.grantRacePoints(s.player,pts,d);E.rankPlayers(s.player,s.opponents,s.dayIndex);const r1=s.player.ranking;for(let i=0;i<52;i++)E.advanceWorldWeek(s);
  const before=[s.player.points,s.player.ranking];E.grantRacePoints(s.player,pts,s.dayIndex);E.rankPlayers(s.player,s.opponents,s.dayIndex);const now=[s.player.points,s.player.ranking];E.advanceWorldWeek(s);console.log(lvl,'an1 #'+r1,'| an2 avant',before,'juste après',now,'semaine suivante',[s.player.points,s.player.ranking],'record',s.player.bestRanking);}
 // champs des grands tournois
 const lv=o=>o.level;for(const [skill,rank] of [[55,101],[65,60],[75,20],[92,1]]){const s=career('A','a');for(const k in s.player.attrs)s.player.attrs[k]=skill;s.player.ranking=rank;
  for(const L of ['WTT Futures 25','WTT Contender 50','WTT 250','WTT 500','WTT 1000','Majeur']){const t=E.TOURNAMENTS.find(x=>x.level===L);const d=E.createTournamentDraw(t,s.player,s.opponents,rank);const ids=d.bracket.flatMap(m=>m.players).filter(x=>x!=='a');const O=ids.map(i=>s.opponents.find(o=>o.id===i));const top10=O.filter(o=>o.ranking<=10).length;const r1=O[0];const R=O.map(o=>o.ranking).sort((a,b)=>a-b);
   console.log(`joueur niv ${skill} #${rank} ${L.padEnd(17)} entrée ${d.entry} | champ ${O.length} rang médian #${R[R.length>>1]} meilleur #${R[0]} top10 présents ${top10}/10 niv moyen ${(O.reduce((x,o)=>x+lv(o),0)/O.length).toFixed(0)} max ${Math.max(...O.map(lv)).toFixed(0)}`);}}
 // recrues : points selon les chiffres de l'identifiant
 const s=career('A','a');const seen=[];for(let w=0;w<52*14;w++){E.advanceWorldWeek(s);s.player.injury=null;}
 const neo=s.opponents.filter(o=>/-s\d+/.test(o.id)).map(o=>({id:o.id,num:+o.id.replace(/\D/g,''),niv:+o.level.toFixed(0),age:o.age,rang:o.ranking,pts:o.points}));const A=neo.filter(o=>o.num>=39&&o.num<160),B=neo.filter(o=>o.num>499),C=neo.filter(o=>o.num>=160&&o.num<=499);const m=a=>a.length?[a.length,'rang méd',a.map(o=>o.rang).sort((x,y)=>x-y)[a.length>>1],'niv',(a.reduce((x,o)=>x+o.niv,0)/a.length).toFixed(1)]:[0];
 console.log('saison 15 — recrues dont les chiffres de l’id donnent 39–159',m(A),'| 160–499',m(C),'| >499 (jamais renouvelées)',m(B));console.table(A.slice(0,8));
 const doublonsNoms=s.opponents.length-new Set(s.opponents.map(o=>o.name)).size;console.log('noms en double dans le circuit',doublonsNoms,'au départ',500-new Set(career('A','a').opponents.map(o=>o.name)).size);
});process.exit();
