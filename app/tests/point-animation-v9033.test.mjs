import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildPointSequence,buildTimeline,frameAt,RACKET_TOL} from '../src/point-animation.js';
import {renderMatchScreen} from '../src/match-screen.js';
import {makePlayer,makeOpponent,createMatch} from '../src/engine.js';

const intents=['defensive','balanced','aggressive','variation'];
const sample=(i,shots=6)=>{const intent=intents[i%4],target=['backhand','center','forehand','net'][Math.floor(i/4)%4],server=i%2;const last={server,shots,kind:'point-won',winner:server,choices:{intent,target,serveTarget:['wide','body','t'][i%3]}};return {last,seq:buildPointSequence({server,detailed:last.choices},last)};};

test('V9.0.3.3 — durées cibles par nombre de contacts',()=>{
 for(const count of [2,3,4]){const {seq}=sample(count,4);const t=buildTimeline(seq);assert.ok(t.times.at(-1)-t.times[0]>=2&&t.times.at(-1)-t.times[0]<=3,`${count} contacts: ${t.times.at(-1)-t.times[0]}`);}
 for(const count of [5,6,7,8]){const {seq}=sample(count,8);const t=buildTimeline(seq);assert.ok(t.times.at(-1)-t.times[0]>=3&&t.times.at(-1)-t.times[0]<=4.5);}
 const ace=buildTimeline(buildPointSequence({}, {server:0,shots:1,kind:'ace',winner:0}));assert.ok(ace.times.at(-1)-ace.times[0]>=1.2&&ace.times.at(-1)-ace.times[0]<=1.8);
});

test('V9.0.3.3 — 1000 échanges : répartition des rebonds et limite des balles centrales',()=>{
 const width={gauche:0,centre:0,droite:0},depth={courte:0,miCourt:0,profonde:0};let maxCentral=0;
 for(let i=0;i<1000;i++){const {seq}=sample(i,3+i%8);let streak=0;for(const p of seq.filter(p=>p.role==='bounce')){width[p.x<38?'gauche':p.x>62?'droite':'centre']++;depth[p.y<48||p.y>112?'profonde':p.y<65||p.y>95?'miCourt':'courte']++;if(p.x>=42&&p.x<=58){streak++;maxCentral=Math.max(maxCentral,streak);}else streak=0;}}
 assert.ok(width.gauche>0&&width.centre>0&&width.droite>0);assert.ok(depth.courte>0&&depth.miCourt>0&&depth.profonde>0);assert.ok(maxCentral<=2,`max central=${maxCentral}`);
});

test('V9.0.3.3 — positions de base distinctes en défense, équilibre et attaque',()=>{
 const base=intent=>{const seq=buildPointSequence({}, {server:1,shots:8,kind:'point-won',winner:0,choices:{intent,target:'center'}});return buildTimeline(seq).initial[0].y;};
 assert.ok(base('defensive')>base('balanced'));assert.ok(base('balanced')>base('aggressive'));
});

test('V9.0.3.3 — la montée au filet place et maintient le joueur dans la zone de volée',()=>{
 const seq=buildPointSequence({}, {server:1,shots:8,kind:'point-won',winner:0,choices:{intent:'balanced',target:'net'}}),tl=buildTimeline(seq);let samples=0,volley=0;
 for(let t=0;t<tl.total;t+=1/60){let y=tl.initial[0].y;for(const m of tl.tracks[0])if(t>=m.t0){const u=Math.max(0,Math.min(1,(t-m.t0)/(m.t1-m.t0)));y=m.from.y+(m.to.y-m.from.y)*u;}if(t>1){samples++;if(y>=88&&y<=118)volley++;}}
 assert.ok(volley/samples>.35,`zone volée ${(volley/samples).toFixed(2)}`);
});

test('V9.0.3.3 — contact balle/raquette et côté de frappe restent cohérents',()=>{
 for(let i=0;i<200;i++){const {seq}=sample(i,2+i%8),tl=buildTimeline(seq);for(const h of tl.hits){const f=frameAt(tl,h.t),p=f.players[h.p],a=p.angle*Math.PI/180,head={x:p.x+Math.cos(a)*p.len,y:p.y-p.lift+Math.sin(a)*p.len};assert.ok(Math.hypot(head.x-f.ball.sx,head.y-f.ball.sy)<=RACKET_TOL+1e-6);}}
});

test('V9.0.3.3 — un seul joueur par camp, une balle, une interface et court à 80%',()=>{
 const p=makePlayer({firstName:'Test',lastName:'Joueur'}),o=makeOpponent(1),m=createMatch(p,o,'hard',3);const html=renderMatchScreen({match:m,playerName:'Vous',opponentName:o.name,tournament:'Test',surface:'Dur',round:'1'});
 for(const token of ['data-player-you','data-player-opponent','data-point-ball','id="pointCourt"','id="finishMatch"'])assert.equal(html.split(token).length-1,1,token);
 assert.match(html,/class="court-surface"/);assert.match(html,/stadium-3d/);
});

test('V9.0.3.3 — simulation interrompt proprement une animation avant de simuler',()=>{
 const app=fs.readFileSync(new URL('../src/app.js',import.meta.url),'utf8');assert.match(app,/function stopPointAnimation\(\)/);assert.match(app,/async function finishMatch\(/);assert.match(app,/stopPointAnimation\(\)/);
});
