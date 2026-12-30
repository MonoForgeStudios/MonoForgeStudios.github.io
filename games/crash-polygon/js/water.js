'use strict';
/* Вода: дно с настоящей глубиной, волны, круги и брызги. Физика (phys.js) берёт отсюда уровень и дно */
const WT={t:0,L:[],rip:Array.from({length:8},()=>new T.Vector4(0,0,99,0)),ri:0,st:0};
const wvn=(x,z)=>{const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,s=u*u*(3-2*u),t=v*v*(3-2*v);return lerp(lerp(h01(a,b),h01(a+1,b),s),lerp(h01(a,b+1),h01(a+1,b+1),s),t)};
const waveAt=(x,z,t)=>.045*Math.sin(x*.5+t*1.2)+.04*Math.sin(z*.43-t+x*.3);
const floorAt=(x,z)=>SC&&SC.wet?SC.wet.floor(x,z):CHM.on?CHM.B:0,CELL=1500/700;
/* o: x0,x1,z0,z1 — край кратен клетке дальней земли; y — уровень; s — метры от берега внутрь; dm — наибольшая глубина; base — высота земли */
function lake(G,o){const nx=Math.round((o.x1-o.x0)/CELL),nz=Math.round((o.z1-o.z0)/CELL),D=new Float32Array((nx+1)*(nz+1)),g=new T.PlaneGeometry(o.x1-o.x0,o.z1-o.z0,nx,nz).rotateX(-Math.PI/2),P=g.attributes.position,cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2,col=[],uv=g.attributes.uv,K=new T.Color(),c=o.cols.map(q=>new T.Color(q));
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const n=j*(nx+1)+i,x=o.x0+i*CELL,z=o.z0+j*CELL,s=o.s(x,z),m=o.dm(x,z),d=s>0&&i&&j&&i<nx&&j<nz?m*(1-Math.exp(-s*.34/m)):0;D[n]=d;P.setXYZ(n,x-cx,(o.base?o.base(x,z):0)-.08-d,z-cz);uv.setXY(n,x/20,z/20);
  /* трава, песок, ил */K.copy(c[0]).lerp(c[1],h01(i,j));const a=sstep(-3.5,-.6,s);K.lerp(c[2],a);K.lerp(c[3],sstep(.8,5.5,d));const q=.92+.16*h01(i*3,j*7);col.push(K.r*q,K.g*q,K.b*q)}
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();const b=new T.Mesh(g,vmat({roughness:1,...(o.map?{map:o.map}:{})}));b.position.set(cx,0,cz);b.receiveShadow=true;G.add(b);
 const wg=g.clone(),wp=wg.attributes.position,ix=[],I=g.index.array;for(let i=0;i<wp.count;i++)wp.setY(i,0);for(let i=0;i<I.length;i+=3)if(D[I[i]]>.02||D[I[i+1]]>.02||D[I[i+2]]>.02)ix.push(I[i],I[i+1],I[i+2]);wg.setIndex(ix);wg.deleteAttribute('color');wg.deleteAttribute('uv');wg.deleteAttribute('normal');wg.setAttribute('dep',new T.BufferAttribute(D.map(d=>d+o.y),1));
 const m=waterMat(o),w=new T.Mesh(wg,m);w.position.set(cx,o.y,cz);w.renderOrder=4;w.frustumCulled=false;G.add(w);WT.L.push(m);
 return{y:o.y,floor(x,z){const a=(x-o.x0)/CELL,b=(z-o.z0)/CELL;if(!(a>0&&b>0&&a<nx&&b<nz))return 0;const i=a|0,j=b|0,u=a-i,v=b-j,n=j*(nx+1)+i,e=n+nx+1;return-((D[n]*(1-u)+D[n+1]*u)*(1-v)+(D[e]*(1-u)+D[e+1]*u)*v)}}}
