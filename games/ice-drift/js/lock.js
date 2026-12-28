'use strict';
/* Закрытые машины: чёрный кузов, цепи и замок. При открытии замок щёлкает, цепи слетают, цвет проходит от капота к багажнику */
const LK={on:false,anim:false,t:0,k:{value:0},o:{value:new T.Vector3()},f:{value:new T.Vector3(0,0,1)},L:{value:4},links:[],mats:[]};
const isLocked=i=>CARS[i].stars>total(),unseen=()=>CARS.findIndex((c,i)=>c.stars<=total()&&!SAVE.seen.includes(i));
if(!Array.isArray(SAVE.seen))SAVE.seen=[0];if(!SAVE.seen.includes(SAVE.car))SAVE.seen.push(SAVE.car);
/* Шейдер: всё, до чего ещё не дошла волна, остаётся чёрным */
function darken(m){m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uK:LK.k,uO:LK.o,uF:LK.f,uL:LK.L});
  s.vertexShader='varying vec3 vLk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLk=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader='varying vec3 vLk;uniform float uK,uL;uniform vec3 uO,uF;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat lq=.5-dot(vLk-uO,uF)/uL;float lon=1.-smoothstep(uK-.22,uK,lq);diffuseColor.rgb*=mix(.012,1.,lon);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uK>.01)totalEmissiveRadiance+=vec3(1.,.72,.3)*1.6*smoothstep(.1,0.,abs(lq-uK+.1));')};m.customProgramCacheKey=()=>'lk';m.needsUpdate=true;return m}
/* Выпуклая оболочка: цепь натянута, а не провисает в щели */
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const r=[];for(const p of q){while(r.length>1&&c(r[r.length-2],r[r.length-1],p)<=0)r.pop();r.push(p)}r.pop();return r};return[...h(P),...h(P.reverse())]}
const beltC={};
function belts(C){if(beltC[C.id])return beltC[C.id];const g=carGeo(C),dm=new T.MeshBasicMaterial({side:2}),mk=q=>new T.Mesh(q,dm),A=[mk(g.paint),mk(g.trim)],B=[mk(g.paint),mk(g.glass)],rc=new T.Raycaster(),out=[];
 const dy=curve(C.deck)(0),run=(meshes,cy,at,n)=>{const pts=[];for(let i=0;i<n;i++){const a=i/n*TAU,d=new T.Vector3(...at(Math.cos(a),Math.sin(a))),len=d.length();d.divideScalar(len);const c=new T.Vector3(0,cy,0),o=c.clone().addScaledVector(d,5);rc.set(o,d.clone().negate());const h=rc.intersectObjects(meshes,false)[0];const r=h?(5-h.distance+.05)/len:null;if(r&&r>.1)pts.push([Math.cos(a)*r,Math.sin(a)*r])}return hull(pts)};
 const links=(H,cy,at)=>{const W=H.map(p=>{const q=at(p[0],p[1]);return new T.Vector3(q[0],q[1]+cy,q[2])}),n=W.length,cen=W.reduce((s,p)=>s.add(p),new T.Vector3()).divideScalar(n);let tot=0;for(let i=0;i<n;i++)tot+=W[i].distanceTo(W[(i+1)%n]);const N=Math.round(tot/.135/2)*2,st=tot/N;let i=0,acc=0;for(let k=0;k<N;k++){const t=k*st;while(acc+W[i].distanceTo(W[(i+1)%n])<t){acc+=W[i].distanceTo(W[(i+1)%n]);i++}const a=W[i],b=W[(i+1)%n],p=a.clone().lerp(b,(t-acc)/a.distanceTo(b)),x=b.clone().sub(a).normalize(),o=p.clone().sub(cen);o.addScaledVector(x,-o.dot(x)).normalize();const y=new T.Vector3().crossVectors(o,x);const m=k&1?_m().makeBasis(x,o,y.clone().negate()):_m().makeBasis(x,y,o);out.push({p,q:new T.Quaternion().setFromRotationMatrix(m),n:o})}};
 const yb=lerp(C.ride,dy,.74),flat=(a,b)=>[a,0,b],H=run(A,yb,flat,64);links(H,yb,flat);
 for(const k of[.55,-.55]){const at=(a,b)=>[a,b,k*a-.15],cy=lerp(C.ride,C.cab.y,.45),h=run(B,cy,(a,b)=>[a,b,k*a],56);h.push([C.W*.9,C.ride-cy-.02],[-C.W*.9,C.ride-cy-.02]);links(hull(h),cy,(a,b)=>[a,b,k*a])}
 dm.dispose();return beltC[C.id]={links:out,ring:H,yb}}
