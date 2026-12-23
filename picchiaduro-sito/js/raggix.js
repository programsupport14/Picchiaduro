// raggix.js: colpo ai raggi X (barra piena, L2+R2 o H): UN colpo, UN osso rotto di netto, RAGE di chi sta perdendo di tanto, regole pazze (nascoste, ?pazzi=).
// La logica (barra, danni, posizioni) avanza solo dentro step(), uguale sui due computer online; scheletro, schegge e luci sono solo grafica.
// b = osso; pct = quanto spesso esce; hit = istante del contatto nella clip; gap = distanza; g = reazione tenuta (vedi A.rb in animazione.js)
const XRP=[{b:'braccio',pct:38,m:'cross',hit:11,gap:312,dmg:22,zone:1,z:2.35,yaw:.1,g:[.2,.1,.1,-.05,-.08,.06,0,0,0]},
 {b:'gamba',pct:37,m:'spartan',hit:20,gap:236,dmg:22,zone:2,z:2.3,yaw:.12,g:[.62,.1,.24,-.06,-.17,.2,0,.35,0]},
 {b:'schiena',pct:17,m:'spartan',hit:20,gap:262,dmg:28,zone:1,z:1.95,yaw:.1,g:[-.42,0,0,.13,-.04,-.34,0,.6,0]},
 {b:'cranio',pct:8,m:'jab',hit:5,gap:250,dmg:32,zone:0,z:2.6,yaw:-.1,g:null}],XRC=26,XRE=74;
const XRS={on:false,u:0,a:null,v:null,brk:0,chips:[],mats:null,H:null,P:new THREE.Vector3(),force:null};
const PAZZI={teste:0};{const q=/[?&]pazzi=([a-z,]*)/.exec(location.search);if(q)for(const k of q[1].split(','))if(k in PAZZI)PAZZI[k]=1}
// ---------- logica ----------
function xrGain(c,n){if(c)c.xr=Math.min(100,(c.xr||0)+n*(c.rage>tick?1.25:1))}
function xrStart(a,t){const X=XRS;if(a.ko||t.ko||t.y!==0||a.y!==0)return false;X.on=true;X.u=-1;X.a=a;X.v=t;X.brk=0;X.chips=[];state='raggix';say('',0);shots=[];a.xr=0;if(typeof sfondaUI==='function')sfondaUI(null);
 // l'osso esce a sorte, con lo stesso risultato sui due computer online (dipende solo dallo stato della partita)
 {let h=Math.imul(tick,2654435761)^Math.imul(Math.round(a.hp*10),1597334677)^Math.imul(Math.round(t.hp*10),3812015801)^Math.imul(Math.round(a.x),958689277);h=Math.imul(h^h>>>15,2246822519);let r=((h^h>>>13)>>>0)%100,i=0;while(i<3&&r>=XRP[i].pct){r-=XRP[i].pct;i++}X.H=X.force!=null?XRP[X.force]:XRP[i]}
 for(const c of[a,t]){c.vx=c.vy=0;c.hstop=0;c.bstun=0;c.block=false;c.crouch=false;c.m=null;c.fpose=null}
 X.dir=a.f;t.f=-a.f;X.x0=t.x;sfx('drone');if(typeof partyHit==='function')partyHit(a,t,Math.min(t.hp,X.H.dmg),false);return true}
