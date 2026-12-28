'use strict';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('icedrift-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('icedrift-'+k,JSON.stringify(v))}catch{}}};
let touch=matchMedia('(pointer:coarse)').matches;
const SAVE=Object.assign({stars:{},car:0,col:[0,0,0,0,0,0],best:{},mute:false},store.get('save',{}));const save=()=>store.set('save',SAVE);
const total=()=>Object.values(SAVE.stars).reduce((a,b)=>a+b,0),openL=i=>i===0||(SAVE.stars[i-1]||0)>0;
/* ---------- Графика ---------- */
let gl;try{gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('load').textContent=T?'Не удалось включить 3D-графику (WebGL) в этом браузере.':'Не загрузилась 3D-библиотека. Проверь интернет и обнови страницу.';throw e}
let ratio=Math.min(devicePixelRatio||1,touch?1.6:2);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.05;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;$('stage').append(gl.domElement);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.2,3200);
const hemi=new T.HemisphereLight('#fff','#fff',1),sun=new T.DirectionalLight('#fff',2);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:190});sun.shadow.normalBias=.05;sun.shadow.bias=-.0006;scene.add(hemi,sun,sun.target);
const spot=new T.SpotLight('#ffeccc',0,75,.5,.6,1.1);scene.add(spot,spot.target);
/* снег в воздухе */
const snow=(()=>{const n=touch?700:1300,p=new Float32Array(n*3);for(let i=0;i<p.length;i++)p[i]=Math.random()*44;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},c:{value:new T.Vector3()},k:{value:1}},vertexShader:'uniform float t,k;uniform vec3 c;varying float a;void main(){vec3 p=position+vec3(sin(t*.7+position.y)*.6+t,-t*(1.8+fract(position.x)),cos(t*.5+position.x)*.6);p=mod(p-c,44.)-22.+c;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(k*.075/-v.z,k*.02);a=smoothstep(22.,12.,-v.z)*smoothstep(1.,3.,-v.z);}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(1.,1.,1.,a*.8*smoothstep(.5,.2,d));}'});const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);return m})();
/* частицы */
const PN=touch?800:1200,pt={i:0,p:new Float32Array(PN*3),v:new Float32Array(PN*3),c:new Float32Array(PN*3),s:new Float32Array(PN),l:new Float32Array(PN),m:new Float32Array(PN).fill(1),g:new Float32Array(PN),a:new Float32Array(PN),gr:new Float32Array(PN)},pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pt.p,3));pg.setAttribute('col',new T.BufferAttribute(pt.c,3));pg.setAttribute('sz',new T.BufferAttribute(pt.s,1));pg.setAttribute('al',new T.BufferAttribute(pt.a,1));
const pmt=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{k:{value:1}},vertexShader:'attribute vec3 col;attribute float sz,al;uniform float k;varying vec4 c;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=al>0.?min(k*sz/-v.z,k*.3):0.;c=vec4(col,al*smoothstep(2.4,7.,-v.z));vec4 q=projectionMatrix*vec4(v.xy,min(v.z+sz*.9,-.3),1.);gl_Position.z=q.z/q.w*gl_Position.w;}',fragmentShader:'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5||c.a<=0.)discard;gl_FragColor=vec4(c.rgb,c.a*smoothstep(.5,.12,d));}'});{const o=new T.Points(pg,pmt);o.frustumCulled=false;o.renderOrder=3;scene.add(o)}
const hx={},rgb=h=>hx[h]||(hx[h]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255));
function puff(x,y,z,n,cols,sp,size,life,o={}){for(let q=0;q<n;q++){const i=pt.i=(pt.i+1)%PN,j=i*3,a=rnd(0,TAU),b=rnd(-1,1),c=Math.sqrt(1-b*b),v=sp*rnd(.3,1);pt.c.set(rgb(pick(cols)),j);pt.p[j]=x;pt.p[j+1]=y;pt.p[j+2]=z;pt.v[j]=Math.cos(a)*c*v+(o.vx||0);pt.v[j+1]=b*v+(o.up??1);pt.v[j+2]=Math.sin(a)*c*v+(o.vz||0);pt.s[i]=size*rnd(.6,1.3);pt.l[i]=pt.m[i]=life*rnd(.6,1.2);pt.g[i]=o.g??6;pt.gr[i]=o.grow||0;pt.fa=o.al||1}}
const WH=['#ffffff','#e6efff','#cbdcf5'],FIRE=['#8ff4ff','#4fc3ff','#ffffff'],CONF=['#ff4a6a','#ffc23a','#5ad0ff','#7be08a','#ffffff'];
/* следы от шин */
const SK=touch?420:800,sk={i:0,p:new Float32Array(SK*12),c:new Float32Array(SK*16),last:[null,null]},sg=new T.BufferGeometry();{const ix=[];for(let i=0;i<SK;i++){const a=i*4;ix.push(a,a+1,a+2,a+1,a+3,a+2)}sg.setIndex(ix);sg.setAttribute('position',new T.BufferAttribute(sk.p,3));sg.setAttribute('color',new T.BufferAttribute(sk.c,4))}
const skm=new T.Mesh(sg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:2,polygonOffset:true,polygonOffsetFactor:-3}));skm.frustumCulled=false;skm.renderOrder=2;scene.add(skm);
function skid(w,x,y,z,rx,rz,a){const L=sk.last[w];if(L&&(x-L[0])**2+(z-L[2])**2<.16)return;const n=[x,y,z,rx,rz,a];if(L&&(x-L[0])**2+(z-L[2])**2<16){const i=sk.i=(sk.i+1)%SK,h=.12;sk.p.set([L[0]-L[3]*h,L[1],L[2]-L[4]*h,L[0]+L[3]*h,L[1],L[2]+L[4]*h,x-rx*h,y,z-rz*h,x+rx*h,y,z+rz*h],i*12);const [r,g,b]=G.skc;sk.c.set([r,g,b,L[5],r,g,b,L[5],r,g,b,a,r,g,b,a],i*16);sg.attributes.position.needsUpdate=sg.attributes.color.needsUpdate=true}sk.last[w]=n}

