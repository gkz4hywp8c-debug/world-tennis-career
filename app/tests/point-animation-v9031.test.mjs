import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPointSequence as build,buildTimeline,frameAt,pointSequenceIsBounded,VMAX,TRAIL_MAX,RACKET_TOL} from '../src/point-animation.js';
import {makePlayer,makeOpponent,createMatch} from '../src/engine.js';
import {renderMatchScreen} from '../src/match-screen.js';
const kinds=['ace','ace-against','winner','forced-error','unforced-error','point-won','rally-winner'];
function cases(){return Array.from({length:1000},(_,i)=>{const server=kinds[i%7]==='ace'?0:kinds[i%7]==='ace-against'?1:(i>>3)%2,choices={intent:['defensive','balanced','aggressive','variation'][i%4],target:['backhand','center','forehand','net'][(i>>2)%4],serveTarget:['wide','body','t'][i%3]};
 const kind=kinds[i%7],winner=kind.startsWith('ace')?server:kind==='unforced-error'||kind==='forced-error'?1:(kind==='winner'||kind==='point-won')?0:(i>>4)%2;
 const last={server,kind,winner,shots:1+i%9,choices,courtSideX:(i>>1)%2?66:34};const hands=[i%5?'Droitier':'Gaucher',i%11?'Droitier':'Gaucher'];
 const seq=build({},last);return {last,seq,hands,tl:buildTimeline(seq,{hands})};});}
const all=cases(),d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
test('1000 séquences : traînée courte, aucun changement de direction en vol, rebond continu',()=>{for(const {seq,tl} of all){assert.ok(pointSequenceIsBounded(seq));
 for(let k=1;k<seq.length-1;k++)if(seq[k].role==='bounce'){const a=seq[k-1],b=seq[k],c=seq[k+1],cross=(b.x-a.x)*(c.y-b.y)-(b.y-a.y)*(c.x-b.x);assert.ok(Math.abs(cross)/(d(a,b)*d(b,c))<.02,'direction');const dedans=b.x>=20&&b.x<=80&&b.y>=20&&b.y<=140;assert.equal(dedans,seq.at(-1).role!=='miss'||k!==seq.length-2);}
 for(let t=0;t<tl.total;t+=1/30){const f=frameAt(tl,t);if(f.trail)assert.ok(Math.hypot(f.trail.x2-f.trail.x1,f.trail.y2-f.trail.y1)<=TRAIL_MAX+1e-6);}}});
test('un seul élément balle dans le rendu',()=>{const p=makePlayer({firstName:'T',lastName:'J'}),o=makeOpponent(1),m=createMatch(p,o,'clay',3);const h=renderMatchScreen({match:m,opponentName:o.name,pointAnimating:true,surface:'x',round:'x',tournament:'x',playerName:'x'});assert.equal(h.match(/data-point-ball/g).length,1);});
test('service dans le carré diagonal',()=>{for(const {last,seq} of all){if(seq[1].role!=='bounce')continue;const b=seq[1];assert.ok(last.server===0?b.y>=60&&b.y<=80:b.y>=80&&b.y<=100);assert.equal(b.x<50,seq[0].x>50);}});
test('chaque contact : balle sur la raquette, du bon côté',()=>{for(const {tl,hands} of all)for(const h of tl.hits){const s=frameAt(tl,h.t).players[h.p],a=s.angle*Math.PI/180,head={x:s.x+Math.cos(a)*s.len,y:s.y-s.lift+Math.sin(a)*s.len},b=frameAt(tl,h.t).ball;
 assert.ok(d(head,{x:b.sx,y:b.sy})<=RACKET_TOL,'distance');assert.ok(s.len<=15);
 const fs=(h.p===0?1:-1)*(hands[h.p]==='Gaucher'?-1:1);if(h.stroke==='forehand')assert.ok((b.sx-s.x)*fs>0);if(h.stroke==='backhand')assert.ok((b.sx-s.x)*fs<0);}});
test('aucun joueur ne dépasse la vitesse maximale ni ne se téléporte',()=>{for(const {tl} of all){let prev=frameAt(tl,0);for(let t=1/60;t<=tl.total;t+=1/60){const f=frameAt(tl,t);f.players.forEach((s,p)=>assert.ok(d(s,prev.players[p])<=VMAX/60+1e-6));prev=f;}}});
test('coins : grandes courses ; centre : petits déplacements',()=>{const run=xs=>{const s=[{x:61,y:142,hit:true,v:165}];xs.forEach((x,i)=>s.push({x,y:i%2?136:24,hit:true,v:95}));const tl=buildTimeline(s);return [0,1].map(p=>tl.tracks[p].reduce((n,m)=>n+Math.abs(m.to.x-m.from.x),0));};
 const wide=run([22,78,22,78,22,78]),mid=run([50,52,48,52,48,50]);for(const p of [0,1]){assert.ok(wide[p]>mid[p]*1.5,`${wide[p]} / ${mid[p]}`);}});
test('fins de point : ace, gagnant, faute provoquée, faute directe',()=>{for(const {last,seq,tl} of all){const end=seq.at(-1),h=tl.hits.at(-1),other=frameAt(tl,tl.total).players[1-h.p];
 if(last.kind.startsWith('ace')){assert.equal(end.role,'out');assert.equal(tl.hits.length,1);assert.ok(d(other,end)>=9);}
 else if(last.kind==='unforced-error'||last.kind==='forced-error'){assert.ok(end.role==='net'||end.role==='miss');assert.equal(h.p,1-last.winner);}
 else{assert.equal(h.p,last.winner);assert.ok(d(other,end)>=9,'hors de portée');}}});
