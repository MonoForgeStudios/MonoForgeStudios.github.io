'use strict';
/* Машины. Кузов вытягивается по сечениям, арки вырезаны по-настоящему. Перёд смотрит в +Z. Все модели вымышленные. */
const CARS=[
{id:'peskar',name:'Пескарь',note:'Маленький, послушный, всё прощает',stars:0,st:{v:45,a:13.5,g:1.1,n:1},cols:['#e8b21f','#3aa0a8','#e9e4d8','#d2452f'],
 L:3.7,W:.81,wb:[1.16,-1.14],wr:.31,ride:.24,flare:.03,rim:'steel',
 deck:[[-1.85,.86],[-1.6,.9],[-.6,.9],[.62,.88],[1.3,.84],[1.7,.76],[1.85,.68]],plan:[[-1.85,.88],[-1.5,.97],[0,1],[1.3,.97],[1.85,.84]],cab:{z:[.92,.34,-1.28,-1.72],y:1.44,tw:.83,b:[-.42,-.34],c:-1.18},x:'retro'},
{id:'rys',name:'Рысь',note:'Раллийный хэтч, цепкий в заносе',stars:7,st:{v:49,a:15.500,g:1.2,n:1.05},cols:['#1f56c8','#f2f3f5','#e2452b','#34a05a'],
 L:4.05,W:.9,wb:[1.27,-1.24],wr:.345,ride:.2,flare:.075,rim:'ten',
 deck:[[-2.02,.92],[-1.7,.95],[-.7,.94],[.8,.9],[1.45,.82],[1.85,.7],[2.02,.6]],plan:[[-2.02,.88],[-1.6,.98],[0,.98],[1.5,.97],[2.02,.82]],cab:{z:[1.08,.3,-1.22,-1.8],y:1.44,tw:.76,b:[-.4,-.3],c:-1.1},x:'rally'},
{id:'zubr',name:'Зубр',note:'Тяжёлый вездеход, таранит сугробы',stars:20,st:{v:51,a:16.500,g:1.3,n:1.1},cols:['#5d6b45','#c9702b','#2c3440','#e7e3d6'],
 L:4.35,W:.97,wb:[1.42,-1.36],wr:.45,ride:.44,flare:.12,rim:'beadlock',
 deck:[[-2.17,1.22],[-1.9,1.25],[-.6,1.25],[.75,1.23],[1.6,1.19],[2.05,1.12],[2.17,1.02]],plan:[[-2.17,.93],[-1.9,.98],[0,.98],[1.8,.97],[2.17,.9]],cab:{z:[.92,.5,-1.78,-2.08],y:1.92,tw:.86,b:[-.36,-.24],c:-1.72},x:'suv'},
{id:'grom',name:'Гром',note:'Длинный капот, злой мотор, любит боком',stars:40,st:{v:55,a:19,g:1.18,n:1.15},cols:['#b3161f','#1b1d24','#e8641b','#dfe3ea'],
 L:4.75,W:.97,wb:[1.5,-1.38],wr:.37,ride:.17,flare:.055,rim:'five',
 deck:[[-2.37,.86],[-2.05,.93],[-1.5,.94],[-.6,.9],[.7,.9],[1.7,.86],[2.15,.79],[2.37,.68]],plan:[[-2.37,.88],[-1.9,.98],[-1.2,1.02],[0,.96],[1.5,1],[2.05,.96],[2.37,.86]],cab:{z:[.62,-.2,-1.02,-1.86],y:1.33,tw:.7,b:[-.72,-.64],c:-.98},x:'muscle'},
{id:'kometa',name:'Комета',note:'Низкий клин для огромной скорости',stars:65,st:{v:60,a:22,g:1.32,n:1.25},cols:['#f0a500','#d61f2c','#eef1f5','#1746c4'],
 L:4.45,W:1,wb:[1.36,-1.3],wr:.355,ride:.13,flare:.05,rim:'blade',
 deck:[[-2.22,.8],[-1.9,.87],[-1.3,.9],[-.5,.82],[.7,.77],[1.36,.82],[1.8,.63],[2.22,.36]],plan:[[-2.22,.93],[-1.7,1.02],[-1.1,1.02],[-.1,.93],[1.3,.98],[1.8,.92],[2.22,.7]],cab:{z:[1.12,.02,-.52,-1.72],y:1.13,tw:.62,b:[-.6,-.52],c:-.5},x:'super'},
{id:'avrora',name:'Аврора',note:'Прототип, который ловит северный ветер',stars:95,st:{v:66,a:25,g:1.42,n:1.4},cols:['#e9eef6','#10131c','#5b2bd6','#0f8f86'],
 L:4.7,W:1.03,wb:[1.45,-1.42],wr:.37,ride:.1,flare:.03,rim:'aero',
 deck:[[-2.35,.72],[-2,.8],[-1.42,.88],[-.6,.72],[.6,.69],[1.45,.86],[1.95,.62],[2.35,.3]],plan:[[-2.35,.95],[-1.6,1.03],[-.9,.98],[-.1,.86],[.7,.9],[1.4,1.02],[1.9,.97],[2.35,.76]],cab:{z:[1.3,.3,-.4,-2.05],y:1.08,tw:.5,b:null,c:-.62},x:'hyper'}];

