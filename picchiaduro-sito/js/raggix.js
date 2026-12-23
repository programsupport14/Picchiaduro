// raggix.js: colpo ai raggi X (barra piena, L2+R2 o H): UN colpo, UN osso rotto di netto, RAGE di chi sta perdendo di tanto.
// La logica (barra, danni, posizioni) avanza solo dentro step(), uguale sui due computer online; scheletro, schegge e luci sono solo grafica.
// b = osso; pct = quanto spesso esce; hit = istante del contatto nella clip; gap = distanza; g = reazione tenuta (vedi A.rb in animazione.js)
const XRP=[{b:'braccio',pct:38,m:'montanteV',hit:10,gap:352,dmg:22,zone:1,z:2.15,yaw:.1,g:[.2,.1,.1,-.05,-.08,.06,0,0,0]},
 {b:'gamba',pct:37,m:'spartan',hit:20,gap:318,dmg:22,zone:2,z:2.3,yaw:.12,g:[.62,.1,.24,-.06,-.17,.2,0,.35,0]},
 {b:'schiena',pct:17,m:'spartan',hit:20,gap:292,dmg:28,zone:1,z:1.95,yaw:.1,g:[-.42,0,0,.13,-.04,-.34,0,.6,0]},
 {b:'cranio',pct:8,m:'jab',hit:5,gap:270,dmg:32,zone:0,z:2.15,yaw:-.1,g:null}],XRC=26,XRE=74;
const XRS={on:false,u:0,a:null,v:null,brk:0,chips:[],mats:null,H:null,P:new THREE.Vector3(),force:null};
// ---------- logica ----------
function xrGain(c,n){if(c)c.xr=Math.min(100,(c.xr||0)+n*(c.rage>tick?1.25:1))}
function xrStart(a,t){const X=XRS;if(a.ko||t.ko||t.y!==0||a.y!==0)return false;X.on=true;X.u=-1;X.a=a;X.v=t;X.brk=0;X.chips=[];state='raggix';say('',0);shots=[];a.xr=0;if(typeof sfondaUI==='function')sfondaUI(null);
 // l'osso esce a sorte, con lo stesso risultato sui due computer online (dipende solo dallo stato della partita)
 {let h=Math.imul(tick,2654435761)^Math.imul(Math.round(a.hp*10),1597334677)^Math.imul(Math.round(t.hp*10),3812015801)^Math.imul(Math.round(a.x),958689277);h=Math.imul(h^h>>>15,2246822519);let r=((h^h>>>13)>>>0)%100,i=0;while(i<3&&r>=XRP[i].pct){r-=XRP[i].pct;i++}X.H=X.force!=null?XRP[X.force]:XRP[i]}
 for(const c of[a,t]){c.vx=c.vy=0;c.hstop=0;c.bstun=0;c.block=false;c.crouch=false;c.m=null;c.fpose=null}
 X.dir=a.f;t.f=-a.f;X.x0=t.x;sfx('drone');if(typeof partyHit==='function')partyHit(a,t,Math.min(t.hp,X.H.dmg),false);return true}
// tempo della clip senza spigoli: carica lenta, accelera fino al contatto, poi frena a poco a poco e riparte morbido
const xrT=(s,h)=>{if(s<=XRC)return h*Math.pow(s/XRC,1.45);const v=1.45*h/XRC,R=1.5,q=Math.max(0,s-56);return h+R*(1-Math.exp(-(s-XRC)*v/R))+q*q*.028};
// tragitto del pugno o del piede: arriva accelerando sulla SUPERFICIE del bersaglio (non dentro), poi prosegue frenando
// mano o piede che colpisce in ogni clip (+1 destro quando si guarda a destra; la clip si specchia dall'altro lato)
const XHS={montanteV:-1,jab:1,spartan:1};
const xrGo=(s,s0,far,thru,k)=>s<=XRC?-far*(1-Math.pow(Math.max(0,(s-s0)/(XRC-s0)),1.7)):thru*(1-Math.exp(-(s-XRC)/(k||6)));
function xrPost(){const X=XRS,a=X.a,v=X.v,H=X.H;if(!a||!v||!H){state='fight';return}const s=++X.u,f=X.dir,G=Math.max(H.gap,262);if(a.rage>0)a.rage++;if(v.rage>0)v.rage++;
 if(s===0){start(a,H.m);start(v,'hurt');X.ax=a.x}
 a.m=H.m;a.key=0;a.kt=1;a.t=xrT(s,H.hit);a.hitDone=7;a.fired=true;a.f=f;a.vx=a.vy=0;a.y=0;
 // il punto dello scontro resta fermo (la spinta che separa i lottatori non deve spostarlo)
 if(X.x0-f*G<92)X.x0=92+G;if(X.x0-f*G>AW-92)X.x0=AW-92-G;v.x=X.x0+(X.brk?f*18*(1-Math.exp(-(s-XRC)/14)):0);
 a.x=X.ax+(X.x0-f*H.gap-X.ax)*SM(0,18,s);{const gd=H.b==='braccio'&&s<64;v.m=gd?'jab':'hurt';v.t=gd?1+4*SM(0,11,s):1;if(gd){v.hitDone=7;v.fired=true}}v.kt=1;v.key=0;v.hsT=999;v.f=-f;v.vx=v.vy=0;v.y=0;v.rbk=s<62?.15:1;
 // schiena: lo gira di spalle e gli dà un calcio nelle reni
 v.yawX=H.b==='schiena'?-f*YAW+f*(YAW+1.25)*SM(0,17,s):null;
 if(s===XRC){const d=Math.max(1,Math.round(H.dmg*(a.rage>tick?1.3:1)));v.hp=Math.max(0,v.hp-d);v.rx={tick,hi:H.zone===0,zone:H.zone,hv:true,mag:1.2,side:1,blk:false,g:H.g};
  shake=Math.max(shake,18);flash=Math.max(flash,.14);sfx('kickH');sfx('ossa');sfx('rip');X.brk=tick;xrChips()}
 else if(v.rx&&X.brk)v.rx.tick=Math.max(v.rx.tick,tick-30);
 xrMove(s);if(s>=XRE)xrEnd()}
