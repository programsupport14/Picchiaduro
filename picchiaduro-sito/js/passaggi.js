// ---------- Passaggi d'arena: SFONDA! ----------
// Pescheria → vicolo (si sfonda il bancone e si rotola giù per la scalinata) e Sala giochi → strada (si sfonda la vetrina).
// Si può sfondare da tutti e due i lati: R1 + Quadrato quando l'avversario ha la parete alle spalle (scritta «SFONDA!»).
// La zona è costruita una volta per il lato destro e una volta specchiata per il sinistro. Tutta la logica è scritta come se
// si sfondasse sempre a destra (coordinate «canoniche»: PMX converte) e sta dentro step() a tempi fissi: online resta identica.
// Alla fine l'arena si sposta di (∓OX, D) e la zona nuova prende il posto di quella vecchia: bordi, telecamera e IA non cambiano.
const PASS={on:false,T:0,u:0,s:1,used:false,zone:0,ar:null,a:null,v:null,hit:false,
 M:{X0:1960,D:300,OX:2280,G:null,sides:[],bin:null,binX:1250,binZ:-430,binF:-180},
 S:{XW:2060,D:0,OX:2400,G:null,sides:[],carX:1200,carZ:-540,carF:-310}};
const P_=o=>P(o);
const passC=()=>PASS[PASS.ar==='sala'?'S':'M'];
const PMX=x=>PASS.s>0?x:AW-x;                                   // canonico ↔ mondo
const SM=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function passFloor(x){const M=PASS.M;if(x<M.X0)return 0;if(x>=M.X0+400)return M.D;return Math.floor((x-M.X0)/50+1)*M.D/8}
// ---- taglio dei modelli: ogni triangolo finisce nel gruppo scelto da key(x,y,z); vertici compattati (niente copie inutili in memoria) ----
function splitModel(G,key){G.updateMatrixWorld(true);const out=new Map(),v=new THREE.Vector3(),inv=G.matrixWorld.clone().invert(),mm=new THREE.Matrix4(),nm=new THREE.Matrix3();
 G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,Po=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=Po.count;mm.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(mm);
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3);for(let i=0;i<n;i++){v.fromBufferAttribute(Po,i).applyMatrix4(mm);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;if(N){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z}}
  const ix=g.index?g.index.array:null,nt=(ix?ix.length:n)/3;
  for(let t=0;t<nt;t++){const a=ix?ix[t*3]:t*3,b=ix?ix[t*3+1]:t*3+1,c=ix?ix[t*3+2]:t*3+2,k=key((pos[a*3]+pos[b*3]+pos[c*3])/3,(pos[a*3+1]+pos[b*3+1]+pos[c*3+1])/3,(pos[a*3+2]+pos[b*3+2]+pos[c*3+2])/3,U?(U.getX(a)+U.getX(b)+U.getX(c))/3:null,U?(U.getY(a)+U.getY(b)+U.getY(c))/3:null);if(k==null)continue;
   let E=out.get(k);if(!E)out.set(k,E={});let q=E[o.id];if(!q)q=E[o.id]={mat:o.material,map:new Map(),p:[],n:[],u:[],i:[]};
   for(const j of[a,b,c]){let w=q.map.get(j);if(w===undefined){w=q.map.size;q.map.set(j,w);q.p.push(pos[j*3],pos[j*3+1],pos[j*3+2]);q.n.push(nor[j*3],nor[j*3+1],nor[j*3+2]);if(U)q.u.push(U.getX(j),U.getY(j))}q.i.push(w)}}});
 const res=new Map();for(const[k,E]of out){const L=[];for(const id in E){const q=E[id],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));if(q.u.length)g.setAttribute('uv',new THREE.Float32BufferAttribute(q.u,2));g.setIndex(q.i);L.push(new THREE.Mesh(g,q.mat))}res.set(k,L)}return res}
// ---- pezzetti con fisica semplice (vetro, rifiuti, schegge, liquidi): un solo disegno per tipo ----
class Bits{constructor(geo,mat,N,o){this.o=o||{};this.N=N;this.L=[];this.m=new THREE.InstancedMesh(geo,mat,N);this.m.count=0;this.m.frustumCulled=false;this.m.castShadow=!!this.o.shadow;if(this.o.color)this.m.setColorAt(0,new THREE.Color(1,1,1));scene.add(this.m);this.q=new THREE.Quaternion();this.e=new THREE.Euler();this.s=new THREE.Vector3();this.M=new THREE.Matrix4();this.c=new THREE.Color();this.p=new THREE.Vector3();this.d=new THREE.Vector3()}
 add(b){if(this.L.length>=this.N)this.L.shift();this.L.push(Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,sx:1,sy:1,sz:1,l:1e9,h:2},b))}
 step(fl){const O=this.o,g=O.g||.5;for(const b of this.L){b.l--;if(b.rest)continue;b.vy-=g;b.x+=b.vx;b.y+=b.vy;b.z+=b.vz;b.rx+=b.wx;b.ry+=b.wy;b.rz+=b.wz;const f=fl(b.x)+b.h;if(b.y<f){if(O.splat){O.splat(b,f-b.h);b.l=0;continue}b.y=f;if(Math.abs(b.vy)>2.2){b.vy=-b.vy*(O.bo||.25);b.vx*=.6;b.vz*=.6;b.wx*=.5;b.wz*=.5}else{b.rest=1;if(O.flat){b.rx=-Math.PI/2+(b.rz%.12);b.ry=0}}}}
  if(this.L.length&&this.L.some(b=>b.l<=0))this.L=this.L.filter(b=>b.l>0)}
 draw(){let i=0;for(const b of this.L){if(this.o.stretch){this.d.set(b.vx,b.vy,b.vz);const v=this.d.length();if(v>1e-3)this.q.setFromUnitVectors(BUP,this.d.multiplyScalar(1/v));this.s.set(b.sx,b.sy*(1+v*.12),b.sz)}else{this.q.setFromEuler(this.e.set(b.rx,b.ry,b.rz));this.s.set(b.sx,b.sy,b.sz)}
   this.M.compose(this.p.set(b.x,b.y,b.z),this.q,this.s);this.m.setMatrixAt(i,this.M);if(this.o.color)this.m.setColorAt(i,this.c.setHex(b.c||0xffffff));i++}
  this.m.count=i;this.m.visible=i>0;if(i){this.m.instanceMatrix.needsUpdate=true;if(this.m.instanceColor)this.m.instanceColor.needsUpdate=true}}
 shift(dx,dy){for(const b of this.L){b.x+=dx;b.y+=dy}}clear(){this.L.length=0}}
