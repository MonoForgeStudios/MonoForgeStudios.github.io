'use strict';
/* ---------- Звук и эффекты в повторе. Пока идёт игра, запоминаем каждую частицу, вспышку, разовый звук и громкость постоянных. В повторе всё это берётся по времени записи,
   поэтому взрыв можно остановить, прокрутить назад и посмотреть медленно. Чем медленнее повтор, тем ниже и тягучее звук ---------- */
const RXN=touch?12000:16000,RXF=16,RX={p:new Float32Array(RXN*RXF),i:0,n:0,S:[],V:{},cur:null,play:0,t:0,bk:null,ix:new Int32Array(PN)};
/* частица: время, место, скорость, цвет, размер, жизнь, тяжесть, рост, трение, плотность */
function rxPuff(i){const j=RX.i*RXF,A=RX.p,k=i*3,c=i*4;RX.i=(RX.i+1)%RXN;if(RX.n<RXN)RX.n++;A[j]=G.simT;A[j+1]=pt.p[k];A[j+2]=pt.p[k+1];A[j+3]=pt.p[k+2];A[j+4]=pt.v[k];A[j+5]=pt.v[k+1];A[j+6]=pt.v[k+2];A[j+7]=pt.c[c];A[j+8]=pt.c[c+1];A[j+9]=pt.c[c+2];A[j+10]=pt.s[i];A[j+11]=pt.l[i];A[j+12]=pt.g[i];A[j+13]=pt.r[i];A[j+14]=pt.b[i];A[j+15]=pt.a[i]}
/* где частица в момент t: полёт считается формулой, у тяжёлых с отскоком от земли */
function rxParts(t){const A=RX.p,I=RX.ix;let m=0;for(let q=1;q<=RX.n&&m<PN;q++){const k=(RX.i-q+RXN)%RXN,a=t-A[k*RXF];if(a>=0&&a<A[k*RXF+11])I[m++]=k}const wy=SC&&SC.wet?SC.wet.y:-1e9;
 for(let i=0;i<PN;i++){if(i>=m){pt.c[i*4+3]=0;continue}const j=I[m-1-i]*RXF,o=i*3,g=A[j+12],b=A[j+14],L=A[j+11];let a=t-A[j],x=A[j+1],y=A[j+2],z=A[j+3],vx=A[j+4],vy=A[j+5],vz=A[j+6],al=clamp((L-a)/L*1.4,0,1)*A[j+15];const age=a;
  if(g>2){for(let q=0;q<4;q++){const h=heightAt(x,z)+.02,D=vy*vy+2*g*(y-h);if(y<h-.3||D<0)break;const T_=(vy+Math.sqrt(D))/g;if(T_>=a||T_<.004)break;const e=Math.exp(-b*T_),s=b>.01?(1-e)/b:T_;x+=vx*s;z+=vz*s;y=h+.001;vx*=e*.6;vz*=e*.6;vy=(g*T_-vy)*.35;a-=T_;if(vy<.12){vy=0;a=0;break}}y+=vy*a-g*a*a/2}else if(b>.01){const f=-g/b;y+=f*a+(vy-f)*(1-Math.exp(-b*a))/b}else y+=vy*a-g*a*a/2;
  const s=b>.01?(1-Math.exp(-b*a))/b:a;x+=vx*s;z+=vz*s;if(g>2&&y<wy&&SC.wet.floor(x,z)<wy-.05)al=0;pt.p[o]=x;pt.p[o+1]=y;pt.p[o+2]=z;pt.c[i*4]=A[j+7];pt.c[i*4+1]=A[j+8];pt.c[i*4+2]=A[j+9];pt.c[i*4+3]=al;pt.s[i]=Math.max(0,A[j+10]+A[j+13]*age)}
 for(const a of['position','col','sz'])pg.attributes[a].needsUpdate=true}