function xrEnd(){const X=XRS,a=X.a,v=X.v,f=X.dir;X.on=false;state='fight';a.m=null;v.rbk=1;v.m=null;if(v.yawX!=null){v.yE={a:v.yawX,t:tick};}if(v.rx)v.rx.g=null;cam.shot=null;cam.h=null;cam.sx=null;cam.z=1.1;if(typeof ikOff==='function'){ikOff(a);ikOff(v)}cam.x=(a.x+v.x)/2;cam.y=0;xrOff();
 shake=Math.max(shake,20);sfx('schianto');spark(v.x-f*30,GROUND-330,f,true);
 if(v.hp<=0)endRound(a,v);else{{const lo=X.H.b==='braccio'||X.H.b==='gamba';v.vy=lo?-7.5:-11;v.vx=f*(lo?4.5:7)}v.y=-2;v.wb=0;v.jug=3;start(v,'lancio')}}
// prima di ogni passo di gioco: barra piena in allenamento, RAGE quando la vita è bassa e il distacco è grande (una volta per round, 5 secondi)
function xrStep(){if(!p1||!p2)return;
 // dopo il calcio alla schiena il corpo torna a guardare avanti a poco a poco, non di scatto
 for(const c of[p1,p2])if(c.yE){const u=SM(0,20,tick-c.yE.t);if(u>=1||c.ko||state==='raggix'){c.yE=null;c.yawX=null}else c.yawX=c.yE.a+(c.f*YAW-c.yE.a)*u}
 if(state==='raggix'){xrPost();return}if(XRS.on&&state!=='raggix'){XRS.on=false;xrOff()}
 if(state!=='fight')return;for(const[c,o]of[[p1,p2],[p2,p1]]){if(mode==='train')c.xr=100;// la RAGE non parte da sola: si sblocca (una volta per round) e resta pronta finché il giocatore non preme Parata + Pugno rapido
  if(!c.raged&&!c.rgOk&&c.hp>0&&c.hp<=30&&o.hp-c.hp>=30){c.rgOk=1;c.rgT=tick;sfx('fiammata')}
  if(c.sfB&&tick-c.sfB<30&&!busy(c)&&typeof passSfonda==='function'&&passSfonda(c))return;
  if(c.rgOk&&c.rgB&&tick-c.rgB<45&&!busy(c)&&!c.ko&&c.hp>0)rageGo(c)}}
function rageGo(c){c.rgOk=0;c.rgB=0;c.raged=1;c.rage=tick+300;xrGain(c,25);if(typeof sfondaUI==='function')sfondaUI(null);sfx('fiammata');sfx('boato');fireBurst(c.x,GROUND-260,16);shake=Math.max(shake,8);rageArt(c)}
// Parata + Pugno rapido con la RAGE pronta: vero se il tasto è stato usato per la RAGE
function ragePress(c){if(!c.rgOk||c.raged||c.ko||state!=='fight')return false;if(busy(c))c.rgB=tick;else rageGo(c);return true}
// ---------- grafica ----------
const _xv=new THREE.Vector3(),_xw=new THREE.Vector3(),_xm=new THREE.Matrix4(),_xq=new THREE.Quaternion(),_xe=new THREE.Euler(),_xs=new THREE.Vector3();
// osso scelto: quale braccio o gamba (quello più vicino a chi colpisce), punto della frattura, direzione dell'osso (verso la parte che si stacca) e verso del colpo
function xrBone(R,out){const X=XRS,B=R.B,f=X.dir,b=X.H.b,w=(k,o)=>B[k].getWorldPosition(o);
 if(b==='braccio'||b==='gamba'){const K=b==='braccio'?['l','w']:['s','f'];w(K[0]+X.sd,_xa);w(K[1]+X.sd,_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xa).lerp(_xb,b==='braccio'?.45:.42);if(b==='braccio')out.f.set(0,1,0);else out.f.set(f,-.1,0)}
 else if(b==='schiena'){w('hips',_xa);w('neck',_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xa).lerp(_xb,.38);out.f.set(-f,-.15,0)}
 else{w('neck',_xa);w('head',_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xb).addScaledVector(out.n,40);out.n.multiplyScalar(.45);out.n.x+=f*.8;out.n.z+=.3;out.n.normalize();out.f.set(f,-.1,-.2)}out.f.normalize();return out}
