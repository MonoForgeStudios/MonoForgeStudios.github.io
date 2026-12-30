'use strict';
/* Общие помощники: математика, случайность по зерну, склейка геометрии */
const $=i=>document.getElementById(i),T=window.THREE,TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const angd=a=>Math.atan2(Math.sin(a),Math.cos(a)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
function rng(s){s=(s*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
/* Плавная кривая через точки [[x,y],...] */
function curve(P){const n=P.length,m=P.map((p,i)=>i===0?(P[1][1]-p[1])/(P[1][0]-p[0]):i===n-1?(p[1]-P[i-1][1])/(p[0]-P[i-1][0]):(()=>{const a=(p[1]-P[i-1][1])/(p[0]-P[i-1][0]),b=(P[i+1][1]-p[1])/(P[i+1][0]-p[0]);return a*b<=0?0:2*a*b/(a+b)})());
 return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(-2*b+3*a)*P[i+1][1]+(b-a)*h*m[i+1]}}
const _m=()=>new T.Matrix4();
/* Дальние машины: мелкие детали и салон уходят в конец списка и вдали не рисуются. Стёкла (метка 5) остаются последними */
function lodSort(L,mk,A){const n=A[0].length/3,E=L.map((q,i)=>({a:q[0],b:i+1<L.length?L[i+1][0]:n,s:q[1],t:0}));let k=0,t=0;for(const e of E){while(k<mk.length&&mk[k][0]<=e.a)t=mk[k++][1];e.t=t;e.o=t===5?3:t!==2&&t!==12&&(e.s<.34||t===1&&e.s<1)?2:t===1||e.s<.34?1:0}/* 2 — мелочь: при ударе сдвигается целиком, гнуть её незачем */L.rg=[];const S=[0,1,2,3].flatMap(o=>E.filter(e=>e.o===o)),B=A.map(()=>[]);mk.length=0;let at=0,lt=0;L.cf=0;for(const e of S){if(e.t!==lt){mk.push([at,e.t]);lt=e.t}for(let q=0;q<4;q++){const w=q===3?2:3;for(let i=e.a*w;i<e.b*w;i++)B[q].push(A[q][i])}if(e.o===2)L.rg.push(at,at+e.b-e.a);at+=e.b-e.a;if(e.o===0)L.cf=at}A.forEach((a,q)=>{a.length=0;for(const v of B[q])a.push(v)})}
/* Склейка деталей: цвет хранится в вершинах */
function Merge(){const p=[],n=[],c=[],u=[],mk=[];const api={mark(k){mk.push([p.length/3,k]);return api},
 add(g,col,o={}){g=g.index?g.toNonIndexed():g.clone();const m=_m().compose(new T.Vector3(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(new T.Euler(...(o.r||[0,0,0]))),new T.Vector3(...(Array.isArray(o.s)?o.s:[o.s||1,o.s||1,o.s||1])));
  if(o.m)m.premultiply(o.m);g.applyMatrix4(m);if(o.flat)g.computeVertexNormals();if(api.lod){g.computeBoundingBox();const b=g.boundingBox;api.lod.push([p.length/3,Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z)])}const k=new T.Color(col===null?'#fff':col),b=o.b||1,A=g.attributes,P=A.position.array,N=A.normal.array,U=A.uv?A.uv.array:null,R=o.rnd||Math.random,V=col===null?A.color.array:null;
  for(let i=0;i<P.length;i+=9){const j=(1+(o.j||0)*(R()-.5))*b;for(let q=0;q<9;q++){p.push(P[i+q]);n.push(N[i+q])}for(let q=0;q<3;q++){if(V){const v=i+q*3;c.push(V[v],V[v+1],V[v+2])}else c.push(k.r*j+(o.tg?4:0),k.g*j,k.b*j);const w=(i/3+q)*2;u.push(U?U[w]:0,U?U[w+1]:0)}}g.dispose();return api},
 get empty(){return!p.length},
 geo(){const g=new T.BufferGeometry();if(api.lod)lodSort(api.lod,mk,[p,n,c,u]);const f=(k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));f('position',p,3);f('normal',n,3);f('color',c,3);f('uv',u,2);if(mk.length)g.userData.marks=mk;if(api.lod){g.userData.cf=api.lod.cf;g.userData.rg=api.lod.rg}return g}};return api}
const box=(x,y,z)=>new T.BoxGeometry(x,y,z),cone=(r,h,s=7)=>new T.ConeGeometry(r,h,s),cyl=(a,b,h,s=12,o=false)=>new T.CylinderGeometry(a,b,h,s,1,o),ball=(r,d=1)=>new T.IcosahedronGeometry(r,d),orb=(r,s=14)=>new T.SphereGeometry(r,s,s*.7|0),tor=(r,t,a=6,b=16,arc=TAU)=>new T.TorusGeometry(r,t,a,b,arc);
/* Коробка со скруглёнными рёбрами */
function rbox(w,h,d,r=.03,s=3){const g=new T.BoxGeometry(w,h,d,s,s,s),P=g.attributes.position,N=g.attributes.normal,a=w/2-r,b=h/2-r,c=d/2-r,v=new T.Vector3();
 for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),X=clamp(x,-a,a),Y=clamp(y,-b,b),Z=clamp(z,-c,c);v.set(x-X,y-Y,z-Z);if(v.lengthSq()<1e-9)v.set(N.getX(i),N.getY(i),N.getZ(i));v.normalize();P.setXYZ(i,X+v.x*r,Y+v.y*r,Z+v.z*r);N.setXYZ(i,v.x,v.y,v.z)}return g}
/* Лоскут поверхности fn(u,v)->[x,y,z] */
function patch(fn,nu=8,nv=3){const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(...fn(i/nu,j/nv));uv.push(i/nu,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
function canvasTex(w,h,f,o={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(!o.data)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(o.rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
