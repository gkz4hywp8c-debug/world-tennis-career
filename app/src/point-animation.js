import {CartoonCourt,buildScene} from './cartoon-court.js';
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const n=(v,f)=>Number.isFinite(Number(v))?Number(v):f;
export function courtSideX(match){const s=match?.sets?.at(-1);if(!s)return 34;const total=s.tie?(s.tiePoints?.[0]||0)+(s.tiePoints?.[1]||0):(s.points?.[0]||0)+(s.points?.[1]||0);return total%2===0?34:66;}
export const VMAX=120,TRAIL_MAX=7,RACKET_TOL=1.5; // unités de court par seconde (court = 120 unités)
/** Perspective projection: logical top-down (x 0-100, y 0-160 far→near) → stadium SVG space. */
export function projectCourt(x,y,h=0){
 const t=clamp((n(y,80)-5)/150,0,1);
 const farW=48,nearW=108,farY=30,nearY=138,midX=100;
 const w=farW+(nearW-farW)*t;
 const sx=midX+(n(x,50)-50)*(w/80);
 const lift=n(h,0)*(1.6+t*2.4);
 // Cap vertical lift so the ball stays inside the stadium sky (no ACE into the heavens).
 const sy=clamp(farY+(nearY-farY)*t-lift, 10, 152);
 // Far ~0.78–0.82, near ~1.12–1.16 → far stays ~0.72–0.78× near (true perspective).
 const s=.78+t*.38;
 return {x:sx,y:sy,s,t};
}
/** Top-down tactical board: logical court (0–100, 0–160) → SVG (28–172, 18–148). */
export function flatProject(x,y,h=0){
 const sx=28+(n(x,50))*1.44;
 const sy=18+(n(y,80))*0.8125-(n(h,0))*0.35;
 return {x:sx,y:sy,s:1.05,t:0.5};
}
/** Error kinds: the loser of the point struck the last ball (fault). */
export function pointOutcomeIsError(kind){
 return ['unforced-error','forced-error','double-fault','serve-fault'].includes(String(kind||''));
}
/** Who must hit the last ball so animation matches the scored winner. */
export function pointLastHitter(kind,winner,server=0){
 const k=String(kind||'');
 if(k==='serve-fault'||k==='double-fault') return server===1?1:0;
 if(pointOutcomeIsError(k)) return winner===0?1:0;
 return winner===1?1:0;
}
export function courtTrapezoid(){
 return {tl:projectCourt(10,8),tr:projectCourt(90,8),br:projectCourt(90,152),bl:projectCourt(10,152)};
}
const REACH=8,dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y),lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u);
export function buildPointSequence(match,last=match?.lastPoint){
 const youX=n(last?.courtSideX,courtSideX(match)),d=last?.choices||match?.detailed||{},intent=d.intent||'balanced',target=d.target||'center';
 const server=(last?.server??match?.server)===1?1:0,kind=String(last?.kind||'point-won');
 const winner=last?.winner??(kind==='ace-against'?1:kind==='serve-fault'?null:0);
 const lastHitter=pointLastHitter(kind,winner??1-server,server);
 let shots=clamp(Math.round(n(last?.shots,4)),1,12);
 if(kind.startsWith('ace')||kind==='double-fault'||kind==='serve-fault') shots=1;
 else {
  // La surface allonge ou raccourcit l'échange d'abord ; la parité vient en dernier, sinon le mauvais joueur joue le dernier coup.
  const surfKey=match?.surface||'hard',min=surfKey==='clay'?2:1;
  shots=clamp(shots+(surfKey==='clay'?1:surfKey==='grass'?-1:0),min,surfKey==='grass'?8:12);
  if((server+shots-1)%2!==lastHitter) shots+=shots>min?-1:1;
 }
 const deuce=youX===34,sx=(server===0)===deuce?57:43,sy=server===0?142:18;
 const pts=[{x:sx+(server===0?4:-4),y:sy,role:'racket',hit:true,h:12,v:165,stroke:'serve',intent,target}];
 const error=pointOutcomeIsError(kind);
 for(let i=0;i<shots;i++){
  const h=pts.at(-1),hitter=(server+i)%2,rec=1-hitter,up=hitter===0,final=i===shots-1,mine=hitter===0;
  const side=h.x>=50?1:-1;let cx,depth=34,peak=6,v=95,yc=rec===0?136:24;
  if(mine){if(intent==='defensive'){depth=29;peak=15;v=74;}if(intent==='aggressive'){depth=38;peak=7;v=115;}if(intent==='variation'){depth=i%4<2?30:42;peak=i%4<2?14:6;v=i%4<2?78:105;}}
  else if(intent==='defensive')yc=28;
  if(rec===0&&intent==='defensive')yc=145;if(rec===0&&intent==='aggressive')yc=130;
  if(rec===0&&target==='net'&&i>=2){yc=Math.max(112,136-(i-1)*8);}
  const rally=d.rallyPlan;
  cx=50-side*(intent==='aggressive'&&mine?26:17); // croisé par défaut
  if(mine&&rally==='line')cx=50+side*18;
  else if(mine&&rally==='drop'){depth=22;peak=16;v=62;cx=50-side*10;}
  else if(mine&&rally==='net'){if(i>=1){depth=Math.min(depth,26);yc=rec===0?Math.max(112,yc-8):Math.min(48,yc+8);}cx=50+(i%2?5:-5);peak=Math.max(peak,8);}
  else if(i%5===3||(mine&&intent==='variation'&&i%3===2))cx=50+side*18; // long de ligne
  else if(mine&&i%3!==1){if(target==='backhand')cx=68;else if(target==='forehand')cx=32;else if(target==='center')cx=50+(i%2?3:-3);}
  else if(i%4===2)cx=50+(i%8===2?4:-4); // profonde au centre
  peak=Math.max(peak,8); // clear net band in 3D projection
  let by=rec===0?Math.min(160-depth,yc-7):depth,v0=v,bx;
  if(i===0){ // service : carré diagonal
   var dir=h.x>50?-1:1,off=d.serveTarget==='wide'?22:d.serveTarget==='t'?4:12;
   by=server===0?68:92;v0=165;peak=9;}
  // Net faults (filet): last hitter dumps into the tape.
  if(final&&error&&(kind==='unforced-error'||kind==='double-fault'||kind==='serve-fault'||(kind==='forced-error'&&i%2===0))){
   pts.push({x:clamp(lerp(h.x,cx,.6),22,78),y:up?81:79,role:'net',h:2,peak:1,v:v0});break;
  }
  if(final&&i>0&&!kind.startsWith('ace'))cx=h.x<50?72:28;
  if(i===0){yc=server===0?24:136;cx=h.x+(50+dir*off-h.x)*(yc-h.y)/(by-h.y);}
  cx=clamp(cx,18,82);bx=h.x+(cx-h.x)*(by-h.y)/(yc-h.y); // rebond aligné : même direction après
  h.peak??=peak;h.v=v0;
  const surfKey2=(match?.surface==='indoor'?'hard':(match?.surface||'hard'));
  const bounceH=surfKey2==='clay'?1.2:surfKey2==='grass'?0:0.35;
  if(surfKey2==='clay') peak=Math.max(peak,11);
  if(surfKey2==='grass'){v0*=1.08;peak=Math.min(peak,7);}
  pts.push({x:bx,y:by,role:'bounce',h:bounceH,v:v0*.65});
  if(final){
   // Ace → out past receiver; winner/point-won → past beaten player; error → out (dehors).
   const role=kind.startsWith('ace')?'out':(error?'miss':(kind==='winner'||kind==='rally-winner'||kind==='point-won')?'winner':'miss');
   const ey=rec===0?154:6,ex=clamp(bx+(ey-by)*(bx-h.x)/(by-h.y),12,88),ry=h.y+(ey-h.y)*(ex-h.x)/(bx-h.x||1e-6)*((by-h.y)/(ey-h.y));
   const exact=Math.abs(bx-h.x)<.01||(ex>12&&ex<88)?ey:clamp(ry,6,154);
   if(role==='miss'){ // une faute rebondit derrière la ligne (fond : 20 et 140, côtés : 20 et 80), sur la même trajectoire
    const b=pts.at(-1),uy=exact===by?1:((rec===0?147:13)-by)/(exact-by),ux=ex===bx?1:((ex>bx?83:17)-bx)/(ex-bx),u=Math.min(...[uy,ux].filter(k=>k>0&&k<1),.96);
    b.x=lerp(bx,ex,u);b.y=lerp(by,exact,u);
   }
   pts.push({x:ex,y:exact,role,h:2});break;
  }
  pts.push({x:cx,y:yc,role:'racket',hit:true,h:3});
 }
 return pts;
}
/** Timeline progress (0–1) at which the result badge may appear. */
export function resultFlashProgress(tl){
 if(!tl?.times?.length) return 1;
 const end=tl.seq?.at(-1);
 const idx=tl.seq?.length?tl.seq.length-1:0;
 const tEnd=tl.times[idx]??tl.total;
 // Slightly before absolute end so the badge lands on impact, not after fade.
 return clamp((tEnd-.02)/Math.max(tl.total,.01),0.55,0.98);
}
export function pointSequenceIsBounded(seq){return Array.isArray(seq)&&seq.length>=2&&seq.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=12&&p.x<=88&&p.y>=2&&p.y<=158);}
export function buildTimeline(seq,{hands=[]}={}){
 const raw=[0];for(let i=1;i<seq.length;i++)raw[i]=raw[i-1]+Math.max(.055,dist(seq[i-1],seq[i])/(seq[i-1].v||90));
 const strokes=Math.max(1,seq.filter(p=>p.hit).length),target=strokes<=1?1.5:strokes<=4?2.5:strokes<=8?Math.min(4.5,2.5+(strokes-4)*.5):Math.min(6,4.5+(strokes-8)*.3);
 const span=Math.max(.1,raw.at(-1)),scale=target/span,PREP=.22,times=raw.map(t=>t*scale+PREP);
 const total=PREP+target+.18,tracks=[[],[]],hits=[],pos=[null,null],free=[0,0];
 const move=(p,to,t0,t1)=>{const from=pos[p],d=dist(from,to);if(t1<=t0||d<.01)return;const k=Math.min(1,VMAX*(t1-t0)/(1.5*d)),end={x:lerp(from.x,to.x,k),y:lerp(from.y,to.y,k)};tracks[p].push({t0,t1,from,to:end});pos[p]=end;};
 const server=seq[0].y>80?0:1,intent=seq[0].intent||'balanced',tacticTarget=seq[0].target||'center',homeY=intent==='defensive'?146:intent==='aggressive'?130: tacticTarget==='net'?108:138,contacts=seq.map((q,i)=>({q,i})).filter(c=>c.q.hit||c.i===0);
 const sign=p=>(p===0?1:-1)*(/gauch/i.test(hands[p]||'')?-1:1);
 const initial=[null,null];
 contacts.forEach(({q,i},j)=>{
  const p=(server+j)%2,T=times[i],serve=j===0,home={x:50,y:p===0?homeY:20};
  const fh=serve||(q.x-(pos[p]?.x??50))*sign(p)>=0,side=sign(p)*(fh?1:-1),c={x:q.x-side*(serve?4:REACH),y:q.y};
  if(serve){pos[p]=initial[p]=c;const r=seq.find((s,k)=>k>0&&s.hit)||seq.at(-1);pos[1-p]=initial[1-p]={x:clamp(r.x+(r.x<50?6:-6),20,80),y:p===0?22:homeY};}
  else{const To=times[contacts[j-1].i],lim=VMAX*(T-To-.2)/1.5;let R={x:50+(seq[contacts[j-1].i].x-50)*-.15,y:j===1?pos[p].y:home.y};
   const d=dist(R,c);if(d>lim)R={x:lerp(c.x,R.x,lim/d),y:lerp(c.y,R.y,lim/d)};
   move(p,R,free[p],To);move(p,c,To+.12,T-.08);}
  free[p]=T+.15;
  const volley=!serve&&c.y>(p===0?60:40)&&c.y<(p===0?112:100);
  hits.push({p,t:T,i,ball:{x:q.x,y:q.y-(q.h??3)},stroke:serve?'serve':volley?'volley':fh?'forehand':'backhand',side});
 });
 const lastHit=hits.at(-1),end=seq.at(-1);
 if(!end.hit){const p=1-lastHit.p,T=times.at(-1),gap=end.role==='miss'?10:14,d=dist(pos[p],end);
  if(end.role!=='net'&&d>gap)move(p,{x:lerp(end.x,pos[p].x,gap/d),y:lerp(end.y,pos[p].y,gap/d)},lastHit.t+.12,T);}
 return {seq,times,total,tracks,hits,initial,end};
}
export function frameAt(tl,time,{surface='hard',fatigue=[100,100]}={}){
 const {seq,times}=tl,t=clamp(time,0,tl.total);
 let i=0;while(i<seq.length-2&&t>=times[i+1])i++;
 const a=seq[i],b=seq[i+1],u=clamp((t-times[i])/(times[i+1]-times[i]),0,1),after=a.role==='bounce';
 // Stronger parabola so the ball clearly clears the net band (y≈80) in 3D.
 const at=v=>{const s=after?v:1.25*v-.25*v*v,h0=a.h??3,h1=b.h??3;const peak=(a.peak??8)*4.8;const h=a.role==='bounce'?h1*Math.sin(s*Math.PI/2):lerp(h0,h1,s)+peak*s*(1-s);return {x:lerp(a.x,b.x,s),y:lerp(a.y,b.y,s),h};};
 let g=at(u);if(t<times[0])g={x:a.x,y:a.y,h:lerp(5,a.h??12,ease(t/times[0]))};
  let squash=1;
  for(let k=1;k<seq.length;k++)if(seq[k].role==='bounce'){const e=t-times[k];if(e>=-.04&&e<.12){const u=e<0?(1+e/.04):1-e/.12;squash=1-u*.32;}}
  const ball={x:g.x,y:g.y,h:g.h,sx:g.x,sy:g.y-g.h,r:1.5+g.h*.07,squash,speed:dist(a,b)/Math.max(.05,times[i+1]-times[i]),spin:t*420};
  let trail=null;const samples=[];
  if(t>times[0]){
    // Keep visual multi-sample trail but clamp reported endpoints to TRAIL_MAX.
    for(let s=0;s<6;s++){const uu=Math.max(0,u-s*.045);const q=at(uu);samples.push({x:q.x,y:q.y-q.h,h:q.h});}
    if(samples.length>=2){
      const tip=samples[0];
      let cut=samples.length-1;
      while(cut>0 && Math.hypot(tip.x-samples[cut].x,tip.y-samples[cut].y)>TRAIL_MAX) cut--;
      if(cut<1){const dir=Math.hypot(tip.x-samples[1].x,tip.y-samples[1].y)||1;samples[1]={x:tip.x-(tip.x-samples[1].x)/dir*TRAIL_MAX,y:tip.y-(tip.y-samples[1].y)/dir*TRAIL_MAX,h:samples[1].h};cut=1;}
      const pts=samples.slice(0,cut+1).reverse();
      const a=pts[0],b=pts.at(-1);
      if(Math.hypot(b.x-a.x,b.y-a.y)>1.2) trail={points:pts,width:clamp(0.9+ball.speed*.01,0.9,2.6),x1:a.x,y1:a.y,x2:b.x,y2:b.y};
    }
  }
  let ring=null,dustBounce=null;
  for(let k=1;k<seq.length;k++)if(seq[k].role==='bounce'){const e=t-times[k];if(e>=0&&e<.22){ring={x:seq[k].x,y:seq[k].y,r:1.5+e*14,o:1-e/.22};if(surface==='clay'&&e<.14)dustBounce={x:seq[k].x,y:seq[k].y,o:(1-e/.14)*.9};}}
  let dust=null;
  const PREP=.26,FOLLOW=.22;
  const players=[0,1].map(p=>{
    let x=tl.initial[p].x,y=tl.initial[p].y,vx=0,vy=0,lift=0,moving=0;
    const tired=Number(fatigue?.[p]??100)<55;
    const lag=tired?0.78:1;
    for(const m of tl.tracks[p]){if(t<m.t0)break;const w=clamp((t-m.t0)/(m.t1-m.t0),0,1);const ew=ease(Math.pow(w,tired?1.15:1));x=lerp(m.from.x,m.to.x,ew);y=lerp(m.from.y,m.to.y,ew);vx=(m.to.x-m.from.x)/(m.t1-m.t0)*lag;vy=(m.to.y-m.from.y)/(m.t1-m.t0)*lag;
     moving=dist(m.from,m.to)*(w>0&&w<1?1:0)*lag;
     if(w>0&&w<1&&dist(m.from,m.to)>10){if(surface==='clay'&&w>.65)dust={x,y:y+5,o:(1-w)*2.4};lift=Math.abs(Math.sin(w*Math.PI))*0.35+Math.abs(Math.sin(t*22))*0.25*Math.min(1,moving/14);}}
    for(const h of tl.hits){if(h.p!==p&&t>=h.t&&t<h.t+.12)lift=1.2*Math.sin((t-h.t)/.12*Math.PI);if(h.p===p&&h.stroke==='serve'&&Math.abs(t-h.t)<.22)lift=2.4*(1-Math.abs(t-h.t)/.22);}
    // Active swing window: prep before contact, contact at t≈hit, follow-through after.
    const h=tl.hits.filter(hit=>hit.p===p&&t>=hit.t-PREP&&t<=hit.t+FOLLOW).at(0);
    const fs=p===0?1:-1;let angle=fs>0?28:152,len=7.2,stroke=null,pivotX=0,pivotY=-2.2,phase='idle';
    if(h){stroke=h.stroke;const dx=h.ball.x-x,dy=h.ball.y-(y-lift);const contact=Math.atan2(dy,dx)*180/Math.PI;len=Math.max(6.2,Math.hypot(dx,dy));
     const side=h.side||1;
     if(stroke==='serve'){pivotX=0;pivotY=-8;const prepA=contact-110*fs;const followA=contact+55*fs;
      if(t<h.t){const u=1-clamp((h.t-t)/PREP,0,1);angle=lerp(prepA,contact,ease(u));phase='prep';}
      else{const u=clamp((t-h.t)/FOLLOW,0,1);angle=lerp(contact,followA,ease(u));phase='follow';}}
     else if(stroke==='volley'){pivotX=2.2*side;pivotY=-3;const prepA=contact-28*side;const followA=contact+32*side;
      if(t<h.t){const u=1-clamp((h.t-t)/PREP,0,1);angle=lerp(prepA,contact,ease(u));phase='prep';}
      else{const u=clamp((t-h.t)/FOLLOW,0,1);angle=lerp(contact,followA,ease(u));phase='follow';}}
     else if(stroke==='forehand'){pivotX=3.4*side;pivotY=-2.4;const prepA=contact-78*side;const followA=contact+70*side;
      if(t<h.t){const u=1-clamp((h.t-t)/PREP,0,1);angle=lerp(prepA,contact,ease(u));phase='prep';}
      else{const u=clamp((t-h.t)/FOLLOW,0,1);angle=lerp(contact,followA,ease(u));phase='follow';}}
     else{pivotX=-3.2*side;pivotY=-2.4;const prepA=contact+72*side;const followA=contact-68*side; // backhand outside torso
      if(t<h.t){const u=1-clamp((h.t-t)/PREP,0,1);angle=lerp(prepA,contact,ease(u));phase='prep';}
      else{const u=clamp((t-h.t)/FOLLOW,0,1);angle=lerp(contact,followA,ease(u));phase='follow';}}
     if(Math.abs(t-h.t)<.03){angle=contact;phase='contact';len=Math.hypot(dx,dy);}
    }
    let stride=0,prep=0;
    if(phase==='prep')prep=1-clamp((h.t-t)/PREP,0,1);
    else if(moving>1.2){const cadence=(tired?7.5:11)+Math.min(8,moving/3);stride=Math.sin(t*cadence+p*1.7)*(tired?.75:1);}
    const lean=phase==='idle'?clamp(vx*.55+stride*4,-16,16):clamp(vx*.2,-8,8);
    return {x,y,lift,lean,angle,len,stroke,stride,prep,pivotX,pivotY,phase,speed:Math.hypot(vx,vy)};
  });
  return {t,ball,trail,ring,players,dust:dust||dustBounce};
}
export class PointAnimationController{
 constructor(){this.frame=0;this.token=0;this.active=false;this.paused=false;this.nodes={};this.onFinish=null;this.onResult=null;this.timeline=null;this._hitIdx=0;this._bounceIdx=0;this._resultSent=false;this.onHit=null;this.onBounce=null;this.speed=1;this.perspective=true;this.fatigue=[100,100];this._started=0;this._elapsed=0;this._ms=0;this.cartoon=new CartoonCourt();this.scene=null;this.cartoonOn=false;}
 /** Vue 3D : prépare le dessin cartoon du point. En 2D ou sans canvas, le court SVG reste seul. */
 _stage(svg){this.cartoonOn=this.perspective&&this.cartoon.mount(svg);if(this.cartoonOn&&!this.scene){this.scene=buildScene(this.timeline,this._sceneOpts);this.cartoon.begin(this.scene,{surface:this.surface,fatigue:this.fatigue});this._ms=this.scene.total*1000/this.speed;return true;}return false;}
 /** Court affiché entre deux points. */
 rest(svg,sequence,{key='',surface,hands}={}){return this.cartoon.rest(svg,key,surface,()=>buildScene(buildTimeline(sequence,{hands}),{hands,still:true}));}
 cancel(){this.token++;this.scene=null;this.cartoonOn=false;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this.active=false;this.paused=false;this._resultSent=false;const {ball,ballGroup,you,opponent,trail,impact,shadow,dust,seam}=this.nodes;if(ballGroup)ballGroup.setAttribute('opacity','0');else ball?.setAttribute('opacity','0');trail?.setAttribute('d','');seam?.setAttribute('d','');for(const el of [impact,shadow,dust])if(el)el.setAttribute('visibility','hidden');for(const el of [you,opponent])if(el){const bx=el.dataset.baseX,by=el.dataset.baseY;const sc=n(el.dataset.drawScale,(this.perspective===false?flatProject:projectCourt)(n(el.dataset.logicalX,50),n(el.dataset.logicalY,el===you?142:22)).s);el.setAttribute('transform',`translate(${bx} ${by}) scale(${sc})`);}this.nodes={};this.onFinish=null;this.onResult=null;this.onHit=null;this.onBounce=null;}
 pause(){if(!this.active||this.paused)return;this.paused=true;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;this._elapsed=Math.min(this._ms,performance.now()-this._started);}
 resume(){if(!this.active||!this.paused)return;this.paused=false;this._started=performance.now()-this._elapsed;const token=this.token;const tick=now=>{if(!this.active||this.paused||token!==this.token)return;const t=clamp((now-this._started)/this._ms,0,1);this.update(t);if(t>=1){this.finish(token);return;}this.frame=requestAnimationFrame(tick);};this.frame=requestAnimationFrame(tick);}
 /** Snapshot progress so a 2D/3D remount can continue mid-point. */
 getSnapshot(){
  if(!this.active||!this.timeline) return null;
  const elapsed=this.paused?this._elapsed:Math.min(this._ms,performance.now()-this._started);
  return {t:this._ms?clamp(elapsed/this._ms,0,1):0,elapsed,ms:this._ms,paused:this.paused,perspective:this.perspective,speed:this.speed,fatigue:this.fatigue,surface:this.surface,hitIdx:this._hitIdx,bounceIdx:this._bounceIdx,resultSent:this._resultSent,neon:this._neonTrail};
 }
 /** Rebind nodes after a court remount and continue from progress t (0–1). */
 reattach(svg,{onFinish,onHit,onBounce,onResult,perspective=true,progress=0,paused=false,speed,fatigue,surface}={}){
  if(!svg||!this.timeline) return false;
  if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;
  const q=s=>svg.querySelector(s);
  this.nodes={ball:q('[data-point-ball]'),ballGroup:q('[data-ball-group]'),seam:q('[data-ball-seam]'),you:q('[data-player-you]'),opponent:q('[data-player-opponent]'),trail:q('[data-ball-trail]'),impact:q('[data-point-impact]'),shadow:q('[data-shadow]'),dust:q('[data-dust]'),r0:q('[data-racket-you]'),r1:q('[data-racket-opponent]'),legL0:q('[data-player-you] [data-leg-l]'),legR0:q('[data-player-you] [data-leg-r]'),legL1:q('[data-player-opponent] [data-leg-l]'),legR1:q('[data-player-opponent] [data-leg-r]')};
  if(!this.nodes.ball) return false;
  this.perspective=perspective!==false;
  if(speed!=null) this.speed=clamp(Number(speed)||1,1,3);
  if(fatigue) this.fatigue=fatigue;
  if(surface!=null) this.surface=surface;
  if(onFinish) this.onFinish=onFinish;
  if(onHit) this.onHit=onHit;
  if(onBounce) this.onBounce=onBounce;
  if(onResult) this.onResult=onResult;
  this.active=true;
  let t=clamp(Number(progress)||0,0,1);
  if(this._stage(svg)) t=this.scene.fromTimeline(t*this.timeline.total)/this.scene.total;
  this._elapsed=t*(this._ms||0);
  this._started=performance.now()-this._elapsed;
  if(this.nodes.ballGroup) this.nodes.ballGroup.setAttribute('opacity','1'); else this.nodes.ball.setAttribute('opacity','1');
  this.update(t);
  if(paused||t>=1){ this.paused=!!paused; if(t>=1) this.finish(this.token); return true; }
  this.paused=false;
  const token=this.token;
  const tick=now=>{if(!this.active||this.paused||token!==this.token)return;const p=clamp((now-this._started)/this._ms,0,1);this.update(p);if(p>=1){this.finish(token);return;}this.frame=requestAnimationFrame(tick);};
  this.frame=requestAnimationFrame(tick);
  return true;
 }
 start(svg,sequence,{onFinish,onHit,onBounce,onResult,hands,surface,speed=1,perspective=true,fatigue=[100,100],winner=null,closeUp=false}={}){this.cancel();if(!svg||!pointSequenceIsBounded(sequence))return false;const token=this.token,q=s=>svg.querySelector(s);this.nodes={ball:q('[data-point-ball]'),ballGroup:q('[data-ball-group]'),seam:q('[data-ball-seam]'),you:q('[data-player-you]'),opponent:q('[data-player-opponent]'),trail:q('[data-ball-trail]'),impact:q('[data-point-impact]'),shadow:q('[data-shadow]'),dust:q('[data-dust]'),r0:q('[data-racket-you]'),r1:q('[data-racket-opponent]'),legL0:q('[data-player-you] [data-leg-l]'),legR0:q('[data-player-you] [data-leg-r]'),legL1:q('[data-player-opponent] [data-leg-l]'),legR1:q('[data-player-opponent] [data-leg-r]')};if(!this.nodes.ball)return false;this.timeline=buildTimeline(sequence,{hands});this.surface=surface;this.speed=clamp(Number(speed)||1,1,3);this.perspective=perspective!==false;this.fatigue=Array.isArray(fatigue)?fatigue:[100,100];this._neonTrail=/ace|winner|smash/i.test(String(sequence?.[0]?.stroke||''))||(sequence||[]).some(p=>p.role==='winner'||(p.stroke==='serve'&&(p.v||0)>150));this.onHit=onHit||null;this.onBounce=onBounce||null;this.onResult=onResult||null;this._hitIdx=0;this._bounceIdx=0;this._resultSent=false;this._started=performance.now();this._elapsed=0;this._ms=this.timeline.total*1000/this.speed;this._sceneOpts={hands,winner,closeUp};this._stage(svg);this.onFinish=onFinish;this.active=true;this.paused=false;if(this.nodes.ballGroup)this.nodes.ballGroup.setAttribute('opacity','1');else this.nodes.ball.setAttribute('opacity','1');this.update(0);const tick=now=>{if(!this.active||this.paused||token!==this.token)return;const t=clamp((now-this._started)/this._ms,0,1);this.update(t);if(t>=1){this.finish(token);return;}this.frame=requestAnimationFrame(tick);};this.frame=requestAnimationFrame(tick);return true;}
 update(t){const total=this.timeline.total,sceneTime=t*(this.scene?.total||0);if(this.scene)t=this.scene.toTimeline(sceneTime)/total;const f=this.cartoonOn?null:frameAt(this.timeline,t*total,{surface:this.surface,fatigue:this.fatigue}),N=this.nodes,set=(el,o)=>{if(el)for(const k in o)el.setAttribute(k,o[k]);};
  const time=t*total,proj=this.perspective;
  while(this._hitIdx<(this.timeline.hits||[]).length && time>=this.timeline.hits[this._hitIdx].t){this.onHit?.();this._hitIdx++;}
  const bounces=(this.timeline.seq||[]).map((p,i)=>({p,i,t:this.timeline.times[i]})).filter(x=>x.p.role==='bounce');
  while(this._bounceIdx<bounces.length && time>=bounces[this._bounceIdx].t){this.onBounce?.();this._bounceIdx++;}
  const flashAt=resultFlashProgress(this.timeline);
  if(!this._resultSent && t>=flashAt){this._resultSent=true;this.onResult?.();}
  if(this.cartoonOn){this.cartoon.draw(this.scene,sceneTime);return;}
  const map=proj?projectCourt:flatProject;
  const ground=map(f.ball.x,f.ball.y,0);
  const air=map(f.ball.x,f.ball.y,f.ball.h);
  // Smaller near-court growth so the ball never swallows the player's torso/racket.
  const ballR=clamp((1.45+f.ball.h*.06)*(proj?(0.78+ground.t*.28):1), 1.1, 2.55);
  const squash=f.ball.squash??1;
  const rx=ballR*(2-squash), ry=ballR*squash;
  const shadowScale=clamp(1-f.ball.h*.035,.45,1);
  set(N.shadow,{cx:ground.x,cy:ground.y,rx:(2.4*ground.s*shadowScale).toFixed(2),ry:(1.05*ground.s*shadowScale).toFixed(2),'fill-opacity':(0.22+shadowScale*.32).toFixed(2),visibility:'visible'});
  set(N.ball,{cx:air.x,cy:air.y,rx:rx.toFixed(2),ry:ry.toFixed(2),r:ballR.toFixed(2)});
  if(N.seam){const a=(f.ball.spin||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);const sx=air.x-rx*.55*c,sy=air.y-ry*.7*s,ex=air.x+rx*.55*c,ey=air.y+ry*.7*s;set(N.seam,{d:`M${sx.toFixed(2)} ${sy.toFixed(2)} Q${air.x.toFixed(2)} ${(air.y-ry*.15).toFixed(2)} ${ex.toFixed(2)} ${ey.toFixed(2)}`,'stroke-width':Math.max(.35,ballR*.22).toFixed(2)});}
  if(f.trail?.points?.length){
    const pts=f.trail.points.map(pt=>{const P=map(pt.x,pt.y+(pt.h||0)*.15,pt.h||0);return `${P.x} ${P.y}`;});
    const neon=this._neonTrail||f.ball.speed>110;set(N.trail,{d:`M${pts.join(' L')}`,'stroke-width':(neon?(f.trail.width||1.4)*1.55:(f.trail.width||1.4)).toFixed(2),opacity:String(clamp((neon?.72:.35)+f.ball.speed*.004,.35,.95)),class:neon?'ball-trail neon-trail on':'ball-trail neon-trail'});
  }else if(f.trail){const a=map(f.trail.x1,f.trail.y1,f.ball.h*.7);set(N.trail,{d:`M${a.x} ${a.y}L${air.x} ${air.y}`,opacity:'.55'});}
  else set(N.trail,{d:'',opacity:'0'});
  if(f.ring){const r=map(f.ring.x,f.ring.y,0);set(N.impact,{cx:r.x,cy:r.y,r:(f.ring.r*r.s).toFixed(2),'stroke-opacity':f.ring.o,visibility:'visible'});}else set(N.impact,{visibility:'hidden'});
  if(f.dust){const d=map(f.dust.x,f.dust.y,0);set(N.dust,{cx:d.x,cy:d.y,rx:(5.5*d.s).toFixed(2),ry:(2.2*d.s).toFixed(2),'fill-opacity':f.dust.o*.75,visibility:'visible'});}else set(N.dust,{visibility:'hidden'});
  [[N.you,N.r0,N.legL0,N.legR0],[N.opponent,N.r1,N.legL1,N.legR1]].forEach(([el,r,legL,legR],p)=>{const s=f.players[p];const P=map(s.x,s.y-s.lift*.15,s.lift);const prepSink=(s.prep||0)*.55;set(el,{transform:`translate(${P.x} ${P.y+prepSink}) rotate(${s.lean}) scale(${P.s})`});
   const px=s.pivotX||0,py=s.pivotY||-2.2;set(r,{transform:`translate(${px} ${py}) rotate(${s.angle-s.lean}) scale(${Math.max(.7,s.len/8)})`});
   const stride=s.stride||0,spread=1.2+Math.abs(stride)*1.1,bob=Math.abs(stride)*.9;
   set(legL,{d:`M-1.2 1.2 L${(-2.8-stride*1.8).toFixed(2)} ${(5.4-bob).toFixed(2)}`});set(legR,{d:`M1.1 1.2 L${(2.7+stride*1.8).toFixed(2)} ${(5.4-bob).toFixed(2)}`});
   if(s.prep){set(legL,{d:`M-1.5 1.2 L${(-2.4-spread).toFixed(2)} 5.0`});set(legR,{d:`M1.4 1.2 L${(2.3+spread).toFixed(2)} 5.0`});}});
  // Depth sort: far player → ball (if far) → net → near player → ball (if near).
  const svg=N.ball?.ownerSVGElement;const net=svg?.querySelector('.court-net-3d');
  const ballEl=N.ballGroup||N.ball;
  if(svg&&net&&N.you&&N.opponent&&ballEl){
    const parent=net.parentNode;
    parent.appendChild(N.opponent);
    if(f.ball.y<78) parent.appendChild(ballEl);
    parent.appendChild(net);
    parent.appendChild(N.you);
    if(f.ball.y>=78) parent.appendChild(ballEl);
    if(N.shadow) parent.insertBefore(N.shadow,ballEl);
    if(N.trail) parent.insertBefore(N.trail,ballEl);
    if(N.impact) parent.insertBefore(N.impact,ballEl);
    if(N.dust) parent.insertBefore(N.dust,ballEl);
  }
 }
 finish(token=this.token){if(!this.active||token!==this.token)return;this.active=false;if(this.frame)cancelAnimationFrame(this.frame);this.frame=0;if(this.nodes.ballGroup)this.nodes.ballGroup.setAttribute('opacity','0');else this.nodes.ball?.setAttribute('opacity','0');this.nodes.trail?.setAttribute('d','');const cb=this.onFinish;this.onFinish=null;cb?.();}
}