const BUP=new THREE.Vector3(0,1,0);let BT=null;
function bitsInit(){if(BT)return BT;const env=window.ENVTEX||null,tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.35,0,.55,-.2,0,.1,.6,0,-.45,.25,0],3));tri.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));tri.setIndex([0,1,2,0,2,3]);
 const crum=new THREE.IcosahedronGeometry(1,1);{const p=crum.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.75+.45*Math.abs(Math.sin(x*7.1+y*3.7+z*5.3));p.setXYZ(i,x*k,y*k,z*k)}crum.computeVertexNormals()}
 BT={glass:new Bits(tri,new THREE.MeshStandardMaterial({color:0xcfe4ea,roughness:.04,metalness:.35,transparent:true,opacity:.6,side:THREE.DoubleSide,envMap:env,envMapIntensity:1.6,depthWrite:false}),260,{flat:1,bo:.2}),
  junk:new Bits(crum,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),90,{color:1,shadow:1,bo:.3}),
  wood:new Bits(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x7a5636,roughness:.92}),70,{shadow:1,bo:.3}),
  ice:new Bits(crum,new THREE.MeshStandardMaterial({color:0xeaf5fb,roughness:.08,metalness:.05,transparent:true,opacity:.8,envMap:env}),150,{bo:.35}),
  // il getto vero e proprio: macchie morbide sovrapposte che si fondono in un liquido unico; goo sono le gocce che schizzano ai bordi
  flow:new Bits(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:canvasTex(64,64,b=>{b.clearRect(0,0,64,64);for(const[x,y,r,a]of[[32,32,30,.75],[24,26,16,.5],[40,38,17,.5],[36,20,11,.4],[26,44,11,.4]]){const g=b.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.6,`rgba(225,225,225,${a*.55})`);g.addColorStop(1,'rgba(200,200,200,0)');b.fillStyle=g;b.fillRect(0,0,64,64)}}),transparent:true,depthWrite:false,side:THREE.DoubleSide}),420,{color:1,stretch:1,g:.42,splat:()=>{}}),
  goo:new Bits(new THREE.SphereGeometry(1,7,5),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:0,transparent:true,opacity:.88,envMap:env,envMapIntensity:.3}),950,{color:1,stretch:1,g:.42,splat:gooSplat})};return BT}
