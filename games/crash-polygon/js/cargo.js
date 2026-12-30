'use strict';
/* ---------- Груз: ящики, тюки, мешки, чемоданы и камни лежат в кузовах и на крышах по-настоящему. Трясутся, скользят, вылетают и дальше живут как обычные предметы ---------- */
/* 10 коробка, 11 тюк сена, 12 камень, 13 мешок, 14 чемодан, 15 уголь */
PK.push({m:8,r:.4,h:.27,R:.29},{m:12,r:.44,h:.21,R:.35},{m:42,r:.36,h:.25,R:.29},{m:11,r:.36,h:.18,R:.29},{m:6,r:.34,h:.11,R:.25},{m:26,r:.34,h:.23,R:.27});
function cargoGeo(){const A=Merge(),b=Merge(),c=Merge(),d=Merge(),e=Merge(),R=rng(19);A.add(rbox(.54,.54,.54,.03,2),'#c79a64');A.add(box(.56,.12,.13),'#e3d2a8',{p:[0,.19,0]});A.add(box(.13,.12,.56),'#e3d2a8',{p:[0,.215,0]});A.add(box(.12,.03,.55),'#e3d2a8',{p:[0,.265,0]});A.add(box(.16,.1,.012),'#8a5a36',{p:[-.14,-.12,.272]});
 b.add(rbox(.78,.42,.6,.06,3),'#d9b24a',{j:.12,rnd:R});for(const s of[-1,1])b.add(rbox(.03,.44,.62,.01,2),'#8a6a2a',{p:[s*.2,0,0]});for(let i=0;i<16;i++)b.add(box(.012,.012,.16),'#efd27a',{p:[(R()-.5)*.74,.2+R()*.03,(R()-.5)*.5],r:[R()*.6,R()*3,0]});
 c.add(ball(.34,1),'#8d8272',{flat:1,j:.2,rnd:R,s:[1,.82,.94]});d.add(rbox(.62,.34,.44,.15,4),'#b9a57c',{j:.05,rnd:R});d.add(cyl(.05,.09,.1,8),'#a08c64',{p:[.32,.02,0],r:[0,0,-1.4]});d.add(rbox(.2,.012,.16,.005,2),'#7a8f4a',{p:[0,.172,0]});
 e.add(rbox(.62,.22,.42,.05,3),'#8c5a36');for(const s of[-1,1])e.add(rbox(.05,.235,.435,.02,2),'#5a3a22',{p:[s*.17,0,0]});e.add(tor(.07,.014,5,12,Math.PI),'#2a2e37',{p:[0,0,.215],r:[0,0,0]});const f=Merge();f.add(ball(.32,1),'#34373d',{flat:1,j:.35,rnd:R,s:[1,.8,.92]});return[A,b,c,d,e,f].map(m=>m.geo())}
/* что и где лежит: b — дно и борта, i — предметы [вид, x, y, z, поворот] */
const CGL={
 ore(w,z0,z1,y,wl,n,r=.6,kd=12){const R=rng(n*3+7),i=[],L=z1-z0,nx=Math.max(2,Math.floor(w*2/r)),nz=Math.max(2,Math.floor(L/r));for(let q=0;q<n;q++){const l=Math.floor(q/(nx*nz)),k=q%(nx*nz);i.push([kd,-w+(k%nx+.5)*w*2/nx+(l&1?.12:-.06),y+.27+l*.46,z0+((k/nx|0)+.5)*L/nz+(R()-.5)*.1,R()*6])}return{b:{x:w,z0,z1,y,w:wl,f:wl+.4},i}},
 pick(y,w,z0,z1,v=0){return{b:{x:w,z0,z1,y,w:.26,f:.5},i:[[[10,-.36,y+.28,z1-.42,.1],[13,.34,y+.19,z1-.4,.4],[10,-.32,y+.28,z0+.5,-.15],[13,.36,y+.19,z0+.45,1.2]],[[7,-.36,y+.5,z1-.45,0],[7,.36,y+.5,z1-.45,0],[10,0,y+.28,z0+.45,.3]],[[11,-.4,y+.22,z1-.36,0],[11,.4,y+.22,z1-.36,0],[11,0,y+.65,z1-.36,0],[13,.2,y+.19,z0+.4,.4]]][v%3]}},
 rack(y,w,z0,z1){const z=(z0+z1)/2;return{b:{x:w,z0,z1,y,w:.07,f:.09},i:[[14,-w*.36,y+.12,z+.42,.12],[14,w*.36,y+.12,z+.2,1.5],[10,-w*.3,y+.28,z-.45,.08],[14,w*.3,y+.12,z-.5,.05]]}}};
