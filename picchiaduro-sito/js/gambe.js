// ---------- gambe in piedi (solo grafica): peso, equilibrio e passi veri ----------
// In guardia, camminando, in parata, accovacciati e nei pugni le gambe non le decide più la clip: ogni piede è appoggiato in un punto del pavimento e ci resta;
// quando il corpo si sposta i piedi fanno un passo alla volta (parte quello dalla parte del movimento, l'altro richiude), il bacino sta sopra la base e scende
// quanto serve perché le ginocchia restino piegate. Niente stato di gioco: solo c.x, c.f e la mossa in corso.
const LG={W:.71,D:.11,r:.927,rb:.895,rc:.62,heel:.2,on:1};
const LGW={giacca:1,slimalex:.94,chef:.92,medico:1.08,ember:.95,guardia:.9,street:1.1,simba:1.05,alchimista:.95,casual:.9,disco:1.1,mastro:1.02,massimo:.92,peppone:.92,mario:1.08,tano:1.05,simone:.95,lillo:1.08};
const lgH=new THREE.Vector3(),lgK=new THREE.Vector3(),lgF=new THREE.Vector3(),lgT=new THREE.Vector3(),lgP=new THREE.Vector3(),lgD=new THREE.Vector3(),lgA=new THREE.Vector3(),lgB=new THREE.Vector3(),lgC=new THREE.Vector3(),lgZ=new THREE.Vector3(0,0,1),lgHW=new THREE.Vector3(),lgM1=new THREE.Matrix4(),lgM2=new THREE.Matrix4(),lgQ=new THREE.Quaternion(),lgQ2=new THREE.Quaternion(),lgGi=new THREE.Quaternion(),lgJ={R:new THREE.Vector3(),L:new THREE.Vector3()},lgLen={R:0,L:0};
// rotazione che porta la direzione d0 (con il davanti f0) nella direzione d1 (con il davanti f1): la gamba non si attorciglia mai
function lgFrame(out,d0,f0,d1,f1){lgA.copy(f0).addScaledVector(d0,-f0.dot(d0)).normalize();lgB.crossVectors(d0,lgA);lgM1.makeBasis(d0,lgA,lgB);lgA.copy(f1).addScaledVector(d1,-f1.dot(d1)).normalize();lgB.crossVectors(d1,lgA);lgM2.makeBasis(d1,lgA,lgB);return out.setFromRotationMatrix(lgM2.multiply(lgM1.transpose()))}
function lgRest(R,M,FIN){if(M.lgf)return M.lgf;const B=R.B,o={};R.G.updateMatrixWorld(true);const s={R:FIN.fR.clone(),L:FIN.fL.clone()};FIN.fR.identity();FIN.fL.identity();applyPose(R,FIN);R.G.updateMatrixWorld(true);lgM1.copy(R.G.matrixWorld).invert();
 for(const sd of'RL'){const t=B['f'+sd].children.find(b=>b.isBone);o[sd]={y:0,len:.13};if(t){B['f'+sd].getWorldPosition(lgF).applyMatrix4(lgM1);t.getWorldPosition(lgT).applyMatrix4(lgM1).sub(lgF);o[sd]={y:Math.atan2(lgT.x,lgT.z),len:Math.max(.06,Math.min(.22,Math.hypot(lgT.x,lgT.z)))}}}
 FIN.fR.copy(s.R);FIN.fL.copy(s.L);return M.lgf=o}