const xrT=(s,h)=>s<14?s/14*(h-1.2):s<XRC?h-1.2+(s-14)/(XRC-14)*1.2:s<62?h+(s-XRC)/(62-XRC)*2.3:h+2.3+(s-62)*.6;
function xrPost(){const X=XRS,a=X.a,v=X.v,H=X.H;if(!a||!v||!H){state='fight';return}const s=++X.u,f=X.dir,G=Math.max(H.gap,262);if(a.rage>0)a.rage++;if(v.rage>0)v.rage++;
 if(s===0){start(a,H.m);start(v,'hurt');X.ax=a.x}
 a.m=H.m;a.key=0;a.kt=1;a.t=xrT(s,H.hit);a.hitDone=7;a.fired=true;a.f=f;a.vx=a.vy=0;a.y=0;
 // il punto dello scontro resta fermo (la spinta che separa i lottatori non deve spostarlo)
 if(X.x0-f*G<92)X.x0=92+G;if(X.x0-f*G>AW-92)X.x0=AW-92-G;v.x=X.x0+(X.brk?f*Math.min(16,(s-XRC)*.4):0);
 a.x=X.ax+(X.x0-f*H.gap-X.ax)*Math.min(1,s/11);v.m='hurt';v.t=1;v.kt=1;v.key=0;v.hsT=999;v.f=-f;v.vx=v.vy=0;v.y=0;v.rbk=s<62?.15:1;
 // schiena: lo gira di spalle e gli dà un calcio nelle reni
 v.yawX=H.b==='schiena'?-f*YAW+f*(YAW+1.25)*SM(0,13,s):null;
 if(s===XRC){const d=Math.max(1,Math.round(H.dmg*(a.rage>tick?1.3:1)));v.hp=Math.max(0,v.hp-d);v.rx={tick,hi:H.zone===0,zone:H.zone,hv:true,mag:1.2,side:1,blk:false,g:H.g};
  shake=Math.max(shake,18);flash=Math.max(flash,.14);sfx('kickH');sfx('ossa');sfx('rip');X.brk=tick;xrChips()}
 else if(v.rx&&X.brk)v.rx.tick=Math.max(v.rx.tick,tick-30);
 xrMove(s);if(s>=XRE)xrEnd()}
function xrEnd(){const X=XRS,a=X.a,v=X.v,f=X.dir;X.on=false;state='fight';a.m=null;v.rbk=1;v.m=null;v.yawX=null;if(v.rx)v.rx.g=null;cam.shot=null;cam.h=null;cam.sx=null;cam.z=1.1;if(typeof ikOff==='function'){ikOff(a);ikOff(v)}cam.x=(a.x+v.x)/2;cam.y=0;xrOff();
 shake=Math.max(shake,20);sfx('schianto');spark(v.x-f*30,GROUND-330,f,true);
 if(v.hp<=0)endRound(a,v);else{{const lo=X.H.b==='braccio'||X.H.b==='gamba';v.vy=lo?-7.5:-11;v.vx=f*(lo?4.5:7)}v.y=-2;v.wb=0;v.jug=3;start(v,'lancio')}}
// prima di ogni passo di gioco: barra piena in allenamento, RAGE quando la vita è bassa e il distacco è grande (una volta per round, 10 secondi)
function xrStep(){if(!p1||!p2)return;if(state==='raggix'){xrPost();return}if(XRS.on&&state!=='raggix'){XRS.on=false;xrOff()}
 if(state!=='fight')return;for(const[c,o]of[[p1,p2],[p2,p1]]){if(mode==='train')c.xr=100;if(!c.raged&&c.hp>0&&c.hp<=30&&o.hp-c.hp>=30){c.raged=1;c.rage=tick+600;xrGain(c,25);sfx('fiammata');sfx('boato');fireBurst(c.x,GROUND-260,16);shake=Math.max(shake,8);rageArt(c)}}}
// ---------- grafica ----------
const _xv=new THREE.Vector3(),_xw=new THREE.Vector3(),_xm=new THREE.Matrix4(),_xq=new THREE.Quaternion(),_xe=new THREE.Euler(),_xs=new THREE.Vector3();
// osso scelto: quale braccio o gamba (quello più vicino a chi colpisce), punto della frattura, direzione dell'osso (verso la parte che si stacca) e verso del colpo
function xrBone(R,out){const X=XRS,B=R.B,f=X.dir,b=X.H.b,w=(k,o)=>B[k].getWorldPosition(o);
 if(b==='braccio'||b==='gamba'){const K=b==='braccio'?['l','w']:['s','f'];w(K[0]+X.sd,_xa);w(K[1]+X.sd,_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xa).lerp(_xb,b==='braccio'?.4:.42);if(b==='braccio')out.f.set(0,-1,0);else out.f.set(f,-.1,0)}
 else if(b==='schiena'){w('hips',_xa);w('neck',_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xa).lerp(_xb,.3);out.f.set(-f,-.15,0)}
 else{w('neck',_xa);w('head',_xb);out.n.copy(_xb).sub(_xa).normalize();out.p.copy(_xb).addScaledVector(out.n,40);out.n.multiplyScalar(.45);out.n.x+=f*.8;out.n.z+=.3;out.n.normalize();out.f.set(f,-.1,-.2)}out.f.normalize();return out}