/* груз машины игрока */
function cargoOf(C){const x=C.x||{},h2=C.L/2,top=x.top||[],o=[];if(top.includes('hay')){const y=C.deckF(-1.4)+.02;o.push({b:{x:C.W*.8,z0:-h2+.16,z1:C.cab.z[3]-.14,y,w:.2,f:.5},i:[0,1,2,3,4,5].map(i=>[11,(i&1?1:-1)*.41,y+.22+(i>3?.43:0),-1.08-((i>3?i-4:i)>>1)*.68+(i>3?-.3:0),0])})}
 if(C.id==='bizon'||C.bed&&!top.includes('hay')){const y=C.deckF(-h2*.6)+.02,z1=C.cab.z[3]-.18,z0=-h2+.2;if(z1-z0>1)o.push(CGL.pick(y,C.W*.78,z0,z1,C.id==='bizon'?0:C.id.length))}
 if(top.includes('rack')){const [z1,z2]=[C.cab.z[1],C.cab.z[2]],rz=(z1+z2)/2,L=(z1-z2)*.9;o.push(CGL.rack(C.y+.16,(C.W*.62),rz-L/2,rz+L/2))}
 if(x.cargo==='ore'){const bk=-h2,zb=C.box[0],bh=C.box[1];o.push(CGL.ore(C.W*.82,bk+.3,zb-.25,bh-.24,.34,24,.62))}
 if(C.id==='mamont')o.push(CGL.ore(1,-3.3,-.2,1.79,.6,26,.62));
 if(x.cargo==='garbage'){const bk=-h2,y=C.box[1]+.05;o.push({b:{x:C.W*.9,z0:bk+.05,z1:C.box[0]-.1,y,w:.03,f:.05},i:[[13,-.5,y+.19,bk+.45,.2],[13,.1,y+.19,bk+.5,1],[13,.6,y+.19,bk+.4,2],[10,-.2,y+.28,bk+1.4,.3]]})}return o}
const CGF=new Map();
/* положение кузова: вектор центра и три оси. У игрока — по точкам каркаса у багажника */
function cgFrame(c,o){if(c===0){const g=PH.grid,k=CGF.me||(CGF.me=(()=>{const a=1,b=RZ[0];const c=[g[a][0][0],g[a][0][3],g[a][1][0],g[a][1][3],g[b][0][0],g[b][0][3],g[b][1][0],g[b][1][3]],m=[0,0,0];for(const n of c)for(let q=0;q<3;q++)m[q]+=PH.X0[n*3+q]/8;return{c,m}})());cellFrame(k.c,PH.x,cfT);o.m0=k.m;for(let q=0;q<3;q++){o.m[q]=cfT.m[q];o.r[q]=cfT.r[q];o.u[q]=cfT.u[q];o.f[q]=cfT.f[q]}return o}
 cgQ.setFromEuler(cgE.set(c.rx||0,c.yaw,c.rz||0,'YXZ'));o.m0=CG0;o.m[0]=c.x;o.m[1]=c.y||0;o.m[2]=c.z;for(const [v,a] of[[cgV.set(1,0,0),o.r],[cgW.set(0,1,0),o.u],[cgU.set(0,0,1),o.f]]){v.applyQuaternion(cgQ);a[0]=v.x;a[1]=v.y;a[2]=v.z}return o}