const _xq0=new THREE.Vector3(),_xa=new THREE.Vector3(),_xb=new THREE.Vector3(),XB={p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3()},XB2={p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3()};
// mani, piedi e telecamera della mossa
function xrMove(s){const X=XRS,a=X.a,v=X.v,H=X.H,f=X.dir,A=a.rig.B,V=v.rig.B;if(!V.spine||!V.wR||!A.wR||typeof ikSet!=='function')return;
 if(s===2&&typeof xrFit==='function')xrFit(v);if(s===0||s===11&&H.b==='braccio'){pose3D(v);v.rig.G.updateMatrixWorld(true);const k=H.b==='gamba'?'f':'w',x=q=>V[k+q].getWorldPosition(_xw).x*-f;X.sd=x('R')>x('L')?'R':'L';if(!s)X.hand=X.foot=null;else{// il suo pugno sta partendo all'altezza della spalla: il montante lo prende da sotto
   const W=V['w'+X.sd].getWorldPosition(new THREE.Vector3()),y=V['u'+X.sd].getWorldPosition(_xw).y;const mn=X.x0-f*H.gap+f*104;X.wr=new THREE.Vector3(f*(W.x+f*14-mn)<0?mn:W.x+f*22,y+52,W.z)}}
 if(H.b==='braccio'&&s>=11&&X.wr)ikSet(v,X.sd,SM(11,20,s)*(1-SM(58,72,s)),()=>_xq0.copy(X.wr).setY(X.wr.y+(X.brk?30*(1-Math.exp(-(s-XRC)/9)):0)),new THREE.Vector3(0,-1,.3))
 if(H.b==='braccio'||H.b==='cranio'){// pugno teso sul punto dell'osso: sulla guardia (avambraccio) o in testa
  if(s===12)X.hand=(f>0)===(XHS[H.m]>0)?'R':'L';
  if(X.hand&&s<74){if(!X.brk||!X.pt)X.pt=H.b==='braccio'?X.P.clone():(V.head||V.neck).getWorldPosition(new THREE.Vector3()).add(_xw.set(0,30,6));const up=H.b==='braccio',g=xrGo(s,13,up?150:120,up?84:15,up?8:5),pt=X.pt;X.go=X.brk?g:0;
   ikSet(a,X.hand,SM(12,22,s)*(1-SM(46,66,s)),()=>up?new THREE.Vector3(pt.x-f*(12-Math.min(0,g)*.25),pt.y-40+g,pt.z+6):new THREE.Vector3(pt.x+f*(g-21),pt.y+Math.min(0,g)*.12,pt.z+4),up?new THREE.Vector3(-f*.35,-1,.25):new THREE.Vector3(-f*.2,-.7,.6))}}
 else if(s===12)X.foot=(f>0)===(XHS[H.m]>0)?'R':'L';
 xrBone(v.rig,XB);X.P.copy(XB.p);const q=X.P,dx={braccio:20,gamba:30,schiena:70,cranio:62}[H.b],dy={braccio:-4,gamba:60,schiena:10,cranio:-62}[H.b];
 if(s===0)CUT(q.x-f*dx,q.y+dy,H.z,{free:1,yaw:f*H.yaw,pitch:.02,fov:30,dol:.0011,orb:f*.0016,dof:0});else{const c=cam.shot;if(c){const e=s<XRC?.2:.06;c.snap=false;c.ease=s<XRC?.3:.14;c.x+=(q.x-f*dx-c.x)*e;c.h+=(q.y+dy-c.h)*e;// al contatto la telecamera scatta addosso alla frattura, si inclina e poi riprende fiato
   const u=s-XRC,pk=u<0?0:u<4?u/4:u<26?1:1-SM(26,44,u);c.z=H.z*(1+.34*pk+.05*SM(8,XRC,s));c.roll=f*.055*pk;if(u>=0&&u<5)c.ease=.42}}}
