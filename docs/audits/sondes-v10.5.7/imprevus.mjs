const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {career,seeded}=await import(T+'tests/helpers/browser.mjs');
const small=()=>{const s=career('A','a');s.opponents=s.opponents.slice(0,3);s.tournaments=[];return s;};
const last=[];const per=[];for(let c=0;c<150;c++)seeded(1000+c,()=>{const s=small();const ref=E.refreshOpponentPoolForNewSeason;let n=0,l=null;for(let w=0;w<52*10;w++){const r=E.advanceWorldWeek(s);s.opponents.length=3;s.player.injury=null;if(r.surprise){n++;l={season:Math.floor(w/52)+1,week:r.startWeek};}}last.push(l);per.push(n);});
const dead=last.filter(l=>l&&l.week>=50).length;const by=[1,2,3,4,5,6,7,8,9,10].map(y=>last.filter(l=>l.season>=y).length);
console.log('150 carrières de 10 saisons — dernier imprévu survenu semaine >=50 :',dead,'; carrières recevant encore des imprévus en saison ≥ y :',by.join(' '),'; imprévus/carrière médiane',per.sort((a,b)=>a-b)[75]);process.exit();