/* ---------- Состояние ---------- */
const G={state:'home',w:null,l:LEVELS[0],t:0,bots:[],fx:0,skc:[0,0,0],cd:0,orb:.6};
const P={};let me=null;const inp={steer:0,thr:0,brk:0,hb:0,nos:0};
const Q={},Q2={},Q3={};
const setLight=w=>{const g=w.g;scene.fog=new T.Fog(g.fog,g.night?40:70,g.night?430:620);scene.environment=w.env;hemi.color.set(g.hs);hemi.groundColor.set(g.hg);hemi.intensity=g.hi*.8;sun.color.set(g.sunc);sun.intensity=g.si;spot.intensity=g.night?170:0;G.skc=new T.Color(g.skid).toArray()};
function loadWorld(l){if(G.w&&G.w.l===l&&!G.used)return;if(G.w){scene.remove(G.w.G);G.w.free()}for(const b of G.bots){scene.remove(b.car.root);b.car.free()}G.bots=[];G.w=buildWorld(gl,l,touch);G.l=l;G.used=false;scene.add(G.w.G);setLight(G.w);sk.c.fill(0);sg.attributes.color.needsUpdate=true;sk.last=[null,null];pt.l.fill(0);stormOff()}
function setCar(ci){cargoOff();if(me){scene.remove(me.root);me.free()}me=makeCar(ci,CARS[ci].cols[SAVE.col[ci]],{num:7});scene.add(me.root)}
function placeMe(s,lat=0){const tr=G.w.tr,p=tr.pos(s,lat,Q2);Object.assign(P,{x:p.x,y:p.y,z:p.z,yaw:Math.atan2(p.tx,p.tz),vx:0,vz:0,vy:0,w:0,air:0,airT:0,hint:Math.floor(p.s/DS),s:p.s,lat,drift:0,beta:0,v:0,vf:0,pitch:0,roll:0,by:0,bp:0,br:0,spin:0,steer:0,boost:0,stuck:0,wall:0})}

/* ---------- Физика машины ---------- */
const GR=23,ACC=.6;/* ACC: общий множитель разгона */
function step(dt){const S=me.C.st,tr=G.w.tr,g=G.w.g,p=P;
 p.steer+=(inp.steer-p.steer)*(1-Math.exp(-11*dt));
 let fx=Math.sin(p.yaw),fz=Math.cos(p.yaw),vf=p.vx*fx+p.vz*fz,vl=p.vx*-fz+p.vz*fx,v=Math.hypot(p.vx,p.vz);
 const nos=inp.nos&&p.nitro>0&&v>3;if(nos)p.nitro=Math.max(0,p.nitro-.3*dt);p.nosOn=nos;p.boost=Math.max(0,p.boost-dt);
 const vm=S.v*(nos||p.boost?1.24:1),off=Math.abs(p.lat)>tr.W-.4;
 if(!p.air){
  let a=0;if(inp.thr&&!inp.brk)a=S.a*ACC*(1-(Math.max(0,vf)/vm)**2.2)*(nos||p.boost?1.75:1);if(vf>vm)a=-(vf-vm)*1.2;if(inp.brk)a=vf>1?-24:vf>-9?-9:0;if(!inp.thr&&!inp.brk)a-=clamp(vf,-3,3);if(off)a-=clamp(vf*.32,-7,7);
  if(vf>-.5&&v>1){let be=Math.atan2(vl,Math.max(.01,vf)),ab=Math.abs(be);
   if(inp.hb&&Math.abs(p.steer)>.15&&v>9)p.drift=1;else if(p.drift&&ab<.11&&!inp.hb)p.drift=0;else if(ab>.3)p.drift=1;
   const gr=(p.drift?(inp.hb?1.5:2.15):6.2)*S.g*g.grip;be*=Math.exp(-gr*dt);
   if(inp.hb)a-=5;let nv=Math.max(0,v+a*dt-(p.drift?ab*v*.17:ab*v*.4)*dt);const dir=p.yaw-be;/* вправо от курса */
   p.vx=Math.sin(dir)*nv;p.vz=Math.cos(dir)*nv;p.beta=be;
   const cap=Math.min(v/6.5,(p.drift?2.05:1.62)*S.g**.35-v*(p.drift?.0135:.0125));let tw=-p.steer*cap;
   if(p.drift&&ab>.75&&Math.sign(-tw)===Math.sign(-be))tw*=clamp(1.6-ab,0,1);
   if(Math.abs(inp.steer)<.12&&!inp.hb){const h=Math.atan2(Q.tx||fx,Q.tz||fz);tw+=clamp(angd(h-p.yaw),-.35,.35)*(p.drift?1.6:1.1)}
   p.w+=(tw-p.w)*(1-Math.exp(-(p.drift?5.2:8)*dt))}
  else{vf+=a*dt;vl*=Math.exp(-7*dt);p.vx=fx*vf-fz*vl;p.vz=fz*vf+fx*vl;p.beta=0;p.drift=0;p.w=-p.steer*clamp(vf/6.5,-1,1)*1.2}
 }else{p.w+=(-p.steer*.55-p.w)*(1-Math.exp(-2.500*dt));if(nos){p.vx+=fx*5*dt;p.vz+=fz*5*dt}}
 p.yaw+=p.w*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;
 const os=p.s;tr.near(p.x,p.z,p.hint,Q);p.hint=Q.i;
 /* снежный вал по краям */
 const lim=tr.W+2.700;p.wall=Math.max(0,p.wall-dt);if(Math.abs(Q.lat)>lim){const sd=Math.sign(Q.lat),rx=-Q.tz*sd,rz=Q.tx*sd,o=Math.abs(Q.lat)-lim,vn=p.vx*rx+p.vz*rz;p.x-=rx*o;p.z-=rz*o;if(vn>0){const im=vn;p.vx-=rx*vn*1.3;p.vz-=rz*vn*1.3;const k=1-clamp(im*.011,0,.3);p.vx*=k;p.vz*=k;const h=Math.atan2(Q.tx,Q.tz),df=angd(h-p.yaw);if(Math.abs(df)<1.5)p.yaw+=df*clamp(im*.03,0,.35);if(im>3&&!p.wall){p.wall=.35;impact(im,rx,rz)}if(im>1.500)puff(p.x+rx*1.1,p.y+.5,p.z+rz*1.1,3,WH,3,.7,.6,{vx:p.vx*.3,vz:p.vz*.3})}Q.lat=sd*lim;Q.h=Q.y+tr.ramp(Q.s,Q.lat)}
 p.s=Q.s;p.lat=Q.lat;p.prog+=tr.dist(os,p.s);const gh=Q.h;
 if(p.air){p.airT+=dt;p.vy-=GR*dt;p.y+=p.vy*dt;p.air+=dt;if(p.y<=gh){const im=-p.vy-Math.max(0,(gh-p.gh)/dt*.0);p.y=gh;const d=Math.hypot(p.x-p.jx,p.z-p.jz);p.air=0;p.vy=0;landed(d,im,p.airT)}}
 else{const py=p.y+p.vy*dt-GR*dt*dt;if(py>gh+.14&&v>6){p.air=.001;p.airT=0;p.y=py;p.jx=p.x;p.jz=p.z;sk.last=[null,null]}else{const d=gh-p.y;if(d>.3){p.y+=Math.min(d,20*dt);p.vy=0}else{const nv=d/dt;p.y=gh;p.vy=clamp(lerp(p.vy,nv,.5),-22,20)}}}
 p.gh=gh;p.v=Math.hypot(p.vx,p.vz);p.vf=p.vx*Math.sin(p.yaw)+p.vz*Math.cos(p.yaw);
 if(inp.thr&&p.v<1.5&&G.state==='race'){p.stuck+=dt;if(p.stuck>2.2)respawn()}else p.stuck=0;
 if(p.v>8&&Math.abs(angd(Math.atan2(p.vx,p.vz)-Math.atan2(Q.tx,Q.tz)))>2.2)p.wrong=(p.wrong||0)+dt;else p.wrong=0}