// gamba che calcia portata sul punto vero (due ossa, dopo la posa)
const _xc2=new THREE.Vector3(),_xq1=new THREE.Quaternion(),_xq2=new THREE.Quaternion(),_xc=new THREE.Vector3(),_xd=new THREE.Vector3(),_xf=new THREE.Vector3();
function xrTurn(b,from,to){_xq1.setFromUnitVectors(from,to);b.parent.getWorldQuaternion(_xq2);b.quaternion.premultiply(_xq2.clone().invert().multiply(_xq1).multiply(_xq2));b.updateMatrixWorld(true)}
function xrLeg(R,sd,T,w,pole){const B=R.B,t=B['t'+sd],k=B['s'+sd],n=B['f'+sd];if(!t||!k||!n||w<=0)return;const H=t.getWorldPosition(new THREE.Vector3()),K=k.getWorldPosition(new THREE.Vector3()),F=n.getWorldPosition(new THREE.Vector3()),G=F.clone().lerp(T,w),a=H.distanceTo(K),b=K.distanceTo(F),D=G.clone().sub(H),d=Math.min(a+b-.5,D.length());D.normalize();const pl=K.clone().sub(H);pl.addScaledVector(D,-pl.dot(D));if(pl.lengthSq()<1)pl.set(0,1,0).addScaledVector(D,-D.y);pl.normalize();if(pole){pl.lerp(pole,Math.min(1,w*1.4));pl.addScaledVector(D,-pl.dot(D)).normalize()}const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),N=H.clone().addScaledVector(D,x).addScaledVector(pl,h);
 xrTurn(t,_xc.copy(K).sub(H).normalize(),_xd.copy(N).sub(H).normalize());k.getWorldPosition(K);n.getWorldPosition(F);xrTurn(k,_xc.copy(F).sub(K).normalize(),_xd.copy(H).addScaledVector(D,d).sub(K).normalize())}
// materiale delle ossa: oltre il piano della frattura (bordo frastagliato) il pezzo ruota e si scosta, di netto; il resto non si muove
function xrMat(M0){const U={uP:{value:new THREE.Vector3()},uN:{value:new THREE.Vector3(0,1,0)},uX:{value:new THREE.Vector3(1,0,0)},uO:{value:new THREE.Vector3()},uA:{value:0},uS:{value:-1},uK:{value:0},uW:{value:16}},m=new THREE.MeshStandardMaterial({map:M0.map||null,color:0xf3efe2,emissive:0x9fc6ff,emissiveIntensity:.42,roughness:.5,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute float aSet;varying float vSd;varying float vD;uniform vec3 uP,uN,uX,uO;uniform float uA,uS,uK,uW;
vec3 xrot(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}`).replace('#include <project_vertex>',`vec4 xw=modelMatrix*vec4(transformed,1.);float mb=uS>5.5?((aSet>2.5&&aSet<4.5)?0.:1.):(abs(aSet-uS)<.5?1.:0.);
 float xd=dot(xw.xyz-uP,uN)+(sin(position.x*91.+position.z*57.)+sin(position.z*133.-position.y*41.))*uW*.22;vSd=mb*step(0.,xd);vD=mix(999.,abs(xd),mb);if(uS>5.5&&(aSet<2.5&&aSet>.5||aSet>6.5)){vSd=1.;vD=999.;}
 if(uK>.0)xw.xyz=mix(xw.xyz,uP+xrot(xw.xyz-uP,uX,uA)+uO,vSd);
 vec4 mvPosition=viewMatrix*xw;gl_Position=projectionMatrix*mvPosition;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSd;varying float vD;uniform float uK,uW;').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(uK>0.){if(vSd>.002&&vSd<.998)discard;float r=uK*exp(-max(0.,vD-uW*.25)/uW);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.95,.1,.05),clamp(r,0.,.85));if(!gl_FrontFacing)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.42,.03,.03),.8);}')};m.userData.U=U;return m}
// gruppo di ogni vertice dello scheletro: 1/2 avambraccio e mano destri/sinistri, 3/4 stinco e piede, 5 testa, 6 resto del busto e braccia, 0 bacino e cosce
function xrSets(o,R){const g=o.geometry,I=g.attributes.skinIndex,Wt=g.attributes.skinWeight,B=R.B,top=[[B.lR,1],[B.lL,2],[B.sR,3],[B.sL,4],[B.head,5],[B.spine,6],[B.uR,7],[B.uL,7]],code=o.skeleton.bones.map(b=>{for(let q=b;q;q=q.parent)for(const[t,c]of top)if(t&&q===t)return c;return 0}),A=new Float32Array(I.count);
 for(let i=0;i<I.count;i++){let bw=-1,bi=0;for(let j=0;j<4;j++){const w=Wt.getComponent(i,j);if(w>bw){bw=w;bi=I.getComponent(i,j)}}A[i]=code[bi]}g.setAttribute('aSet',new THREE.BufferAttribute(A,1))}