// ---- pozze di liquido a terra ----
const POOLS=[];let poolT=null;
let GP=null;function gooSplat(b,y){if(b.big){if(GP&&GP.on&&Math.abs(GP.m.position.x-b.x)<170&&Math.abs(GP.m.position.z-b.z)<170){GP.R=Math.min(112,GP.R+1.5);GP.m.position.x+=(b.x-GP.m.position.x)*.03;return}GP=poolAdd(b.x,y,b.z,24);return}if(Math.random()<.05)poolAdd(b.x+(Math.random()-.5)*40,y,b.z+(Math.random()-.5)*50,3+Math.random()*6)}
function poolAdd(x,y,z,R){if(!poolT)poolT=canvasTex(256,256,b=>{b.clearRect(0,0,256,256);const blob=(x,y,r,c)=>{b.fillStyle=c;b.beginPath();for(let i=0;i<=26;i++){const a=i/26*6.283,k=r*(.86+.16*Math.sin(a*3+x)+.1*Math.sin(a*7+y));b.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}b.fill()};blob(128,128,98,'#5f5524');blob(126,126,88,'#7d7032');blob(120,132,58,'#93834a');for(let i=0;i<60;i++){const a=Math.random()*6.28,r=Math.random()*84;b.fillStyle=['#a88a50','#6a421f','#b0a068','#535c22','#8a3a1e'][i%5];b.beginPath();b.ellipse(128+Math.cos(a)*r,128+Math.sin(a)*r,2+Math.random()*5,1.5+Math.random()*3,a,0,7);b.fill()}for(let i=0;i<9;i++){const a=i*.7;blob(128+Math.cos(a)*112,128+Math.sin(a)*112,4+i%4*2,'#776a30')}});
 let p=POOLS.find(q=>!q.on);if(!p){if(POOLS.length>=26){p=POOLS.shift();POOLS.push(p)}else{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshStandardMaterial({map:poolT,color:0x8d8468,transparent:true,roughness:.14,metalness:0,envMap:window.ENVTEX||null,envMapIntensity:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;m.frustumCulled=false;m.renderOrder=3;scene.add(m);p={m};POOLS.push(p)}}else{POOLS.splice(POOLS.indexOf(p),1);POOLS.push(p)}
 p.on=1;p.r=2;p.R=R;p.m.position.set(x,y+1.4+POOLS.length*.03,z);p.m.rotation.z=Math.random()*6;p.m.visible=true;return p}
// ---- costruzione: ogni lato è un gruppo; il sinistro è specchiato rispetto al centro dell'arena ----
function sideGroup(G,s){const g=new THREE.Group();if(s<0){g.scale.x=-1;g.position.x=AW}G.add(g);return g}
const texTile=(t,rx,ry)=>{const c=t.clone();c.needsUpdate=true;c.wrapS=c.wrapT=THREE.MirroredRepeatWrapping;c.repeat.set(rx,ry);return c};
// pavimento fotografico: non prende la luce della scena (è già nella foto), ma riceve le ombre dei lottatori
function photoFloor(w,d,map,col){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map,color:col,toneMapped:false}));g.add(m);const s=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.ShadowMaterial({opacity:.42}));s.position.z=.6;s.receiveShadow=true;g.add(s);g.rotation.x=-Math.PI/2;return g}
// ======================= PESCHERIA =======================
function buildPassMerc(G,pavT,lava,bnM,vic,bin){const C=PASS.M,X0=C.X0,D=C.D;C.G=G;bitsInit();
 const lt=lava.map?(()=>{const t=lava.map.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}):()=>null,lm=(u,v)=>{const t=lt();if(t)t.repeat.set(u,v);return new THREE.MeshBasicMaterial({map:t,color:0x77706a,toneMapped:false})},stone=lm(.12,.5);
 const tread=pavT?new THREE.MeshBasicMaterial({map:texTile(pavT,.9,.06),color:0xa39c94,toneMapped:false}):stone;
 // il bancone tagliato una volta sola: 5 fette per il lungo, 2 in profondità, piano e gambe
 let chunks=null;if(bnM){const F=fitModel(bnM,{w:560}),b=new THREE.Box3().setFromObject(F),sz=b.getSize(new THREE.Vector3());chunks=[];const S=splitModel(F,(x,y,z)=>{const i=Math.min(4,Math.floor((x-b.min.x)/sz.x*5+.25*Math.sin(y*.09+z*.05))),j=y>b.min.y+sz.y*.52?1:0,k=z>(b.min.z+b.max.z)/2+10*Math.sin(x*.05)?1:0;return Math.max(0,i)*4+j*2+k});
  for(const[,L]of S){const g=new THREE.Group();for(const m of L)g.add(m);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3());for(const m of L)m.geometry.translate(-c.x,-c.y,-c.z);chunks.push({L,c,h:(bb.max.y-bb.min.y)/2,sz:bb.getSize(new THREE.Vector3())})}}
 for(const s of[1,-1]){const g=sideGroup(G,s),E={g,chunks:[]};C.sides.push(E);
  for(let i=0;i<8;i++){const h=D-(i+1)*D/8+.01,st=new THREE.Mesh(new THREE.BoxGeometry(56,Math.max(6,h),810),[stone,stone,tread,stone,stone,stone]);st.position.set(X0+25+i*50,-D+h/2,-315);st.receiveShadow=true;g.add(st)}
  const wall=new THREE.Mesh(new THREE.BoxGeometry(1100,D,60),lm(1.1,.5));wall.position.set(X0-550,-D/2,-300);g.add(wall);
  const cheek=new THREE.Mesh(new THREE.BoxGeometry(26,D,2000),lm(2,.5));cheek.position.set(X0-12,-D/2,250);g.add(cheek);
  const fl=photoFloor(3800,2600,pavT?texTile(pavT,3800/860,2600/900):null,0x9a948e);fl.position.set(X0+400+1900,-D,-300);g.add(fl);
  if(vic){const FW=3000,FH=FW*898/1920,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:vic,toneMapped:false,fog:false}));b.position.set(2250+FW/2,-D+FH/2-6,-700);g.add(b)}
  {const c=new THREE.Mesh(new THREE.BoxGeometry(180,1100,180),lava);c.position.set(C.OX+AW+60,-D+550,-260);g.add(c)}
  for(const x of[300,900,1500]){const l=new LProxy(0xffd9a0,.8,1100,1.4);l.position.set(C.OX+x,-D+690,-480);g.add(l)}
  if(bnM){const Cn=fitModel(bnM,{w:560});Cn.rotation.y=Math.PI/2;Cn.position.set(1872,0,-150);g.add(Cn);E.counter=Cn;
   for(const c of chunks){const o=new THREE.Group();for(const m of c.L){const q=new THREE.Mesh(m.geometry,m.material);q.castShadow=true;o.add(q)}o.visible=false;o.rotation.order='YXZ';g.add(o);const w=c.c.clone().applyAxisAngle(BUP,Math.PI/2).add(Cn.position);E.chunks.push({o,home:w,h:Math.min(c.sz.x,c.sz.y,c.sz.z)*.5+3,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3(),up:c.c.y>120})}}}
 // cassonetto del vicolo: un solo oggetto, si mette dalla parte sfondata
 if(bin){const B=fitModel(bin,{h:430}),W2=new THREE.Group();W2.add(B);G.add(W2);C.bin=W2;W2.position.set(C.OX+C.binX,-D,C.binZ);W2.updateMatrixWorld(true);const rc=new THREE.Raycaster(new THREE.Vector3(C.OX+C.binX,-D+290,900),new THREE.Vector3(0,0,-1)),ht=rc.intersectObject(W2,true)[0];C.binF=ht?ht.point.z:-200}}