function respawn(){const pr=P.prog,n=P.nitro;placeMe(P.s,0);P.prog=pr;P.nitro=n;P.vx=Math.sin(P.yaw)*8;P.vz=Math.cos(P.yaw)*8;G.fade=1}
function impact(f,rx,rz){G.kd=rx===undefined?null:[rx,rz];sfx.hit(clamp(f/14,.3,1));shake(clamp(f*.018,.05,.4));navigator.vibrate?.(30);P.crash=.5;if(G.rule)G.rule.hit?.(f);G.kd=null;G.combo&&loseCombo()}
function landed(d,im,t){if(t<.12)return;P.by=-clamp(im*.016,.03,.22);if(t>.3){sfx.land(clamp(im/16,.3,1));shake(clamp(im*.014,.03,.3));for(let i=0;i<4;i++){const w=wheelPos(i);puff(w[0],P.y+.2,w[1],7,WH,4,.8,.7,{vx:P.vx*.4,vz:P.vz*.4})}}if(G.state==='race'){G.rule?.land?.(d,im);if(d>14){P.nitro=Math.min(1,P.nitro+d*.005);pop('Прыжок '+Math.round(d)+' м')}}}
function wheelPos(i){const w=me.wheels[i].st.position,s=Math.sin(P.yaw),c=Math.cos(P.yaw);return[P.x+w.x*c+w.z*s,P.z-w.x*s+w.z*c]}
let shk=0;const shake=v=>{if(!calm)shk=Math.max(shk,v)};

