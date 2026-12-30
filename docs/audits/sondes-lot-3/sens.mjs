// effet de chaque donnée sur la victoire. node sens.mjs <app> <graine> <N>
import {pathToFileURL} from 'node:url';const [,,app,seed,N]=process.argv;const E=await import(pathToFileURL(app+'/').href+'src/engine.js');
const mul=a=>()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const at=v=>Object.fromEntries(Object.keys(E.DEFAULT_ATTRS).map(k=>[k,v]));
const run=(ch={},oc={},ex={})=>{Math.random=mul(+seed);let w=0,end=0,opp=0;for(let i=0;i<+N;i++){const p=E.makePlayer({});p.attrs=at(55);p.stress=20;p.energy=100;p.history=[];const o={...E.makeOpponent(9),style:'allround',attrs:at(55),level:55,form:50,confidence:50,energy:100,adaptation:{}};ch.f?ch.f(p):Object.assign(p,ch);Object.assign(o,oc);const m=E.createMatch(p,o,ex.surface||'hard',ex.bo||3);E.finishMatchSafely(p,o,m,{strategy:ex.st||'balanced'});w+=m.winner===0;end+=m.fatigue[0];opp+=m.fatigue[1];}return [+(100*w/N).toFixed(1),(end/N).toFixed(0),(opp/N).toFixed(0)];};
const base=run();const out={};out.base=base;const g=(n,...a)=>{const r=run(...a);out[n]=[r[0],+(r[0]-base[0]).toFixed(1)];};
for(const k of Object.keys(E.DEFAULT_ATTRS))g('attr '+k+' +30',{f:p=>{p.attrs[k]=85;}});
for(const v of [15,30,70,95])g('confiance joueur '+v,{confidence:v});for(const v of [10,30,70,95])g('forme joueur '+v,{form:v});
for(const v of [40,60,80,100])g('stress '+v,{stress:v});g('fatigue accumulée 100',{fatigueLoad:100});for(const v of [76,52,28])g('énergie joueur '+v,{energy:v});
for(const v of [0,3,7,10])g('10 derniers : '+v+' V',{history:Array.from({length:10},(_,i)=>({win:i<v}))});
for(const v of [30,70,95])g('forme adv '+v,{},{form:v});for(const v of [30,60])g('énergie adv '+v,{},{energy:v});
g('spirale : 3/10, conf 15, stress 100',{history:Array.from({length:10},(_,i)=>({win:i<3})),confidence:15,stress:100});
g('spirale + forme adv 95',{history:Array.from({length:10},(_,i)=>({win:i<3})),confidence:15,stress:100},{form:95});
for(const s of ['hard','indoor','clay','grass']){const r=run({},{},{surface:s});out['surface '+s]=r;}for(const s of ['hard','clay','grass'])out['5 sets '+s]=run({},{},{surface:s,bo:5});
console.log(JSON.stringify(out));
