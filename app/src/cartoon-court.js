/**
 * Court « Cartoon dynamique » (vue 3D de l'écran Match).
 *
 * Dessin seulement : ce module reçoit la chronologie d'un point déjà joué (buildTimeline) et la met en image.
 * Il ne tire aucun hasard de jeu, ne lit ni n'écrit la sauvegarde, ne change ni score ni vainqueur.
 * Sans canvas disponible, `mount` renvoie false et l'écran garde le court SVG d'origine.
 */
const K=1.75;                       // taille des personnages par rapport au court (en mètres)
const LEAD=.78;                     // lancer de balle avant le service (s)
const PER_STROKE=.76,STRETCH_MAX=1.55; // un échange trop rapide pour être lu est un peu ralenti
const OUTRO=.55,OUTRO_CLOSE=1.5;    // réaction après le point, sans et avec gros plan
const G=9.8,INK='#1b1640';

const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lp=(a,b,u)=>a+(b-a)*u,sm=u=>{u=cl(u,0,1);return u*u*(3-2*u);};
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sub=(a,b)=>add(a,b,-1),mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>mul(a,1/(len(a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,u)=>[lp(a[0],b[0],u),lp(a[1],b[1],u),lp(a[2],b[2],u)];

/* ---------- du court logique (0-100 × 0-160) aux mètres ---------- */
export const courtX=x=>(x-50)*.13715;
export const courtZ=y=>{const d=y-80,a=Math.abs(d);return Math.sign(d)*(a<=20?a*.32:6.4+(a-20)*.1371);};

/** Gros plan : points décisifs, et vos plus beaux coups (un sur trois en match complet). */
export function wantsCloseUp(last,{highlightsOnly=true}={}){
 if(!last||(last.winner!==0&&last.winner!==1))return false;
 if(['BREAK !','SET !','MATCH !','JEU, SET ET MATCH !'].includes(last.label))return true;
 return last.winner===0&&['ace','winner','rally-winner'].includes(last.kind)&&(highlightsOnly||Number(last.pointNo||last.shots||0)%3===0);
}

/* ---------- mise en scène d'un point ---------- */
const facing=(p,m)=>{const y=p?Math.PI:0;return {f:[Math.sin(y),0,-Math.cos(y)],r:[Math.cos(y)*m,0,Math.sin(y)*m]};};
function bodyAt(h,m){const o=facing(h.p,m[h.p]),s=h.k==='b'?-1:1,rr=h.k==='s'?.2:.8,ff=h.k==='s'?.35:.4;return [h.x-o.r[0]*rr*s*K-o.f[0]*ff*K,h.z-o.f[2]*ff*K];}

/**
 * Traduit la chronologie du jeu en scène : frappes, rebonds, fin et déplacements, en mètres et en secondes.
 * `toTimeline(u)` rend l'instant correspondant du jeu : sons et score restent calés sur la même chronologie.
 */
export function buildScene(tl,{hands=[],winner=null,closeUp=false,still=false}={}){
 const {seq,times,hits}=tl,t0=times[0],strokes=Math.max(1,hits.length),span=times.at(-1)-t0;
 const stretch=cl(PER_STROKE*strokes/Math.max(.1,span),1,STRETCH_MAX),at=t=>LEAD+(t-t0)*stretch;
 const m=[0,1].map(p=>/gauch/i.test(hands[p]||'')?-1:1);
 const HIT=hits.map((h,j)=>{const q=seq[h.i],own=h.p?-1:1,right=h.side*own*m[h.p]>0;
  return {t:at(h.t),p:h.p,x:courtX(q.x),z:courtZ(q.y),h:j===0?2.62:h.stroke==='volley'?1.15:.92+(j%3)*.09,k:j===0?'s':right?'f':'b'};});
 const end=seq.at(-1),net=end.role==='net',out=end.role==='miss';
 const BO=HIT.map((h,j)=>{const i=hits[j].i+1,b=seq[i];if(b?.role!=='bounce')return null;
  let x=cl(courtX(b.x),-3.95,3.95),z=courtZ(b.y);
  if(j===HIT.length-1&&out)z=Math.sign(z)*12.75; // une faute tombe vraiment derrière la ligne
  return {t:at(times[i]),x,z};});
 const lastB=BO.at(-1),END={t:at(times.at(-1)),x:courtX(end.x),z:courtZ(end.y),net,out};
 if(net){END.z=HIT.at(-1).p?-.14:.14;END.h=.62;}
 else{const s=Math.sign(END.z)||1;END.h=1.1;END.z=s*Math.max(Math.abs(END.z)+1.2,lastB?Math.abs(lastB.z)+2.4:0);}
 const outro=still?0:closeUp?OUTRO_CLOSE:OUTRO,total=END.t+.18*stretch+outro;

 // Déplacements : [instant, x, z]
 const MV=[0,1].map(p=>{
  const own=HIT.filter(h=>h.p===p),start=tl.initial[p],k=[[0,courtX(start.x),courtZ(start.y)]],home=p?-12.9:Math.max(8.4,courtZ(tl.initial[0].y));
  own.forEach(h=>{const b=bodyAt(h,m),i=HIT.indexOf(h),n=HIT[i+1],prev=k.at(-1);
   if(h.k==='s')k[0]=[0,...b];
   else if(h.t-.1>prev[0])k.push([h.t-.1,...b]);
   k.push([h.t+.15,...k.at(-1).slice(1)]);
   if(n){const nx=own[own.indexOf(h)+1],to=nx?bodyAt(nx,m):null,R=[-h.x*.12,home],t=n.t+.04;
    if(to){const lim=6.4*Math.max(.1,nx.t-.1-t),d=Math.hypot(to[0]-R[0],to[1]-R[1]);if(d>lim){R[0]=lp(to[0],R[0],lim/d);R[1]=lp(to[1],R[1],lim/d);}}
    if(t>k.at(-1)[0])k.push([t,...R],[t+.08,...R]);}
  });
  if(!END.net&&HIT.at(-1).p!==p){ // le joueur battu part vers la balle sans l'atteindre
   const c=k.at(-1),from=Math.max(c[0],HIT.at(-1).t+.12),d=Math.hypot(END.x-c[1],END.z-c[2]),go=Math.min(Math.max(0,d-2.1),5.6*Math.max(0,END.t-from))*(out?.35:1),u=d?go/d:0;
   k.push([from,c[1],c[2]],[END.t+.05,lp(c[1],END.x,u),cl(lp(c[2],END.z,u),-15.4,15.4)]);}
  return k;});
 const S={HIT,BO,END,MV,m,total,stretch,winner,closeUp,still,tCel:END.t+.14,tClose:closeUp?END.t+.42:Infinity,
  toTimeline:u=>cl(t0+(u-LEAD)/stretch,0,tl.total),fromTimeline:t=>cl(at(t),0,total)};
 const n=Math.ceil(total*120)+2;
 S.PH=[0,1].map(p=>{const a=new Float32Array(n);for(let i=1;i<n;i++)a[i]=a[i-1]+len(sub(posAt(S,p,i/120),posAt(S,p,(i-1)/120)));return a;});
 return S;
}
export function posAt(S,p,u){const k=S.MV[p];if(u<=k[0][0])return [k[0][1],0,k[0][2]];
 for(let i=1;i<k.length;i++)if(u<=k[i][0]){const a=sm((u-k[i-1][0])/((k[i][0]-k[i-1][0])||1));return [lp(k[i-1][1],k[i][1],a),0,lp(k[i-1][2],k[i][2],a)];}
 return [k.at(-1)[1],0,k.at(-1)[2]];}
/** Position de la balle ; null avant le lancer. Elle franchit le filet, sauf si le point finit dedans. */
export function ballAt(S,u){
 const h0=S.HIT[0];
 if(S.still)return null;
 if(u<h0.t){const T=.66,a=u-(h0.t-T);if(a<0)return null;const v=((h0.h-1.35)*K+G/2*T*T)/T;return [h0.x-.35*(1-a/T),1.35*K+v*a-G/2*a*a,h0.z-.1];}
 for(let i=0;i<S.HIT.length;i++){
  const h=S.HIT[i],b=S.BO[i],n=S.HIT[i+1]||S.END,hy=h.h*K,ny=S.HIT[i+1]?n.h*K:S.END.h;
  if(!b){if(u<n.t){const d=n.t-h.t,s=(u-h.t)/d;return [lp(h.x,n.x,s),lp(hy,ny,s)+Math.min(2.2,G/2*d*d)*s*(1-s),lp(h.z,n.z,s)];}continue;}
  if(u<b.t){const d=b.t-h.t,s=(u-h.t)/d,sn=cl(-h.z/((b.z-h.z)||1),.05,.95);
   const A=Math.max(Math.min(13,G/2*d*d),(1.5-lp(hy,.08,sn))/(sn*(1-sn)));
   return [lp(h.x,b.x,s),Math.max(.08,lp(hy,.08,s)+A*s*(1-s)),lp(h.z,b.z,s)];}
  if(u<n.t){const d=n.t-b.t,s=(u-b.t)/d,A=cl(G/2*d*d,ny*.8,9);return [lp(b.x,n.x,s),lp(.08,ny,s)+A*s*(1-s),lp(b.z,n.z,s)];}
 }
 const a=u-S.END.t,E=S.END,dz=Math.sign(E.z)*(1-Math.exp(-a*2.5))*(E.net?.5:1.5);
 return [E.x,Math.max(.1,E.h-4.9*a*a)+(a>.35&&a<.75?Math.sin((a-.35)/.4*Math.PI)*.22:0),E.z+dz];
}

/* ---------- gestes : [instant, main, tamis, rotation du buste, main libre] ---------- */
const RDY=[[.22,1.02,.38],[.02,1.22,.78],0,[-.1,1.1,.5]];
const FH=[[-.55,...RDY],[-.3,[.5,1.2,-.3],[.62,1.68,-.6],-1,[.2,1.25,.4]],[-.11,[.62,.86,-.25],[.85,.72,-.7],-.8,[-.3,1.2,.45]],[0,[.36,.98,.36],null,.1,[-.45,1.15,.2]],[.14,[.08,1.32,.6],[-.2,1.68,.72],.6,[-.4,1.1,.05]],[.3,[-.3,1.5,.22],[-.62,1.5,-.12],.95,[-.35,1.2,.1]],[.58,...RDY]];
const BH=[[-.55,...RDY],[-.3,[-.35,1.08,-.05],[-.72,1.35,-.35],1.05,1],[-.11,[-.42,.82,-.05],[-.82,.7,-.4],.9,1],[0,[-.38,.95,.42],null,.1,1],[.14,[.05,1.25,.62],[.35,1.6,.66],-.4,1],[.3,[.32,1.5,.25],[.55,1.65,-.15],-.8,1],[.58,...RDY]];
const SV=[[-.78,[.15,1.05,.4],[.1,1.2,.88],-.3,[-.05,1.1,.45]],[-.54,[.42,1.05,-.2],[.62,.95,-.65],-.9,[-.2,1.75,.35]],[-.28,[.45,1.55,-.22],[.32,2,-.35],-1.1,[-.22,2.02,.3]],[-.12,[.38,1.72,-.1],[.42,1.28,-.32],-.7,[-.3,1.6,.3]],[0,[.2,2.17,.3],null,.3,[-.25,1.15,.25]],[.13,[0,1.5,.62],[-.2,1.08,.85],.7,[-.2,1.05,.2]],[.32,[-.36,.92,.3],[-.62,.6,.02],.9,[-.1,1.1,.1]],[.66,...RDY]];
function herm(k,u,j){let i=0;while(i<k.length-2&&u>k[i+1][0])i++;const a=k[i],b=k[i+1],h=b[0]-a[0],t=cl((u-a[0])/h,0,1),pa=k[i-1]||a,pb=k[i+2]||b;
 const ev=(A,B,PA,PB)=>{const ma=(B-PA)/((b[0]-pa[0])||h)*h,mb=(PB-A)/((pb[0]-a[0])||h)*h,t2=t*t,t3=t2*t;return A*(2*t3-3*t2+1)+ma*(t3-2*t2+t)+B*(-2*t3+3*t2)+mb*(t3-t2);};
 return typeof a[j]==='number'?ev(a[j],b[j],pa[j],pb[j]):a[j].map((v,q)=>ev(v,b[j][q],pa[j][q],pb[j][q]));}
function ik(a,b,l1,l2,bend){let d=sub(b,a),L=len(d);const mx=(l1+l2)*.995;if(L>mx){b=add(a,nrm(d),mx);d=sub(b,a);L=mx;}
 const x=(l1*l1-l2*l2+L*L)/(2*L||1),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=nrm(d);return [add(add(a,n,x),nrm(sub(bend,mul(n,dot(bend,n)))),h),b];}

function pose(S,p,u){
 const P=posAt(S,p,u),v=mul(sub(posAt(S,p,u+.02),posAt(S,p,u-.02)),25),sp=len(v),run=cl(sp/4,0,1),o=facing(p,S.m[p]);
 const h=S.still?null:S.HIT.find(h=>h.p===p&&(h.k==='s'?u>h.t-.78&&u<h.t+.66:u>h.t-.55&&u<h.t+.58));
 let hand=RDY[0],rac=RDY[1],tw=0,off=RDY[3],jump=0,step=0;
 if(h){
  const T=(h.k==='s'?SV:h.k==='b'?BH:FH).map(k=>k.slice()),c=T.find(k=>k[0]===0),q=bodyAt(h,S.m),B=mul(sub([h.x,h.h*K,h.z],[q[0],0,q[1]]),1/K);
  c[2]=[dot(B,o.r),B[1],dot(B,o.f)];T.forEach(k=>{if(k[4]===1)k[4]=add(k[1],nrm(sub(k[2],k[1])),.12);}); // le tamis passe exactement par la balle
  const w=u-h.t;hand=herm(T,w,1);rac=herm(T,w,2);tw=herm(T,w,3);off=herm(T,w,4);step=Math.exp(-((w/.22)**2));
  if(h.k==='s')jump=.16*Math.exp(-((w/.12)**2));else if(h===S.HIT.at(-1)&&!S.END.net)jump=.13*Math.exp(-((w/.11)**2));
 }
 let slump=0,cel=0;const a=u-S.tCel;
 if(!S.still&&a>0&&S.winner===p){const big=S.closeUp?1:.72;cel=sm(a/.32)*big;const pu=Math.sin(a*11)*.09;hand=mix(hand,[.38,1.88+pu,.14],cel);rac=mix(rac,[.5,2.35+pu,.05],cel);off=mix(off,[-.4,1.42+pu*1.4,.3],cel);tw*=1-cel;jump+=.12*Math.max(0,Math.sin(a*11))*cel;}
 if(!S.still&&a>.1&&S.winner===1-p){slump=sm((a-.1)/.45);hand=mix(hand,[.32,.85,.12],slump);rac=mix(rac,[.42,.36,.2],slump);off=mix(off,[-.3,.92,.1],slump);}
 const lean=cl(dot(v,o.r)/6,-1,1)*.16,leanf=.1+cl(dot(v,o.f)/8,-1,1)*.1-cel*.08+slump*.12,idle=Math.sin(u*9+p)*.012*(1-run),hipY=.9-.05*run-.05*step+idle+cel*.05;
 const L=([r,y,f])=>[P[0]+(o.r[0]*r+o.f[0]*f)*K,(y+jump)*K,P[2]+(o.r[2]*r+o.f[2]*f)*K];
 const hip=[lean*.2,hipY,0],ch=[lean,hipY+.52,leanf],c=Math.cos(tw),s=Math.sin(tw),c2=Math.cos(tw*.4),s2=Math.sin(tw*.4);
 const shR=[ch[0]+.2*c,ch[1],ch[2]+.2*s],shL=[ch[0]-.2*c,ch[1],ch[2]-.2*s],hR=[hip[0]+.11*c2,hip[1],.11*s2],hL=[hip[0]-.11*c2,hip[1],-.11*s2],hd=[ch[0]*1.25,ch[1]+.29-.05*slump,ch[2]*1.25+.03+slump*.08];
 const ph=S.PH[p][cl(Math.round(u*120),0,S.PH[p].length-1)]/K*4.6,dir=sp>.05?[dot(v,o.r)/sp,dot(v,o.f)/sp]:[0,1],A=.42*run;
 const [R0,L0]=[1,-1].map((q,i)=>{const f=ph+(i?Math.PI:0),k=A*Math.cos(f),lift=Math.max(0,-Math.sin(f))*.3*run,st=step*(q<0?.3:-.22)*(h&&h.k==='b'?-1:1);
  const w=ik(L(q>0?hR:hL),L([hip[0]*.2+q*(.2-.07*run+.06*step)+dir[0]*k,.1+lift,dir[1]*k+st]),.46*K,.46*K,add(o.f,o.r,q*.25));
  return {knee:w[0],ft:w[1],toe:add(w[1],[o.f[0]*.2*K,-.05*K,o.f[2]*.2*K])};});
 const arm=(sh,t,q)=>ik(L(sh),L(t),.3*K,.29*K,add([0,-1,0],o.r,q*.5)),R=arm(shR,hand,1),Lf=arm(shL,off,-1),rd=nrm(sub(L(rac),R[1]));
 return {P,o,p,cel,slump,sR:L(shR),sL:L(shL),hR:L(hR),hL:L(hL),hd:L(hd),nk:L([ch[0]*1.05,ch[1]+.06,ch[2]]),eR:R[0],aR:R[1],eL:Lf[0],aL:Lf[1],
  kR:R0.knee,fR:R0.ft,tR:R0.toe,kL:L0.knee,fL:L0.ft,tL:L0.toe,rh:add(R[1],rd,.52*K),rd,gr:add(R[1],rd,-.08*K),thr:add(R[1],rd,.33*K)};
}
/** Écart entre le centre du tamis et la balle à une frappe (m) : sert aux tests. */
export function racketGap(S,i){const h=S.HIT[i],J=pose(S,h.p,h.t),b=ballAt(S,h.t);return Math.max(0,len(sub(J.rh,b))-.175*K);}

/* ---------- couleurs ---------- */
const LOOK=[{sk:'#ffc79a',sh:'#c8f13a',so:'#2447d8',hr:'#7a3b12',hd:'#ffffff',ac:'#ff5a36'},{sk:'#e39a66',sh:'#ff4f6d',so:'#5a21b5',hr:'#22150e',hd:'#ffd93b',ac:'#ffd93b'}];
const STANDS={a:'#5b3fd6',b:'#6d50ea',c:'#4a30bd',w:'#ff5a7a',w2:'#e8436a',sky:['#37b7ff','#9be4ff']};
export const SURFACES={
 clay:{...STANDS,court:'#ff9d3b',band:'#ffab52',apron:'#2fae5f',puff:'#ffe1bd'},
 hard:{...STANDS,court:'#2f8bff',band:'#469aff',apron:'#16b39a',puff:'#ffffff'},
 grass:{...STANDS,court:'#58c944',band:'#6bd957',apron:'#1f8a4c',puff:'#eaffd0'},
 indoor:{a:'#3a2a8c',b:'#46349f',c:'#2f2175',w:'#ff8a3d',w2:'#e8722a',sky:['#241a5e','#3b2c8a'],court:'#1fb5c9',band:'#35c4d6',apron:'#4b3bb0',puff:'#ffffff'}
};
const CROWD=['#ff5a7a','#ffd93b','#35d0ff','#7cf05a','#ff9d3b','#c77bff','#ffffff'],SKIN=['#e7b48f','#8a5a3a','#f1cba8','#c98d62'];
const shades=new Map();
function shade(c,k){const key=c+k;let r=shades.get(key);if(!r){const n=parseInt(c.slice(1),16),f=v=>Math.round(cl(k>0?v+(255-v)*k:v*(1+k),0,255));r=`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`;shades.set(key,r);}return r;}
const LINES=[[-5.485,11.885,5.485,11.885],[-5.485,-11.885,5.485,-11.885],[-5.485,-11.885,-5.485,11.885],[5.485,-11.885,5.485,11.885],[-4.115,-11.885,-4.115,11.885],[4.115,-11.885,4.115,11.885],[-4.115,-6.4,4.115,-6.4],[-4.115,6.4,4.115,6.4],[0,-6.4,0,6.4],[0,11.885,0,11.6],[0,-11.885,0,-11.6]];
const PEOPLE=(()=>{let s=7;const r=()=>{s=s*16807%2147483647;return s/2147483647;},a=[];
 for(let e=-1;e<2;e+=2)for(let q=0;q<13;q++)for(let i=0;i<54;i++){if(r()<.9)a.push([(i-26.5)*.78+r()*.2,1.9+q*.72,e*(21+q*.95),r(),r()]);if(r()<.9)a.push([e*(13+q*.95),1.9+q*.72,(i-26.5)*.8,r(),r()]);}return a;})();

/** Tenue du joueur, stade et panneaux choisis : dessin seulement, aucun effet sur le point. */
const BASE=LOOK[0];let DECOR={joueur:BASE,stade:null,panneaux:[],id:''};
export function habiller({joueur={},stade=null,panneaux=[],id=''}={}){DECOR={joueur:{...BASE,...joueur},stade,panneaux,id:id+panneaux.map(p=>p.texte).join('|')};}
export class CartoonCourt{
 constructor(){this.canvas=null;this.g=null;this.key='';this.scene=null;this.bg=new Map();this.W=this.H=0;this.quality=2;this.cost=0;this.fadeFrom=null;this.surface='hard';this.fatigue=[100,100];
  this.reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;}
 /** Pose le court cartoon sur l'emplacement du court ; renvoie false si le téléphone ne sait pas le dessiner. */
 mount(svg){
  const host=svg?.parentElement;if(!host||typeof document==='undefined')return false;
  if(!this.canvas){const c=document.createElement('canvas');let g=null;try{g=c.getContext?.('2d');}catch{}if(!g?.setTransform||typeof g.roundRect==='undefined'&&typeof g.ellipse==='undefined')return false;
   c.className='cartoon-court';c.setAttribute('aria-hidden','true');this.canvas=c;this.g=g;
   if(typeof addEventListener==='function')addEventListener('resize',()=>{if(this.canvas.isConnected&&this.scene)this.draw(this.scene,this.u||0);});}
  if(!host.clientWidth||!host.clientHeight)return false;
  if(this.canvas.parentElement!==host)host.appendChild(this.canvas);
  host.classList.add('cartoon-on');return true;
 }
 unmount(){this.canvas?.parentElement?.classList.remove('cartoon-on');this.canvas?.remove();}
 /** Entre deux points : garde la dernière image ; au début d'un match, montre les joueurs en place. */
 rest(svg,key,surface,makeScene){if(!this.mount(svg))return false;key+=DECOR.id;if(this.key!==key){this.key=key;this.surface=surface;this.fadeFrom=null;this.draw(makeScene(),0);}else if(this.resize())this.draw(this.scene,this.u);return true;}
 begin(scene,{surface,fatigue}={}){this.surface=surface||'hard';this.fatigue=fatigue||[100,100];this.fadeFrom=null;
  if(this.scene&&this.W&&!this.reduced){const c=document.createElement('canvas');c.width=this.canvas.width;c.height=this.canvas.height;c.getContext('2d').drawImage(this.canvas,0,0);this.fadeFrom=c;}
  this.scene=scene;}
 resize(){const host=this.canvas.parentElement,W=host?.clientWidth||this.W,H=host?.clientHeight||this.H,d=Math.min(this.quality,Math.max(1,(typeof devicePixelRatio==='number'?devicePixelRatio:1)));
  if(W===this.W&&H===this.H&&d===this.dpr)return false;
  this.W=W;this.H=H;this.dpr=d;this.canvas.width=Math.round(W*d);this.canvas.height=Math.round(H*d);this.bg.clear();
  // En plein écran, le score et les boutons flottent sur le court : la feuille de style annonce la place qu'ils prennent (scroll-padding).
  const st=host&&typeof getComputedStyle==='function'?getComputedStyle(host):null,px=v=>Math.max(0,parseFloat(v)||0);this.top=px(st?.scrollPaddingTop);this.free=H-this.top-px(st?.scrollPaddingBottom);if(this.free<H*.3){this.top=0;this.free=H;}
  this.wide=this.fit();return true;}
 /** Cadre le court entier et les deux joueurs, quelle que soit la forme de l'écran. */
 fit(){const pts=[[-6,0,13],[6,0,13],[-5.6,0,-12],[5.6,0,-12],[0,3.45,-13.2],[0,0,14.7]];let best=null;
  for(let y=9;y<=22;y+=1){const cam=this.look([0,y,40],[0,.2,1],1);const q=pts.map(p=>this.pr(p,cam)),xs=Math.max(...q.map(a=>Math.abs(a.x))),y0=Math.min(...q.map(a=>a.y)),y1=Math.max(...q.map(a=>a.y));
   const foc=Math.min(this.W*.485/xs,this.free*.965/(y1-y0)),score=foc*(1+.012*y);if(!best||score>best.score)best={score,y,foc,cy:this.top+this.free*.5-foc*(y0+y1)/2};}
  const c=this.look([0,best.y,40],[0,.2,1],best.foc);c.cx=this.W/2;c.cy=best.cy;return c;}
 look(eye,tg,foc,roll=0){const f=nrm(sub(tg,eye));let r=nrm(cross(f,[0,1,0])),u=cross(r,f);if(roll){const c=Math.cos(roll),s=Math.sin(roll),r2=add(mul(r,c),u,s);u=add(mul(u,c),r,-s);r=r2;}return {eye,f,r,u,foc,cx:0,cy:0};}
 pr(p,c=this.cam){const v=sub(p,c.eye),z=dot(v,c.f),s=c.foc/Math.max(.05,z);return {x:c.cx+dot(v,c.r)*s,y:c.cy-dot(v,c.u)*s,s,z};}
 dep(p){return dot(sub(p,this.cam.eye),this.cam.f);}

 /* ----- pinceaux ----- */
 poly(pts,fill,st,lw){ // coupe ce qui passe derrière la caméra
  const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],za=this.dep(a),zb=this.dep(b);if(za>.5)o.push(a);if((za>.5)!==(zb>.5))o.push(mix(a,b,(.51-za)/(zb-za)));}
  if(o.length<3)return;const g=this.g;g.beginPath();o.forEach((p,i)=>{const q=this.pr(p);i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(st){g.strokeStyle=st;g.lineWidth=lw;g.stroke();}}
 cap(a,b,ra,rb,col){const A=this.pr(a),B=this.pr(b);if(A.z<.3||B.z<.3)return;const g=this.g,an=Math.atan2(B.y-A.y,B.x-A.x);g.fillStyle=col;g.beginPath();g.arc(A.x,A.y,ra*A.s*K,an+Math.PI/2,an-Math.PI/2);g.arc(B.x,B.y,rb*B.s*K,an-Math.PI/2,an+Math.PI/2);g.closePath();g.fill();}
 seg(a,b,w,col){const A=this.pr(a),B=this.pr(b);if(A.z<.3||B.z<.3)return;const g=this.g;g.strokeStyle=col;g.lineWidth=w*(A.s+B.s)/2*K;g.lineCap='round';g.beginPath();g.moveTo(A.x,A.y);g.lineTo(B.x,B.y);g.stroke();}
 dot(x,y,rx,ry,col){const g=this.g;g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,6.2832);g.fill();}
 word(s,x,y,sz,k,r,al,fill='#fff'){const g=this.g;g.save();g.translate(x,y);g.rotate(r);g.scale(k,k);g.globalAlpha=al;g.font=`${sz}px "Lilita One",Inter,system-ui,sans-serif`;g.textAlign='center';g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=sz*.24;g.strokeText(s,0,0);g.fillStyle=fill;g.fillText(s,0,0);g.restore();}

 /* ----- décor, dessiné une fois puis réutilisé ----- */
 backdrop(key,cam,cheer){
  const id=key+this.surface+DECOR.id;let c=this.bg.get(id);if(c)return c;
  const px=Math.round(this.W*.1),py=Math.round(this.H*.1);c=document.createElement('canvas');c.width=Math.round((this.W+2*px)*this.dpr);c.height=Math.round((this.H+2*py)*this.dpr);
  const g0=this.g,cam0=this.cam,C={...(SURFACES[this.surface]||SURFACES.hard),...DECOR.stade},g=this.g=c.getContext('2d');this.cam=cam;g.setTransform(this.dpr,0,0,this.dpr,px*this.dpr,py*this.dpr);
  const sky=g.createLinearGradient(0,0,0,this.H);sky.addColorStop(0,C.sky[0]);sky.addColorStop(1,C.sky[1]);g.fillStyle=sky;g.fillRect(-px,-py,this.W+2*px,this.H+2*py);
  for(const e of [-1,1])for(let r=13;r>=0;r--){const y=1.2+r*.72,z=e*(20.4+r*.95),x=e*(12.4+r*.95);
   if(e*cam.f[2]>.2)this.poly([[-27-r,y,z],[27+r,y,z],[27+r,y+.75,z],[-27-r,y+.75,z]],r%2?C.a:C.b);
   this.poly([[x,y,-21],[x,y,27],[x,y+.75,27],[x,y+.75,-21]],r%2?C.a:C.b);this.poly([[x,y+.72,-21],[x,y+.72,27],[x+e*.95,y+.72,27],[x+e*.95,y+.72,-21]],C.c);}
  for(const [x0,y0,z0,a,b] of PEOPLE){const q=this.pr([x0,y0+(cheer?Math.max(0,Math.sin(cheer*3.1+a*20))*.45:0),z0]);if(q.z<15||(!cheer&&key==='w'&&z0>0&&Math.abs(x0)<13)||q.x<-px-9||q.x>this.W+px+9||q.y<-py-9||q.y>this.H+py)continue;
   const s=q.s,col=CROWD[a*CROWD.length|0];this.dot(q.x,q.y,s*.27,s*.33,col);this.dot(q.x,q.y-s*.42,s*.17,s*.17,SKIN[b*4|0]);
   if(cheer&&b>.4){g.strokeStyle=col;g.lineWidth=s*.12;g.beginPath();g.moveTo(q.x-s*.2,q.y-s*.1);g.lineTo(q.x-s*.36,q.y-s*.85);g.moveTo(q.x+s*.2,q.y-s*.1);g.lineTo(q.x+s*.36,q.y-s*.85);g.stroke();}}
  for(const e of [-1,1]){if(e*cam.f[2]>.2){this.poly([[-12.4,0,e*20.3],[12.4,0,e*20.3],[12.4,1.7,e*20.3],[-12.4,1.7,e*20.3]],C.w);
    for(const X of [-7.2,7.2]){const q=this.pr([X,.6,e*20.3]),pub=DECOR.panneaux[X*e<0?0:1];if(pub){this.poly([[X-4.7,.12,e*20.29],[X+4.7,.12,e*20.29],[X+4.7,1.58,e*20.29],[X-4.7,1.58,e*20.29]],pub.fond,INK,Math.max(1,q.s*.09));const t=q.s*Math.min(1,14.5/Math.max(1,pub.texte.length));g.fillStyle=INK;g.font=`${t}px "Lilita One",Inter,system-ui,sans-serif`;g.textAlign='center';g.textBaseline='middle';const m=this.pr([X,.85,e*20.29]);g.fillText(pub.texte,m.x,m.y);g.textBaseline='alphabetic';continue;}g.fillStyle='#fff';g.font=`${q.s*.66}px "Lilita One",Inter,system-ui,sans-serif`;g.textAlign='center';g.fillText('WORLD TENNIS CAREER',q.x,q.y);}}
   this.poly([[e*12.3,0,-20.3],[e*12.3,0,27],[e*12.3,1.7,27],[e*12.3,1.7,-20.3]],C.w2);}
  const rect=(x,z,z2,col)=>this.poly([[-x,0,z],[x,0,z],[x,0,z2],[-x,0,z2]],col);rect(12.4,-20.3,34,C.apron);rect(5.485,-11.885,11.885,C.court);for(let i=0;i<8;i+=2)rect(5.485,-11.885+i*2.971,-11.885+(i+1)*2.971,C.band);
  for(const [x1,z1,x2,z2] of LINES){const d=nrm([x2-x1,0,z2-z1]),n=[d[2]*.065,0,-d[0]*.065],a=[x1,0,z1],b=[x2,0,z2];this.poly([add(a,n),add(b,n),add(b,n,-1),add(a,n,-1)],'#fff');}
  this.g=g0;this.cam=cam0;c.px=px;c.py=py;if(this.bg.size>5)this.bg.delete(this.bg.keys().next().value);this.bg.set(id,c);return c;
 }
 stamp(c){this.g.drawImage(c,-c.px,-c.py,this.W+2*c.px,this.H+2*c.py);}

 net(){const g=this.g,h=x=>.914+.156*(Math.abs(x)/6.4)**2,X=i=>lp(-6.4,6.4,i/16);g.lineWidth=Math.max(.5,this.H*.0014);g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();
  for(let i=0;i<=56;i++){const x=lp(-6.4,6.4,i/56),a=this.pr([x,.03,0]),b=this.pr([x,h(x),0]);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);}
  for(let j=1;j<6;j++)for(let i=0;i<=16;i++){const a=this.pr([X(i),h(X(i))*j/6,0]);i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y);}g.stroke();
  const a=[];for(let i=0;i<=16;i++)a.push([X(i),h(X(i))+.05,0]);for(let i=16;i>=0;i--)a.push([X(i),h(X(i))-.07,0]);this.poly(a,'#fff',INK,Math.max(1,this.H*.0034));for(const e of [-6.4,6.4])this.seg([e,0,0],[e,1.12,0],.07,INK);}

 player(J,tired,u){
  const g=this.g,c=J.p?LOOK[1]:DECOR.joueur,m=1.28,ol=.03,A=[],cam=this.cam;
  const limb=(a,b,ra,rb,col,z=0,ref)=>A.push([(ref??this.dep(mix(a,b,.5)))-z,()=>{this.cap(a,b,ra+ol,rb+ol,INK);this.cap(a,b,ra,rb,col);const l=add(mul(cam.r,-ra*.38*K),cam.u,ra*.15*K);this.cap(add(a,l),add(b,l,rb/ra),ra*.42,rb*.42,shade(col,.22));}]);
  for(const s of ['R','L']){const h=J['h'+s],k=J['k'+s],f=J['f'+s],sh=J['s'+s],e=J['e'+s],a=J['a'+s],md=(p,q)=>this.dep(mix(p,q,.5));
   limb(h,k,.082*m,.062*m,c.sk);limb(h,mix(h,k,.55),.104*m,.1*m,c.so,.004,md(h,k));limb(k,f,.06*m,.04*m,c.sk);limb(mix(k,f,.72),f,.045*m,.045*m,'#ffffff',.004,md(k,f));limb(f,J['t'+s],.068*m,.061*m,c.ac,.02,this.dep(f));
   limb(sh,e,.052*m,.042*m,c.sk);limb(sh,mix(sh,e,.55),.068*m,.066*m,c.sh,.004,md(sh,e));limb(e,a,.041*m,.032*m,c.sk);limb(mix(e,a,.8),a,.04*m,.04*m,c.hd,.004,md(e,a));limb(a,add(a,sub(a,e),.18),.042*m,.036*m,c.sk,.01);}
  A.push([this.dep(mix(J.nk,mix(J.hR,J.hL,.5),.5)),()=>{const q=[J.sL,J.sR,J.hR,J.hL].map(p=>this.pr(p)),r=.075*m*q[0].s*K,o=ol*q[0].s*K;const path=e=>{g.beginPath();q.forEach((a,i)=>i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.closePath();g.lineJoin='round';g.lineWidth=2*(r+e);};
   path(o);g.fillStyle=g.strokeStyle=INK;g.fill();g.stroke();path(0);const x0=Math.min(q[0].x,q[1].x)-r,x1=Math.max(q[0].x,q[1].x)+r,gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,shade(c.sh,.12));gr.addColorStop(.45,c.sh);gr.addColorStop(1,shade(c.sh,-.25));g.fillStyle=g.strokeStyle=gr;g.fill();g.stroke();
   this.cap(add(J.hR,[0,.02*K,0]),add(J.hL,[0,.02*K,0]),.1*m,.1*m,c.so);}]);
  limb(J.nk,J.hd,.05,.05,c.sk,-.01);
  A.push([this.dep(J.hd)-.06,()=>this.head(J,c,tired,u)],[this.dep(J.rh)-.05,()=>this.racket(J,c)]);
  A.sort((a,b)=>b[0]-a[0]).forEach(a=>a[1]());
 }
 head(J,c,tired,u){
  const g=this.g,h=this.pr(add(J.hd,[0,.1*K,0])),r=.2065*h.s*K,o=.03*h.s*K,front=dot(J.o.f,this.cam.f)<0;
  this.dot(h.x,h.y,r+o,r*1.08+o,INK);this.dot(h.x,h.y,r,r*1.1,front?c.sk:c.hr);g.save();g.beginPath();g.ellipse(h.x,h.y,r,r*1.1,0,0,7);g.clip();
  if(front){this.dot(h.x,h.y-r*.95,r*1.15,r*.72,c.hr);this.dot(h.x+r*.75,h.y+r*.3,r*.5,r*.9,'rgba(60,20,0,.13)');}else this.dot(h.x-r*.35,h.y-r*.4,r*.55,r*.4,shade(c.hr,.18));
  g.fillStyle=c.hd;g.fillRect(h.x-r*1.2,h.y-r*.56,r*2.4,r*.26);g.restore();
  if(c.couronne){g.beginPath();[[-.8,-.72],[-.72,-1.5],[-.34,-1.08],[0,-1.7],[.34,-1.08],[.72,-1.5],[.8,-.72]].forEach(([x,y],i)=>i?g.lineTo(h.x+x*r,h.y+y*r):g.moveTo(h.x+x*r,h.y+y*r));g.closePath();g.fillStyle='#ffd93b';g.fill();g.strokeStyle=INK;g.lineJoin='round';g.lineWidth=Math.max(1,r*.13);g.stroke();}
  if(front){const ex=dot(J.o.f,this.cam.r)*r*.75,mx=h.x+ex,my=h.y+r*.58;
   for(const s of [1,-1]){const x=h.x+ex+s*r*.4,y=h.y+r*.06;this.dot(x,y,r*.24,r*.3,'#fff');this.dot(x+ex*.1,y+r*.05,r*.13,r*.18,INK);this.dot(x-r*.04,y-r*.03,r*.05,r*.06,'#fff');}
   if(c.lunettes){g.fillStyle=INK;for(const s of [1,-1])g.fillRect(h.x+ex+s*r*.42-r*.32,h.y-r*.14,r*.64,r*.38);g.fillRect(h.x+ex-r*.2,h.y-r*.08,r*.4,r*.1);g.fillStyle='#fff';for(const s of [1,-1])g.fillRect(h.x+ex+s*r*.42-r*.22,h.y-r*.06,r*.18,r*.08);}
   if(J.cel>.4){g.fillStyle='#7a1020';g.beginPath();g.ellipse(mx,my,r*.3,r*.2,0,0,Math.PI);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(mx-r*.24,my,r*.48,r*.06);}
   else{g.strokeStyle=INK;g.lineWidth=r*.09;g.lineCap='round';g.beginPath();g.moveTo(mx-r*.2,my+J.slump*r*.08);g.quadraticCurveTo(mx,my-J.slump*r*.12,mx+r*.2,my+J.slump*r*.08);g.stroke();}}
  if(tired)for(const s of [-1,1]){const a=(u*.9+(s>0?.5:0))%1;g.globalAlpha=1-a;this.dot(h.x+s*r*(1.15+a*.5),h.y-r*.4+a*r*1.5,r*.13,r*.2,'#8fe3ff');g.globalAlpha=1;} // fatigue : gouttes de sueur
 }
 racket(J,c){
  const g=this.g,d=J.rd,n=nrm(cross(d,Math.abs(d[1])>.9?[0,0,1]:[0,1,0])),v=nrm(add(mul(n,.35),cross(d,n),.94)),R=Array.from({length:22},(_,i)=>{const a=i/22*6.2832;return this.pr(add(add(J.rh,d,Math.cos(a)*.175*K),v,Math.sin(a)*.135*K));});
  if(R[0].z<.3)return;const w=R[0].s*K,path=()=>{g.beginPath();R.forEach((a,i)=>i?g.lineTo(a.x,a.y):g.moveTo(a.x,a.y));g.closePath();};
  path();g.fillStyle='rgba(255,255,255,.25)';g.fill();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=.008*w;g.beginPath();for(const i of [2,4,6,8]){g.moveTo(R[i].x,R[i].y);g.lineTo(R[22-i].x,R[22-i].y);const b=R[(33-i)%22],a=R[i];g.moveTo(a.x,a.y);g.lineTo(R[11-i].x,R[11-i].y);if(b){g.moveTo(R[22-i].x,R[22-i].y);g.lineTo(R[11+i].x,R[11+i].y);}}g.stroke();
  for(const [lw,col] of [[.075,INK],[.034,c.rq||c.ac]]){path();g.strokeStyle=col;g.lineWidth=lw*w;g.stroke();}this.seg(J.gr,J.thr,.07,INK);this.seg(J.gr,J.thr,.034,'#20242c');}

 ball(S,u,b){
  const g=this.g,R=.17,q=[];for(let i=0;i<12;i++){const t=u-i*.013;if(t>S.HIT[0].t)q.push(this.pr(ballAt(S,t)));}
  const a=this.pr(b),r=Math.max(this.free*.0125,R*a.s);
  if(q.length>2&&u<S.END.t+.25){const nn=i=>{const A=q[Math.max(0,i-1)],C=q[Math.min(q.length-1,i+1)],d=Math.hypot(C.x-A.x,C.y-A.y)||1;return [-(C.y-A.y)/d,(C.x-A.x)/d];},w=i=>r*.95*(1-i/q.length);g.fillStyle='rgba(255,255,255,.75)';g.beginPath();
   q.forEach((p,i)=>{const n=nn(i);g.lineTo(p.x+n[0]*w(i),p.y+n[1]*w(i));});for(let i=q.length-1;i>=0;i--){const n=nn(i);g.lineTo(q[i].x-n[0]*w(i),q[i].y-n[1]*w(i));}g.fill();}
  const nx=this.pr(ballAt(S,u+.01)||b),mv=Math.hypot(nx.x-a.x,nx.y-a.y),sq=S.BO.find(e=>e&&Math.abs(u-e.t)<.045);g.save();g.translate(a.x,a.y);
  if(sq){const k=.42*(1-Math.abs(u-sq.t)/.045);g.scale(1+k,1-k);}else if(mv>r*.12){g.rotate(Math.atan2(nx.y-a.y,nx.x-a.x));g.scale(1.22,.86);}
  this.dot(0,0,r*1.3,r*1.3,INK);this.dot(0,0,r,r,'#e4ff3a');this.dot(-r*.3,-r*.35,r*.28,r*.28,'#fff');g.restore();}
 puff(x,y,z,r,al,col){const q=this.pr([x,y,z]);if(q.z<.5)return;this.g.globalAlpha=al;this.dot(q.x,q.y,q.s*r,q.s*r,col);this.g.globalAlpha=1;}

 closeCam(S,J){const p=S.winner||0,s=p?-1:1,P=J[p].P,c=this.look([P[0]-2.4*s,2.7,P[2]-8.2*s],[P[0]+.2*s,2.35,P[2]],this.H*1.2,-.04*s);c.cx=this.W/2;c.cy=this.H*.5;return c;}

 draw(S,u){
  const began=typeof performance!=='undefined'?performance.now():0;this.scene=S;this.u=u;this.resize();
  const g=this.g,{W,H,dpr}=this,C=SURFACES[this.surface]||SURFACES.hard,close=u>=S.tClose,J=[pose(S,0,u),pose(S,1,u)],b=ballAt(S,u),last=S.HIT.at(-1),strong=!S.END.net&&!S.END.out;
  g.setTransform(dpr,0,0,dpr,0,0);g.globalAlpha=1;g.save();
  if(close){this.cam=this.closeCam(S,J);if(!S.cc)S.cc=this.closeCam(S,[pose(S,0,S.tClose),pose(S,1,S.tClose)]);this.cam=S.cc;const beat=S.winner===0&&!this.reduced?1+Math.floor((u-S.tClose)*7)%2:S.winner===0?1:0;S.id??=`c${this.serial=(this.serial||0)+1}`;this.stamp(this.backdrop(S.id+beat,this.cam,beat));}
  else{this.cam=this.wide;
   if(!this.reduced&&!S.still){ // la caméra suit doucement la balle et tremble à la frappe
    let x=0,n=0;for(let i=-14;i<=14;i+=2){const q=ballAt(S,Math.max(S.HIT[0].t,u+i*.05));x+=q[0];n++;}
    const z=1+.045*sm((u-last.t+.25)/.35)*(1-sm((u-S.END.t)/.4));let sh=0;for(const h of S.HIT){const a=(u-h.t)/.2;if(a>=0&&a<1)sh+=(1-a)*(h===last&&strong?.011:.003)*H;}
    g.translate(W/2-x/n*W*.011+Math.sin(u*90)*sh,H*.4+Math.cos(u*77)*sh);g.scale(z,z);g.translate(-W/2,-H*.4);}
   this.stamp(this.backdrop('w',this.wide,0));}
  for(const j of J){const q=this.pr([j.P[0],.01,j.P[2]]);this.dot(q.x,q.y,q.s*.8,q.s*.28,'rgba(40,14,60,.32)');}
  if(b&&!close){const q=this.pr([b[0],.01,b[2]]);g.globalAlpha=.42*cl(1.2-b[1]*.12,.3,1);this.dot(q.x,q.y,Math.max(3,q.s*.22),Math.max(1.6,q.s*.09),'#33104a');g.globalAlpha=1;}
  if(!close&&!S.still){
   for(const e of S.BO){const a=e?(u-e.t)/.42:-1;if(a>=0&&a<1)for(let i=0;i<9;i++){const an=i*.698+e.t,r=.25+a*1.1;this.puff(e.x+Math.cos(an)*r,.1+Math.sin(a*3.1)*.35,e.z+Math.sin(an)*r,.2*(1-a*.6),1-a,C.puff);}}
   J.forEach((j,p)=>{const n=Math.floor(u/.09);for(let k=0;k<4;k++){const t=(n-k)*.09,a=(u-t)/.4;if(t<=0||a>=1)continue;const o=posAt(S,p,t);if(len(sub(posAt(S,p,t+.03),o))>.072)this.puff(o[0],.12+a*.3,o[2],.14+a*.22,.7*(1-a),C.puff);}});}
  const L=[[this.dep(J[0].P),()=>this.player(J[0],this.fatigue[0]<55,u)],[this.dep(J[1].P),()=>this.player(J[1],this.fatigue[1]<55,u)],[this.dep([0,0,0]),()=>this.net()]];
  if(b&&!close)L.push([this.dep(b)-.6,()=>this.ball(S,u,b)]);L.sort((a,c)=>c[0]-a[0]).forEach(a=>a[1]());
  if(!close&&!S.still)this.effects(S,u,last,strong);
  g.restore();
  if(close&&S.winner===0&&!this.reduced)this.confetti(u-S.tClose);
  if(this.fadeFrom){const a=1-u/.2;if(a<=0)this.fadeFrom=null;else{g.globalAlpha=a;g.drawImage(this.fadeFrom,0,0,W,H);g.globalAlpha=1;}}
  // Téléphone lent : on baisse la finesse de l'image plutôt que la fluidité.
  if(began&&!S.still){this.cost=this.cost*.92+(performance.now()-began)*.08;if(this.cost>13&&this.quality>1){this.quality-=.5;this.cost=0;}}
 }
 effects(S,u,last,strong){
  const g=this.g,{W,H}=this;
  S.HIT.forEach((h,i)=>{const a=(u-h.t)/.28,big=h===last&&strong;
   if(a>=0&&a<1){const q=this.pr([h.x,h.h*K,h.z]),R=q.s*(big?2.3:1.1)*sm(a*3)*(1-a*.3);g.globalAlpha=1-a*a;g.beginPath();for(let k=0;k<20;k++){const r=k%2?R*.5:R,an=k*.31416+h.t;g.lineTo(q.x+Math.cos(an)*r,q.y+Math.sin(an)*r);}g.closePath();g.fillStyle='#ffd93b';g.strokeStyle='#ff5a36';g.lineWidth=H*.006;g.fill();g.stroke();g.globalAlpha=1;}
   const w=big?'BOUM !':h===last?'':i===0?'ZOU !':i%2===0?(i%4?'TOC !':'TAC !'):'';if(w){const q=this.pr([h.x,h.h*K+1.5,h.z]);if(h.p){q.x+=(q.x>W/2?-1:1)*W*.24;q.y+=H*.12;}this.bang(w,q,(u-h.t)/.7,big?.15:.095);}});
  // Le mot se place du côté libre, pour ne pas cacher l'adversaire.
  const far=this.pr(posAt(S,1,u)),side={x:far.x>W/2?W*.26:W*.74,y:this.pr([0,2.2,0]).y};
  if(S.END.net)this.bang('FILET !',side,(u-S.END.t)/.75,.12);
  else if(S.END.out){const e=S.BO.at(-1);if(e)this.bang('DEHORS !',side,(u-e.t)/.8,.12);}
 }
 bang(w,q,a,size){if(a<0||a>=1)return;const {W,H}=this,sz=Math.min(H*size,W*size*.8),half=sz*w.length*.36;
  this.word(w,cl(q.x,half+6,W-half-6),cl(q.y,sz*1.25,H*.9),sz,this.reduced?1:(1+.6*Math.exp(-a*9)*Math.cos(a*22))*(a<.06?Math.max(.01,a/.06):1),-.1,1-sm((a-.7)*3.3));}
 confetti(a){const g=this.g,{W,H}=this;for(let i=0;i<60;i++){const x=(i*167.3)%W+Math.sin(a*4+i)*H*.03,y=-H*.06-(i*53%100)/100*H*.5+a*H*.75*(.7+i%5*.12);if(y<-10||y>H)continue;g.save();g.translate(x,y);g.rotate(a*6+i);g.fillStyle=['#ffd93b','#ff5a7a','#35d0ff','#7cf05a','#fff'][i%5];g.fillRect(-H*.011,-H*.006,H*.022,H*.012);g.restore();}}
}
