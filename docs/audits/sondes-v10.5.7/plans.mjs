// équilibre plans/stratégies par style adverse, niveaux égaux — via vrais points
const T=new URL('../../../app/',import.meta.url).href;const E=await import(T+'src/engine.js');const {seeded}=await import(T+'tests/helpers/browser.mjs');const {playPlanToTactics}=await import(T+'src/match-screen.js');
const N=1200,L=60;const at=v=>Object.fromEntries(Object.keys(E.DEFAULT_ATTRS).map(k=>[k,v]));const S=Object.keys(E.STYLE_MODS);
const run=(style,plan,strat,surf='hard',en=100,ad)=>{let w=0;for(let i=0;i<N;i++){const p=E.makePlayer({attrs:at(L)});p.attrs=at(L);p.energy=en;const o={...E.makeOpponent(9),style,attrs:at(L),level:L,form:50,confidence:50,energy:100,adaptation:ad?{...ad}:{}};const m=E.createMatch(p,o,surf,3);const t={...playPlanToTactics(plan),strategy:strat};E.finishMatchSafely(p,o,m,t);w+=m.winner===0;}return +(w/N*100).toFixed(0);};
const sec=process.argv[2];seeded(5,()=>{
 if(sec==='1'){const r={};for(const pl of ['baseline','servevolley','variation'])r[pl]=Object.fromEntries(S.map(s=>[s,run(s,pl,'balanced')]));console.log('Plans, stratégie équilibrée, niveaux égaux (% victoire, ±1,5)');console.table(r);}
 if(sec==='2'){const r={};for(const st of ['balanced','aggressive','defensive','variation','backhand','net'])r[st]=Object.fromEntries(S.map(s=>[s,run(s,'baseline',st)]));console.log('Stratégies de préparation, plan fond de court');console.table(r);}
 if(sec==='3'){const r={};for(const e of [100,75,50,25,8])r['énergie '+e]={V:run('allround','baseline','balanced','hard',e)};console.table(r);const q={};for(const su of ['hard','clay','grass'])q[su]=Object.fromEntries(['baseline','servevolley','variation'].map(p=>[p,run('allround',p,'balanced',su)]));console.table(q);
  console.log('adaptation adverse max (stratégie+habitude)',run('allround','baseline','aggressive'),'→',run('allround','baseline','aggressive','hard',100,{aggressive:7,'balanced|center|body':7,'balanced|center|deep':7}));}
});process.exit()