const _xa=new THREE.Vector3(),_xb=new THREE.Vector3(),XB={p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3()},XB2={p:new THREE.Vector3(),n:new THREE.Vector3(),f:new THREE.Vector3()};
// mani, piedi e telecamera della mossa
function xrMove(s){const X=XRS,a=X.a,v=X.v,H=X.H,f=X.dir,A=a.rig.B,V=v.rig.B;if(!V.spine||!V.wR||!A.wR||typeof ikSet!=='function')return;
 if(s===0){pose3D(v);v.rig.G.updateMatrixWorld(true);const k=H.b==='gamba'?'f':'w',x=q=>V[k+q].getWorldPosition(_xw).x*-f;X.sd=x('R')>x('L')?'R':'L';X.hand=null;X.foot=null}
 const y0=GROUND&&V.spine.getWorldPosition(_xw).y;if(s===0)X.sy=y0;
 if(H.b==='braccio'){// gli tira il braccio in fuori tenendolo per il polso e ci cala sopra l'altro avambraccio
  if(s===6){const x=q=>A['w'+q].getWorldPosition(_xw).x*f;X.hand=x('R')>x('L')?'R':'L'}
  const HX=X.x0-f*142,HY=X.sy+34,w=SM(3,14,s)*(1-SM(60,70,s)),dn=X.brk?Math.min(46,(s-XRC)*3):0,hp=()=>new THREE.Vector3(HX,HY-dn*.35,46);
  ikSet(v,X.sd,w,hp,new THREE.Vector3(f*.2,.35,.9));
  if(X.hand){const o=X.hand==='R'?'L':'R';const wa=SM(3,14,s)*(1-SM(34,46,s));ikSet(a,X.hand,wa,()=>new THREE.Vector3(HX-f*17,HY-dn*.35-6,52),new THREE.Vector3(-f*.2,-1,.3));
   const up=1-SM(17,XRC,s)*1;ikSet(a,o,SM(6,16,s)*(1-SM(32,42,s)),()=>new THREE.Vector3(X.P.x-f*(18+46*up),X.P.y+16+165*up-(X.brk?Math.min(58,(s-XRC)*4):0),X.P.z+10),new THREE.Vector3(-f*.7,.5,.5))}}
 else if(H.b==='cranio'){if(s===19){const x=q=>A['w'+q].getWorldPosition(_xw).x*f;X.hand=x('R')>x('L')?'R':'L'}
  if(X.hand&&s<62){if(!X.brk||!X.pt)X.pt=(V.head||V.neck).getWorldPosition(new THREE.Vector3()).add(_xw.set(-f*12,20,6));const go=X.brk?Math.min(12,(s-XRC)*.9):-26;ikSet(a,X.hand,SM(19,XRC,s),()=>new THREE.Vector3(X.pt.x+f*(go-24),X.pt.y,X.pt.z+4))}else if(s===62)ikOff(a)}
 else if(s===14){const x=q=>A['f'+q].getWorldPosition(_xw).x*f;X.foot=x('R')>x('L')?'R':'L'}
 xrBone(v.rig,XB);X.P.copy(XB.p);const q=X.P,dx={braccio:26,gamba:30,schiena:70,cranio:24}[H.b],dy={braccio:-6,gamba:60,schiena:10,cranio:-34}[H.b];
 if(s===0)CUT(q.x-f*dx,q.y+dy,H.z,{free:1,yaw:f*H.yaw,pitch:.02,fov:30,dol:.0011,orb:f*.0016,dof:0});else{const c=cam.shot;if(c){const e=s<XRC?.2:.06;c.snap=false;c.ease=s<XRC?.3:.14;c.x+=(q.x-f*dx-c.x)*e;c.h+=(q.y+dy-c.h)*e}}}