const CG0=[0,0,0],cgQ=new T.Quaternion(),cgE=new T.Euler(),cgV=new T.Vector3(),cgW=new T.Vector3(),cgU=new T.Vector3(),cgM=new T.Matrix4(),cgF0=()=>({m:[0,0,0],r:[1,0,0],u:[0,1,0],f:[0,0,1],m0:CG0,q:new T.Quaternion()}),cfQ=(F,q)=>q.setFromRotationMatrix(cgM.makeBasis(cgV.set(...F.r),cgW.set(...F.u),cgU.set(...F.f)));
const cgW_=(F,l,o)=>{const a=l[0]-F.m0[0],b=l[1]-F.m0[1],c=l[2]-F.m0[2];for(let k=0;k<3;k++)o[k]=F.m[k]+F.r[k]*a+F.u[k]*b+F.f[k]*c;return o};
/* предмет на своё место */
function cargoPut(p){const g=p.cg,F=cgFrame(g.c,cgF0()),w=cgW_(F,g.l,[0,0,0]);cfQ(F,p.q);p.q.multiply(cgQ.setFromAxisAngle(cgV.set(0,1,0),g.a));p.x=p.x0=w[0];p.y=p.y0=w[1];p.z=p.z0=w[2];p.vx=p.vy=p.vz=p.w=0;p.on=false;p.rest=p.wt=p.lv=0;p.lt=null;p.bl=null;g.off=0;g.t=0;g.jt=0;PP.dirty=true}
const cgAdd=(L,c,D,me)=>{for(const [k,x,y,z,a=0] of D.i)L.push({k,x0:x,y0:y,z0:z,ry:0,stack:-1,x,y,z,vx:0,vy:0,vz:0,q:new T.Quaternion(),ax:new T.Vector3(1,0,0),w:0,on:false,rest:0,cg:{c,b:D.b,l:[x,y,z],a,off:0,t:0,jt:0,me}})};
/* список для сцены: у каких чужих машин есть груз */
function cargoScene(s){const L=s.pp.L;for(let i=L.length-1;i>=0;i--)if(L[i].cg&&!L[i].cg.me)L.splice(i,1);for(const c of s.sliders||[]){const D=c.o?.geometry?.userData.load;if(D)cgAdd(L,c,D)}for(const p of L)if(p.cg&&!p.cg.me)cargoPut(p)}
/* груз своей машины: пересобираем при каждом старте */
function cargoMe(){const L=PP.L;if(!L||!SC)return;const n=L.length;for(let i=L.length-1;i>=0;i--)if(L[i].cg?.me)L.splice(i,1);CGF.me=null;CGF.delete(0);const D=SC.hopper?[]:cargoOf(SHAPE);for(const d of D)cgAdd(L,0,d,1);for(const p of L)if(p.cg?.me)cargoPut(p);if(L.length!==n)for(const q of REC)q.p=null;PP.dirty=true}
const cargoTruck=c=>{for(const p of PP.L)if(p.cg&&p.cg.c===c)cargoPut(p)};
/* сколько груза ещё в кузове: для уровней с доставкой */
const cargoLeft=()=>{let n=0,a=0;for(const p of PP.L)if(p.cg?.me){a++;if(!p.cg.off&&p.lv!==9)n++}return[n,a]};
/* ---------- шаг ---------- */
const cgSeen=new Set();
function cargoFrames(dt){cgSeen.clear();for(const p of PP.L){const g=p.cg;if(!g||g.off)continue;let e=CGF.get(g.c);if(!cgSeen.has(g.c)){cgSeen.add(g.c);if(!e){e={a:cgF0(),b:cgF0(),n:0};CGF.set(g.c,e)}const t=e.a;e.a=e.b;e.b=t;cgFrame(g.c,e.b);cfQ(e.b,e.b.q);if(!e.n){e.n=1;cgFrame(g.c,e.a);cfQ(e.a,e.a.q)}const d=Math.hypot(e.b.m[0]-e.a.m[0],e.b.m[1]-e.a.m[1],e.b.m[2]-e.a.m[2]);e.tp=d>1.2;e.v=d/dt;e.dq=(e.dq||new T.Quaternion()).copy(e.b.q).multiply(cgQ.copy(e.a.q).invert());e.tl=1-Math.abs(e.dq.w)}
  if(e.tp){cargoPut(p);continue}if(!p.on&&(e.v>.12||e.tl>1e-7&&e.v>.03)){p.on=true;p.rest=0}}}