function xrPrep(){const R=SKX.R;if(!R||XRS.sm)return!!XRS.sm;XRS.sm=[];R.G.traverse(o=>{if(!o.isSkinnedMesh)return;xrSets(o,R);const m0=Array.isArray(o.material)?o.material[0]:o.material;XRS.sm.push({o,m0:o.material,m:xrMat(m0)})});
 const c=canvasTex(128,128,b=>{const q=b.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,150,120,.55)');q.addColorStop(1,'rgba(255,60,30,0)');b.fillStyle=q;b.fillRect(0,0,128,128)});
 XRS.back=new THREE.Mesh(new THREE.PlaneGeometry(9000,5000),new THREE.MeshBasicMaterial({color:0x02050c,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));XRS.back.visible=false;scene.add(XRS.back);
 XRS.hot=new THREE.Sprite(new THREE.SpriteMaterial({map:c,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));XRS.hot.visible=false;XRS.hot.renderOrder=30;scene.add(XRS.hot);
 const cg=new THREE.TetrahedronGeometry(1);XRS.cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0xf4ecd8,emissive:0x6f86a8,emissiveIntensity:.35,roughness:.6}),90);XRS.cm.count=0;XRS.cm.frustumCulled=false;scene.add(XRS.cm);if(typeof fire3Init==='function')fire3Init();return true}