// gamba che calcia portata sul punto vero (due ossa, dopo la posa)
const _xq1=new THREE.Quaternion(),_xq2=new THREE.Quaternion(),_xc=new THREE.Vector3(),_xd=new THREE.Vector3(),_xf=new THREE.Vector3();
function xrTurn(b,from,to){_xq1.setFromUnitVectors(from,to);b.parent.getWorldQuaternion(_xq2);b.quaternion.premultiply(_xq2.clone().invert().multiply(_xq1).multiply(_xq2));b.updateMatrixWorld(true)}
function xrLeg(R,sd,T,w){const B=R.B,t=B['t'+sd],k=B['s'+sd],n=B['f'+sd];if(!t||!k||!n||w<=0)return;const H=t.getWorldPosition(new THREE.Vector3()),K=k.getWorldPosition(new THREE.Vector3()),F=n.getWorldPosition(new THREE.Vector3()),G=F.clone().lerp(T,w),a=H.distanceTo(K),b=K.distanceTo(F),D=G.clone().sub(H),d=Math.min(a+b-.5,D.length());D.normalize();const pl=K.clone().sub(H);pl.addScaledVector(D,-pl.dot(D));if(pl.lengthSq()<1)pl.set(0,1,0).addScaledVector(D,-D.y);pl.normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),N=H.clone().addScaledVector(D,x).addScaledVector(pl,h);
 xrTurn(t,_xc.copy(K).sub(H).normalize(),_xd.copy(N).sub(H).normalize());k.getWorldPosition(K);n.getWorldPosition(F);xrTurn(k,_xc.copy(F).sub(K).normalize(),_xd.copy(H).addScaledVector(D,d).sub(K).normalize())}
