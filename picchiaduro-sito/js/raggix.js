// raggix.js: colpo ai raggi X (barra in basso piena, L2+R2 o H), RAGE di chi sta perdendo di tanto, regole pazze (nascoste, ?pazzi=).
// La logica (barra, danni, posizioni) avanza solo dentro step(), uguale sui due computer online; scheletro, schegge e luci sono solo grafica.
const XRP=[// tre colpi: clip, istante del contatto, distanza, osso colpito, danno, zona della reazione, inquadratura
 {m:'special',hit:13,gap:290,b:'rib',dmg:8,zone:1,mag:1.25,z:2.5,yaw:.12,pt:'nW'},
 {m:'jab',hit:5,gap:282,b:'jaw',dmg:8,zone:0,mag:1.2,z:2.6,yaw:-.1,pt:'nW'},
 {m:'spartan',hit:20,gap:262,b:'chest',dmg:12,zone:1,mag:1.35,z:2.1,yaw:.16,pt:'nA'}],XRL=64;
const XRS={on:false,u:0,a:null,v:null,brk:[],chips:[],mats:null};
const PAZZI={teste:0,luna:0};{const q=/[?&]pazzi=([a-z,]*)/.exec(location.search);if(q)for(const k of q[1].split(','))if(k in PAZZI)PAZZI[k]=1}
// ---------- logica ----------
function xrGain(c,n){if(c)c.xr=Math.min(100,(c.xr||0)+n*(c.rage>tick?1.25:1))}
function xrStart(a,t){const X=XRS;if(a.ko||t.ko||t.y!==0||a.y!==0)return false;X.on=true;X.u=-1;X.a=a;X.v=t;X.brk=[];X.chips=[];state='raggix';say('',0);shots=[];a.xr=0;if(typeof sfondaUI==='function')sfondaUI(null);
 for(const c of[a,t]){c.vx=c.vy=0;c.hstop=0;c.bstun=0;c.block=false;c.crouch=false;c.m=null;c.fpose=null}
 X.dir=a.f;t.f=-a.f;X.x0=t.x;sfx('drone');if(typeof partyHit==='function')partyHit(a,t,Math.min(t.hp,28),false);return true}
const xrT=(s,h)=>s<14?s/14*(h-1.2):s<54?h-1.2+(s-14)/40*3.5:h+2.3+(s-54)*.6;
function xrPost(){const X=XRS,a=X.a,v=X.v;if(!a||!v){state='fight';return}const u=++X.u,i=Math.floor(u/XRL),s=u%XRL;if(a.rage>0)a.rage++;if(v.rage>0)v.rage++;
 const H=XRP[Math.min(2,i)],f=X.dir,t0=s?xrT(s-1,H.hit):-1,t=xrT(s,H.hit);
 if(s===0){start(a,H.m);X.ax=a.x;if(i===0)start(v,'hurt')}
 a.m=H.m;a.key=0;a.kt=1;a.t=t;a.hitDone=7;a.fired=true;a.f=f;a.vx=a.vy=0;a.y=0;
 // il punto dello scontro resta fermo (la spinta che separa i lottatori non deve spostarlo)
 if(X.x0-f*292<92)X.x0=92+292;if(X.x0-f*292>AW-92)X.x0=AW-92-292;v.x=X.x0+(X.brk.length>i&&s<54?f*Math.min(14,(s-26)*.5):0);const tx=v.x-f*H.gap;
 a.x=X.ax+(tx-X.ax)*Math.min(1,s/11);v.m='hurt';v.t=1;v.kt=1;v.key=0;v.hsT=999;v.f=-f;v.vx=v.vy=0;v.y=0;v.rbk=s>=14&&s<54?.13:2.4;if(s===54||i&&s===0)v.rx=null;
 if(t0<H.hit&&t>=H.hit){const d=Math.max(1,Math.round(H.dmg*(a.rage>tick?1.3:1)));v.hp=Math.max(0,v.hp-d);v.rx={tick,hi:H.zone===0,zone:H.zone,hv:true,mag:H.mag,side:H.pt==='nW'?-1:1,blk:false};
  shake=Math.max(shake,17);flash=Math.max(flash,.12);sfx('kickH');sfx('ossa'+(1+i%2));sfx('ossa');X.brk.push({i,s:tick,b:H.b});xrChips(i)}
 else if(v.rx&&s>=14&&s<54&&X.brk.length>i)v.rx.tick=Math.max(v.rx.tick,tick-30);
 if(s===0)xrCam(H,a,v,f,i);else xrFollow(H,v,f,i,s);
 // il pugno arriva davvero sull'osso: la mano più avanti è guidata sul punto del colpo e poi lo attraversa di poco
 if(i<2&&typeof ikSet==='function'&&a.rig.B.wR&&a.rig.B.wL&&v.rig.B.spine){if(s===16){const x=k=>a.rig.B[k].getWorldPosition(_xw).x*f;X.hand=x('wR')>x('wL')?'R':'L';X.pt=null}if(s>=16&&s<54){if(X.brk.length<=i||!X.pt)X.pt=xrPt(v.rig,H.b,new THREE.Vector3(),f);const w=Math.min(1,(s-15)/9),go=X.brk.length>i?Math.min(12,(s-26)*1.2):-34;ikSet(a,X.hand,w,()=>new THREE.Vector3(X.pt.x+f*(go-24),X.pt.y,X.pt.z+4))}else if(s===54)ikOff(a)}
 if(i===2&&s>=52){xrEnd();return}}