function xrLoad(){skelLoad().then(()=>{try{xrPrep()}catch(e){console.warn('raggi X',e)}try{fuoWarm()}catch(e){console.warn('fiamme',e)}})}
function xrChips(){const X=XRS;if(!X.v||!X.v.rig.B)return;xrBone(X.v.rig,XB);const p=XB.p;for(let k=0;k<26;k++){const a=Math.random()*6.283,sp=1+Math.random()*3.4;X.chips.push({x:p.x,y:p.y,z:p.z+6,vx:Math.cos(a)*sp+XB.f.x*2,vy:Math.random()*3.4+XB.f.y,vz:Math.sin(a)*sp*.8,r:.8+Math.random()*Math.random()*2.8,a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*.5,wb:(Math.random()-.5)*.5,l:60})}gush([p.x,GROUND-p.y],24,6,X.dir*2.6)}
function xrGhost(v,on){const X=XRS;if(on){if(X.mats)return;X.mats=[];for(const m of v.rig.mats){X.mats.push({m,t:m.transparent,o:m.opacity,d:m.depthWrite,c:m.color.clone()});m.transparent=true;m.depthWrite=false;m.color.setRGB(.28,.5,.95)}}else if(X.mats){for(const q of X.mats){q.m.transparent=q.t;q.m.opacity=q.o;q.m.depthWrite=q.d;q.m.color.copy(q.c)}X.mats=null}}
function xrOff(){const X=XRS;xrGhost(null,false);if(X.back){X.back.visible=false;X.hot.visible=false;X.cm.count=0}X.chips=[];if(X.sm)for(const q of X.sm)q.o.material=q.m0;if(typeof SKX!=='undefined'&&SKX.R&&X.v&&state!=='fatality')skelPose(X.v,false);X.k=0}
// lo scheletro prende la posa ESATTA del corpo (stesso stato dell'animazione, poi ogni osso allineato a quello vero): prima aveva una sua animazione e le ossa uscivano dal corpo
const XSEG=[['hips','spine'],['spine','neck'],['uR','lR'],['lR','wR'],['uL','lL'],['lL','wL'],['tR','sR'],['sR','fR'],['tL','sL'],['sL','fL']];
function xrFit(v){const R=SKX.R;if(!R||R.G.parent)return;scene.add(R.G);fitRigTo(R,v.rig,v);R.setVis(false);if(v.sn&&v.sn.rig===v.rig){snapPut(v.rig,v.sn.b);v.rig.G.updateMatrixWorld(true)}}
function xrSkel(v){const R=SKX.R,B=v.rig.B,S=R.B,r0=v.rig,A=v.A,pv={},ph=A&&A.prevHip.clone();if(!R.G.parent)xrFit(v);R.G.visible=true;if(A)for(const k in A.prev)pv[k]=A.prev[k].clone();
 v.rig=R;try{pose3D(v)}finally{v.rig=r0;if(A){for(const k in pv)A.prev[k].copy(pv[k]);A.prevHip.copy(ph)}}R.setVis(true);r0.G.updateMatrixWorld(true);R.G.updateMatrixWorld(true);
 for(const[a,b]of XSEG){if(!S[a]||!S[b]||!B[a]||!B[b])continue;S[a].getWorldPosition(_xa);S[b].getWorldPosition(_xb);const d0=_xb.sub(_xa).normalize().clone();B[a].getWorldPosition(_xa);B[b].getWorldPosition(_xb);xrTurn(S[a],d0,_xb.sub(_xa).normalize().clone())}
}
// chiamata a ogni disegno, dopo le pose
function xrDraw(){const X=XRS;if(state!=='raggix'||!X.v||!X.H||!xrPrep())return;const s=Math.max(0,X.u),v=X.v,H=X.H,f=X.dir;
 if(X.foot&&X.a.rig.B.spine){const lg=H.b==='gamba',w=SM(12,XRC,s)*(1-SM(50,74,s)),g=xrGo(s,13,lg?120:90,lg?12:5,5);X.a.rig.G.updateMatrixWorld(true);if(!X.brk||!X.ft)X.ft=X.P.clone();xrLeg(X.a.rig,X.foot,_xf.set(X.ft.x+f*(g-(lg?43:74)-44*SM(XRC+8,XRC+26,s)),X.ft.y+(lg?20:-8)-Math.min(0,g)*(lg?.3:0),X.ft.z+4),w,_xc2.set(f*.35,1,.15))}
 const k=SM(8,17,s)*(1-SM(60,71,s));X.k=k;const gh=k>.01,on=gh&&k>.4;xrGhost(v,gh);if(gh)for(const q of X.mats)q.m.opacity=1-.84*k;
 X.back.visible=gh;X.back.position.set(v.x,400,-128);X.back.material.opacity=.95*k;// il fondo scuro sta davanti a banconi e oggetti: restano solo i due lottatori e le ossa
 if(on){xrSkel(v);const S=SKX.R;
  // le ossa stanno esattamente dentro il corpo: si allinea il collo e, sull'arto colpito, si copia il punto vero (l'IK della presa è solo sul corpo)
  {const J=H.b==='gamba'?'t'+X.sd:H.b==='braccio'?'u'+X.sd:'neck',h=v.rig.B[J]||v.rig.B.head,q=S.B[J]||S.B.head;h.getWorldPosition(_xv);q.getWorldPosition(_xw);S.G.position.add(_xv.sub(_xw));S.G.updateMatrixWorld(true)}
  const L=H.b==='braccio'?[['u','l'],['l','w']]:H.b==='gamba'?[['t','s'],['s','f']]:[];for(const[j,n]of L){const bo=S.B[j+X.sd],e=S.B[n+X.sd];if(!bo||!e)continue;bo.getWorldPosition(_xa);e.getWorldPosition(_xb);v.rig.B[n+X.sd].getWorldPosition(_xc);xrTurn(bo,_xb.sub(_xa).normalize().clone(),_xc.sub(_xa).normalize().clone())}
  xrBone(S,XB2);const c=H.b,t=X.brk?Math.min(1,(tick-X.brk)/18):0,e=t<=0?0:1-Math.pow(1-t,3),an={braccio:c==='braccio'&&e?Math.min(1.7,.25+(X.go||0)/52)/e:1,gamba:.6,schiena:.5,cranio:.05}[c]*e,of={braccio:[4,14],gamba:[13,-4],schiena:[14,11],cranio:[3,3]}[c];
  for(const q of X.sm){q.o.material=q.m;const U=q.m.userData.U;U.uP.value.copy(XB2.p);U.uN.value.copy(XB2.n);U.uX.value.crossVectors(XB2.n,XB2.f).normalize();U.uA.value=an;U.uO.value.set(f*of[0]*e,of[1]*e,3*e);U.uK.value=X.brk?.35+.65*e:0;U.uW.value=c==='schiena'?8:c==='cranio'?4:14;U.uS.value={braccio:X.sd==='R'?1:2,gamba:X.sd==='R'?3:4,schiena:6,cranio:5}[c]}
  X.hp=(X.hp||new THREE.Vector3()).copy(XB2.p)}
 else if(SKX.R&&SKX.R.G.parent)skelPose(v,false);
 const nw=X.dt!==tick;X.dt=tick;if(X.brk&&on){const a=Math.max(0,1-(tick-X.brk)/20);X.hot.visible=a>0;X.hot.position.copy(X.hp);X.hot.scale.setScalar(50+130*(1-a));X.hot.material.opacity=a*.85}else X.hot.visible=false;
 let n=0;for(const c of X.chips){if(nw){const r=k>.3?.32:1;c.x+=c.vx*r;c.y+=c.vy*r;c.z+=c.vz*r;c.vy-=.16*r;c.a+=c.wa*r;c.b+=c.wb*r;c.l-=r}if(c.l<=0||c.y<2)continue;const S=Math.min(1,c.l/14)*c.r;_xm.compose(_xv.set(c.x,c.y,c.z),_xq.setFromEuler(_xe.set(c.a,c.b,0)),_xs.set(S,S*1.7,S*.8));X.cm.setMatrixAt(n++,_xm)}X.cm.count=n;X.cm.instanceMatrix.needsUpdate=true}
