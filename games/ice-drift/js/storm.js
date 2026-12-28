'use strict';
/* Буря: не стена, а растущая масса. Каждый клуб рождается на месте, когда до него дошёл фронт, и дальше только разрастается вверх и вширь */
const ST=(()=>{const J=touch?44:56,N=touch?5:6,F=touch?80:110,m=new T.MeshStandardMaterial({color:'#fff',roughness:1,flatShading:true}),g=ball(1,1),body=new T.InstancedMesh(g,m,J*N),roll=new T.InstancedMesh(g,m,F);
 for(const q of[body,roll]){q.frustumCulled=false;q.visible=false;scene.add(q)}
 const dome=new T.Mesh(new T.SphereGeometry(30,24,14),new T.MeshBasicMaterial({color:'#fff',side:1,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));dome.visible=false;dome.renderOrder=2;dome.frustumCulled=false;scene.add(dome);
 return{J,N,F,m,body,roll,dome,seeds:Array.from({length:F},()=>[rnd(-1,1),Math.random(),Math.random(),rnd(1.7,4.6),rnd(0,TAU)]),inn:0,near:0,c:new T.Color(),fc:new T.Color()}})();
const SG=4;/* шаг клубов вдоль трассы, м */
const h01=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
/* края бури обгоняют середину и берут дорогу в клещи */
const stLead=(lat,W)=>clamp((Math.abs(lat)-W-3)*.55,0,15);
function stPos(tr,s,lat,o){const e=Math.min(0,s);tr.at(Math.max(0,s),o);o.x+=o.tx*e-o.tz*lat;o.z+=o.tz*e+o.tx*lat;return o}
function stormOff(){ST.body.visible=ST.roll.visible=ST.dome.visible=false;ST.inn=ST.near=0;G.av=null;G.buried=false;$('storm').style.opacity=0}
function stormOn(){const g=G.w.g;ST.fog=[scene.fog.near,scene.fog.far,scene.fog.color.clone()];ST.c.set(g.night?'#8fb0c8':g.m1[0]==='#8a5f94'?'#f3e6f0':'#eaf3fc');ST.m.color.copy(ST.c);ST.m.emissive.copy(ST.c).multiplyScalar(g.night?.22:.16);ST.dome.material.color.copy(ST.c);$('storm').style.background=g.night?'#8fb0c8':'#f3f8ff';ST.body.visible=ST.roll.visible=true;ST.inn=0}
function stormTick(dt){const A=G.av;if(!A)return;const tr=G.w.tr,W=tr.W,t=G.fx,f=A.s,d=P.prog-f,cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
 ST.near=clamp(1-d/95,0,1);ST.inn+=(sstep(-6,10,4-d)-ST.inn)*(1-Math.exp(-5*dt));const inn=ST.inn;
 /* рядом с камерой и машиной клубы расступаются, чтобы было видно, что происходит */
 const clear=(x,y,z,r)=>{const a=Math.hypot(x-cx,y-cy,z-cz),b=Math.hypot(x-P.x,y-P.y-1,z-P.z),q=Math.min(a,b);return sstep(r*.9+1.5,r+7,q)};
 const base=Math.floor((f+15)/SG);for(let j=0,i=0;j<ST.J;j++){const k=base-j,s=k*SG;for(let q=0;q<ST.N;q++,i++){const u=h01(k,q)*2-1,v=h01(k+7,q+3),w=h01(k-5,q+11),l0=u*(W+30),age=f+stLead(l0,W)-s;let sc=0;
   if(age>0&&s<tr.L-4){const grow=1-Math.exp(-age/26),lat=l0*(1+grow*.75),r=(2+w*2.6)*sstep(0,9,age)+grow*6.5,p=stPos(tr,s,lat,Q3),y=p.y+r*.25+v*(2.5+grow*21)*(1-.35*Math.abs(u))+Math.sin(t*1.7+k+q)*.7;sc=r*(1+.1*Math.sin(t*2.3+k*1.7+q))*clear(p.x,y,p.z,r);V1.set(p.x+Math.sin(t*.9+q+k)*.8,y,p.z)}
   if(sc<.02){M1.makeScale(0,0,0)}else M1.compose(V1,Q1.setFromEuler(E1.set(t*.5+k,q+t*.35,k*2.1)),V2.setScalar(sc));ST.body.setMatrixAt(i,M1)}}
 ST.body.instanceMatrix.needsUpdate=true;
 ST.seeds.forEach((a,i)=>{const lat=a[0]*(W+15),s=f+stLead(lat,W)-a[1]*13+2,p=stPos(tr,Math.min(s,tr.L-4),lat,Q3),y=p.y+a[2]*(3+a[1]*7)+Math.sin(t*4+a[4])*1.1,r=a[3]*(1+.22*Math.sin(t*6+a[4]));ST.roll.setMatrixAt(i,M1.compose(V1.set(p.x,y,p.z),Q1.setFromEuler(E1.set(t*3+a[4],a[4],t*2)),V2.setScalar(Math.max(.001,r*clear(p.x,y,p.z,r)))))});ST.roll.instanceMatrix.needsUpdate=true;
 if(d<140)for(let i=0;i<3;i++){const l=rnd(-1,1)*(W+13),p=stPos(tr,Math.min(f+stLead(l,W)+2,tr.L-4),l,Q3);puff(p.x,p.y+rnd(0,7),p.z,1,WH,5,3,1,{vx:p.tx*A.v*.9,vz:p.tz*A.v*.9,up:3,g:4,grow:3})}
 /* внутри бури: ветер, белая мгла */
 const k=Math.max(inn,.22*clamp(1-d/30,0,1)*(d>0?1:0)),fg=scene.fog;fg.near=lerp(ST.fog[0],2,inn);fg.far=lerp(ST.fog[1],38,Math.sqrt(inn));fg.color.copy(ST.fog[2]).lerp(ST.c,inn);ST.dome.visible=inn>.01;ST.dome.material.opacity=inn*.97;ST.dome.position.copy(cam.position);$('storm').style.opacity=k*(calm?.25:.3+.1*Math.sin(t*9));snow.uniforms.t.value+=dt*k*9;
 if(k>.12){const p=tr.at(P.s,Q3);for(let i=0;i<Math.ceil(k*7);i++){const a=rnd(-7,7),b=rnd(-9,5);puff(P.x-p.tz*a+p.tx*b,P.y+rnd(.2,4.5),P.z+p.tx*a+p.tz*b,1,WH,2,rnd(.12,.5+inn),.5,{vx:p.tx*rnd(16,34),vz:p.tz*rnd(16,34),up:.5,g:1})}}
 if(G.buried){shake(.13);const e=Math.exp(-2.2*dt);P.vx*=e;P.vz*=e}}
function stormSound(on){if(!SND.ac||!SND.storm)return;const t=SND.ac.currentTime,k=on&&G.av?ST.near:0;SND.storm.g.gain.setTargetAtTime(k*k*.55+(on&&G.av?ST.inn*.35:0),t,.12);SND.storm.b.frequency.setTargetAtTime(220+k*260+ST.inn*700+Math.sin(G.fx*2.1)*70,t,.12)}