function passPostM(){const P=PASS,C=P.M,E=P.E,a=P.a,v=P.v,u=P.u,D=C.D;let vx,vy;
 if(u<14){const s=u/14;vx=P.v0+(1840-P.v0)*s;vy=-Math.sin(Math.PI*s*.85)*60}
 else if(u<30){const s=(u-14)/16;vx=1840+180*s;vy=-50*(1-s*s)+passFloor(2020)*s*s}
 else if(u<66){const s=(u-30)/36,e=1-(1-s)*(1-s);vx=2020+(2780-2020)*e;vy=-14*(1-s)+Math.min(D,Math.max(0,(vx-1960)/400*D))-Math.abs(Math.sin(s*Math.PI*2.5))*46*(1-s)}
 else{vx=2780;vy=D}
 v.x=vx;v.y=vy;v.f=-1;passVictimPose(v,u,66,100);
 if(P.ev(14)){passImpact(v);sfx('legno');sfx('lamiera');if(E.counter)E.counter.visible=false;const R=pRnd(41);
  for(const d of E.chunks){d.o.visible=true;d.p.copy(d.home);d.o.rotation.set(0,Math.PI/2,0);const c=Math.max(0,1-Math.abs(d.home.z+60)/330);d.v.set(3+R()*4+c*6,2+R()*4+(d.up?3:0)*c,(d.home.z+60)*.012-R()*2.5);d.r.set((R()-.5)*.09,(R()-.5)*.06,-(.02+R()*.08)*(.4+c));d.rest=false}
  for(let i=0;i<120;i++)BT.ice.add({x:PMX(1850+Math.random()*50),y:190+Math.random()*50,z:-330+Math.random()*420,vx:P.s*(2+Math.random()*10),vy:3+Math.random()*9,vz:(Math.random()-.5)*7,wx:Math.random()*.3,wz:Math.random()*.3,sx:4+Math.random()*6,sy:3+Math.random()*5,sz:4+Math.random()*5,h:3});
  for(let i=0;i<46;i++)BT.wood.add({x:PMX(1840+Math.random()*60),y:60+Math.random()*150,z:-300+Math.random()*380,vx:P.s*(1+Math.random()*11),vy:2+Math.random()*9,vz:(Math.random()-.5)*8,wx:(Math.random()-.5)*.5,wy:(Math.random()-.5)*.4,wz:(Math.random()-.5)*.5,sx:12+Math.random()*46,sy:3+Math.random()*4,sz:4+Math.random()*9,h:3});
  dust(PMX(1870),7)}
 for(const d of E.chunks){if(!d.o.visible||d.rest)continue;d.v.y-=.55;d.p.add(d.v);const fy=-passFloor(d.p.x)+d.h;if(d.p.z>-190&&d.p.y<fy+110)d.v.z-=1.5;if(d.p.y<fy){d.p.y=fy;if(Math.abs(d.v.y)>3.2){d.v.y*=-.24;d.v.x*=.62;d.v.z*=.62;d.r.multiplyScalar(.55)}else{d.v.multiplyScalar(.5);d.v.y=0;d.r.multiplyScalar(.6);// si adagia di piatto
     d.o.rotation.x+=(0-Math.sin(d.o.rotation.x)*.5)*.2;if(Math.abs(d.v.x)+Math.abs(d.v.z)<.2)d.rest=true}}d.o.rotation.x+=d.r.x;d.o.rotation.y+=d.r.y;d.o.rotation.z+=d.r.z;d.o.position.copy(d.p)}
 // chi ha colpito: finisce il calcio, corre al bordo, salta giù e atterra piegando le gambe
 if(u>=24&&u<48)passRun(a,P.a0+(1935-P.a0)*SMr((u-24)/24));
 else if(u>=48&&u<74){const s=(u-48)/26;a.x=1935+(2470-1935)*s;a.y=D*s*s-Math.sin(Math.PI*s)*120;passClip(a,'jump',1+s*15,1);if(P.ev(48))sfx('sforzo')}
 else if(u>=74&&u<98){a.x=2470+14*SM(74,86,u);a.y=D;passClip(a,'land',(u-74)*.56,P.ev(74)?3:1);if(P.ev(74)){sfx('thud');dust(PMX(a.x),5);shake=Math.max(shake,7)}}
 else if(u>=98){a.fclip=null;a.x=2484;a.y=D}
 if(u<14)passShot(v.x-150,P.h0,P.z0,{ease:.3});
 else if(u<30)passShot(1835,255,1.28,{yaw:-.1,pitch:.02,ease:.22});
 else if(u<66)passShot(v.x-190,310-passFloor(v.x)*.9,.95,{yaw:-.06,pitch:.05,ease:.13});
 else if(u<100)passShot((a.x+v.x)/2,300-D*.8,.9,{yaw:-.03,pitch:.03,ease:.08});
 else if(u<130)passShot(v.x-70,215-D,1.2,{yaw:.2,pitch:-.03,ease:.09});
 else passShotEnd(a,v,C)}