/* ---------- Соперники ---------- */
function profile(tr,vm=50,al=21){const n=tr.n,v=new Float32Array(n);for(let i=0;i<n;i++){let k=0;for(let j=-3;j<=3;j++)k=Math.max(k,Math.abs(tr.K[tr.closed?(i+j+n)%n:clamp(i+j,0,n-1)]));v[i]=Math.min(vm,Math.sqrt(al/Math.max(k,.0005)))}for(let q=0;q<2;q++)for(let i=n*1-1;i>=0;i--){const j=tr.closed?(i+1)%n:Math.min(n-1,i+1);v[i]=Math.min(v[i],Math.sqrt(v[j]**2+2*15*DS))}return v}
function runTime(tr,pf,m,s0){let s=s0,v=0,t=0;while(s<tr.goal&&t<600){const i=Math.floor(tr.wrap(s)/DS),tg=pf[i]*m;v+=clamp(tg-v,-20*.05,8*m*.05);s+=v*.05;t+=.05}return t}
function multFor(tr,pf,T_,s0){let a=.25,b=2.4;for(let i=0;i<18;i++){const m=(a+b)/2;runTime(tr,pf,m,s0)>T_?a=m:b=m}return(a+b)/2}
function addBot(name,ci,col,s,lat,m,o={}){const car=makeCar(ci,col,{num:o.num||rnd(2,99)|0});scene.add(car.root);const b={name,car,s,lat,lane:lat,v:0,m,vy:0,y:G.w.tr.pos(s,lat,Q3).y,air:0,lv:0,done:0,slip:0,slow:0,passed:s<P.prog,hue:col,...o};G.bots.push(b);return b}
function stepBot(b,dt){const tr=G.w.tr,l=G.l,sw=tr.wrap(b.s),i=Math.floor(sw/DS),pf=G.pf;let tg=pf[i]*b.m;const gap=P.prog-b.s;
 if(l.t==='race'||l.t==='duel')tg*=1+clamp(gap/900,-.05,.035);if(b.slow>0){b.slow-=dt;tg*=.45}if(l.t==='chase'&&gap<-160)tg*=.86;
 if(b.s>tr.goal){if(!b.done){b.done=G.t;G.order.push(b)}tg=tr.closed?tg*.8:Math.max(0,(tr.L-14-b.s)*.9)}
 b.v+=clamp(tg-b.v,-22*dt,8*b.m*dt);b.s+=b.v*dt;if(!tr.closed)b.s=Math.min(b.s,tr.L-6);
 tr.at(b.s,Q3);const k=Q3.k;let want=clamp(b.lane*.55+clamp(k*210,-1,1)*tr.W*.5,-tr.W+1.300,tr.W-1.300);if(b.weave)want+=Math.sin(G.t*1.1+b.weave)*tr.W*.4;
 for(const o of G.bots)if(o!==b){const d=o.s-b.s;if(d>0&&d<13&&Math.abs(o.lat-b.lat)<2.4)want=o.lat+(o.lat>0?-1:1)*3.2}
 if(gap<0&&gap>-12&&b.block)want=lerp(want,P.lat,.5);
 b.lv+=(clamp((want-b.lat)*1.6,-5,5)-b.lv)*(1-Math.exp(-3.5*dt));if(b.air)b.lv*=.98;b.lat=clamp(b.lat+b.lv*dt,-tr.W-1,tr.W+1);
 const p=tr.pos(b.s,b.lat,Q3),gh=p.y;if(b.air){b.vy-=GR*dt;b.y+=b.vy*dt;if(b.y<=gh){b.y=gh;b.air=0;b.vy=0;puff(p.x,gh+.2,p.z,8,WH,3,.7,.6)}}else{const py=b.y+b.vy*dt;if(py>gh+.2&&b.v>8)b.air=1,b.y=py;else{b.vy=clamp((gh-b.y)/dt,-20,16);b.y=gh}}
 const ts=clamp(-k*b.v*b.v*.011,-.55,.55);b.slip+=(ts-b.slip)*(1-Math.exp(-3*dt));b.x=p.x;b.z=p.z;const yaw=Math.atan2(p.tx,p.tz)+b.slip-Math.atan2(b.lv,Math.max(6,b.v));b.yaw=yaw;
 {const D=Math.hypot(p.x-cam.position.x,p.z-cam.position.z);b.car.lod(D>(b.car.far?32:37))}const R=b.car.root,a=tr.pos(b.s+1.4,b.lat,Q2).y,hy=Math.atan2(b.air?b.vy*.06:a-gh,1.4);b.pt=lerp(b.pt||0,-hy,1-Math.exp(-9*dt));R.position.set(p.x,b.y,p.z);R.rotation.set(b.pt,yaw,0);b.car.body.rotation.z=clamp(-b.slip*.12,-.08,.08);b.car.wheels.forEach(w=>{w.sp.rotation.x+=b.v*dt/b.car.C.wr*(1);if(w.front)w.st.rotation.y=clamp(-k*9-b.slip*.8,-.5,.5)});
 if(!b.air&&Math.abs(b.slip)>.14&&b.v>12&&Math.random()<.5&&Math.abs(gap)<90)puff(p.x-p.tx*1.6,p.y+.2,p.z-p.tz*1.6,1,WH,1.500,.9,.7,{grow:1.5,g:1});
 /* столкновение с игроком */
 const dx=p.x-P.x,dz=p.z-P.z;if(Math.abs(b.y-P.y)<1.5&&dx*dx+dz*dz<30){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),al=dx*s+dz*c,la=-dx*c+dz*s,ll=(me.C.L+b.car.C.L)/2-.15,ww=me.C.W+b.car.C.W-.05;if(Math.abs(al)<ll&&Math.abs(la)<ww){const oa=ll-Math.abs(al),ol=ww-Math.abs(la),bvx=p.tx*b.v,bvz=p.tz*b.v,rel=Math.hypot(P.vx-bvx,P.vz-bvz);
   if(ol<oa*.7||Math.abs(al)<1.2){const sd=Math.sign(la)||1;P.x-=-c*sd*ol*.5;P.z-=s*sd*ol*.5;b.lat+=sd*ol*.55;const vr=(P.vx*-c+P.vz*s)*sd;if(vr>0){P.vx-=-c*sd*vr*.8;P.vz-=s*sd*vr*.8}b.lv+=sd*(2+Math.max(0,vr)*.6)}
   else{const sd=Math.sign(al);P.x-=s*sd*oa*.6;P.z-=c*sd*oa*.6;b.s+=sd*oa*.4;const pv=P.vx*s+P.vz*c,dv=pv-b.v*Math.cos(b.yaw-P.yaw);if(dv*sd>0){const j=dv*.62;P.vx-=s*j;P.vz-=c*j;b.v=Math.max(0,b.v+j*.8)}}
   if((b.hitT||0)<G.t){b.hitT=G.t+.7;sfx.hit(clamp(rel/12,.25,1));shake(clamp(rel*.02,.05,.3));puff((p.x+P.x)/2,P.y+.7,(p.z+P.z)/2,10,['#ffd9a0','#ffffff','#ffb04a'],5,.22,.4);G.rule?.bump?.(b,rel);G.rule?.hit?.(rel*.5)}}}}

/* ---------- Конусы ---------- */
const flyC=[],CU=new T.Vector3();const bankH=d=>d<=0?0:d<2.6?d*.046:d<3.9?.12+(d-2.6)*.485:.75+Math.min(1.2,d-3.9)*.4;
function coneTick(dt){const tr=G.w.tr,L=G.w.up.cones,m=G.w.up.coneM;let ch=false;if(flyC.w!==G.w){flyC.length=0;flyC.w=G.w}
 const hit=(x,y,z,yaw,vx,vz,s0,C,mine)=>{const s=Math.sin(yaw),k=Math.cos(yaw),v=Math.hypot(vx,vz);if(v<1.5)return;for(const c of L){if(Math.abs(tr.dist(c.s,s0))>6||c.cd>G.fx||c.y-y>1.3||y-c.y>1)continue;const dx=c.x-x,dz=c.z-z,al=dx*s+dz*k,la=-dx*k+dz*s;if(Math.abs(al)>C.L/2+.3||Math.abs(la)>C.W+.32)continue;
   const sd=Math.sign(la)||1,q=rnd(.75,1.2);c.cd=G.fx+.3;c.vx=vx*q-k*sd*rnd(1.5,6);c.vz=vz*q+s*sd*rnd(1.500,6);c.vy=rnd(4,7)+v*.09;c.ax=new T.Vector3(rnd(-1,1),rnd(-.4,.4),rnd(-1,1)).normalize();c.w=rnd(7,17);if(!c.q)c.q=new T.Quaternion().setFromAxisAngle(Y1,c.r);c.rest=0;if(!c.fly){c.fly=true;flyC.push(c)}
   if(mine){tone(rnd(520,760),300,.07,.16);hiss(2600,.06,.14,'bandpass');puff(c.x,c.y+.3,c.z,4,WH,2.5,.35,.4)}}};
 hit(P.x,P.y,P.z,P.yaw,P.vx,P.vz,P.s,me.C,true);for(const b of G.bots)if(b.x!==undefined&&Math.abs(b.s-P.prog)<140)hit(b.x,b.y,b.z,b.yaw,Math.sin(b.yaw)*b.v,Math.cos(b.yaw)*b.v,tr.wrap(b.s),b.car.C,false);
 for(let i=flyC.length;i--;){const c=flyC[i],n=tr.near(c.x,c.z,c.i??Math.floor(c.s/DS),Q3);c.i=n.i;c.s=n.s;const lim=tr.W+5,gy=n.h+.03+bankH(Math.abs(n.lat)-tr.W+.35),air=Math.exp(-.75*dt);c.vy-=8.5*dt;c.vx*=air;c.vz*=air;c.vy*=Math.exp(-.35*dt);c.x+=c.vx*dt;c.y+=c.vy*dt;c.z+=c.vz*dt;
  if(Math.abs(n.lat)>lim){const s=Math.sign(n.lat),rx=-n.tz*s,rz=n.tx*s,o=Math.abs(n.lat)-lim,v=c.vx*rx+c.vz*rz;c.x-=rx*o;c.z-=rz*o;if(v>0){c.vx-=rx*v*1.4;c.vz-=rz*v*1.4}}
  const low=gy+.2;if(c.y<low&&c.vy<0){c.y=low;if(c.vy<-1.2){c.vy*=-.42;c.vx*=.72;c.vz*=.72;c.w*=.7}else{c.vy=0;const f=Math.exp(-3.5*dt);c.vx*=f;c.vz*=f;c.w=Math.hypot(c.vx,c.vz)*2.2;/* лежит на боку */const up=CU.set(0,1,0).applyQuaternion(c.q),t=V1.set(up.x,0,up.z);if(t.lengthSq()<.01)t.set(1,0,0);t.normalize();c.q.premultiply(Q1.setFromUnitVectors(up,t).slerp(new T.Quaternion(),Math.exp(-9*dt)));c.rest+=dt}}
  c.q.premultiply(Q1.setFromAxisAngle(c.ax,c.vy===0?0:c.w*dt));m.setMatrixAt(L.indexOf(c),M1.compose(V1.set(c.x,c.y,c.z),c.q,V2.setScalar(1.25)));ch=true;if(c.rest>1.4&&Math.hypot(c.vx,c.vz)<.15){c.fly=false;flyC.splice(i,1)}}
 if(ch)m.instanceMatrix.needsUpdate=true}