// RAGE: fuoco dalla sagoma (fiamme.js), bagliore a terra e alle spalle, faville. Chiamata subito prima di disegnare la scena, quando la telecamera è già a posto
const RAG={tex:null,s:[null,null],f:[null,null],t:[-1,-1]};
function rageMat(){const U={uE:{value:0}},m=new THREE.MeshBasicMaterial({color:0xff6a1e,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false});m.userData.U=U;
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vR;varying float vL;').replace('#include <project_vertex>','vec4 xw=modelMatrix*vec4(transformed,1.);vec3 wn=normalize(mat3(modelMatrix)*objectNormal);xw.xyz+=wn*.8;vec3 vd=normalize(cameraPosition-xw.xyz);vR=1.-abs(dot(wn,vd));vL=.55+.45*wn.y;vec4 mvPosition=viewMatrix*xw;gl_Position=projectionMatrix*mvPosition;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uE;varying float vR;varying float vL;').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=uE*pow(clamp(vR,0.,1.),2.6)*vL;')};return m}
// luce del fuoco sul contorno del corpo (guscio aderente, solo sui bordi)
function rageRim(c,i){const L=[],m=rageMat(),src=[];c.rig.G.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&!o.userData.aura)src.push(o)});for(const o of src){const q=new THREE.SkinnedMesh(o.geometry,m);q.bind(o.skeleton,o.bindMatrix);q.position.copy(o.position);q.quaternion.copy(o.quaternion);q.scale.copy(o.scale);q.frustumCulled=false;q.castShadow=false;q.renderOrder=3;q.userData.aura=1;o.parent.add(q);L.push(q)}return{L,m,G:c.rig.G}}
function rageFree(i){const H=RAG.h&&RAG.h[i];if(!H)return;for(const q of H.L)q.parent&&q.parent.remove(q);H.m.dispose();RAG.h[i]=null}
function rageDraw(c){if(!c)return;const i=c===p2?1:0,on=c.rage>tick&&!c.ko&&(state==='fight'||state==='raggix')&&c.rig&&c.rig.B&&!c.vanish&&!c.gone,vis=on&&!(state==='raggix'&&XRS.v===c&&XRS.k>.05);let S=RAG.s[i],F=RAG.f[i];RAG.h=RAG.h||[];
 const L=on?c.rage-tick:0,e=vis?Math.min(1,L/40)*Math.min(1,(300-L)/9+.2):0;if(c.rig&&c.rig.B)fuoRun(c,i,e,vis);
 filaShow(c,i,on&&state==='fight');tastiDraw(c,i);
 if(!on){if(S){S.visible=false;F.visible=false}rageFree(i);return}
 if(!S){RAG.tex=RAG.tex||canvasTex(128,128,b=>{const q=b.createRadialGradient(64,64,2,64,64,63);q.addColorStop(0,'rgba(255,120,40,.9)');q.addColorStop(.4,'rgba(230,50,10,.42)');q.addColorStop(1,'rgba(150,10,0,0)');b.fillStyle=q;b.fillRect(0,0,128,128)});const mt=()=>({map:RAG.tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false});S=RAG.s[i]=new THREE.Sprite(new THREE.SpriteMaterial(mt()));F=RAG.f[i]=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial(mt()));F.renderOrder=S.renderOrder=1.8;scene.add(S,F)}
 if(RAG.h[i]&&RAG.h[i].G!==c.rig.G)rageFree(i);const H=RAG.h[i]||(RAG.h[i]=rageRim(c,i)),fl=.86+.09*Math.sin(tick*.41)+.05*Math.sin(tick*.93+1);
 for(const q of H.L)q.visible=vis;H.m.userData.U.uE.value=e*1.35*fl;c.rig.B.spine.getWorldPosition(_xv);S.visible=F.visible=vis;S.position.set(_xv.x,_xv.y-10,_xv.z-110);S.scale.set(980,1080,1);S.material.opacity=.2*fl*e;F.position.set(_xv.x,1.4,_xv.z);F.scale.set(780,1,420);F.material.opacity=.7*fl*e*Math.max(.15,1+c.y/300);
 if(RAG.t[i]!==tick){RAG.t[i]=tick;if(tick%3===0&&typeof flame3==='function'&&vis){fire3Init();const a=Math.random()*6.283;flame3(_xv.x+Math.cos(a)*70,_xv.y-180+Math.random()*260,_xv.z+Math.sin(a)*60,(Math.random()-.5)*2.4,3+Math.random()*4,(Math.random()-.5)*2,44+Math.random()*30,3.2,3.8,{em:1,dr:.985,bu:0})}}}