const SMr=s=>s<0?0:s>1?1:s*(.35+.65*s)/1;                       // corsa: parte piano e arriva lanciato
// ======================= SALA GIOCHI =======================
function buildPassSala(G,room,street,streetL,swT,asT,car){const C=PASS.S;C.G=G;bitsInit();const XW=C.XW=room?room.max.x-140:2060,ZB=room?room.min.z+60:-480,HT=620,env=window.ENVTEX||null;
 const al=new THREE.MeshStandardMaterial({color:0x7d858d,metalness:.85,roughness:.32,envMap:env}),dark=new THREE.MeshStandardMaterial({color:0x1b1526,roughness:.9});
 const refl=canvasTex(256,256,b=>{b.clearRect(0,0,256,256);const q=b.createLinearGradient(0,0,256,256);for(const[a,o]of[[0,.02],[.28,.05],[.34,.34],[.42,.3],[.46,.05],[.6,.04],[.66,.2],[.7,.18],[.74,.03],[1,.05]])q.addColorStop(a,`rgba(210,235,255,${o})`);b.fillStyle=q;b.fillRect(0,0,256,256)});
 for(const s of[1,-1]){const g=sideGroup(G,s),E={g};C.sides.push(E);
  for(const z of[ZB,180]){const p=new THREE.Mesh(new THREE.BoxGeometry(26,HT,26),al);p.position.set(XW,HT/2,z);g.add(p)}
  const sill=new THREE.Mesh(new THREE.BoxGeometry(40,46,180-ZB+30),new THREE.MeshBasicMaterial({color:0x2c2833,toneMapped:false}));sill.position.set(XW,23,(ZB+180)/2);g.add(sill);
  const head=new THREE.Mesh(new THREE.BoxGeometry(60,900,180-ZB+60),dark);head.position.set(XW,HT+450,(ZB+180)/2);g.add(head);
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(180-ZB,HT-56),new THREE.MeshBasicMaterial({map:refl,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));glass.rotation.y=Math.PI/2;glass.position.set(XW,46+(HT-56)/2,(ZB+180)/2);g.add(glass);E.glass=glass;
  const sw=photoFloor(3600,1150,swT?texTile(swT,3600/1600,1150/260):null,0x8c8a96);sw.position.set(XW+1800,1,-325);g.add(sw);
  const curb=new THREE.Mesh(new THREE.BoxGeometry(3600,24,34),new THREE.MeshBasicMaterial({color:0x2b2628,toneMapped:false}));curb.position.set(XW+1800,0,250);g.add(curb);
  const as=photoFloor(3600,2000,asT?texTile(asT,3600/1600,2000/420):null,0x9a9aa4);as.position.set(XW+1800,-12,1267);g.add(as);
  const st=s<0?streetL||street:street;if(st){const FW=2790,FH=FW*969/1944,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:st,toneMapped:false,fog:false}));b.position.set(XW-60+FW/2,FH/2-4,-900);g.add(b);
   // prosegue specchiata oltre il bordo (si vede quando la telecamera gira) e, dal lato della sala, il fianco cieco del palazzo
   const o=s<0?street:streetL||street,b2=new THREE.Mesh(b.geometry,new THREE.MeshBasicMaterial({map:o,toneMapped:false,fog:false,side:THREE.DoubleSide}));b2.scale.x=-1;b2.position.set(XW-60+FW*1.5,FH/2-4,-901);g.add(b2);
   const wt=st.clone();wt.needsUpdate=true;wt.repeat.set(.15,.86);wt.offset.set(.01,.1);const wl=new THREE.Mesh(new THREE.PlaneGeometry(760,1500),new THREE.MeshBasicMaterial({map:wt,toneMapped:false,fog:false,color:0x9a9aa0}));wl.rotation.y=Math.PI/2;wl.position.set(XW-14,750,560);wl.visible=false;g.add(wl);E.side=wl;const up=new THREE.Mesh(new THREE.PlaneGeometry(700,900),wl.material);up.rotation.y=Math.PI/2;up.position.set(XW+31,HT+450,-160);g.add(up)}
  for(const x of[300,900,1500]){const l=new LProxy(0xffb468,1,1300,1.2);l.position.set(C.OX+x,700,-250);g.add(l)}
  // insegna al neon «Iucati!» sul muro della sala giochi, visto dalla strada
  const T=canvasTex(768,300,b=>{b.clearRect(0,0,768,300);b.lineJoin='round';b.textAlign='center';b.font='italic 900 168px Georgia';b.shadowColor='#ff2fa8';for(const[bl,w,c]of[[60,16,'rgba(255,60,170,.55)'],[26,9,'#ff56bd'],[8,3,'#ffe3f4']]){b.shadowBlur=bl;b.lineWidth=w;b.strokeStyle=c;b.strokeText('Iucati!',384,196)}});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(430,168),new THREE.MeshBasicMaterial({map:T,transparent:true,toneMapped:false,depthWrite:false}));sg.position.set(C.OX-30,500,-880);if(s<0)sg.scale.x=-1;g.add(sg);const l=new LProxy(0xff4fc8,.6,700,1.5);l.position.set(C.OX,470,-760);g.add(l)}
 if(car&&typeof buildCar==='function')buildCar(G,car)}
function passPostS(){const P=PASS,C=P.S,E=P.E,a=P.a,v=P.v,XW=C.XW,u=P.u;let vx,vy;
 if(u<14){const s=u/14;vx=P.v0+(XW-30-P.v0)*s;vy=-Math.sin(Math.PI*s*.85)*70}
 else if(u<30){const s=(u-14)/16;vx=XW-30+220*s;vy=-60+40*s}
 else if(u<62){const s=(u-30)/32,e=1-(1-s)*(1-s);vx=XW+190+(2850-XW-190)*e;vy=-Math.abs(Math.sin(s*Math.PI*1.5))*40*(1-s)-20*(1-Math.min(1,s*4))}
 else{vx=2850;vy=0}
 v.x=vx;v.y=vy;v.f=-1;passVictimPose(v,u,62,98);
 if(P.ev(14)){passImpact(v);sfx('vetro');sfx('lamiera');if(E.glass)E.glass.visible=false;
  for(let i=0;i<210;i++){const big=i<46,k=big?26+Math.random()*52:5+Math.random()*15,y=60+Math.random()*540,z=-440+Math.random()*600,d=Math.max(0,1-Math.hypot(y-300,z+40)/330);BT.glass.add({x:PMX(XW+(Math.random()-.5)*10),y,z,vx:P.s*(1+Math.random()*4+d*13),vy:-1+Math.random()*4+d*4,vz:(z+40)*.012+(Math.random()-.5)*4,rx:Math.random()*6,ry:Math.PI/2+(Math.random()-.5)*.6,rz:Math.random()*6,wx:(Math.random()-.5)*.35,wy:(Math.random()-.5)*.3,wz:(Math.random()-.5)*.35,sx:k,sy:k*(.5+Math.random()*.7),h:1.2+i*.004})}}
 if(u>=24&&u<50)passRun(a,P.a0+(XW-75-P.a0)*SMr((u-24)/26));
 else if(u>=50&&u<72){const s=(u-50)/22;a.x=XW-75+250*s;a.y=-Math.sin(Math.PI*s)*72;passClip(a,'jump',2+s*14,1);if(P.ev(50))sfx('sforzo')}
 else if(u>=72&&u<84){a.y=0;a.x=XW+175+26*SM(72,84,u);passClip(a,'land',(u-72)*.62,P.ev(72)?3:1);if(P.ev(72)){sfx('passo');sfx('vetro')}}
 else if(u>=84&&u<118)passWalk(a,XW+201+(2590-XW-201)*SM(84,118,u));
 else if(u>=118){a.fclip=null;a.x=2590;a.y=0}
 if(u<14)passShot(v.x-150,P.h0,P.z0,{ease:.3});
 else if(u<30)passShot(XW+40,285,1.12,{yaw:-.12,pitch:.02,ease:.22});
 else if(u<66)passShot(v.x-80,300,.95,{yaw:-.05,pitch:.03,ease:.14});
 else if(u<98)passShot((a.x+v.x)/2,300,.88,{yaw:-.02,pitch:.02,ease:.08});
 else if(u<130)passShot(v.x-70,215,1.2,{yaw:.2,pitch:-.03,ease:.09});
 else passShotEnd(a,v,C)}