// materiale delle ossa: oltre il piano della frattura (bordo frastagliato) il pezzo ruota e si scosta, di netto; il resto non si muove
function xrMat(M0){const U={uP:{value:new THREE.Vector3()},uN:{value:new THREE.Vector3(0,1,0)},uX:{value:new THREE.Vector3(1,0,0)},uO:{value:new THREE.Vector3()},uA:{value:0},uS:{value:-1},uK:{value:0},uW:{value:16}},m=new THREE.MeshStandardMaterial({map:M0.map||null,color:0xf3efe2,emissive:0x9fc6ff,emissiveIntensity:.32,roughness:.55,side:THREE.DoubleSide});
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
function xrLoad(){skelLoad().then(()=>{try{xrPrep()}catch(e){console.warn('raggi X',e)}})}
function xrChips(){const X=XRS;if(!X.v||!X.v.rig.B)return;xrBone(X.v.rig,XB);const p=XB.p;for(let k=0;k<11;k++){const a=Math.random()*6.283,sp=1+Math.random()*3.4;X.chips.push({x:p.x,y:p.y,z:p.z+6,vx:Math.cos(a)*sp+XB.f.x*2,vy:Math.random()*3.4+XB.f.y,vz:Math.sin(a)*sp*.8,r:.8+Math.random()*Math.random()*2.8,a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*.5,wb:(Math.random()-.5)*.5,l:60})}gush([p.x,GROUND-p.y],10,5,X.dir*2)}
function xrGhost(v,on){const X=XRS;if(on){if(X.mats)return;X.mats=[];for(const m of v.rig.mats){X.mats.push({m,t:m.transparent,o:m.opacity,d:m.depthWrite,c:m.color.clone()});m.transparent=true;m.depthWrite=false;m.color.setRGB(.28,.5,.95)}}else if(X.mats){for(const q of X.mats){q.m.transparent=q.t;q.m.opacity=q.o;q.m.depthWrite=q.d;q.m.color.copy(q.c)}X.mats=null}}
function xrOff(){const X=XRS;xrGhost(null,false);if(X.back){X.back.visible=false;X.hot.visible=false;X.cm.count=0}X.chips=[];if(X.sm)for(const q of X.sm)q.o.material=q.m0;if(typeof SKX!=='undefined'&&SKX.R&&X.v&&state!=='fatality')skelPose(X.v,false);X.k=0}
// chiamata a ogni disegno, dopo le pose
function xrDraw(){const X=XRS;for(const c of[p1,p2])rageDraw(c);if(state!=='raggix'||!X.v||!X.H||!xrPrep())return;const s=Math.max(0,X.u),v=X.v,H=X.H,f=X.dir;
 if(X.foot&&X.a.rig.B.spine){const w=SM(14,XRC,s)*(1-SM(62,72,s)),go=X.brk?Math.min(H.b==='gamba'?14:3,(s-XRC)*.9):-30*(1-SM(16,XRC,s))-6;X.a.rig.G.updateMatrixWorld(true);if(!X.brk||!X.ft)X.ft=X.P.clone();xrLeg(X.a.rig,X.foot,_xf.set(X.ft.x+f*(go-(H.b==='gamba'?10+34*SM(38,52,s):40+34*SM(36,50,s))),X.ft.y+(H.b==='gamba'?14:-6),X.ft.z+4),w)}
 const k=SM(9,16,s)*(1-SM(64,71,s));X.k=k;const gh=k>.01,on=gh&&(s<40||k>.4);xrGhost(v,gh);if(gh)for(const q of X.mats)q.m.opacity=1-.84*k;
 X.back.visible=gh;X.back.position.set(v.x,400,-250);X.back.material.opacity=.86*k;
 if(on){skelPose(v,true);const S=SKX.R;
  // le ossa stanno esattamente dentro il corpo: si allinea il collo e, sull'arto colpito, si copia il punto vero (l'IK della presa è solo sul corpo)
  {const J=H.b==='gamba'?'t'+X.sd:'neck',h=v.rig.B[J]||v.rig.B.head,q=S.B[J]||S.B.head;h.getWorldPosition(_xv);q.getWorldPosition(_xw);S.G.position.add(_xv.sub(_xw));S.G.updateMatrixWorld(true)}
  const L=H.b==='braccio'?[['u','l'],['l','w']]:H.b==='gamba'?[['t','s'],['s','f']]:[];for(const[j,n]of L){const bo=S.B[j+X.sd],e=S.B[n+X.sd];if(!bo||!e)continue;bo.getWorldPosition(_xa);e.getWorldPosition(_xb);v.rig.B[n+X.sd].getWorldPosition(_xc);xrTurn(bo,_xb.sub(_xa).normalize().clone(),_xc.sub(_xa).normalize().clone())}
  xrBone(S,XB2);const c=H.b,t=X.brk?Math.min(1,(tick-X.brk)/15):0,e=t<=0?0:1-Math.pow(1-t,3),an={braccio:1.15,gamba:.6,schiena:.5,cranio:.05}[c]*e,of={braccio:[4,-5],gamba:[13,-4],schiena:[14,11],cranio:[3,3]}[c];
  for(const q of X.sm){q.o.material=q.m;const U=q.m.userData.U;U.uP.value.copy(XB2.p);U.uN.value.copy(XB2.n);U.uX.value.crossVectors(XB2.n,XB2.f).normalize();U.uA.value=an;U.uO.value.set(f*of[0]*e,of[1]*e,3*e);U.uK.value=X.brk?.35+.65*e:0;U.uW.value=c==='schiena'?8:c==='cranio'?4:14;U.uS.value={braccio:X.sd==='R'?1:2,gamba:X.sd==='R'?3:4,schiena:6,cranio:5}[c]}
  X.hp=(X.hp||new THREE.Vector3()).copy(XB2.p)}
 else if(SKX.R&&SKX.R.G.parent)skelPose(v,false);
 const nw=X.dt!==tick;X.dt=tick;if(X.brk&&on){const a=Math.max(0,1-(tick-X.brk)/20);X.hot.visible=a>0;X.hot.position.copy(X.hp);X.hot.scale.setScalar(50+130*(1-a));X.hot.material.opacity=a*.85}else X.hot.visible=false;
 let n=0;for(const c of X.chips){if(nw){const r=k>.3?.32:1;c.x+=c.vx*r;c.y+=c.vy*r;c.z+=c.vz*r;c.vy-=.16*r;c.a+=c.wa*r;c.b+=c.wb*r;c.l-=r}if(c.l<=0||c.y<2)continue;const S=Math.min(1,c.l/14)*c.r;_xm.compose(_xv.set(c.x,c.y,c.z),_xq.setFromEuler(_xe.set(c.a,c.b,0)),_xs.set(S,S*1.7,S*.8));X.cm.setMatrixAt(n++,_xm)}X.cm.count=n;X.cm.instanceMatrix.needsUpdate=true}
// RAGE: alone rosso che pulsa dietro il corpo e lingue di fuoco che salgono
const RAG={tex:null,s:[null,null]};
function rageDraw(c){if(!c)return;const i=c===p2?1:0,on=c.rage>tick&&!c.ko&&(state==='fight'||state==='raggix')&&c.rig&&c.rig.B&&!c.vanish;let S=RAG.s[i];if(!on){if(S)S.visible=false;return}
 if(!S){RAG.tex=RAG.tex||canvasTex(128,256,b=>{b.save();b.scale(1,2);const q=b.createRadialGradient(64,64,4,64,64,63);q.addColorStop(0,'rgba(255,70,20,.95)');q.addColorStop(.45,'rgba(220,20,8,.5)');q.addColorStop(1,'rgba(150,0,0,0)');b.fillStyle=q;b.fillRect(0,0,128,128);b.restore()});S=RAG.s[i]=new THREE.Sprite(new THREE.SpriteMaterial({map:RAG.tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));scene.add(S)}
 const e=Math.min(1,(c.rage-tick)/40),p=.5+.5*Math.sin(tick*.22);c.rig.B.spine.getWorldPosition(_xv);S.visible=!(state==='raggix'&&XRS.k>.2);S.position.set(_xv.x,_xv.y-40,_xv.z-70);S.scale.set(430+40*p,760+50*p,1);S.material.opacity=(.55+.25*p)*e;
 if(RAG['t'+i]!==tick){RAG['t'+i]=tick;if(tick%2===0&&typeof flame3==='function'&&S.visible){const a=Math.random()*6.283;flame3(_xv.x+Math.cos(a)*58,_xv.y-150+Math.random()*190,_xv.z+Math.sin(a)*46,(Math.random()-.5)*.7,2.4+Math.random()*2,(Math.random()-.5)*.5,16+Math.random()*12,9+Math.random()*8,20+Math.random()*16)}}}
// scritta RAGE! dal lato del giocatore, sotto la barra vita
function rageArt(c){const w=document.getElementById('wrap');if(!w||window.__noTit)return;const e=document.createElement('div');e.className='rage '+(c===p2?'dx':'sx');const cv2=document.createElement('canvas');cv2.width=620;cv2.height=250;e.append(cv2);w.append(e);
 const dr=()=>{const b=cv2.getContext('2d');b.clearRect(0,0,620,250);b.save();b.translate(310,138);b.transform(1,-.07,-.18,1,0,0);b.font='190px "Metal Mania",Impact,sans-serif';b.textAlign='center';b.textBaseline='middle';b.lineJoin='miter';b.miterLimit=3;b.strokeStyle='#a01410';b.lineWidth=30;b.strokeText('RAGE!',0,0);b.strokeStyle='#0d0504';b.lineWidth=20;b.strokeText('RAGE!',0,0);const q=b.createLinearGradient(0,-80,0,80);q.addColorStop(0,'#fff0a8');q.addColorStop(.45,'#ff8a1e');q.addColorStop(1,'#a81208');b.fillStyle=q;b.fillText('RAGE!',0,0);b.restore()};dr();if(document.fonts&&document.fonts.load)document.fonts.load('100px "Metal Mania"').then(dr).catch(()=>{});setTimeout(()=>e.remove(),1700)}
// barra dei raggi X e stato di RAGE accanto al nome
function xrHud(g){for(const[c,x,fl]of[[p1,40,0],[p2,1240,1]]){const w=250,q=Math.min(1,(c.xr||0)/100),X=fl?x-w:x,full=q>=1,bl=full&&((tick>>3)&1);g.fillStyle='rgba(10,5,5,.82)';g.fillRect(X-3,97,w+6,14);const G2=g.createLinearGradient(0,100,0,108);G2.addColorStop(0,full?(bl?'#ffffff':'#bfe6ff'):'#7fb6ff');G2.addColorStop(1,full?'#4fb4ff':'#2b55b8');g.fillStyle=G2;g.fillRect(fl?x-w*q:X,100,w*q,8);
  g.fillStyle='rgba(10,5,5,.9)';for(let i=1;i<3;i++)g.fillRect(X+w*i/3-1,100,2,8);g.font='700 15px Impact,"Arial Narrow",sans-serif';g.textAlign=fl?'right':'left';g.fillStyle=full?(bl?'#fff':'#9fd8ff'):'rgba(255,255,255,.7)';
  const ps=pads().length,cpu=c===p2&&(mode==='cpu'||mode==='train');g.fillText(full&&!cpu?'RAGGI X  '+(c===p2&&mode==='2p'||ps?'L2 + R2':keyName((CFG.k.xray||[])[0])):'RAGGI X',fl?x-w-10:X+w+10,109);
  if(c.rage>tick&&!c.ko){g.font='700 20px Impact,"Arial Narrow",sans-serif';g.fillStyle=(tick>>3)&1?'#ff3a1c':'#ffb02e';const nw=(()=>{g.save();g.font='700 19px Impact,"Arial Narrow",sans-serif';const m=g.measureText(c.name).width;g.restore();return m})();g.fillText('RAGE',fl?x-nw-14:x+nw+14,88)}}}