const MAT={};
function mats(){if(MAT.glass)return;const S=o=>new T.MeshStandardMaterial(o);
 MAT.glass=S({color:'#0b1220',metalness:.55,roughness:.06,side:2,envMapIntensity:1.35});
 MAT.trim=S({vertexColors:true,metalness:.1,roughness:.62,side:2});MAT.chrome=S({vertexColors:true,metalness:.95,roughness:.22,side:2,envMapIntensity:1.2});
 MAT.lamp=new T.MeshBasicMaterial({vertexColors:true,side:2,toneMapped:false});MAT.under=S({color:'#06080c',roughness:1,side:2,envMapIntensity:.1})}
const carCache={};
function carGeo(C){if(carCache[C.id])return carCache[C.id];
 const h2=C.L/2,deck=curve(C.deck),plan=curve(C.plan),W=C.W,R=C.wr*1.17,wy=C.wr,sill=C.ride,X=C.x;
 const paint=Merge(),trim=Merge(),chrome=Merge(),front=Merge(),rear=Merge(),blackM=Merge();
 const arch=z=>{for(const w of C.wb){const d=Math.abs(z-w);if(d<R)return Math.min(deck(z)-.03,Math.max(sill,wy+Math.sqrt(R*R-d*d)))}const e=sstep(h2-.55,h2,Math.abs(z));return sill+e*(X==='suv'?.16:.07)};
 const prof=curve([[0,.955],[.22,.985],[.5,1],[.66,.992],[.8,.972],[1,.93]]);
 const surf=(z,y)=>{const yt=deck(z);let x=W*plan(z)*prof(clamp((y-sill)/(yt-sill),0,1));for(const w of C.wb){const d=Math.hypot(z-w,y-wy)-R;if(d<.26&&y>wy*.4)x+=C.flare*sstep(.26,.0,d)}if(X==='super'||X==='hyper'){const k=Math.exp(-(((z+.35)/.55)**2))*Math.exp(-(((y-.45)/.2)**2));x-=k*.09}return x};
 const crown=X==='suv'?.03:.055,deckY=(z,x)=>{const w=W*plan(z)*.93,t=clamp(Math.abs(x)/w,0,1);let y=deck(z)+crown*(1-t*t);if(X==='super'||X==='hyper'){for(const q of C.wb)y+=.05*Math.exp(-(((z-q)/.5)**2))*Math.exp(-(((t-.72)/.2)**2))*(q>0?1.3:1);if(z>.6)y-=.05*Math.exp(-(((z-1.55)/.6)**2))*(1-t)}if(X==='muscle'&&z>.7)y+=.035*Math.exp(-((x/.3)**2))*sstep(.7,1,z)*sstep(2.3,1.9,z);return y};
 const endB=(z,y)=>{const a=Math.abs(z),e=sstep(h2-.6,h2,a);if(!e)return 0;const s=Math.sign(z),yb=sill+.07,yt=deck(z),t=clamp((y-yb)/(yt-yb),0,1.2),k=(s>0?{super:.5,hyper:.5,suv:.1,muscle:.2,retro:.14,rally:.3}:{super:.2,hyper:.25,suv:.06,muscle:.22,retro:.12,rally:.18})[X];return-s*e*k*(t-.34)**2};
 /* кузов */
 const side=[0,.12,.28,.45,.6,.74,.88,1],top=[.97,.85,.6,.3];
 const zs=[];const N=X==='suv'?46:52;for(let i=0;i<=N;i++){const t=i/N*2-1;zs.push(h2*Math.sign(t)*(1-(1-Math.abs(t))**1.25))}for(const w of C.wb)for(const s of[-1,1]){zs.push(w+s*R*.9999,w+s*(R+.002));for(const q of[.985,.94,.86,.72,.5])zs.push(w+s*R*q)}zs.sort((a,b)=>a-b);
 const ring=z=>{const yb=arch(z),yt=deck(z),h=[];for(const t of side){const y=lerp(yb,yt,t);h.push([surf(z,y),y])}const w=W*plan(z)*.93;for(const f of top)h.push([w*f,deckY(z,w*f)]);const r=[...h.map(p=>[...p]),[0,deckY(z,0)],...h.reverse().map(p=>[-p[0],p[1]])];return r.map(([x,y])=>[x,y,z+endB(z,y)])};
 const rs=zs.map(ring),M=rs[0].length;
 paint.add(patch((u,v)=>rs[Math.round(u*(zs.length-1))][Math.round(v*(M-1))],zs.length-1,M-1),'#fff');
 const bow={retro:.1,rally:.16,suv:.05,muscle:.09,super:.3,hyper:.26}[X];
 const face=(s,x,y,o=0)=>{const z=s*h2,w=surf(z,y);return[x,y,z+endB(z,y)+s*(bow*(s>0?1:.6)*Math.max(0,1-(x/w)**2)+o)]};
 for(const s of[-1,1]){const r=rs[s>0?rs.length-1:0],H=(M-1)/2;paint.add(patch((u,v)=>{const j=Math.round(v*H),p=r[j],x=p[0]*(1-2*u),f=face(s,x,p[1]);return[x,p[1]+(j>=side.length?(deckY(s*h2,x)-p[1]):0),j===H?p[2]+s*bow*(s>0?1:.6):f[2]]},12,H),'#fff')}
 /* днище и арки */
 {const lo=Math.min(deck(h2*.8),deck(-h2*.8))-.2-sill;blackM.add(box(W*1.45,Math.max(.12,lo),C.L*.8),'#000',{p:[0,sill+Math.max(.12,lo)/2+.02,0]});blackM.add(box(W*1.3,deck(0)-sill-.1,1.1),'#000',{p:[0,(deck(0)+sill)/2-.02,0]})}
 for(const w of C.wb)for(const s of[-1,1]){blackM.add(patch((u,v)=>{const a=lerp(-.25,Math.PI+.25,u);return[s*(W-.04-v*.4),wy+Math.sin(a)*R*1.01,w+Math.cos(a)*R*1.01]},22,1),'#000');blackM.add(patch((u,v)=>{const a=lerp(-.25,Math.PI+.25,u);return[s*(W-.44),wy+Math.sin(a)*R*v,w+Math.cos(a)*R*v]},22,1),'#000')}
 /* кабина */
 const c=C.cab,[z0,z1,z2,z3]=c.z,roof=curve([[z3,deck(z3)],[lerp(z3,z2,.55),lerp(deck(z3),c.y,X==='super'||X==='hyper'||X==='muscle'?.52:.62)],[z2,c.y-.035],[(z1+z2)/2,c.y],[z1,c.y-.03],[lerp(z1,z0,.5),lerp(c.y,deck(z0),.44)],[z0,deck(z0)]]);
 const cw=(z,y)=>{const yd=deck(z);return W*plan(z)*lerp(.9,c.tw,clamp((y-yd)/(c.y-yd),0,1)**1.15)*lerp(1,.86,sstep(z1-.3,z3,z)*(X==='suv'||X==='retro'?.25:1))};
 const cs=[0,.09,.36,.62,.86,1],ca=[.86,.5],cz=new Set([z3,z2,z1,z0,c.c]);if(c.b)c.b.forEach(z=>cz.add(z));for(let i=1;i<10;i++){cz.add(lerp(z0,z1,i/10));cz.add(lerp(z2,z3,i/10))}for(let i=1;i<8;i++)cz.add(lerp(z1,z2,i/8));const CZ=[...cz].sort((a,b)=>a-b);
 const cring=z=>{const yd=deck(z)-.015,yt=Math.max(yd+.004,roof(z)),h=[];for(const t of cs){const y=lerp(yd,yt,t);h.push([cw(z,y),y])}const e=h[h.length-1][0];for(const f of ca)h.push([e*f,yt+.05*(1-f*f)]);const r=[...h.map(p=>[...p]),[0,yt+.05],...h.reverse().map(p=>[-p[0],p[1]])];const b=z>z1?.16*sstep(z1,z0,z):z<z2?-.1*sstep(z2,z3,z):0;return r.map(([x,y])=>[x,y,z+b*(1-(x/(W*.9))**2)])};
 const cr=CZ.map(cring),cm=cr[0].length,pp=[],gi=[[],[],[]];cr.forEach(r=>r.forEach(p=>pp.push(...p)));
 for(let i=0;i<CZ.length-1;i++){const z=(CZ[i]+CZ[i+1])/2;for(let j=0;j<cm-1;j++){const q=Math.min(j,cm-2-j);let k;if(q===0)k=2;else if(q<4)k=c.b&&z>c.b[0]&&z<c.b[1]?2:z<c.c?0:1;else if(q<6)k=0;else k=z>z1||(z<z2&&X!=='hyper')?1:(X==='super'||X==='rally'||X==='hyper')?2:0;if(X==='hyper'&&q>=6&&z<z1)k=z>z2-.1?1:2;const a=i*cm+j,b=a+cm;gi[k].push(a,b,a+1,b,b+1,a+1)}}
 const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(pp,3));cg.setIndex([...gi[0],...gi[1],...gi[2]]);cg.computeVertexNormals();
 const sub=k=>{const g=cg.clone();g.setIndex(gi[k]);return g};paint.add(sub(0),'#fff');const glass=sub(1);trim.add(sub(2),'#0c0e13');
 const roofY=(z,x)=>{const y=roof(z),e=cw(z,y);return y+.05*(1-(x/e)**2)};
 const topY=(z,x)=>z<z0&&z>z3?Math.max(deckY(z,x),roofY(z,x)):deckY(z,x);
 /* линии дверей, пороги, ручки */
 const sl=(m,col,a,b,w=.012,n=10,o=.004)=>{for(const s of[-1,1])m.add(patch((u,v)=>{const z=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u),d=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/d,ny=(b[0]-a[0])/d,q=(v-.5)*w,Z=z+nx*q,Y=y+ny*q;return[s*(surf(Z,Y)+o),Y,Z]},n,1),col)};
 const dz0=Math.min(z0-.1,C.wb[0]-R-.1),dz1=c.b?c.b[0]-.05:-.55,dt=deck(0)-.03,db=sill+.1;
 sl(trim,'#0a0c10',[dz0,dt-.02],[dz0-.02,db]);sl(trim,'#0a0c10',[dz1,dt],[dz1+.03,db]);sl(trim,'#0a0c10',[dz0-.02,db],[dz1+.03,db]);
 if(X==='retro'||X==='suv')sl(trim,'#0a0c10',[C.wb[1]+R+.06,db],[C.wb[1]+R+.02,dt]);
 sl(trim,'#11141a',[C.wb[0]-R-.02,sill+.035],[C.wb[1]+R+.02,sill+.035],X==='suv'?.13:.085,16,.012);
 for(const s of[-1,1]){const y=dt-.13,z=dz1+.16;chrome.add(rbox(.03,.03,.16,.013),X==='retro'?'#e8edf5':'#3a4150',{p:[s*(surf(z,y)+.012),y,z]})}
 /* зеркала */
 for(const s of[-1,1]){const z=z0-.26,y=deck(z)+.1,x=cw(z,y)+.1;paint.add(rbox(.17,.11,.1,.04),'#fff',{p:[s*(x+.05),y+.02,z]});trim.add(rbox(.1,.03,.04,.012),'#0c0e13',{p:[s*(x-.04),y-.03,z]});chrome.add(box(.13,.08,.005),'#cfe0f5',{p:[s*(x+.05),y+.02,z-.052]})}
 for(const s of[-1,1])trim.add(rbox(.5,.012,.018,.005),'#0a0c10',{p:[s*.26-.08,deck(z0-.12)+.115,z0-.1+(X==='super'||X==='hyper'?.04:.06)],r:[0,s*.06,.05]});
 /* накладки на перёд и зад */
 const fp=(m,s,col,x0,x1,y0,y1,o=.008,b=1,sk=0,n=8)=>m.add(patch((u,v)=>{const x=lerp(x0,x1,u),y=lerp(y0,y1,v)+sk*(Math.abs(x)-Math.min(Math.abs(x0),Math.abs(x1)));return face(s,x,y,o)},n,3),col,{b});
 const both=(m,s,col,x0,x1,y0,y1,o,b,sk)=>{fp(m,s,col,x0,x1,y0,y1,o,b,sk);fp(m,s,col,-x0,-x1,y0,y1,o,b,sk)};
 const E=W*C.plan[C.plan.length-1][1]*.93,RE=W*C.plan[0][1]*.93,tf=C.deck[C.deck.length-1][1],tr=C.deck[0][1],bl='#090b10';
 const lampB=2.2;
 if(X==='retro'){for(const s of[-1,1]){const f=face(1,s*E*.72,.6);chrome.add(tor(.115,.02,8,24),'#f2f5fa',{p:[f[0],f[1],f[2]+.03]});front.add(orb(.108,18),'#fff3d0',{p:[f[0],f[1],f[2]+.01],s:[1,1,.4],b:1.8});front.add(rbox(.13,.045,.03,.012),'#ff9a2b',{p:[s*E*.74,.415,face(1,s*E*.74,.415)[2]+.02],b:1.1})}
  fp(trim,1,bl,-E*.5,E*.5,.52,.66,.01);for(let i=0;i<4;i++)fp(chrome,1,'#e6ebf3',-E*.5,E*.5,.53+i*.037,.543+i*.037,.022);
  for(const s of[1,-1]){chrome.add(patch((u,v)=>{const x=lerp(-W*.88,W*.88,u),a=v*TAU,p=face(s,x*.93,.36);return[x*1.02,.36+Math.cos(a)*.05,p[2]+s*(.05+Math.sin(a)*.028)]},14,8),'#e9eef6')}
  both(rear,-1,'#ff2a1f',RE*.66,RE*.95,.56,.76,.012,1.1);both(rear,-1,'#ff9a2b',RE*.66,RE*.95,.5,.55,.012,.9)}
 if(X==='rally'){both(trim,1,bl,E*.42,E*1.0,.5,.61,.008,1,.12);both(front,1,'#eaf4ff',E*.5,E*.94,.53,.585,.014,lampB,.12);both(front,1,'#bfe0ff',E*.46,E*.97,.605,.617,.014,2.4,.12);fp(trim,1,bl,-E*.38,E*.38,.44,.54,.008);fp(trim,1,bl,-E*.72,E*.72,.27,.4,.01);for(let i=0;i<9;i++){const x=lerp(-E*.66,E*.66,i/8);fp(chrome,1,'#3d4656',x-.008,x+.008,.28,.39,.02,1,0,1)}
  for(let i=0;i<4;i++){const x=(i-1.5)*.27,f=face(1,x*.95,.58);trim.add(cyl(.105,.085,.1,20).rotateX(Math.PI/2),'#14171d',{p:[x,.665,f[2]-.03]});front.add(new T.CircleGeometry(.092,20),'#fff2c8',{p:[x,.665,f[2]+.022],b:2});}
  both(rear,-1,'#ff2418',RE*.6,RE*.97,.68,.8,.012,1.2);fp(rear,-1,'#c01410',-RE*.6,RE*.6,.735,.755,.012,1);fp(trim,-1,bl,-RE*.8,RE*.8,.28,.42,.01)}
 if(X==='suv'){fp(trim,1,bl,-E*.95,E*.95,.78,1,.01);for(let i=0;i<7;i++){const x=lerp(-E*.42,E*.42,i/6);fp(paint,1,'#fff',x-.028,x+.028,.8,.98,.03,1,0,1)}for(const s of[-1,1]){const f=face(1,s*E*.74,.89);chrome.add(tor(.105,.018,8,22),'#cfd6e0',{p:[f[0],f[1],f[2]+.03]});front.add(new T.CircleGeometry(.1,22),'#fff6dd',{p:[f[0],f[1],f[2]+.03],b:2})}
  trim.add(rbox(W*2.02,.22,.26,.06),'#15181e',{p:[0,.62,h2+.05]});for(const s of[-1,1])trim.add(tor(.24,.03,8,14,Math.PI),'#15181e',{p:[s*.26,.72,h2+.17]});trim.add(cyl(.03,.03,.52).rotateZ(Math.PI/2),'#15181e',{p:[0,.96,h2+.17]});chrome.add(rbox(.3,.12,.12,.03),'#7f8a99',{p:[0,.64,h2+.2]});for(const s of[-1,1]){trim.add(tor(.035,.013,6,12),'#e2452b',{p:[s*.55,.6,h2+.2]})}
  trim.add(rbox(W*2,.2,.2,.05),'#15181e',{p:[0,.62,-h2-.03]});both(rear,-1,'#ff2a1f',RE*.78,RE*.97,.8,1.04,.014,1.1);
  trim.add(cyl(.4,.4,.24,28).rotateX(Math.PI/2),'#14161b',{p:[0,1.06,-h2-.17]});chrome.add(cyl(.22,.22,.02,20).rotateX(Math.PI/2),'#aab4c2',{p:[0,1.06,-h2-.3]});
  for(const s of[-1,1])trim.add(rbox(.12,.07,1.5,.03),'#1a1d24',{p:[s*(W+.06),.42,.03]});
  for(const s of[-1,1])trim.add(rbox(.04,.05,2.1,.02),'#1a1d24',{p:[s*.62,2.03,-.65]});for(let i=0;i<5;i++)trim.add(rbox(1.3,.03,.05,.012),'#1a1d24',{p:[0,2.05,.25-i*.45]});chrome.add(rbox(.5,.26,.36,.03),'#c23a22',{p:[-.3,2.19,-1.1]});trim.add(cyl(.21,.21,.2,20),'#14161b',{p:[.3,2.16,-1.05]});
  for(let i=0;i<4;i++){trim.add(rbox(.24,.17,.1,.03),'#14171d',{p:[(i-1.5)*.3,2.07,.44]});front.add(rbox(.2,.13,.02,.01),'#fff2c8',{p:[(i-1.5)*.3,2.07,.5],b:2})}
  trim.add(cyl(.035,.035,1.05),'#14171d',{p:[W*.93,1.55,.78],r:[-.35,0,0]});trim.add(rbox(.09,.13,.12,.03),'#14171d',{p:[W*.93,2.06,.62]})}
 if(X==='muscle'){fp(trim,1,bl,-E*.98,E*.98,.53,.68,.008);for(const s of[-1,1])for(const q of[.8,.58]){const f=face(1,s*E*q,.605);front.add(new T.CircleGeometry(.062,20),'#fff1cf',{p:[f[0],f[1],f[2]+.03],b:2.1});chrome.add(tor(.066,.011,6,20),'#dfe6ef',{p:[f[0],f[1],f[2]+.03]})}fp(chrome,1,'#59616e',-E*.46,E*.46,.6,.612,.02);fp(chrome,1,'#59616e',-E*.46,E*.46,.565,.577,.02);
  fp(trim,1,bl,-E*.8,E*.8,.26,.38,.01);trim.add(rbox(W*1.8,.03,.3,.012),'#14171d',{p:[0,.17,h2-.04]});paint.add(rbox(.52,.12,.62,.05),'#fff',{p:[0,deckY(1.35,0)+.03,1.35]});trim.add(rbox(.42,.07,.03,.01),bl,{p:[0,deckY(1.35,0)+.045,1.655]});
  for(const s of[-1,1])for(let i=0;i<3;i++)fp(rear,-1,'#ff2a1c',s*RE*(.42+i*.2),s*RE*(.57+i*.2),.66,.77,.014,1.15,0,2);fp(trim,-1,bl,-RE*.97,RE*.97,.63,.8,.006);fp(trim,-1,bl,-RE*.75,RE*.75,.24,.36,.01);
  paint.add(patch((u,v)=>{const x=lerp(-W*.88,W*.88,u);return[x,deckY(-2.2,x)+[0,.1,.115,.0][Math.round(v*3)],-2.12-[-.2,.16,.2,.2][Math.round(v*3)]]},14,3),'#fff')}
 if(X==='super'){both(trim,1,bl,E*.45,E*1.12,.4,.47,.008,1,.16);both(front,1,'#f1f8ff',E*.55,E*1.05,.425,.448,.014,2.6,.16);both(trim,1,bl,E*.3,E*1.08,.2,.31,.008);fp(trim,1,bl,-E*.22,E*.22,.2,.26,.008);trim.add(patch((u,v)=>{const x=lerp(-W*.8,W*.8,u);const f=face(1,x*.85,.17);return[x,.13,f[2]+.07-v*.4]},14,1),'#14171d');
  fp(trim,-1,bl,-RE*.98,RE*.98,.58,.74,.006);fp(rear,-1,'#ff1f18',-RE*.96,RE*.96,.665,.69,.014,1.5);both(rear,-1,'#ff1f18',RE*.6,RE*.96,.61,.63,.014,1.2);fp(trim,-1,bl,-RE*.9,RE*.9,.2,.42,.008);for(let i=0;i<5;i++)trim.add(box(.02,.16,.3),'#1a1d24',{p:[(i-2)*.24,.2,-h2+.05]});
  for(const s of[-1,1]){trim.add(patch((u,v)=>{const z=lerp(-.42,-.86,u)+v*.12*(1-u),y=lerp(.4+.06*(1-u),.68,v);return[s*(surf(z,y)+.012),y,z]},6,4),bl)}for(let i=0;i<5;i++)trim.add(rbox(.86-i*.05,.02,.1,.008),'#14171d',{p:[0,topY(-1.0-i*.16,0)+.02,-1.0-i*.16],r:[-.35,0,0]})}
 if(X==='hyper'){both(front,1,'#d9f3ff',E*.3,E*1.1,.33,.362,.014,2.8,.2);both(front,1,'#d9f3ff',E*.95,E*1.05,.2,.36,.014,2.4);both(trim,1,bl,E*.2,E*1.0,.17,.29,.006);trim.add(patch((u,v)=>{const x=lerp(-W*.92,W*.92,u),f=face(1,x*.8,.15);return[x,.1,f[2]+.1-v*.45]},14,1),'#14171d');
  fp(trim,-1,bl,-RE*.98,RE*.98,.16,.62,.006);fp(rear,-1,'#ff1f3a',-RE*.98,RE*.98,.6,.62,.014,1.8);both(rear,-1,'#ff1f3a',RE*.93,RE*.98,.36,.61,.014,1.6);for(let i=0;i<6;i++)trim.add(box(.02,.2,.4),'#1d212a',{p:[(i-2.5)*.24,.19,-h2+.02]});
  trim.add(patch((u,v)=>{const z=lerp(-.4,-2.2,u);return[(v-.5)*.03,topY(z,0)+.02+(v>.5?0:0)+Math.sin(u*Math.PI)*.0,z]},8,1),bl);paint.add(patch((u,v)=>{const z=lerp(-.55,-2.3,u),y0=topY(z,0)-.02;return[0,lerp(y0,Math.max(y0+.02,lerp(1.1,1.16,u)),v),z]},10,2),'#fff');
  for(const s of[-1,1]){trim.add(patch((u,v)=>{const z=lerp(-.1,-.84,u)-v*.3*(1-u),y=lerp(.3,.44+.16*u,v);return[s*(surf(z,y)+.012),y,z]},8,4),bl);front.add(patch((u,v)=>{const z=lerp(.78,-.8,u),y=.235+v*.018;return[s*(surf(z,y)+.02),y,z]},12,1),'#58f0e0',{b:1.5})}}
 /* антикрылья, трубы, номер */
 const wing=(y,z,w,ch,st,col)=>{const m=col==='p'?paint:trim,k=col==='p'?'#fff':'#14171d';m.add(patch((u,v)=>{const a=v*TAU,q=Math.cos(a);return[lerp(-w,w,u),y+Math.sin(a)*.022*(1-q*.4)-q*.03+.03*(2*u-1)**2,z+q*ch]},16,14),k);for(const s of[-1,1]){m.add(rbox(.025,.17,ch*2.3,.01),k,{p:[s*w,y-.01,z]});trim.add(rbox(.03,st,.13,.01),'#14171d',{p:[s*w*.6,y-st/2,z+.02],r:[.12,0,0]})}};
 if(X==='rally'){wing(1.52,-1.78,.78,.16,.3,'p');paint.add(rbox(.46,.08,.3,.035),'#fff',{p:[0,1.52,-.05]});trim.add(rbox(.36,.05,.02,.008),bl,{p:[0,1.525,.1]});for(const s of[-1,1])for(const w of C.wb)trim.add(rbox(.24,.24,.02,.008),'#e2452b',{p:[s*(W-.1),.2,w-.44]});trim.add(cyl(.004,.008,.5,5),'#111',{p:[.2,1.68,-.7],r:[-.5,0,0]});for(const s of[-1,1])trim.add(rbox(.3,.025,.24,.01),bl,{p:[s*.36,deckY(1.25,.36)+.004,1.25],r:[.12,0,0]})}
 if(X==='retro'){trim.add(cyl(.004,.007,.62,5),'#111',{p:[.6,1.15,.95],r:[-.4,0,0]});for(const s of[-1,1])chrome.add(rbox(.03,.035,1.6,.012),'#dfe5ee',{p:[s*.52,1.53,-.45]});for(const z of[.1,-1])chrome.add(rbox(1.1,.025,.04,.01),'#dfe5ee',{p:[0,1.56,z]});for(let i=0;i<2;i++)trim.add(rbox(.07,.025,1.75,.01),['#d2452f','#2f6fb5'][i],{p:[-.25+i*.13,1.585,-.4]});for(let i=0;i<2;i++)trim.add(rbox(.07,.025,1.75,.01),['#d2452f','#2f6fb5'][i],{p:[.12+i*.13,1.585,-.4]});sl(chrome,'#e6ebf3',[1.55,.62],[-1.55,.62],.022,30,.012)}
 if(X==='super')wing(1.04,-1.98,.84,.15,.2,'p');if(X==='hyper')wing(1.1,-2.12,.92,.17,.34,'t');
 const ex={retro:[[.45,.25,.03]],rally:[[.4,.3,.055]],suv:[[.6,.45,.045]],muscle:[[.62,.23,.05],[-.62,.23,.05],[.48,.23,.05],[-.48,.23,.05]],super:[[.1,.5,.06],[-.1,.5,.06]],hyper:[[0,.46,.085]]}[X];
 for(const [x,y,r] of ex){const z=face(-1,x,Math.max(y,sill+.05))[2];chrome.add(cyl(r,r,.16,18,true).rotateX(Math.PI/2),'#b9c3d0',{p:[x,y,z-.03]});blackM.add(new T.CircleGeometry(r*.92,16).rotateY(Math.PI),'#000',{p:[x,y,z-.06]})}
 const plY={retro:.42,rally:.52,suv:.6,muscle:.5,super:.48,hyper:.3}[X];if(X!=='suv'&&X!=='hyper'){fp(chrome,-1,'#f3f5f8',-.24,.24,plY,plY+.1,.02);fp(trim,-1,'#1c2436',-.19,.17,plY+.025,plY+.075,.026)}
 /* полосы по верху */
 const deco=Merge();const st=(a,b)=>{const n=60;for(const [x0,x1] of a)deco.add(patch((u,v)=>{const z=lerp(b[0],b[1],u),x=lerp(x0,x1,v);let y=topY(z,x)+.006;if(X==='muscle'&&z>1.04&&z<1.66)y=Math.max(y,deckY(1.35,0)+.096);return[x,y,z+(z>z1&&z<z0?.16*sstep(z1,z0,z):z<z2&&z>z3?-.1*sstep(z2,z3,z):0)+endB(z,y)]},n,3),'#fff')};
 if(X==='muscle')st([[-.3,-.08],[.08,.3]],[-h2+.02,h2-.02]);if(X==='rally')st([[-.62,-.44],[-.4,-.34]],[.95,h2-.04]);if(X==='super')st([[-.05,.05]],[1.1,h2-.02]);
 if(X==='rally'||X==='super'||X==='retro')for(const s of[-1,1])deco.add(patch((u,v)=>{const z=lerp(C.wb[0]-R-.05,C.wb[1]+R+.05,u),y=lerp(sill+.16,sill+.16+.09+u*.1,v);return[s*(surf(z,y)+.006),y,z]},24,2),'#fff');
 const num=X==='rally'||X==='super'||X==='muscle'?[-1,1].map(s=>patch((u,v)=>{const z=-.05-(u-.5)*.44*s,y=lerp(sill+.2,sill+.2+.4,v);return[s*(surf(z,y)+.011),y,z]},6,6)):null;
 return carCache[C.id]={paint:paint.geo(),glass,trim:trim.geo(),chrome:chrome.geo(),front:front.geo(),rear:rear.geo(),black:blackM.geo(),deco:deco.empty?null:deco.geo(),num,ex:ex.map(([x,y])=>[x,y,face(-1,x,Math.max(y,sill+.05))[2]-.1]),wheel:wheelGeo(C)}}