/* ---------- Правила заездов ---------- */
function loseCombo(){if(G.drift.cur>150)pop('Занос сорвался',1);G.drift.cur=0;G.combo=0}
function rules(l,w){const tr=w.tr,A=goals(l),o=l.o,r={A,val:0,txt:'',sub:'',fail:null},pos=()=>1+G.bots.filter(b=>b.s>P.prog||b.done).length;
 const left=()=>A.lim-G.t;r.upd=()=>{};
 switch(l.t){
 case'time':r.upd=()=>{r.txt='Осталось '+sec(left());r.warn=left()<8;if(left()<=0)r.fail='Время вышло'};r.end=()=>true;break;
 case'race':case'duel':r.upd=()=>{const p=pos();if(l.t==='duel'){const d=Math.round(P.prog-G.bots[0].s);r.txt=p===1?'Ты впереди':'Обгони: '+o.b[0];r.sub=(d>=0?'отрыв ':'отставание ')+Math.abs(d)+' м'}else{r.txt=p+' место из '+(G.bots.length+1);r.sub=''}r.warn=p>1;if(r.lp&&r.lp>p){sfx.pass();pop(p===1?'Ты первый!':p+' место')}r.lp=p};r.end=()=>{r.val=G.order.length+1;return G.order.length===0||'Ты приехал '+(G.order.length+1)+'-м'};break;
 case'jump':r.upd=()=>{const d=P.air&&P.airT>.15?Math.hypot(P.x-P.jx,P.z-P.jz):0;r.txt=d?Math.round(d)+' м':'Лучший прыжок '+Math.round(r.val)+' м';r.sub='нужно '+A.need+' м'};r.land=d=>{if(d>r.val){r.val=d;if(d>=A.need)pop('Есть! '+Math.round(d)+' м')}};r.end=()=>r.val>=A.need||'Не хватило '+Math.max(1,Math.ceil(A.need-r.val))+' м';break;
 case'drift':r.upd=()=>{r.val=G.drift.sum;r.txt=Math.round(G.drift.sum+G.drift.cur*G.drift.mul()).toLocaleString('ru')+' очков';r.sub='нужно '+A.need.toLocaleString('ru')};r.end=()=>{bank();r.val=G.drift.sum;return r.val>=A.need||'Не хватило '+Math.round(A.need-r.val)+' очков'};break;
 case'gifts':case'gates':r.upd=()=>{r.txt=(l.t==='gifts'?'Подарки ':'Ворота ')+r.val+' из '+o.n;r.sub='нужно '+A.need};r.end=()=>r.val>=A.need||'Не хватило: '+(A.need-r.val);break;
 case'over':r.upd=()=>{const n=G.bots.filter(b=>b.s<P.prog&&!b.done).length;if(n>r.val){sfx.pass();pop('Обгон! '+n+' из '+o.n)}r.val=n;r.txt='Обогнал '+n+' из '+o.n;r.sub='нужно '+A.need};r.end=()=>r.val>=A.need||'Не хватило обгонов: '+(A.need-r.val);break;
 case'cargo':r.val=100;r.hit=f=>{if(G.state!=='race'||r.val<=0)return;cargoKick(f,G.kd);const d=clamp((f-2.500)*2.6,0,34);if(d>1){r.val=Math.max(0,r.val-d);pop('Груз −'+Math.round(d)+'%',1);if(r.val<=0){r.fail='Груз разбился';cargoSpill()}else cargoLose(r.val)}};r.land=(d,im)=>r.hit(im*.55);r.upd=()=>{r.txt='Груз '+Math.round(r.val)+'%';r.sub='осталось '+sec(left());r.warn=r.val<40||left()<8;if(left()<=0)r.fail='Время вышло'};r.end=()=>true;break;
 case'trap':r.upd=()=>{r.txt='Рекорд радара '+Math.round(r.val)+' км/ч';r.sub='нужно '+A.need};r.end=()=>r.val>=A.need||'Не хватило '+Math.ceil(A.need-r.val)+' км/ч';break;
 case'chase':r.bump=(b,rel)=>{if(rel<.9||(r.nx||0)>G.t)return;r.nx=G.t+1.1;r.val++;b.slow=.9;pop(r.val>=3?'Попался!':'Удар '+r.val+' из 3');if(r.val>=3)r.done=true};r.upd=()=>{const d=G.bots[0].s-P.prog;r.txt='Удары '+r.val+' из 3';r.sub=d>0?'до беглеца '+Math.round(d)+' м':'беглец позади';if(G.bots[0].done)r.fail='Беглец ушёл'};r.end=()=>'Беглец ушёл';break;
 case'snow':r.upd=()=>{const d=P.prog-G.av.s;r.txt='Стихия в '+Math.max(0,Math.round(d))+' м';r.sub='не останавливайся';r.warn=d<45;if(d<45)shake(.05+.12*(1-d/45));if(d<2){r.fail='Буря тебя накрыла';G.buried=true}};r.end=()=>true}
 return r}