// ======================= comune =======================
function pRnd(a){return()=>(a=(a*16807)%2147483647)/2147483647}
function passClip(c,n,f,b){c.m=null;c.fpose=null;c.fclip={c:n,f,fp:Math.max(0,f-.5),b:b||1}}
// corsa e cammino con i piedi che non slittano: il ritmo della clip segue la strada fatta davvero
function passGait(c,x,n){const dx=Math.abs(x-c.x),clip=typeof MOCAP!=='undefined'&&MOCAP&&MOCAP[n];c.x=x;c.y=0;const r=clip&&clip.vel?Math.max(.35,Math.min(1.9,dx*60/SCL/Math.abs(clip.vel))):.8,N=(clip?clip.n:20)-1;const first=!(c.fclip&&c.fclip.c===n);c.gp=((c.gp||0)+r/2)%N;c.m=null;c.fpose=null;c.fclip={c:n,f:c.gp,fp:Math.max(0,c.gp-r/2),b:first?8:c.fclip.b}}
const passRun=(c,x)=>passGait(c,x,'run'),passWalk=(c,x)=>passGait(c,x,'walkF');
function passVictimPose(v,u,tLand,tUp){const P=PASS;v.m=null;v.fpose=null;
 // clip «caduta» (Backflip and Rise): 14→24 volo, 24→31 contro la parete al rallentatore, 31→44 caduta, 44→56 a terra, 56→80 si rialza
 let f;if(u<14)f=14+u/14*10;else if(u<30)f=24+(u-14)/16*7;else if(u<tLand)f=31+(u-30)/(tLand-30)*13;else if(u<tUp)f=44+(u-tLand)/(tUp-tLand)*12;else f=Math.min(80,56+(u-tUp)*.5);
 v.fclip={c:'caduta',f,fp:Math.max(0,f-(u<14||u>=30?1:.4)),b:u<1?6:1};
 if(P.ev(tLand)){sfx('thud');sfx('ossa');shake=Math.max(shake,11);dust(PMX(v.x),7)}if(P.ev(tUp+6))sfx('stoffa')}
function passImpact(v){v.hp=Math.max(1,v.hp-12);v.flash=5;sfx('kickH');sfx('schianto');shake=Math.max(shake,26);flash=Math.max(flash,.22);if(typeof goreSet==='function')goreSet(v,Math.max(v.gore||0,.12))}
function passShot(x,h,z,o){const P=PASS;o=o||{};cam.shot=Object.assign({x:PMX(x),h,z,pitch:0,roll:0,fov:26,dof:0,ease:.1,free:1,age:0},o,{yaw:(o.yaw||0)*P.s})}
function passShotEnd(a,v,C){const d=Math.abs(a.x-v.x),zf=Math.max(.74,Math.min(1.16,1000/(d+620))),hw=W/2/zf,mx=Math.max(hw,Math.min(AW-hw,(a.x+v.x)/2-C.OX))+C.OX;passShot(mx,(GROUND-H/2)/zf-C.D,zf,{ease:.15})}
function passReset(keep){const P=PASS;P.on=false;P.used=false;P.zone=0;P.hit=false;P.a=P.v=null;P.ar=null;P.s=1;
 for(const C of[P.M,P.S]){if(C.G)C.G.position.set(0,0,0);for(const E of C.sides){if(E.counter)E.counter.visible=true;if(E.glass)E.glass.visible=true;if(E.side)E.side.visible=false;if(E.chunks)for(const d of E.chunks)d.o.visible=false}}
 if(BT)for(const k in BT)BT[k].clear();for(const p of POOLS){p.on=0;p.m.visible=false}
 if(typeof slamReset==='function')slamReset(keep);sfondaUI(null)}
// chi può sfondare adesso e da che lato (+1 destra, −1 sinistra): rivolto verso l'avversario, che ha la parete alle spalle
function sfondaWho(){const P=PASS;if(state!=='fight'||P.used||P.zone||P.on||!p1||!p2)return null;const C=curArena==='mercato'?P.M:curArena==='sala'?P.S:null;if(!C||!C.G||!C.sides.length)return null;
 for(const[c,o]of[[p1,p2],[p2,p1]]){const d=(o.x-c.x)*c.f,wall=c.f>0?AW-o.x:o.x;if(wall<330&&d>60&&d<430&&o.y===0&&c.y===0&&!o.ko&&!c.ko&&!o.gone&&!invul(o))return c}return null}
function passSfonda(c){if(sfondaWho()!==c||busy(c))return false;passStart(c,c===p1?p2:p1);return true}
function passStart(a,t){const P=PASS;P.s=a.f>0?1:-1;P.ar=curArena;const C=passC();P.E=C.sides[P.s>0?0:1];P.on=true;P.used=true;P.T=0;P.u=-24;P.pu=-25;P.a=a;P.v=t;P.v0=PMX(t.x);P.a0=PMX(a.x);P.a1=Math.max(P.a0-60,P.v0-225);state='passaggio';say('',0);placeZone();sfondaUI('via');
 start(a,'spartan');a.vx=t.vx=0;t.m=null;t.bstun=0;t.block=false;t.crouch=false;t.vy=0;
 const z=cam.z||1;P.z0=z;P.h0=(GROUND-H/2+(cam.y||0))/z;shot(cam.x,P.h0,z,1,{yaw:0,pitch:0,roll:0,fov:26,dof:0})}