function xrEnd(){const X=XRS,a=X.a,v=X.v,f=X.dir;X.on=false;state='fight';a.m=null;v.rbk=1;v.m=null;cam.shot=null;cam.h=null;cam.sx=null;cam.z=1.1;if(typeof ikOff==='function')ikOff(a);cam.x=(a.x+v.x)/2;cam.y=0;xrOff();
 shake=Math.max(shake,20);sfx('schianto');spark(v.x-f*30,GROUND-330,f,true);
 if(v.hp<=0)endRound(a,v);else{v.vy=-11;v.y=-2;v.vx=f*7;v.wb=0;v.jug=3;start(v,'lancio')}}
// prima di ogni passo di gioco: barra piena in allenamento, RAGE quando la vita è bassa e il distacco è grande (una volta per round, 10 secondi)
function xrStep(){if(!p1||!p2)return;if(state==='raggix'){xrPost();return}if(XRS.on&&state!=='raggix'){XRS.on=false;xrOff()}
 if(state!=='fight')return;for(const[c,o]of[[p1,p2],[p2,p1]]){if(mode==='train')c.xr=100;if(!c.raged&&c.hp>0&&c.hp<=30&&o.hp-c.hp>=30){c.raged=1;c.rage=tick+600;xrGain(c,25);sfx('fiammata');sfx('boato');fireBurst(c.x,GROUND-260,16);shake=Math.max(shake,8);rageArt(c)}}}