/* занос */
function driftTick(dt){const D=G.drift,ab=Math.abs(P.beta);if(!P.air&&P.drift&&ab>.17&&P.v>11){D.cur+=P.v*Math.min(ab,.95)*dt*9.5;D.time+=dt;D.idle=0;G.combo=1;P.nitro=Math.min(1,P.nitro+dt*.17*(.5+ab)*me.C.st.n)}else if(D.cur>0){D.idle+=dt;if(D.idle>.9)bank()}const s=$('dr');if(D.cur>40){s.style.opacity=1;s.firstElementChild.textContent=Math.round(D.cur).toLocaleString('ru');s.lastElementChild.textContent='занос ×'+D.mul().toFixed(1).replace('.',',')}else s.style.opacity=0}
function bank(){const D=G.drift;if(D.cur>40){const v=D.cur*D.mul();D.sum+=v;if(D.cur>200&&G.l.t==='drift')pop('+'+Math.round(v).toLocaleString('ru'))}D.cur=0;D.time=0;G.combo=0}

/* ---------- Ход заезда ---------- */
function startLevel(l){loadWorld(l);G.used=true;if(!me||me.ci!==SAVE.car)setCar(SAVE.car);me.root.visible=true;const w=G.w,tr=w.tr,o=l.o;cargoOff();if(l.t==='cargo')cargoOn(o.box);G.order=[];G.t=0;G.drift={cur:0,sum:0,time:0,idle:0,mul(){return Math.min(4,1+this.time*.35)}};G.combo=0;P.prog=tr.base;P.nitro=.35;const pr=tr.base,ref=(REF[l.i]||[60])[0];G.pf=profile(tr);
 const grid=l.t==='race'||l.t==='duel';placeMe(tr.start,grid?-2.6:0);P.prog=pr;P.nitro=.35;
 const RN=['Марта','Борис','Ульяна','Фёдор','Зоя','Гриша','Лев','Нина'],lvC=clamp(l.i/9.5|0,0,5);
 if(l.t==='race')for(let i=0;i<o.n;i++){const ci=clamp(lvC+[0,1,-1,0,1][i%5],0,5),s=pr+(Math.floor((i+1)/2))*6.5*-1+(i%2?0:6.5*.0),lat=i%2?-2.6:2.6,k=o.k+i*.028;addBot(RN[(i+l.i)%8],ci,CARS[ci].cols[(i+l.i)%4],s-(i%2?0:0),lat,multFor(tr,G.pf,ref*k,s))}
 if(l.t==='duel'){const b=o.b;addBot(b[0],b[1],b[2],pr,2.6,multFor(tr,G.pf,ref*o.k,pr),{block:l.i>8,num:99})}
 if(l.t==='over')for(let i=0;i<o.n;i++){const s=pr+28+i*(tr.goal-pr)*.5/o.n,ci=clamp(lvC+(i%3)-1,0,5);addBot(RN[(i+l.i)%8],ci,CARS[ci].cols[(i*3+l.i)%4],s,(i%2?1:-1)*tr.W*.38,multFor(tr,G.pf,ref*(o.bt?o.bt[i]:1.24-.06*l.i/49-.012*i),s))}
 if(l.t==='chase'){const b=o.b;addBot(b[0],b[1],b[2],pr+38,0,multFor(tr,G.pf,ref*o.k,pr+38),{weave:1+l.i,num:13})}
 if(l.t==='snow'){G.av={s:pr-60,v:0,m:multFor(tr,G.pf,ref*o.k-2,pr-60)};G.buried=false;stormOn()}else G.av=null;
 G.rule=rules(l,w);G.rule.upd();G.cd=3.4;G.cdn=4;G.state='count';G.fade=1;G.endT=0;P.crash=0;camSnap=true;for(const b of G.bots)stepBot(b,1/60);UI.race();for(const i of['steer','thr','brk','hb','nos'])inp[i]=0}