function waterMat(o){const U=T.UniformsUtils.clone(T.UniformsLib.fog);Object.assign(U,{t:{value:0},am:{value:o.am||.18},rp:{value:WT.rip},sd:{value:SUN},a:{value:rawc(o.sky[0])},b:{value:rawc(o.sky[1])},c:{value:rawc(o.sky[2])},c0:{value:rawc(o.sh)},c1:{value:rawc(o.dp)}});U.nk=ENV.wn;
 return new T.ShaderMaterial({uniforms:U,fog:true,transparent:true,depthWrite:false,toneMapped:false,vertexShader:`attribute float dep;uniform float t;varying vec3 w;varying float d;
#include <fog_pars_vertex>
void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=.045*sin(p.x*.5+t*1.2)+.04*sin(p.z*.43-t+p.x*.3);w=p.xyz;d=dep;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,fragmentShader:`uniform float t;uniform vec4 rp[8];uniform vec3 sd,a,b,c,c0,c1;uniform float am,nk;varying vec3 w;varying float d;
#include <fog_pars_fragment>
float h(vec2 p){p=fract(p*vec2(.1031,.1097));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x*7.);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){return n(p*.55+vec2(t*.35,t*.2))*.5+n(p*1.35-vec2(t*.5,-t*.3))*.24+n(p*3.1+vec2(-t*.6,t*.7))*.09;}
void main(){if(d<=-.03)discard;vec2 p=w.xz;float far=length(cameraPosition-w),e=.09+far*.004,h0=H(p);vec2 g=vec2(H(p+vec2(e,0.))-h0,H(p+vec2(0.,e))-h0)/e*(.42/(1.+far*.018));float fm=0.;
for(int i=0;i<8;i++){vec2 q=p-rp[i].xy;float l=length(q)+.01,A=rp[i].z,f=l-A*2.7-.3;if(A>5.||abs(f)>2.6&&l>1.5)continue;float k=rp[i].w*exp(-A*.8);g+=q/l*exp(-f*f*1.1)*sin(f*6.5)*k*.9;fm+=smoothstep(.34,.0,abs(f))*k*.55+smoothstep(1.7+A*.8,.2,l)*k*.34*step(A,3.)*n(p*4.+t);}
vec3 N=normalize(vec3(-g.x,1.,-g.y)),V=normalize(cameraPosition-w);float F=.025+.8*pow(1.-max(dot(N,V),0.),4.5);vec3 R=reflect(-V,N);float y=abs(R.y);
vec3 s=mix(mix(c,b,smoothstep(-.02,.22,y)),a,smoothstep(.15,.85,y));float dd=max(d,0.);vec3 k=mix(c0,c1,1.-exp(-dd*.42))*(.86+.28*h0);
float al=mix(am,.76,1.-exp(-dd*.75));k=mix(k,s,F);al=max(al,F*.95);
float sp=pow(max(dot(normalize(vec3(R.x,y,R.z)),sd),0.),220.);k+=vec3(1.,.93,.78)*sp*1.3;al=min(1.,al+sp);
float sh=smoothstep(.34,.05,dd+.12*n(p*1.8+t*.4)+.05*sin(t*1.4+dd*18.));fm+=sh*.55*smoothstep(.35,.7,n(p*3.2-t*.25));fm=clamp(fm,0.,.9);k=mix(k,vec3(.95,.985,1.),fm);al=max(al,fm);al*=smoothstep(-.03,.05,d);
gl_FragColor=vec4(k,al);
gl_FragColor.rgb*=nk;
#include <fog_fragment>
}`})}
function ripple(x,z,a){const r=WT.rip[WT.ri=(WT.ri+1)%8];r.set(x,z,0,a)}
function waterTick(dt){WT.t+=dt;for(const r of WT.rip)r.z+=dt;for(const m of WT.L)m.uniforms.t.value=WT.t}
const FOAM=['#ffffff','#e6f6fb','#c8e9f3'],DROP=['#dff4fb','#a9dcea','#ffffff'];
/* Всплеск: корона капель, столб и пена. k от 0 до 1 */
function splash(x,z,k,vx=0,vz=0){const y=SC.wet.y+.05;k=clamp(k,.05,1);const o={vx:vx*.25,vz:vz*.25};puff(x,y,z,6+34*k|0,DROP,1.5+4.5*k,.07+.07*k,1.1+.7*k,{...o,g:9.8,up:2+6*k,dr:.25,al:.95});puff(x,y,z,3+12*k|0,FOAM,.8+2.4*k,.35+.6*k,.55+.5*k,{...o,g:6,up:1.2+3.6*k,grow:1.3,dr:1.2,al:.5});if(G.fx-(WT.rT||0)>.12||k>.5){WT.rT=G.fx;ripple(x,z,.35+.9*k)}}
/* Машина и вода: брызги там, где корпус входит в воду, пузыри из тонущего салона */
function wetTick(dt){const S=PH,W=SC.wet;if(!W){return}let m=0,X=0,Z=0,n=0;for(const e of S.spl){m=Math.max(m,e[2]);X+=e[0]*e[2];Z+=e[1]*e[2];n+=e[2]}
 if(n){X/=n;Z/=n;const k=clamp(m/14,0,1);if(m>1.2){for(let i=0;i<Math.min(3,S.spl.length);i++){const e=S.spl[S.spl.length*Math.random()|0];splash(e[0],e[1],k*rnd(.35,.8),S.vv?.[0]||0,S.vv?.[1]||0)}if(m>4)splash(X,Z,k);if(G.fx-(WT.sT||0)>.16){WT.sT=G.fx;sfx.splash(clamp(m/12,.12,1),sideOf(X,Z))}}}S.spl.length=0;
 const wk=S.wetK||0;if(wk>.05){const c=RQ[0].c;/* след на воде */if(S.sp>1&&Math.random()<dt*9){ripple(c[0]+rnd(-.8,.8),c[2]+rnd(-.8,.8),clamp(S.sp*.07,.12,.6));if(S.sp>4)splash(c[0]+rnd(-1,1),c[2]+rnd(-1.5,1.5),clamp(S.sp/40,.05,.4))}
  else if(wk<.97&&Math.random()<dt*1.6)ripple(c[0],c[2],.22);
  if(S.flood>.25&&S.flood<2.6&&Math.random()<dt*(S.flood>.8?13:6)){const a=rnd(-1,1)*SHAPE.W,b=rnd(-.8,.8);puff(c[0]+a,W.y+.06,c[2]+b,2,FOAM,.35,.13,.7,{g:.2,up:.25,al:.8,dr:2});if(Math.random()<.18){ripple(c[0]+a,c[2]+b,.2)}if(G.fx-(WT.bT||0)>.3){WT.bT=G.fx;sfx.bubble(sideOf(c[0],c[2]))}}}}