function wheelGeo(C){const r=C.wr,w=C.x==='suv'?.3:C.x==='retro'?.19:.27,ri=r*(C.x==='suv'?.58:C.x==='retro'?.62:.73),d=Merge(),m=Merge(),sg=40;/* ось X, наружу +X */
 const lathe=(pts,n=sg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),n).rotateZ(-Math.PI/2);
 d.add(lathe([[ri,-w/2],[r*.9,-w/2],[r*.97,-w*.43],[r,-w*.3],[r,w*.3],[r*.97,w*.43],[r*.9,w/2],[ri*1.02,w/2],[ri,w*.42]]),'#15171c');
 const tb=C.x==='suv'?22:34;for(let i=0;i<tb;i++){const a=i/tb*TAU;for(const s of[-1,0,1]){const b=a+(s?0:TAU/tb/2);d.add(box(w*.26,C.x==='suv'?.04:.016,r*TAU/tb*.55),'#1d2026',{p:[s*w*.31,Math.cos(b)*r,Math.sin(b)*r],r:[b,0,0]})}}
 d.add(cyl(ri*.98,ri*.98,.02,28).rotateZ(Math.PI/2),'#0b0d11',{p:[-w*.1,0,0]});
 const rimC={steel:'#eef1f6',ten:'#f4f5f7',beadlock:'#2a2e36',five:'#b9c1cd',blade:'#2b3038',aero:'#d7dee9'}[C.rim];
 m.add(lathe([[ri*1.0,w*.5],[ri*.95,w*.52],[ri*.9,w*.44],[ri*.88,0],[ri*.9,-w*.3]]),rimC);
 m.add(cyl(ri*.62,ri*.62,.025,30).rotateZ(Math.PI/2),'#8d97a5',{p:[-w*.02,0,0]});d.add(rbox(.05,ri*.7,ri*.36,.02),'#d8281e',{p:[w*.05,0,-ri*.52]});
 const sp=(n,f)=>{for(let i=0;i<n;i++)f(i/n*TAU,i)};
 if(C.rim==='steel'){m.add(lathe([[ri*.9,w*.3],[ri*.62,w*.44],[ri*.4,w*.34],[0,w*.36]],30),rimC);sp(8,a=>d.add(cyl(.026,.026,.02,10).rotateZ(Math.PI/2),'#0b0d11',{p:[w*.42,Math.cos(a)*ri*.74,Math.sin(a)*ri*.74]}));m.add(orb(ri*.3),'#ffffff',{p:[w*.36,0,0],s:[.45,1,1]})}
 const spoke=(a,k,wd,col=rimC,tw=0)=>{const g=rbox(.035,ri*.92,wd,.012);const q=_m().makeRotationX(a);m.add(g,col,{m:q,p:[k,ri*.47,0],r:[tw,0,.06]})};
 if(C.rim==='ten')sp(10,a=>spoke(a,w*.36,.03));if(C.rim==='five')sp(5,a=>{spoke(a,w*.34,.085);spoke(a,w*.37,.03,'#8b95a3')});if(C.rim==='beadlock'){sp(8,a=>spoke(a,w*.32,.055));sp(16,a=>m.add(cyl(.011,.011,.03,6).rotateZ(Math.PI/2),'#d9dee6',{p:[w*.52,Math.cos(a)*ri*.96,Math.sin(a)*ri*.96]}));m.add(tor(ri*.96,.022,6,36).rotateY(Math.PI/2),'#c9702b',{p:[w*.5,0,0]})}
 if(C.rim==='blade')sp(7,a=>{spoke(a-.1,w*.36,.028,rimC,.12);spoke(a+.1,w*.36,.028,rimC,-.12)});if(C.rim==='aero'){sp(6,a=>spoke(a,w*.36,.1,rimC,.15));m.add(tor(ri*.8,.016,6,36).rotateY(Math.PI/2),'#58f0e0',{p:[w*.42,0,0]})}
 if(C.rim!=='steel')m.add(cyl(ri*.16,ri*.2,.06,16).rotateZ(-Math.PI/2),C.x==='suv'?'#c9702b':'#59626f',{p:[w*.38,0,0]});
 return{tyre:d.geo(),rim:m.geo(),w}}