// scritta INCAZZATI! (disegno di Lorenzo) dal lato del giocatore, sotto la barra vita
const RGIMG=new Image();RGIMG.src='img/incazzati.webp';
// «Fila ncucchiati!» (disegno di Lorenzo) in basso, dal lato di chi è in rage, finché dura
const FILA=[null,null];
function filaShow(c,i,on){let e=FILA[i];if(!on&&!e)return;if(!e){const w=document.getElementById('wrap');if(!w)return;e=FILA[i]=new Image();e.src='img/fila.webp';e.alt='';e.className='fila '+(i?'dx':'sx');e.hidden=true;w.append(e)}if(e.hidden===on)e.hidden=!on}
function rageArt(c){const w=document.getElementById('wrap');if(!w||window.__noTit)return;const e=document.createElement('div');e.className='rage '+(c===p2?'dx':'sx');const im=RGIMG.cloneNode();im.alt='';e.append(im);w.append(e);setTimeout(()=>e.remove(),1700)}
// barra dei raggi X e stato di RAGE accanto al nome
const RXIMG=new Image();RXIMG.src='img/raggix.webp';RXIMG.onload=()=>{HUDSIG=''};
function xrHud(g){for(const[c,x,fl]of[[p1,40,0],[p2,1240,1]]){const w=170,q=Math.min(1,(c.xr||0)/100),X=fl?x-w:x,full=q>=1,bl=full&&((tick>>3)&1);g.fillStyle='rgba(10,5,5,.82)';g.fillRect(X-3,97,w+6,14);const G2=g.createLinearGradient(0,100,0,108);G2.addColorStop(0,full?(bl?'#ffffff':'#bfe6ff'):'#7fb6ff');G2.addColorStop(1,full?'#4fb4ff':'#2b55b8');g.fillStyle=G2;g.fillRect(fl?x-w*q:X,100,w*q,8);
  g.fillStyle='rgba(10,5,5,.9)';for(let i=1;i<3;i++)g.fillRect(X+w*i/3-1,100,2,8);
  // «RAGGI X!» (disegno di Lorenzo): spenta mentre la barra si carica, accesa e pulsante quando il colpo è pronto; accanto i tasti
  if(RXIMG.naturalWidth){const h=full?(bl?47:44):40,iw=h*RXIMG.naturalWidth/RXIMG.naturalHeight,cx=x+(fl?-1:1)*(w+68);g.globalAlpha=full?1:.5;g.drawImage(RXIMG,cx-iw/2,104-h/2,iw,h);g.globalAlpha=1}}}

// ---------- «quali tasti?»: accanto a RAGGI X! quando la barra è piena, e in basso dal lato di chi può far partire la RAGE ----------
// Si mostrano i tasti del dispositivo usato per ultimo da quel giocatore (tastiera, controller, dita); mai per la CPU o per l'avversario online.
let INDEV=null;addEventListener('keydown',()=>{INDEV='key'},true);addEventListener('pointerdown',e=>{if(e.pointerType==='touch')INDEV='tocco'},true);
function inDev(c){const D=()=>INDEV||(matchMedia('(pointer:coarse)').matches?'tocco':pads().length?'pad':'key');if(net)return c===(net.slot===1?p2:p1)?D():null;if(c===p2)return mode==='2p'?'pad':null;if(mode==='2p')return padOf(pads(),PADS[0])?'pad':INDEV==='tocco'?'tocco':'key';return D()}
const capHtml=(a,d)=>{const e=x=>String(x).replace(/[<&]/g,'');if(d==='pad'){const n=CFG.p[a],S=['x','o','q','t'][n];return S?`<kbd class="ps ${S}"><i></i></kbd>`:`<kbd>${e(padBtnName(n))}</kbd>`}return`<kbd>${e(keyName((CFG.k[a]||[])[0]))}</kbd>`};
const TST=[{},{}];
function tastiEl(i,k,cls){const S=TST[i];if(S[k])return S[k];const w=document.getElementById('wrap');if(!w)return null;const e=document.createElement('div');e.className=cls+' '+(i?'dx':'sx');e.hidden=true;w.append(e);return S[k]=e}
function tastiSet(e,sig,html){if(!e)return;if(!sig){if(!e.hidden)e.hidden=true;e.dataset.s='';return}if(e.dataset.s!==sig){e.dataset.s=sig;e.innerHTML=html();e.hidden=false}}
function tastiDraw(c,i){if(typeof SFU!=='undefined'&&SFU.el&&(SFU.sd==='dx')===!!i)SFU.el.classList.toggle('alto',!!(c.rgOk&&!c.raged||c.rage>tick));/* RAGE e Sfonda! dalla stessa parte: una sopra l'altra */const ok=state==='fight'&&!loading&&!c.ko&&!c.gone,xf=ok&&c.xr>=100,rf=ok&&c.rgOk&&!c.raged;if(!xf&&!rf&&!TST[i].x&&!TST[i].r)return;const d=xf||rf?inDev(c):null;
 if(xf||TST[i].x)tastiSet(tastiEl(i,'x','xrk'),xf&&d&&d!=='tocco'?'x'+d+JSON.stringify(d==='pad'?[CFG.p.xray,CFG.p.fat]:CFG.k.xray):'',()=>'<span>PREMI</span>'+(d==='pad'?capHtml('xray',d)+'<b>+</b>'+capHtml('fat',d):capHtml('xray',d)));
 if(rf||TST[i].r){const e=tastiEl(i,'r','rgk');if(e&&!e.onpointerdown)e.onpointerdown=q=>{q.preventDefault();q.stopPropagation();latch|=BITS.block|BITS.jab};
  tastiSet(e,rf&&d?'r'+d+JSON.stringify(d==='pad'?[CFG.p.block,CFG.p.jab]:[CFG.k.block,CFG.k.jab]):'',()=>'<img src="img/incazzati.webp" alt=""><div>'+(d==='tocco'?'<span>TOCCA QUI</span>':'<span>PREMI</span>'+capHtml('block',d)+'<b>+</b>'+capHtml('jab',d))+'</div>')}}