let lockGeo=null;function lockParts(){if(lockGeo)return lockGeo;const b=Merge(),s=Merge(),g='#ffb52e',d='#c47a12';b.add(rbox(.66,.54,.22,.07,4),g);b.add(rbox(.7,.09,.26,.035),d,{p:[0,.21,0]});b.add(rbox(.7,.09,.26,.035),d,{p:[0,-.21,0]});for(const z of[1,-1]){b.add(cyl(.105,.105,.02,24).rotateX(Math.PI/2),d,{p:[0,.02,z*.112]});b.add(cyl(.052,.052,.02,18).rotateX(Math.PI/2),'#120c04',{p:[0,.045,z*.12]});b.add(box(.045,.12,.02),'#120c04',{p:[0,-.03,z*.12]});for(const x of[-1,1])for(const y of[-1,1])b.add(orb(.026,10),'#ffe3a0',{p:[x*.28,y*.21,z*.132],s:[1,1,.5]})}
 /* дужка: ось поворота на правой ножке */s.add(tor(.19,.05,10,22,Math.PI),'#dfe6ee',{p:[-.19,.17,0]});for(const x of[0,-.38])s.add(cyl(.05,.05,.24,14),'#dfe6ee',{p:[x,.06,0]});return lockGeo=[b.geo(),s.geo()]}
/* Навесить замок на машину, которая стоит в гараже */
function lockOn(){lockOff();const C=me.C,r=belts(C);LK.on=true;LK.anim=false;LK.t=0;LK.k.value=0;LK.L.value=C.L*1.04;LK.ring=r.ring;LK.yb=r.yb;LK.ang=G.orb;LK.sw=.5;LK.open=0;LK.fall=null;
 const map=new Map();me.root.traverse(o=>{if(!o.isMesh)return;let m=map.get(o.material);if(!m){const own=[me.paint,me.fl,me.rl,me.deco].includes(o.material);m=darken(own?o.material:o.material.clone());map.set(o.material,m);if(!own)LK.mats.push(m)}o.material=m});
 const mt=LK.metal=LK.metal||new T.MeshStandardMaterial({vertexColors:true,metalness:.72,roughness:.28,envMapIntensity:1.5}),cm=LK.cm=LK.cm||new T.MeshStandardMaterial({color:'#aeb9c8',metalness:.85,roughness:.3,envMapIntensity:1.4});
 LK.links=r.links.map(l=>({p:l.p.clone(),q:l.q.clone(),n:l.n,v:new T.Vector3(),s:1}));LK.im=new T.InstancedMesh(LK.tg=LK.tg||tor(.052,.017,6,12).scale(1.45,1,1),cm,LK.links.length);LK.im.castShadow=true;LK.im.frustumCulled=false;me.root.add(LK.im);
 const [b,s]=lockParts();LK.g=new T.Group();LK.in=new T.Group();const bm=new T.Mesh(b,mt);LK.sh=new T.Mesh(s,mt);bm.position.y=-.4;LK.sh.position.set(.19,-.14,0);bm.castShadow=LK.sh.castShadow=true;LK.in.add(bm,LK.sh);LK.g.add(LK.in);LK.g.scale.setScalar(1.25);LK.g.rotation.order='YXZ';me.root.add(LK.g);drawLinks();lockTick(0)}