// macchina e cassonetto vanno dalla parte che si sfonda (non sono specchiati: targa e scritte restano leggibili)
function placeZone(){const P=PASS;const X=C=>P.s>0?C.OX+C:AW-(C.OX+C);if(P.M.bin){P.M.bin.position.set(P.s>0?P.M.OX+P.M.binX:AW-P.M.OX-P.M.binX,-P.M.D,P.M.binZ);P.M.bin.rotation.set(0,0,0)}if(P.S.car)P.S.car.position.set(P.s>0?P.S.OX+P.S.carX:AW-P.S.OX-P.S.carX,0,P.S.carZ)}
function passPost(){const P=PASS,a=P.a,v=P.v;if(!a||!v)return;P.T++;P.pu=P.u;P.u+=P.u>=14&&P.u<31?.38:1;P.ev=t=>P.pu<t&&P.u>=t;
 // si lavora in coordinate canoniche e alla fine si torna a quelle vere
 a.x=PMX(a.x);v.x=PMX(v.x);const af=a.f,vf=v.f;
 if(P.u<0){v.x=P.v0;v.y=0;a.x=P.a0+(P.a1-P.a0)*SM(-24,-7,P.u);if(P.ev(-3)){start(v,'hurt');v.hsT=20;sfx('hitH');sfx('kickH');sfx('sforzo');shake=Math.max(shake,16);flash=Math.max(flash,.14);if(typeof gush==='function')gush([PMX(v.x),GROUND-300],8,5,P.s*3)}
  passShot((a.x+v.x)/2,P.h0,P.z0+.1*(1+P.u/24),{ease:.16})}
 else{if(P.ev(0))P.a0=a.x;if(P.ar==='sala')passPostS();else passPostM()}
 a.x=PMX(a.x);v.x=PMX(v.x);a.f=P.s;v.f=P.u<0?vf:-P.s;a.vx=a.vy=v.vx=v.vy=0;
 if(P.u>=150)passEnd()}
function passEnd(){const P=PASS,C=passC(),dx=-P.s*C.OX,a=P.a,v=P.v;P.on=false;P.zone=1;if(C.G)C.G.position.set(dx,C.D,0);if(P.E&&P.E.side)P.E.side.visible=true;if(BT)for(const k in BT)BT[k].shift(dx,C.D);
 for(const c of[a,v]){c.x+=dx;c.y=0;c.vx=c.vy=0;c.fpose=null;c.fclip=null;c.m=null}cam.x+=dx;cam.y=0;cam.h=null;cam.shot=null;cam.sx=null;fx=[];decals=[];state='fight'}
// salto diretto nella zona nuova (per guardare l'Accoppalo dal menu)
function passJump(ar){const P=PASS;P.ar=ar;P.s=1;const C=passC();if(!C.G)return;P.E=C.sides[0];P.used=true;P.zone=1;placeZone();C.G.position.set(-C.OX,C.D,0);if(P.E.glass)P.E.glass.visible=false;if(P.E.side)P.E.side.visible=true;if(P.E.counter)P.E.counter.visible=false}
// oggetti della zona nuova contro cui si sbatte la testa
function passBoxX(){const P=PASS;if(!P.zone)return null;const k=x=>P.s>0?x:AW-x;if(curArena==='mercato'&&P.M.bin)return k(P.M.binX);if(curArena==='sala'&&P.S.car)return k(P.S.carX);return null}
function passPick(c){const S=INTER.sala,o=c===p1?p2:p1,X=passBoxX();if(X==null)return null;
 if(tick>=S.box.rt&&Math.abs(c.x-X)<(curArena==='sala'?300:250)&&Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!invul(o)&&!(o.m&&MOVES[o.m]&&MOVES[o.m].stun&&o.m!=='hurt'))return'sbatti';return null}
// una volta per passo di gioco: pezzi in volo, liquidi, prese (auto.js)
function passStep(){if(BT){const zl=PASS.zone||curArena==='sala'?()=>0:x=>-passFloor(PMX(x));for(const k in BT)BT[k].step(zl)}if(typeof slamStep==='function')slamStep()}
function passDraw(){if(BT)for(const k in BT)BT[k].draw();for(const p of POOLS)if(p.on){p.r+=(p.R-p.r)*.12;p.m.scale.set(p.r,p.r*.8,1)}if(typeof slamDraw==='function')slamDraw();
 const w=state==='fight'?sfondaWho():null,car=state==='finish'&&typeof autoReady==='function'&&autoReady();if(state!=='passaggio')sfondaUI(w?'sfonda':car?'auto':null,w||winnerC)}