/* огни взрывов, пожаров, метеоритов: список на каждый записанный кадр */
function rxGlow(n0){const r=RX.cur;if(!r)return;const n=GLW.n-n0;r.gn=n;if(!n)return;if(!r.gl||r.gl.length<n*7)r.gl=new Float32Array(Math.ceil(n/8)*56);for(let i=0;i<n;i++){const s=n0+i,k=i*7;for(let q=0;q<3;q++)r.gl[k+q]=GLW.p[s*3+q];for(let q=0;q<4;q++)r.gl[k+3+q]=GLW.c[s*4+q]}}
function rxGlowPlay(){const R=G.rep,p=R.p,q=R.q;if(!p||!p.gn)return;const l=q&&q.gn===p.gn?R.k:0;for(let i=0;i<p.gn&&GLW.n<GLW.cap;i++){const s=GLW.n++,k=i*7;/* тот же огонь или уже другой */let f=l;if(l){let d=0;for(let e=0;e<3;e++)d+=Math.abs(q.gl[k+e]-p.gl[k+e]);if(d>6)f=0}for(let e=0;e<3;e++)GLW.p[s*3+e]=f?lerp(p.gl[k+e],q.gl[k+e],f):p.gl[k+e];for(let e=0;e<4;e++)GLW.c[s*4+e]=f?lerp(p.gl[k+3+e],q.gl[k+3+e],f):p.gl[k+3+e]}}
/* ---------- Звук ---------- */
function rxPlay(k,i,n,v,r,pan,at,o){RX.S.push([G.simT+at*(G.ts||1),k,i,n,v,r,pan,o]);if(RX.S.length>1600)RX.S.splice(0,400)}
/* конец кадра: постоянные звуки, тряска и вспышка молнии ложатся в запись */
function rxEnd(o){const r=RX.cur;RX.cur=null;if(!r)return;r.o=o;r.sh=G.shake;r.fl=ENV.flash;const a=r.vs||(r.vs=[]);a.length=0;for(const id in RX.V){const q=RX.V[id];if(q[2]>.0005)a.push(id,q[0],q[1],q[2],q[3],q[4],q[5])}}
/* насколько ниже звук: чуть мягче, чем сама скорость, чтобы удары не ушли в неслышный бас */
const rxSlow=v=>Math.pow(v,.6);
function rxOpen(){RX.bk=[pt.p.slice(),pt.c.slice(),pt.s.slice(),ENV.flash];RX.t=G.rep.t}
function rxClose(){if(!RX.bk)return;pt.p.set(RX.bk[0]);pt.c.set(RX.bk[1]);pt.s.set(RX.bk[2]);ENV.flash=RX.bk[3];RX.bk=null;for(const a of['position','col','sz'])pg.attributes[a].needsUpdate=true;rxHush()}
function rxHush(){RX.play=1;try{for(const id in SND.V||{})vset(id,0,0,0,900,0,1,.06)}finally{RX.play=0}}
/* кадр повтора */
function rxTick(){const R=G.rep;ENV.flash=R.p&&R.p.fl||0;rxParts(R.t);R.sh=R.on&&!R.drag&&R.p?(R.p.sh||0)*.8:0;const on=R.on&&!R.drag,d=R.t-RX.t;if(on&&d>0&&d<.4){RX.play=1;try{const S=RX.S;let i=S.length-1;while(i>=0&&S[i][0]>RX.t-.6)i--;for(i++;i<S.length;i++){const q=S[i];if(q[0]>RX.t&&q[0]<=R.t)play(q[1],q[3],q[4],q[5],q[6],0,q[7],q[2])}}finally{RX.play=0}}RX.t=R.t}
function rxSounds(){const R=G.rep,r=R.p,on=G.play&&R.on&&!R.drag&&!!(r&&r.o),sl=rxSlow(R.sp);sounds({...(r&&r.o||{v:0,gas:0,power:0,crunch:0,scrape:0,skid:0,hyd:0}),on,ts:R.sp,sl,...(on?0:{crunch:0,scrape:0,skid:0,hyd:0,grind:false,crowd:0,air:true,v:0})});if(!SND.V)return;const seen={};RX.play=1;try{if(on&&r.vs)for(let i=0;i<r.vs.length;i+=7){const a=r.vs;seen[a[i]]=1;vset(a[i],a[i+1],a[i+2],a[i+3],a[i+4]*Math.max(.5,sl),a[i+5],a[i+6],.06)}for(const id in SND.V)if(!seen[id])vset(id,0,0,0,900,0,1,.08)}finally{RX.play=0}}