function lockOff(){if(LK.im){LK.im.removeFromParent();LK.im.dispose();LK.im=null}LK.g?.removeFromParent();LK.g=null;LK.mats.forEach(m=>m.dispose());LK.mats=[];LK.on=LK.anim=false}
function drawLinks(){for(let i=0;i<LK.links.length;i++){const l=LK.links[i];LK.im.setMatrixAt(i,M1.compose(l.p,l.q,V1.setScalar(l.s)))}LK.im.instanceMatrix.needsUpdate=true}
const ringAt=a=>{/* точка цепи со стороны камеры */const x=Math.sin(a),z=Math.cos(a),H=LK.ring;let r=1;for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length],ex=q[0]-p[0],ez=q[1]-p[1],D=x*ez-z*ex;if(Math.abs(D)<1e-6)continue;const t=(p[0]*ez-p[1]*ex)/D,u=(p[0]*z-p[1]*x)/D;if(t>0&&u>=0&&u<=1)r=Math.max(r,t)}return r};
function unlockStart(){LK.anim=true;LK.t=0;LK.step=0;G.orb=.75;LK.ang=.75;$('home').classList.add('busy');$('cd').textContent='Замок открывается'}
const rattle=(v=.3)=>{for(let i=0;i<5;i++){hiss(5200+Math.random()*2500,.05,v,'bandpass',i*.045);tone(1900+Math.random()*900,1500,.04,v*.25,'triangle',i*.045)}};
function lockTick(dt){if(!LK.on||!me)return;LK.o.value.set(P.x,P.y,P.z);LK.f.value.set(Math.sin(P.yaw),0,Math.cos(P.yaw));if(!LK.g)return;LK.t+=dt;const t=LK.t,g=LK.g;
 let jit=0;if(LK.anim){const once=(n,at,f)=>{if(LK.step===n&&t>=at){LK.step++;f()}};
  once(0,.7,()=>rattle(.35));once(1,1.15,()=>rattle(.5));if(t>.7&&t<1.6)jit=calm?0:.16*sstep(.6,1.5,t);
  once(2,1.65,()=>{tone(2600,1300,.07,.4,'square');hiss(4200,.08,.6,'highpass');tone(240,120,.12,.4);navigator.vibrate?.(40)});
  LK.open=sstep(1.65,1.85,t);
  once(3,2.05,()=>{rattle(.6);hiss(3000,.5,.5,'bandpass',.05);for(const l of LK.links){l.v.copy(l.n).multiplyScalar(rnd(1,3.6));l.v.y+=rnd(.8,3);l.w=rnd(-14,14);l.ax=new T.Vector3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize()}LK.fall={v:2.6,o:1.4,y:0,d:0}});
  if(LK.step>3){const m=Math.min(dt,.04);for(const l of LK.links){l.v.y-=13*m;l.p.addScaledVector(l.v,m);if(l.p.y<.03){l.p.y=.03;l.v.y*=-.35;l.v.x*=.7;l.v.z*=.7;l.w*=.6}l.q.premultiply(Q1.setFromAxisAngle(l.ax,l.w*m));if(t>3.1)l.s=clamp(1-(t-3.1)/.5,0,1)}drawLinks()}
  once(4,2.3,()=>{tone(180,760,1.5,.2,'sawtooth');hiss(700,1.6,.4,'bandpass')});
  if(t>2.3){const q=clamp((t-2.3)/1.7,0,1);LK.k.value=q*1.28;const z=(.5-LK.k.value+.1)*LK.L.value;if(q<.9&&!calm)for(let i=0;i<2;i++){const a=rnd(-1,1)*me.C.W,s=Math.sin(P.yaw),c=Math.cos(P.yaw);puff(P.x+a*c+z*s,P.y+rnd(.3,1.4),P.z-a*s+z*c,1,['#ffe2a0','#ffc23a','#ffffff'],1.6,.12,.7,{g:-.6,up:.8})}}
  once(5,3.95,()=>{sfx.win();puff(P.x,P.y+2.3,P.z,70,CONF,6,.13,1.8,{g:4,up:3});const e=$('unl');e.firstElementChild.textContent=me.C.name;e.classList.remove('a');void e.offsetWidth;e.classList.add('a')});
  if(t>4.3){const i=me.ci;LK.k.value=2;LK.anim=false;LK.im.visible=false;LK.g.removeFromParent();LK.g=null;if(!SAVE.seen.includes(i))SAVE.seen.push(i);SAVE.car=i;save();$('home').classList.remove('busy');UI.home();return}}
 /* замок скользит по цепи и всегда смотрит на игрока */
 LK.ang+=angd(G.orb-LK.ang)*(1-Math.exp(-5*dt));const a=LK.ang,r=ringAt(a)+.17,f=LK.fall;
 if(f){const m=Math.min(dt,.04);f.v-=13*m;f.y+=f.v*m;f.d+=f.o*m;if(LK.yb+f.y<.62){f.y=.62-LK.yb;if(f.v<-2)sfx.hit(.5);f.v*=-.32;f.o*=.45}}
 g.position.set(Math.sin(a)*(r+(f?f.d:0)),LK.yb+.04+(f?f.y:0),Math.cos(a)*(r+(f?f.d:0)));g.rotation.set(-.04,a,0);if(f)g.scale.setScalar(1.25*clamp(1-(t-3.1)/.5,.001,1));
 LK.sw*=Math.exp(-.35*dt);LK.in.rotation.z=(calm?0:Math.sin(t*3.1)*(.05+LK.sw*.3)*(f?0:1))+(jit?Math.sin(t*46)*jit:0)+(f?Math.min(.5,(t-2.05)*1.2):0);
 LK.sh.position.y=-.14+LK.open*.13;LK.sh.rotation.y=-LK.open*.95}
/* Показать машину в гараже с учётом замка */
function showCar(i){lockOff();setCar(i);if(isLocked(i))lockOn();else if(!SAVE.seen.includes(i)){lockOn();unlockStart()}}