/* Упрощённая машина для дали: вершины собираются в крупную сетку, всё сливается в одну деталь */
function thin(g,c){const q=g.index?g.toNonIndexed():g,P=q.attributes.position.array,N=q.attributes.normal.array,n=P.length/3,M=new Map(),id=new Array(n);for(let i=0;i<n;i++){const j=i*3,k=Math.round(P[j]/c)+','+Math.round(P[j+1]/c)+','+Math.round(P[j+2]/c);let e=M.get(k);if(!e)M.set(k,e={p:[0,0,0],n:[0,0,0],k:0});for(let a=0;a<3;a++){e.p[a]+=P[j+a];e.n[a]+=N[j+a]}e.k++;id[i]=e}
 for(const e of M.values()){const l=Math.hypot(...e.n)||1;e.p=e.p.map(v=>v/e.k);e.n=e.n.map(v=>v/l)}const p=[],m=[],seen=new Set();for(let i=0;i<n;i+=3){const a=id[i],b=id[i+1],d=id[i+2];if(a===b||b===d||a===d)continue;p.push(...a.p,...b.p,...d.p);m.push(...a.n,...b.n,...d.n)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(m,3));return o}
const farC={};function farGeo(C,color){const k=C.id+color;if(farC[k])return farC[k];const g=carGeo(C),b=farC['_'+C.id]||(farC['_'+C.id]=[thin(g.paint,.15),thin(g.glass,.2),thin(g.trim,.2)]),m=Merge();m.add(b[0],color);m.add(b[1],'#0d1626');m.add(b[2],'#14171d');const w=g.wheel.w;for(const z of C.wb)for(const s of[-1,1]){const x=s*(C.W+C.flare*.75-w/2-.01);m.add(cyl(C.wr,C.wr,w,12).rotateZ(Math.PI/2),'#15171c',{p:[x,C.wr,z]});m.add(new T.CircleGeometry(C.wr*.66,10).rotateY(s*Math.PI/2),C.rim==='beadlock'||C.rim==='blade'?'#3a404a':'#c3cad5',{p:[x+s*(w/2+.006),C.wr,z]})}return farC[k]=m.geo()}
const farMat=()=>MAT.far||(MAT.far=new T.MeshStandardMaterial({vertexColors:true,metalness:.15,roughness:.4,side:2}));
const numTex={};function numberTex(n){return numTex[n]||(numTex[n]=canvasTex(128,128,(c)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,61,0,7);c.fill();c.lineWidth=5;c.strokeStyle='#14171d';c.stroke();c.fillStyle='#14171d';c.font='900 68px Rubik,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,64,69)}))}
/* Собранная машина */
function makeCar(ci,color,o={}){mats();const C=CARS[ci],g=carGeo(C),root=new T.Group(),body=new T.Group(),add=(geo,m,sh=true)=>{const q=new T.Mesh(geo,m);q.castShadow=sh;body.add(q);return q};root.add(body);root.rotation.order='YXZ';
 const paint=new T.MeshPhysicalMaterial({color,metalness:.25,roughness:.42,clearcoat:1,clearcoatRoughness:.06,side:2,envMapIntensity:1}),lum=new T.Color(color).getHSL({}).l,dc=o.deco||(C.x==='muscle'?(lum>.45?'#14171d':'#f4f1ea'):lum>.45?'#1c2436':'#fff');
 add(g.paint,paint);add(g.glass,MAT.glass,false);add(g.trim,MAT.trim);add(g.chrome,MAT.chrome,false);add(g.black,MAT.under,false);
 const fl=MAT.lamp.clone(),rl=MAT.lamp.clone();add(g.front,fl,false);add(g.rear,rl,false);
 const deco=new T.MeshPhysicalMaterial({color:dc,roughness:.4,clearcoat:1,clearcoatRoughness:.08,side:2,polygonOffset:true,polygonOffsetFactor:-2});if(g.deco)add(g.deco,deco,false);
 if(g.num){const m=new T.MeshStandardMaterial({map:numberTex(o.num||7),transparent:true,roughness:.4,side:2,polygonOffset:true,polygonOffsetFactor:-4});g.num.forEach(n=>add(n,m,false))}
 const wheels=[];for(const [zi,z] of C.wb.entries())for(const s of[1,-1]){const st=new T.Group(),sp=new T.Group(),t=new T.Mesh(g.wheel.tyre,MAT.trim),r=new T.Mesh(g.wheel.rim,MAT.chrome);t.castShadow=true;sp.add(t,r);if(s<0)st.scale.x=-1;st.add(sp);st.position.set(s*(C.W+C.flare*.75-g.wheel.w/2-.01),C.wr,z);root.add(st);wheels.push({st,sp,front:!zi,s})}
 let low=null,isFar=false;const lod=f=>{if(f===isFar)return;isFar=f;if(f&&!low){low=new T.Mesh(farGeo(C,color),farMat());low.castShadow=false;body.add(low)}low.visible=f;for(const o of body.children)if(o!==low&&o.material!==fl&&o.material!==rl&&o.material!==deco)o.visible=!f;for(const w of wheels)w.st.visible=!f};
 return{C,ci,root,body,wheels,paint,fl,rl,deco,lod,get far(){return isFar},ex:g.ex,setColor(c){paint.color.set(c);const l=new T.Color(c).getHSL({}).l;deco.color.set(C.x==='muscle'?(l>.45?'#14171d':'#f4f1ea'):l>.45?'#1c2436':'#fff')},free(){for(const m of[paint,fl,rl,deco])m.dispose()}}}