function finish(ok,why){if(G.state!=='race')return;G.state='end';G.endT=0;bank();const r=G.rule,res={pass:ok===true,time:G.t,val:r.val},n=r.A.g.map(g=>g.ok(res));let st=0;if(res.pass){st=1;if(n[1])st++;if(n[2])st++;puff(P.x,P.y+3,P.z,70,CONF,9,.3,1.8,{g:5,up:5});sfx.win()}else if(!G.spill&&!G.buried)sfx.lose();G.res={...res,stars:st,got:n,why:why||''};const i=G.l.i,before=total();if(st>(SAVE.stars[i]||0))SAVE.stars[i]=st;if(res.pass&&(!SAVE.best[i]||G.t<SAVE.best[i]))SAVE.best[i]=G.t;save();G.res.newCar=res.pass?CARS[unseen()]:null}
function tick(dt){const tr=G.w.tr,l=G.l,it=G.w.it;
 if(G.state==='count'){const a=Math.ceil(G.cd-.4);if(a!==G.cdn){G.cdn=a;UI.count(a);sfx.beep(a<=0)}G.cd-=dt;if(a<=0){G.state='race'}else{P.v=0;for(const b of G.bots)b.v=0;return}}
 if(G.state==='race')G.t+=dt;
 const ps=P.prog;const n=Math.max(1,Math.ceil(dt/.0085)),h=dt/n;if(G.state==='end'){inp.thr=0;inp.nos=0;inp.hb=0;inp.brk=P.vf>(G.spill?1:4)&&(G.spill||G.endT>.5)?1:0;const a=tr.at(P.s+14+P.v*.4,Q2);inp.steer=clamp(-angd(Math.atan2(a.x-P.x,a.z-P.z)-P.yaw)*2,-1,1)}
 for(let i=0;i<n;i++)step(h);for(const b of G.bots)stepBot(b,dt);
 if(G.av){const pf=G.pf[Math.floor(tr.wrap(G.av.s)/DS)]*G.av.m;if(G.t>1.5)G.av.v+=clamp(pf-G.av.v,-20*dt,8*dt);G.av.s=Math.min(G.av.s+G.av.v*dt,G.state==='end'&&G.res.pass?P.prog-40:1e9)}
 coneTick(dt);cargoTick(dt);if(G.state!=='race')return;driftTick(dt);const r=G.rule;
 for(const f of it.gifts)if(f.on&&Math.abs(tr.dist(f.s,P.s))<4&&(f.x-P.x)**2+(f.z-P.z)**2<9&&P.y-f.y<3.5){f.on=0;f.m.visible=false;r.val++;sfx.gift();puff(f.x,f.y+1.2,f.z,16,CONF,5,.25,.8);P.nitro=Math.min(1,P.nitro+.04)}
 for(const f of it.gates)if(f.on&&tr.dist(f.s,P.s)>=0&&tr.dist(f.s,P.s)<20){f.on=0;const ok=Math.abs(P.lat-f.lat)<f.w+.35;f.m.material=ok?G.w.up.okM:G.w.up.noM;if(ok){r.val++;sfx.gate();P.nitro=Math.min(1,P.nitro+.05)}else{sfx.miss();pop('Мимо',1)}}
 for(const f of it.men)if(f.on&&(f.x-P.x)**2+(f.z-P.z)**2<3.6&&P.y-f.y<2){f.on=0;f.m.visible=false;sfx.smash();shake(.07);puff(f.x,f.y+1,f.z,26,WH,6,.6,.9,{vx:P.vx*.5,vz:P.vz*.5,up:3});P.nitro=Math.min(1,P.nitro+.1);pop('Снеговик! +нитро')}
 for(const f of it.pads){const d=tr.dist(f.s,P.s);if(d>=0&&d<7.5&&Math.abs(P.lat-f.lat)<2.4&&!P.air&&P.boost<.7){if(P.boost<=0)sfx.pad();P.boost=1.1;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);P.vx+=s*16*dt;P.vz+=c*16*dt}}
 for(const f of it.traps)if(f.on&&tr.dist(f.s,P.s)>=0&&tr.dist(f.s,P.s)<20){f.on=0;const v=P.v*3.6;sfx.cam();G.flash=1;if(v>r.val)r.val=v;pop(Math.round(v)+' км/ч')}
 if(tr.closed){const a=Math.floor(ps/tr.L),b=Math.floor(P.prog/tr.L);if(b>a&&b>0&&b<tr.laps&&b>(G.lap||0)){G.lap=b;pop(b+1===tr.laps?'Последний круг':'Круг '+(b+1)+' из '+tr.laps)}}
 r.upd();if(r.done)finish(true);else if(r.fail)finish(false,r.fail);else if(P.prog>=tr.goal){const e=r.end();finish(e===true,e===true?'':e)}}

/* ---------- Картинка ---------- */
let camSnap=true;const cp=new T.Vector3(),ct=new T.Vector3(),cv=new T.Vector3();let cyaw=0,cfov=66;
function visual(dt){const w=G.w,tr=w.tr,R=me.root,c=me.C;
 /* наклон по дороге */
 const s=Math.sin(P.yaw),k=Math.cos(P.yaw),h=(a,b)=>tr.near(P.x+s*a-k*b,P.z+k*a+s*b,P.hint,Q2).h;let tp,trl;if(!P.air){tp=-Math.atan2(h(1.3,0)-h(-1.3,0),2.6);trl=Math.atan2(h(0,-.8)-h(0,.8),1.6)*1}else{tp=clamp(-P.vy*.022,-.3,.34);trl=P.roll*.98}const q=1-Math.exp(-(P.air?2.500:14)*dt);P.pitch+=(clamp(tp,-.6,.6)-P.pitch)*q;P.roll+=(clamp(trl,-.4,.4)-P.roll)*q;
 R.position.set(P.x,P.y,P.z);R.rotation.set(P.pitch,P.yaw,P.roll);
 const ac=(P.vf-(P.lv||0))/Math.max(dt,.001);P.lv=P.vf;P.bp+=(clamp(-ac*.0028,-.045,.05)-P.bp)*(1-Math.exp(-7*dt));P.br+=(clamp(P.w*P.v*.0016,-.085,.085)-P.br)*(1-Math.exp(-7*dt));P.by+=(0-P.by)*(1-Math.exp(-8*dt));me.body.rotation.set(P.bp,0,-P.br);me.body.position.y=P.by+Math.sin(G.fx*37)*.0025*(P.v>2?1:.4);
 me.wheels.forEach(o=>{if(!(inp.hb&&!o.front))o.sp.rotation.x+=P.vf*dt/c.wr;if(o.front)o.st.rotation.y=-P.steer*.42-P.beta*.0+(P.drift?P.beta*.75:0);o.st.position.y=c.wr-(P.air?.07:0)});
 const br=inp.brk||inp.hb;me.rl.color.setScalar(br?1.7:w.g.night?1:.75);me.fl.color.setScalar(w.g.night?1.25:.9);
 /* снег из-под колёс, следы, пламя */
 const racing=G.state==='race'||G.state==='end';if(racing&&!P.air){const ab=Math.abs(P.beta),sl=(P.drift&&ab>.12)||(inp.brk&&P.vf>5)||inp.hb&&P.v>6;for(let i=2;i<4;i++){const wp=wheelPos(i),y=P.y+.055;if(P.v>4)skid(i-2,wp[0],y,wp[1],-k,s,sl?.55:.14);const off=Math.abs(P.lat)>tr.W-1;if(P.v>9&&Math.random()<(sl||off?.95:.16))puff(wp[0]-s*.3,P.y+.12,wp[1]-k*.3,sl||off?2:1,WH,sl?2.4:1.2,sl||off?1.15:.5,sl?.85:.5,{vx:P.vx*.22,vz:P.vz*.22,up:sl?1.6:.8,g:3,grow:sl?2.2:1})}}else sk.last=[null,null];
 if(P.nosOn||P.boost>0)for(const e of me.ex){const x=e[0]*k+e[2]*s,z=-e[0]*s+e[2]*k;puff(P.x+x,P.y+e[1],P.z+z,2,FIRE,.6,.42,.16,{vx:P.vx*.82-s*3,vz:P.vz*.82-k*3,up:0,g:0})}
 /* предметы */
 for(const f of w.it.gifts)if(f.on){f.m.rotation.y+=dt*1.8;f.m.position.y=f.y+1.15+Math.sin(G.fx*3+f.s)*.16}
 if(w.up.crowd&&!calm){const m=w.up.crowd,L=w.up.crowdP,E=new T.Quaternion();for(let i=0;i<L.length;i++){const p=L[i];if((p.x-P.x)**2+(p.z-P.z)**2>8100)continue;m.setMatrixAt(i,M1.compose(V1.set(p.x,p.y+Math.abs(Math.sin(G.fx*5+i*1.7))*.28,p.z),E.setFromAxisAngle(Y1,p.r),V2.setScalar(p.s)))}m.instanceMatrix.needsUpdate=true}
 particles(dt);
 /* свет */
 const sd=V1.set(...w.g.sun).normalize();sun.target.position.set(P.x+s*14,P.y,P.z+k*14);sun.position.copy(sun.target.position).addScaledVector(sd,95);if(w.g.night){spot.position.set(P.x+s*2.1,P.y+1.25,P.z+k*2.1);spot.target.position.set(P.x+s*22,P.y-.6,P.z+k*22)}
 if(G.state==='home')lockTick(dt);camera(dt,s,k);stormTick(dt);w.sky.position.copy(cam.position);w.sm.uniforms.t.value=G.fx;snow.uniforms.t.value+=dt;snow.uniforms.c.value.copy(cam.position)}
