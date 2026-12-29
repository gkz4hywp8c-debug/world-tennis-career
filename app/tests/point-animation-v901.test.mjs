import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPointSequence,pointSequenceIsBounded,courtSideX,PointAnimationController} from '../src/point-animation.js';
import {makePlayer,makeOpponent,createMatch,playPoint} from '../src/engine.js';
import {renderMatchScreen} from '../src/match-screen.js';

function fixture(){const p=makePlayer({firstName:'Test',lastName:'Joueur'});const o=makeOpponent(1);return {p,o,m:createMatch(p,o,'hard',3)};}

test('1000 points simulés : toutes les positions restent dans la zone autorisée',()=>{
  const {p,o}=fixture();let checked=0;
  for(let i=0;i<1000;i++){
    const m=createMatch(p,o,'hard',3);m.detailed={intent:['defensive','balanced','aggressive','variation'][i%4],target:['backhand','center','forehand','net'][i%4],serveTarget:['wide','body','t'][i%3],returnPlan:['block','deep','angle'][i%3]};
    playPoint(p,o,m,m.detailed);const seq=buildPointSequence(m,m.lastPoint);assert.equal(pointSequenceIsBounded(seq),true);assert.ok(seq.every(q=>q.x>=8&&q.x<=92&&q.y>=5&&q.y<=155));checked+=seq.length;
  }
  assert.ok(checked>=2000);
});

test('orientation fixe : joueur en bas et adversaire en haut après changement de serveur et de set',()=>{
  const {p,o,m}=fixture();
  for(let i=0;i<100;i++){playPoint(p,o,m,{});const seq=buildPointSequence(m,m.lastPoint);assert.ok(seq.every(q=>q.y>=5&&q.y<=155));assert.equal(seq[0].y>80,m.lastPoint.server===0);assert.ok(seq.every(q=>q.y>=5&&q.y<=155));}
});

test('côté égalité/avantage change uniquement selon le score du point',()=>{
  const {m}=fixture();const s=m.sets[0];
  for(const [a,b,expected] of [[0,0,34],[1,0,66],[2,0,34],[3,0,66],[3,3,34],[4,3,66]]){s.points=[a,b];s.tie=false;assert.equal(courtSideX(m),expected);}
  s.tie=true;for(const [a,b,expected] of [[0,0,34],[1,0,66],[2,1,66],[3,3,34]]){s.tiePoints=[a,b];assert.equal(courtSideX(m),expected);}
});

test('les séquences de service commencent du bon côté et atterrissent dans le carré opposé',()=>{
  const {m}=fixture();m.server=0;m.detailed={serveTarget:'wide'};m.lastPoint={server:0,courtSideX:34,shots:1,kind:'point-won',choices:m.detailed,winner:0};
  let seq=buildPointSequence(m,m.lastPoint);assert.equal(seq[0].y>80,true);assert.equal(seq[1].role,'bounce');assert.ok(seq[1].y<80);assert.ok(seq[1].x>=22&&seq[1].x<=78);
  m.server=1;m.lastPoint={server:1,courtSideX:66,shots:1,kind:'point-won',choices:{},winner:1};seq=buildPointSequence(m,m.lastPoint);assert.equal(seq[0].y<80,true);assert.ok(seq[1].y>80);
});

test('ace, gagnant, faute filet et faute dehors ont une fin visuelle cohérente',()=>{
  const {m}=fixture();
  for(const [kind,role] of [['ace','out'],['winner','winner'],['unforced-error','net'],['forced-error','miss']]){m.lastPoint={server:0,courtSideX:34,shots:4,kind,winner:kind==='unforced-error'?1:0,choices:{}};const seq=buildPointSequence(m,m.lastPoint);assert.equal(seq.at(-1).role,role);assert.ok(pointSequenceIsBounded(seq));}
});

test('un seul contrôleur annule le point précédent et empêche son ancien rappel',()=>{
  const oldRAF=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame,oldPerf=globalThis.performance;
  let callbacks=new Map(),id=0;globalThis.requestAnimationFrame=fn=>{callbacks.set(++id,fn);return id;};globalThis.cancelAnimationFrame=n=>callbacks.delete(n);globalThis.performance={now:()=>0};
  const attr=()=>({dataset:{baseX:'34',baseY:'138'},setAttribute(){},getAttribute(){return null;}});const svg={querySelector:q=>q.includes('ball')?attr():q.includes('you')?attr():q.includes('opponent')?attr():attr()};
  const c=new PointAnimationController();let finished=0;const seq=[{x:34,y:138},{x:60,y:62},{x:66,y:24}];
  c.start(svg,seq,{onFinish:()=>finished++});const stale=[...callbacks.values()][0];c.start(svg,seq,{onFinish:()=>finished++});stale?.(900);assert.equal(finished,0);c.finish();assert.equal(finished,1);assert.equal(c.active,false);
  globalThis.requestAnimationFrame=oldRAF;globalThis.cancelAnimationFrame=oldCancel;globalThis.performance=oldPerf;
});


test('les joueurs restent visuellement dans leur moitié après changement de serveur, de set et en tie-break',()=>{
  const {p,o,m}=fixture();
  for(let i=0;i<80;i++){
    playPoint(p,o,m,{});
    const html=renderMatchScreen({match:m,playerName:'Vous',playerRanking:500,opponentName:o.name,opponentRanking:o.ranking,tournament:'Test',surface:'Dur',round:'Finale'});
    assert.match(html,/data-player-you[^>]*data-logical-y="142"/);
    assert.match(html,/data-player-opponent[^>]*data-logical-y="22"/);
    assert.doesNotMatch(html,/data-player-you[^>]*data-logical-y="22"/);
    if(m.finished)break;
  }
  m.sets=[{games:[6,6],points:[0,0],tie:true,tiePoints:[3,3]}];m.server=1;
  const html=renderMatchScreen({match:m,playerName:'Vous',playerRanking:500,opponentName:o.name,opponentRanking:o.ranking,tournament:'Test',surface:'Dur',round:'Finale'});
  assert.match(html,/data-player-you[^>]*data-logical-y="142"/);assert.match(html,/data-player-opponent[^>]*data-logical-y="22"/);
});

test('vingt démarrages et passages rapides ne laissent aucune balle active',()=>{
  const oldRAF=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;let id=0;globalThis.requestAnimationFrame=()=>++id;globalThis.cancelAnimationFrame=()=>{};
  const c=new PointAnimationController();let hidden=0;
  for(let i=0;i<20;i++){const ball={dataset:{},setAttribute:(k,v)=>{if(k==='opacity'&&v==='0')hidden++;}};const svg={querySelector:q=>q.includes('ball')?ball:null};c.start(svg,[{x:34,y:138},{x:60,y:62},{x:66,y:24}],{});c.cancel();assert.equal(c.active,false);}
  assert.ok(hidden>=20);globalThis.requestAnimationFrame=oldRAF;globalThis.cancelAnimationFrame=oldCancel;
});
test('passer une animation masque la balle et annule le contrôleur',()=>{
  const oldRAF=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
  const c=new PointAnimationController();let hidden=0;const node={dataset:{baseX:'34',baseY:'138'},setAttribute:(k,v)=>{if(k==='opacity'&&v==='0')hidden++;}};const svg={querySelector:q=>q.includes('ball')?node:null};
  c.start(svg,[{x:34,y:138},{x:60,y:60}],{});c.cancel();assert.equal(c.active,false);assert.ok(hidden>=1);globalThis.requestAnimationFrame=oldRAF;globalThis.cancelAnimationFrame=oldCancel;
});