/* предмет в кузове. Возвращает true, пока лежит или летит над кузовом */
const cgP=[0,0,0],cgA=[0,0,0];
function cargoStep(p,K,dt){const g=p.cg,e=CGF.get(g.c);if(!e)return false;const F=e.b,B=g.b,X=p.x-F.m[0],Y=p.y-F.m[1],Z=p.z-F.m[2];let lx=X*F.r[0]+Y*F.r[1]+Z*F.r[2]+F.m0[0],ly=X*F.u[0]+Y*F.u[1]+Z*F.u[2]+F.m0[1],lz=X*F.f[0]+Y*F.f[1]+Z*F.f[2]+F.m0[2];
 const inn=Math.abs(lx)<B.x+K.R*.4&&lz>B.z0-K.R*.4&&lz<B.z1+K.R*.4;if(!inn||ly<B.y-.35||ly>B.y+4){g.t+=dt;if(g.t>.12){g.off=1;p.rest=0}return false}g.t=0;
 /* скорость дна под предметом */cgP[0]=lx;cgP[1]=ly;cgP[2]=lz;cgW_(e.a,cgP,cgA);const vx=(p.x-cgA[0])/dt,vy=(p.y-cgA[1])/dt,vz=(p.z-cgA[2])/dt;let rx=p.vx-vx,ry=p.vy-vy,rz=p.vz-vz,ch=0;
 cgV.set(0,1,0).applyQuaternion(p.q);const up=Math.abs(cgV.x*F.u[0]+cgV.y*F.u[1]+cgV.z*F.u[2]),sup=up*K.h+Math.sqrt(1-Math.min(1,up*up))*K.R*.9;const dot=a=>rx*a[0]+ry*a[1]+rz*a[2],add=(a,k)=>{rx+=a[0]*k;ry+=a[1]*k;rz+=a[2]*k;ch=1};
 /* борта */const top=ly-sup<B.y+B.w,mx=B.x-K.R*.72;if(top){if(Math.abs(lx)>mx){const s=Math.sign(lx),n=dot(F.r)*s;lx=s*mx;ch=1;if(n>0)add(F.r,-s*n*1.2)}if(lz<B.z0+K.R*.72){const n=dot(F.f);lz=B.z0+K.R*.72;ch=1;if(n<0)add(F.f,-n*1.2)}}if(ly-sup<B.y+B.f&&lz>B.z1-K.R*.72){const n=dot(F.f);lz=B.z1-K.R*.72;ch=1;if(n>0)add(F.f,-n*1.2)}
 /* соседи по кузову */let on=0;for(const q of PP.L){if(q===p||!q.cg||q.cg.c!==g.c||q.cg.off||q.lv===9)continue;const a=q.x-F.m[0],b=q.y-F.m[1],c=q.z-F.m[2],qx=a*F.r[0]+b*F.r[1]+c*F.r[2]+F.m0[0],qy=a*F.u[0]+b*F.u[1]+c*F.u[2]+F.m0[1],qz=a*F.f[0]+b*F.f[1]+c*F.f[2]+F.m0[2],Q=PK[q.k],dx=lx-qx,dy=ly-qy,dz=lz-qz,h=Math.hypot(dx,dz),RR=(K.R+Q.R)*.9,HH=(K.h+Q.h);if(h>RR||Math.abs(dy)>HH)continue;if(Math.abs(dy)>HH*.55&&h<RR*.8){if(dy>0){ly=qy+HH;ch=1;const n=dot(F.u);if(n<0)add(F.u,-n);on=2}}else{const d=h||.01,k=(RR-d)*.35;lx+=dx/d*k;lz+=dz/d*k;ch=1;if(!q.on&&k>.004){q.on=true;q.rest=0}}}
 if(ly<B.y+sup){ly=B.y+sup;ch=1;const n=dot(F.u);if(n<0){add(F.u,-n*(n<-1?1.18:1));if(n<-1.3&&-n>(PP.hit||0)){PP.hit=-n*1.6;PP.hk=p.k;PP.hx=p.x;PP.hz=p.z}}on=1}
 if(on){/* трение о дно и тряска на ходу */const n=dot(F.u);let tx=rx-F.u[0]*n,ty=ry-F.u[1]*n,tz=rz-F.u[2]*n;const l=Math.hypot(tx,ty,tz),m=(p.k===11?7.4:p.k===12||p.k===15?6.2:4.6)*(PH.gk??1)*dt,k=l>m?m/l:1;rx-=tx*k;ry-=ty*k;rz-=tz*k;ch=1;if(e.v>2.5&&(g.jt-=dt)<0){g.jt=rnd(.05,.17);const q=Math.min(e.v,30)*rnd(.006,.034)*(p.k===12?.62:1);rx+=F.u[0]*q+rnd(-.5,.5)*q;ry+=F.u[1]*q;rz+=F.u[2]*q+rnd(-.5,.5)*q;p.ax.set(rnd(-1,1),rnd(-.5,.5),rnd(-1,1)).normalize();p.w=Math.min(3,q*3)}
  /* лежит гранью на дне */cgW.set(...F.u);if(up<.5&&K.h/K.R<.95){cgU.copy(cgV).addScaledVector(cgW,-cgV.dot(cgW)).normalize();if(up<.2)cgW.copy(cgU)}if(cgV.dot(cgW)<0)cgW.negate();p.q.premultiply(pQ.setFromUnitVectors(cgV,cgW).slerp(pI,Math.exp(-7*dt)));p.w*=Math.exp(-9*dt);if(e.v<.08&&l<.06&&Math.abs(n)<.12){p.rest+=dt;if(p.rest>.6)p.on=false}else p.rest=0}
 p.q.premultiply(e.dq);if(ch){cgP[0]=lx;cgP[1]=ly;cgP[2]=lz;cgW_(F,cgP,cgA);p.x=cgA[0];p.y=cgA[1];p.z=cgA[2];p.vx=vx+rx;p.vy=vy+ry;p.vz=vz+rz}return true}