// ---------- scritta da picchiaduro: lamiera squarciata, lettere incise, tasti disegnati. Elemento a parte: si anima senza ridisegnare la grafica di gioco ----------
const SFU={k:null,el:null,cv:{}};
function sfondaArt(kind,pad){const id=kind+(pad?1:0);if(SFU.cv[id])return SFU.cv[id];const c=document.createElement('canvas');c.width=1000;c.height=360;const b=c.getContext('2d'),R=pRnd(kind==='auto'?77:19),txt=kind==='auto'?'FALLO SALTARE!':'SFONDA!',fs=kind==='auto'?128:212;
 // sfregio di vernice scura e rossa, inclinato, con i bordi strappati
 const slash=(y,h,x0,x1,col,sk)=>{b.fillStyle=col;b.beginPath();const n=30;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;b.lineTo(x+R()*10,y-h/2+(i<3?h*.3*(1-i/3):0)-(x-500)*sk+(R()-.5)*h*.13)}for(let i=n;i>=0;i--){const x=x0+(x1-x0)*i/n;b.lineTo(x+R()*12,y+h/2-(i>n-4?h*.4*(1-(n-i)/4):0)-(x-500)*sk+(R()-.5)*h*.13)}b.closePath();b.fill()};
 b.save();b.shadowColor='rgba(0,0,0,.75)';b.shadowBlur=26;slash(160,186,30,975,'rgba(9,5,5,.93)',.075);b.restore();slash(222,26,70,940,'#8d0f0c',.075);slash(98,9,160,980,'#c81d10',.075);
 for(let i=0;i<46;i++){const x=60+R()*890,y=160+(R()-.5)*150-(x-500)*.075,l=14+R()*70;b.strokeStyle=`rgba(${R()<.5?'255,150,60':'150,20,14'},${.1+R()*.3})`;b.lineWidth=1+R()*2;b.beginPath();b.moveTo(x,y);b.lineTo(x+l,y-l*.075);b.stroke()}
 // lettere: metallo rovente con smusso, contorno nero spesso e crepe
 b.save();b.translate(500,160);b.transform(1,-.075,-.2,1,0,0);b.font=`400 ${fs}px "Metal Mania",Impact,"Arial Narrow",sans-serif`;b.textAlign='center';b.textBaseline='middle';b.lineJoin='miter';b.miterLimit=3;let w=b.measureText(txt).width;const k=Math.min(1,840/w);b.scale(k,1);
 b.lineWidth=34;b.strokeStyle='#0b0404';b.strokeText(txt,0,8);b.lineWidth=15;b.strokeStyle='#5c0906';b.strokeText(txt,0,4);
 const q=b.createLinearGradient(0,-fs*.42,0,fs*.42);q.addColorStop(0,'#fffbe0');q.addColorStop(.26,'#ffd85c');q.addColorStop(.47,'#ff9a1f');q.addColorStop(.5,'#b32a08');q.addColorStop(.56,'#e04a10');q.addColorStop(.85,'#ffb13a');q.addColorStop(1,'#fff0a8');b.fillStyle=q;b.fillText(txt,0,0);b.lineWidth=3;b.strokeStyle='rgba(255,250,215,.95)';b.strokeText(txt,-2,-3);
 b.globalCompositeOperation='source-atop';b.restore();
 b.save();b.globalCompositeOperation='source-atop';for(let i=0;i<5;i++){let x=150+i*170+R()*60,y=80+R()*40;b.strokeStyle='rgba(30,4,2,.75)';b.lineWidth=3.2;b.beginPath();b.moveTo(x,y);for(let j=0;j<6;j++){x+=(R()-.42)*30;y+=14+R()*14;b.lineTo(x,y);b.lineWidth*=.9}b.stroke()}b.restore();
 // tasti
 const cap=(x,y,w2,t)=>{b.fillStyle='#050303';rr(x-w2/2-5,y-31,w2+10,66,14);b.fill();const g2=b.createLinearGradient(0,y-26,0,y+26);g2.addColorStop(0,'#4a4648');g2.addColorStop(.5,'#2a2729');g2.addColorStop(1,'#161415');b.fillStyle=g2;rr(x-w2/2,y-26,w2,52,11);b.fill();b.strokeStyle='#8d8789';b.lineWidth=2;b.stroke();b.fillStyle='#fff';b.font='800 32px system-ui,Arial,sans-serif';b.textAlign='center';b.textBaseline='middle';b.fillText(t,x,y+1)};
 const rr=(x,y,w2,h2,r)=>{b.beginPath();b.moveTo(x+r,y);b.arcTo(x+w2,y,x+w2,y+h2,r);b.arcTo(x+w2,y+h2,x,y+h2,r);b.arcTo(x,y+h2,x,y,r);b.arcTo(x,y,x+w2,y,r);b.closePath()};
 const sq=(x,y)=>{b.fillStyle='#050303';b.beginPath();b.arc(x,y+2,36,0,7);b.fill();const g2=b.createRadialGradient(x-8,y-10,3,x,y,32);g2.addColorStop(0,'#4d4a4c');g2.addColorStop(1,'#171516');b.fillStyle=g2;b.beginPath();b.arc(x,y,30,0,7);b.fill();b.strokeStyle='#ff86c8';b.lineWidth=5;b.strokeRect(x-12,y-12,24,24)};
 const kn=a=>{try{return keyName((CFG.k[a]||[])[0])}catch(e){return'?'}},y=304;if(kind==='auto'){const t=pad?'L1':kn('inter');cap(500,y,Math.max(64,t.length*22+36),t)}else if(pad){cap(438,y,84,'R1');b.fillStyle='#ffd85c';b.font='900 40px system-ui,Arial';b.textAlign='center';b.fillText('+',506,y+2);sq(566,y)}else{const A=kn('block'),B=kn('jab'),wa=Math.max(64,A.length*21+36),wb=Math.max(64,B.length*21+36);cap(500-22-wa/2,y,wa,A);b.fillStyle='#ffd85c';b.font='900 40px system-ui,Arial';b.textAlign='center';b.fillText('+',500,y+2);cap(500+22+wb/2,y,wb,B)}
 return SFU.cv[id]=c}
function sfondaUI(kind,c){if(kind===SFU.k)return;const w=document.getElementById('wrap');if(!w)return;if(!SFU.el){const e=document.createElement('div');e.id='sfonda';e.setAttribute('aria-hidden','true');e.append(document.createElement('canvas'));w.append(e);SFU.el=e;if(document.fonts&&document.fonts.load)document.fonts.load('80px "Metal Mania"').then(()=>{SFU.cv={}}).catch(()=>{})}
 const e=SFU.el,old=SFU.k;SFU.k=kind;if(kind==='via'){e.className=old?'via':'';return}if(!kind){e.className=old&&old!=='via'?'giu':'';return}
 const pad=pads().length>0||matchMedia('(pointer:coarse)').matches,art=sfondaArt(kind,pad),cv2=e.firstChild;cv2.width=art.width;cv2.height=art.height;cv2.getContext('2d').drawImage(art,0,0);e.className='';void e.offsetWidth;e.className='su';sfx('titolo2')}