// si può usare in questo momento?
function legsOn(c,R,M,src,mv,PW,live){const B=R.B;return!!(LG.on&&live&&c.y===0&&!c.ko&&!c.fpose&&!c.gone&&!c.fclip&&!c.dance&&(!mv||PW)&&M.J&&B.tR&&B.sR&&B.fR&&B.tL&&B.sL&&B.fL&&(PW||src==='guard'||src==='block'||src.startsWith('walk')||src.startsWith('land')))}
function legsRun(c,R,M,A,FIN,fHip,dt,on,mv,dy){
 const first=on&&A.lg0==null;if(on)A.lg0=1;const ld0=on&&A.src.startsWith('land')&&A.airF&&tick-A.airF.t<4;A.lgu=first||ld0?1:Math.max(0,Math.min(1,(A.lgu||0)+(on?(A.src.startsWith('land')?.34:.17):-.3)*dt));if(A.lgu<=0){A.lg=null;return}const w=A.lgu*A.lgu*(3-2*A.lgu);
 const B=R.B,G=R.G,sy=G.scale.y,rest=lgRest(R,M,FIN);applyPose(R,FIN);G.updateMatrixWorld(true);G.getWorldQuaternion(lgGi).invert();B.hips.getWorldPosition(lgHW);
 const ld=c.f>0?'L':'R',rr=ld==='L'?'R':'L',gy=G.position.y,id=typeof MATCH!=='undefined'&&MATCH&&MATCH.ids?MATCH.ids[c===p2?1:0]:'';
 for(const sd of'RL'){B['t'+sd].getWorldPosition(lgH);B['s'+sd].getWorldPosition(lgK);B['f'+sd].getWorldPosition(lgF);lgLen[sd]=lgH.distanceTo(lgK)+lgK.distanceTo(lgF);lgJ[sd].copy(lgH).sub(lgHW)}
 const Ln=(lgLen.R+lgLen.L)/2,cw=A.cw||0,bw=A.bw||0,W=LG.W*Ln*(LGW[id]||1)*(1+.12*cw+.06*bw),D=LG.D*Ln;
 let S=A.lg;
 if(!S||Math.abs(c.x-S.cx)>130){S=A.lg={cx:c.x,v:0,hy:null,idle:0};for(const sd of'RL'){B['f'+sd].getWorldPosition(lgF);if(A.fin&&tick-A.fin.t<3){lgF.x=A.fin[sd].x;lgF.z=A.fin[sd].z}S[sd]={x:lgF.x,z:lgF.z,y:Math.max(0,lgF.y-gy-M.J['f'+sd].y*sy),ph:0,yaw:null,st:null};if(ld0){S[sd].x=A.airF[sd].x;S[sd].z=A.airF[sd].z;S[sd].y=0}}if(ld0){S.cp=0;S.cv=.0062*Math.min(20,Math.max(8,A.airF.v))*Ln;A.airF=null}}
 if(first)for(const sd of'RL'){const f=S[sd],q=sd===ld;f.x=c.x+c.f*(q?W*.5:-W*.5);f.z=c.zc+(q?-D:D);f.y=0;f.ph=q?0:LG.heel}
 const home=sd=>c.x+c.f*(sd===ld?W*.5:-W*.5),homeZ=sd=>c.zc+(sd===ld?-D:D),dash=c.dash>0||c.fdash>0||c.cross>0;
 if(dt>0){const dx=(c.x-S.cx)/dt;S.cx=c.x;
  for(let s=0;s<Math.ceil(dt);s++){S.v+=(dx-S.v)*.4;const v=S.v,av=Math.abs(v),skid=dash||av>7.5;S.idle=av<.5?S.idle+1:0;
   for(const sd of'RL'){const f=S[sd];
    if(skid){f.st=null;f.x+=dx;f.x+=(home(sd)+(dash?-Math.sign(v)*0:-v*2.2)-f.x)*.16;f.z+=(homeZ(sd)-f.z)*.16;const hop=dash?Math.sin(Math.max(0,Math.min(1,1-(c.dash>0?c.dash/15:c.cross>0?c.cross/13:c.fdash/10)))*Math.PI)*(((sd===ld)===(v*c.f>0))?.075:.045)*Ln:0;f.y+=(hop-f.y)*.6;f.ph+=((dash?.35:sd===ld?-.1:.3)-f.ph)*.4;continue}
    if(f.st){const q=f.st;q.u=Math.min(1,q.u+1/q.n);if(q.u<.65){q.tx=home(sd)+v*((1-q.u)*q.n+(q.n+3)*.5);q.tz=homeZ(sd)}const u=q.u,e=u*u*(3-2*u);f.x=q.x+(q.tx-q.x)*e;f.z=q.z+(q.tz-q.z)*e;f.y=q.y*(1-e)+q.l*Math.sin(Math.PI*Math.pow(u,.85));
     const fwd=(q.tx-q.x)*c.f>0;f.ph=u<.4?(fwd?.55:.3)*Math.sin(u/.4*Math.PI*.5):(fwd?.55-.8*((u-.4)/.45):.3+.15*((u-.4)/.45));if(u>.85)f.ph=(fwd?-.25:.45)*(1-(u-.85)/.15*.7);if(u>=1){f.st=null;f.y=0}}
    else{f.y*=.5;const h=home(sd),mx=.52*Ln,d=f.x-h;if(Math.abs(d)>mx)f.x=h+Math.sign(d)*mx;
     // il piede dietro sta sull'avampiede; nel diretto e nel montante fa perno e il tallone si alza
     const pun=A.pw||0,t=(sd===rr?LG.heel*(1-bw*.5)+(mv==='jab'?.12:.4)*pun:0)+(sd===rr?.35:.12)*cw;f.ph+=(t-f.ph)*.28}}
   if(!skid){const a=S[ld],b=S[rr],mv2=av>.5;const free=f=>!f.st||(mv2&&f.st.u>.86);
    if(free(a)&&free(b)){const er=(f,sd)=>f.st?0:Math.hypot(home(sd)+v*4-f.x,(homeZ(sd)-f.z)*1.2),dir=Math.sign(v)*c.f,ea=er(a,ld)+(dir>0?8:0),eb=er(b,rr)+(dir<0?8:0),th=mv2?.13*Ln:S.idle>4?.075*Ln:.14*Ln,pick=ea>=eb?ld:rr,f=S[pick],e=Math.max(ea,eb)-(dir?8:0);
     if(e>th&&!f.st){const n=Math.round(Math.max(8,Math.min(13,mv2?14.5-av*.75:11)));f.st={u:0,n,x:f.x,z:f.z,y:f.y,tx:home(pick)+v*(n+(n+3)*.5),tz:homeZ(pick),l:Math.min(.085,.03+e/Ln*.1)*Ln}}}}}}
 // ---- bacino: sopra la base, spostato verso il piede che regge, abbassato quanto basta a tenere le ginocchia piegate
 const rx=lgA.set(fHip.x-A.hip.x,0,fHip.z-A.hip.z).applyQuaternion(G.getWorldQuaternion(lgQ)).multiplyScalar(sy),mid=(S.R.x+S.L.x)/2;let hx=c.x*.6+mid*.4+c.f*.015*Ln+rx.x,hz=c.zc*.6+(S.R.z+S.L.z)*.2+rx.z*.6;
 let roll=0;for(const sd of'RL'){const st=S[sd].st;if(st){const o=S[sd==='R'?'L':'R'],k=Math.sin(Math.PI*st.u);hx+=(o.x-hx)*(Math.abs(S.v)>.5?.05:.2)*k;hz+=(o.z-hz)*.45*k;roll+=(sd==='R'?1:-1)*k}}
 {const t=S.sh||(S.sh={x:hx-c.x,z:hz,r:0});if(dt>0){const k=1-Math.pow(.62,dt);t.x+=(hx-c.x-t.x)*k;t.z+=(hz-t.z)*k;t.r+=(roll-t.r)*k}hx=c.x+t.x;hz=t.z;roll=t.r}
 FIN.hips.premultiply(lgQ.setFromAxisAngle(lgZ,-roll*.055*w));
 const r0=LG.r+(LG.rb-LG.r)*bw;let rr0=r0+(LG.rc-r0)*Math.min(1,cw),hy=1e9,cap=1e9;
 for(const sd of'RL'){const f=S[sd],ay=gy+M.J['f'+sd].y*sy+f.y+rest[sd].len*sy*(f.ph>0?Math.sin(f.ph):-.35*Math.sin(f.ph)),dh=Math.hypot(hx+lgJ[sd].x-f.x,hz+lgJ[sd].z-f.z),q=(k)=>ay-lgJ[sd].y+Math.sqrt(Math.max(.05,(k*lgLen[sd])**2-dh*dh));f.ay=ay;hy=Math.min(hy,q(f.st?Math.min(.985,rr0+.04):rr0));cap=Math.min(cap,q(.992))}
 if(S.cv||S.cp){for(let q=0;q<dt;q++){S.cv+=-S.cp*.062-S.cv*.36;S.cp+=S.cv}if(Math.abs(S.cp)+Math.abs(S.cv)<.2)S.cp=S.cv=0}
 if(S.hy==null)S.hy=hy-gy;if(dt>0)S.hy+=(hy-gy-S.hy)*(1-Math.pow(.66,dt));
 const Y=Math.min(cap,gy+S.hy-(S.cp||0)+Math.max(-.2,Math.min(.03,dy))*sy);
 lgT.set(hx,Y,hz);G.worldToLocal(lgT);fHip.lerp(lgT,w);R.setHips(fHip.x,fHip.y,fHip.z);applyPose(R,FIN);G.updateMatrixWorld(true);
 // ---- gambe: due ossa fino alla caviglia, ginocchio nella direzione della punta del piede
 const ry=G.rotation.y,oy=Math.atan2(c.f*Math.cos(ry),c.f*Math.sin(ry)),sg=Math.sign(oy)||1;
 for(const sd of'RL'){const f=S[sd];B['t'+sd].getWorldPosition(lgH);B['s'+sd].getWorldPosition(lgK);B['f'+sd].getWorldPosition(lgF);const a=lgH.distanceTo(lgK),b=lgK.distanceTo(lgF),ty=oy-sg*(sd===ld?.2:1.05-.45*(A.pw||0)*(mv==='jab'?.3:1));
  if(f.yaw==null)f.yaw=ty;else if(dt>0)f.yaw+=(ty-f.yaw)*.3;
  lgT.set(f.x,f.ay,f.z).lerp(lgF,1-w);lgD.copy(lgT).sub(lgH);const d=Math.max(Math.abs(a-b)+1,Math.min((a+b)*.998,lgD.length()));lgD.normalize().applyQuaternion(lgGi);
  const yk=oy+(f.yaw-oy)*.72;lgP.set(Math.sin(yk),.12,Math.cos(yk));lgP.addScaledVector(lgD,-lgP.dot(lgD)).normalize();const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x));
  lgC.copy(lgD).multiplyScalar(x).addScaledVector(lgP,h);lgK.copy(lgC).normalize();lgF.copy(lgD).multiplyScalar(d).sub(lgC).normalize();
  FIN['t'+sd].slerp(lgFrame(lgQ,DIRS['t'+sd],lgZ,lgK,lgP),w);FIN['s'+sd].slerp(lgFrame(lgQ,DIRS['s'+sd],lgZ,lgF,lgP),w);
  lgQ.setFromAxisAngle(_Y,f.yaw).multiply(lgQ2.setFromAxisAngle(ikN.set(1,0,0),f.ph)).multiply(lgQ2.setFromAxisAngle(_Y,-rest[sd].y));FIN['f'+sd].slerp(lgQ,w)}
 applyPose(R,FIN);
 if(w>.98)for(const sd of'RL'){G.updateMatrixWorld(true);B['f'+sd].getWorldPosition(lgF);lgT.set(S[sd].x,S[sd].ay,S[sd].z);if(lgF.distanceToSquared(lgT)>.2)legTo(R,FIN,sd,lgT.clone())}}