const M1=new T.Matrix4(),V1=new T.Vector3(),V2=new T.Vector3(),Q1=new T.Quaternion(),E1=new T.Euler(),Y1=new T.Vector3(0,1,0);
function particles(dt){for(let i=0;i<PN;i++){if(pt.l[i]<=0){pt.a[i]=0;continue}pt.l[i]-=dt;const j=i*3;pt.v[j+1]-=pt.g[i]*dt;const d=1-1.4*dt;pt.v[j]*=d;pt.v[j+2]*=d;pt.p[j]+=pt.v[j]*dt;pt.p[j+1]+=pt.v[j+1]*dt;pt.p[j+2]+=pt.v[j+2]*dt;pt.s[i]+=pt.gr[i]*dt;pt.a[i]=clamp(pt.l[i]/pt.m[i]*1.3,0,1)*(pt.gr[i]?.5:.95)}for(const a of['position','col','sz','al'])pg.attributes[a].needsUpdate=true}
function camera(dt,s,k){const tall=cam.aspect<1;let fov=tall?74:62;
 if(G.state==='home'||G.state==='map'){G.orb+=dt*(LK.anim?.1:.22);const d=tall?10.5:9.6,a=P.yaw+G.orb;cam.position.set(P.x+Math.sin(a)*d,P.y+1.75,P.z+Math.cos(a)*d);cam.up.set(0,1,0);ct.set(P.x,P.y+(tall?.15:.55),P.z);if(!tall){ct.x+=Math.cos(a)*-1.7;ct.z+=Math.sin(a)*1.7}cam.lookAt(ct);fov=tall?48:36;if(tall){}camSnap=true}
 else{const vy=P.v>5?Math.atan2(P.vx,P.vz):P.yaw,tg=P.yaw+angd(vy-P.yaw)*.55;if(camSnap){cyaw=tg}cyaw+=angd(tg-cyaw)*(1-Math.exp(-6.5*dt));let d=(tall?7.2:6)+me.C.L*.25,up=(tall?3.1:2.35)+(me.C.x==='suv'?.4:0),a=cyaw;if(G.state==='count'){const q=sstep(.5,3.2,G.cd);a+=q*2.4;d+=q*1.5;up-=q*.9}if(G.state==='end'){if(G.spill){a+=Math.min(.45,G.endT*.25);up+=Math.min(.9,G.endT)}else if(G.buried)a+=Math.min(.5,G.endT*.2);else{a+=Math.min(2.6,G.endT*.9);d+=1}}if(P.air)up+=Math.min(1,P.airT);d+=(P.nosOn||P.boost?.9:0);
  cv.set(P.x-Math.sin(a)*d,P.y+up,P.z-Math.cos(a)*d);if(G.spill){/* камера подлетает к рассыпанному грузу */const [dx,dz,sd]=CG.dir,q=sstep(.45,1.5,G.endT);cv.lerp(V2.set(CG.foc.x-dx*5.2-dz*sd*2.2,P.y+2.9,CG.foc.z-dz*5.2+dx*sd*2.2),q)}const g=G.w.tr.near(cv.x,cv.z,G.spill&&CG.fly?CG.fly.i:P.hint,Q3);cv.y=Math.max(cv.y,g.h+1.1+Math.max(0,Math.abs(g.lat)-G.w.tr.W)*.35);if(camSnap){cp.copy(cv);camSnap=false}const e=1-Math.exp(-13*dt);cp.x+=(cv.x-cp.x)*(1-Math.exp(-24*dt));cp.z+=(cv.z-cp.z)*(1-Math.exp(-24*dt));cp.y+=(cv.y-cp.y)*e;shk=Math.max(0,shk-dt*.9);cam.position.set(cp.x+rnd(-shk,shk),cp.y+rnd(-shk,shk),cp.z+rnd(-shk,shk));ct.set(P.x+Math.sin(cyaw)*3.2,P.y+(tall?1.25:1.05),P.z+Math.cos(cyaw)*3.2);if(G.state==='end'||G.state==='count')ct.lerp(V2.set(P.x,P.y+.8,P.z),G.state==='end'?Math.min(1,G.endT):sstep(.5,2.500,G.cd));if(G.spill)ct.lerp(CG.foc,Math.min(1,G.endT*1.8));cam.lookAt(ct);fov+=clamp(P.v/50,0,1.2)*9+(P.nosOn||P.boost?9:0)}
 cfov+=(fov-cfov)*(1-Math.exp(-5*dt));if(G.state==='home')cfov=fov;if(Math.abs(cam.fov-cfov)>.05){cam.fov=cfov;cam.updateProjectionMatrix()}
 cam.rotateZ(G.state==='race'?clamp(P.w*P.v*-.0009,-.045,.045):0)}