// ---------- grafica ----------
const _xv=new THREE.Vector3(),_xw=new THREE.Vector3(),_xm=new THREE.Matrix4(),_xq=new THREE.Quaternion(),_xe=new THREE.Euler(),_xs=new THREE.Vector3();
function xrPt(R,b,out,f){const B=R.B;if(b==='jaw')(B.head||B.neck).getWorldPosition(out).add(_xw.set(-f*8,16,8));else{B.spine.getWorldPosition(out);B.hips.getWorldPosition(_xw);if(b==='rib')out.lerp(_xw,.12).add(_xw.set(-f*22,18,14));else out.add(_xw.set(-f*16,58,10))}return out}
function xrCam(H,a,v,f,i){pose3D(v);v.rig.G.updateMatrixWorld(true);const p=xrPt(v.rig,H.b,_xv,f);CUT(p.x-f*[46,30,70][i],p.y-[8,34,20][i],H.z,{free:1,yaw:f*H.yaw,pitch:[.02,-.05,.03][i],fov:30,dol:.0011,orb:f*.0016,dof:0})}
// la telecamera resta sull'osso colpito: lo segue mentre la vittima si raddrizza e, dopo il colpo, più lentamente
function xrFollow(H,v,f,i,s){const c=cam.shot;if(!c||!v.rig.B||!v.rig.B.spine)return;const p=xrPt(v.rig,H.b,_xv,f),e=s<26?.2:.07;c.snap=false;c.ease=s<26?.3:.14;c.x+=(p.x-f*[40,22,60][i]-c.x)*e;c.h+=(p.y-[4,14,14][i]-c.h)*e}
function xrMat(M0){const U={uC:{value:[new THREE.Vector4(0,-9999,0,1),new THREE.Vector4(0,-9999,0,1),new THREE.Vector4(0,-9999,0,1)]},uB:{value:new THREE.Vector3()},uD:{value:1}},m=new THREE.MeshStandardMaterial({map:M0.map||null,color:0xf3efe2,emissive:0x9fc6ff,emissiveIntensity:.32,roughness:.55});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aCell;varying float vCell;varying float vCr;uniform vec4 uC[3];uniform vec3 uB;uniform float uD;').replace('#include <project_vertex>',`vec4 xw=modelMatrix*vec4(transformed,1.);vCell=aCell;vCr=0.;vec3 xo=vec3(0.);vec3 rn=fract(vec3(aCell*7.13,aCell*13.7,aCell*29.3))-.5;
 for(int i=0;i<3;i++){vec3 q=xw.xyz-uC[i].xyz;float k=smoothstep(uC[i].w,uC[i].w*.25,length(q))*uB[i];vCr=max(vCr,k);xo+=k*(normalize(q+rn*26.)*vec3(6.,6.,9.)+rn*13.+vec3(uD*5.,-1.5,0.));}
 xw.xyz+=xo;vec4 mvPosition=viewMatrix*xw;gl_Position=projectionMatrix*mvPosition;`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vCell;varying float vCr;').replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(vCr>.04&&fwidth(vCell)>.0006)discard;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.2,.08),clamp(vCr*vCr*2.6,0.,.75));')};m.userData.U=U;return m}
function xrPrep(){const R=SKX.R;if(!R||XRS.sm)return!!XRS.sm;XRS.sm=[];R.G.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,P=g.attributes.position,n=P.count;g.computeBoundingBox();const bb=g.boundingBox,c=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)/19,A=new Float32Array(n);for(let i=0;i<n;i++){const x=Math.floor(P.getX(i)/c),y=Math.floor(P.getY(i)/c*1.3),z=Math.floor(P.getZ(i)/c),s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;A[i]=s-Math.floor(s)}g.setAttribute('aCell',new THREE.BufferAttribute(A,1));const m0=Array.isArray(o.material)?o.material[0]:o.material;XRS.sm.push({o,m0:o.material,m:xrMat(m0)})});
 const c=canvasTex(128,128,b=>{const q=b.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,150,120,.55)');q.addColorStop(1,'rgba(255,60,30,0)');b.fillStyle=q;b.fillRect(0,0,128,128)});
 XRS.back=new THREE.Mesh(new THREE.PlaneGeometry(9000,5000),new THREE.MeshBasicMaterial({color:0x02050c,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));XRS.back.visible=false;scene.add(XRS.back);
 XRS.hot=new THREE.Sprite(new THREE.SpriteMaterial({map:c,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));XRS.hot.visible=false;XRS.hot.renderOrder=30;scene.add(XRS.hot);
 const cg=new THREE.TetrahedronGeometry(1);XRS.cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0xf4ecd8,emissive:0x6f86a8,emissiveIntensity:.35,roughness:.6}),90);XRS.cm.count=0;XRS.cm.frustumCulled=false;scene.add(XRS.cm);if(typeof fire3Init==='function')fire3Init();return true}
function xrLoad(){skelLoad().then(()=>{try{xrPrep()}catch(e){console.warn('raggi X',e)}})}
function xrChips(i){const X=XRS;if(!X.v||!X.v.rig.B)return;const p=xrPt(X.v.rig,XRP[i].b,_xv,X.dir);X.hotT=1;for(let k=0;k<(i===2?26:18);k++){const a=Math.random()*6.283,e=(Math.random()-.4)*2,sp=2+Math.random()*5;X.chips.push({x:p.x,y:p.y,z:p.z+6,vx:Math.cos(a)*sp*.8+X.dir*2,vy:e*3+1,vz:Math.sin(a)*sp*.8,r:1+Math.random()*Math.random()*4.6,a:Math.random()*6,b:Math.random()*6,wa:(Math.random()-.5)*.6,wb:(Math.random()-.5)*.6,l:60})}
 while(X.chips.length>90)X.chips.shift()}
function xrGhost(v,on){const X=XRS;if(on){if(X.mats)return;X.mats=[];for(const m of v.rig.mats){X.mats.push({m,t:m.transparent,o:m.opacity,d:m.depthWrite,c:m.color.clone()});m.transparent=true;m.depthWrite=false;m.color.setRGB(.28,.5,.95)}}else if(X.mats){for(const q of X.mats){q.m.transparent=q.t;q.m.opacity=q.o;q.m.depthWrite=q.d;q.m.color.copy(q.c)}X.mats=null}}
function xrOff(){const X=XRS;xrGhost(null,false);if(X.back){X.back.visible=false;X.hot.visible=false;X.cm.count=0}X.chips=[];if(X.sm)for(const q of X.sm)q.o.material=q.m0;if(typeof SKX!=='undefined'&&SKX.R&&X.v&&state!=='fatality')skelPose(X.v,false);X.k=0}
// chiamata a ogni disegno, dopo le pose
function xrDraw(){const X=XRS;for(const c of[p1,p2])rageDraw(c);if(state!=='raggix'||!X.v||!xrPrep())return;const s=((X.u%XRL)+XRL)%XRL,v=X.v,i=Math.min(2,Math.floor(Math.max(0,X.u)/XRL));
 const k=Math.max(0,Math.min(1,(s-10)/6))*Math.max(0,Math.min(1,(56-s)/5));X.k=k;const on=k>.01;xrGhost(v,on);if(on)for(const q of X.mats)q.m.opacity=1-.84*k;
 X.back.visible=on;X.back.position.set(v.x,400,-250);X.back.material.opacity=.86*k;
 if(on){skelPose(v,true);{const S=SKX.R,h=v.rig.B.neck||v.rig.B.head,q=S.B.neck||S.B.head;h.getWorldPosition(_xv);q.getWorldPosition(_xw);S.G.position.add(_xv.sub(_xw));S.G.updateMatrixWorld(true)}// le ossa stanno esattamente dentro il corpo
  for(const q of X.sm)q.o.material=q.m;const f=X.dir;for(const q of X.sm){const U=q.m.userData.U;U.uD.value=f;for(let j=0;j<3;j++){const b=X.brk.find(z=>z.i===j);if(b){xrPt(SKX.R,b.b,_xv,f);U.uC.value[j].set(_xv.x,_xv.y,_xv.z,j===1?52:j===2?74:60);U.uB.value.setComponent(j,j===i?Math.min(.62,(tick-b.s)/30+.16):.2)}else U.uB.value.setComponent(j,0)}}}
 else if(SKX.R&&SKX.R.G.parent)skelPose(v,false);
 const nw=X.dt!==tick;X.dt=tick;const b=X.brk.find(z=>z.i===i);if(b&&on){const a=Math.max(0,1-(tick-b.s)/30);xrPt(v.rig,b.b,_xv,X.dir);X.hot.visible=a>0;X.hot.position.copy(_xv);X.hot.scale.setScalar(70+190*(1-a));X.hot.material.opacity=a*.95}else X.hot.visible=false;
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
