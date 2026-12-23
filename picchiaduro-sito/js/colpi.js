// colpi.js (solo grafica): i colpi arrivano davvero addosso.
// La clip dà il gesto; qui, attorno al fotogramma del contatto, il pugno o il piede viene portato con l'IK sulla superficie vera dell'avversario
// (faccia, mento, petto, coscia, caviglia, oppure gli avambracci se para). Se manca poco il bacino accompagna il colpo, i piedi a terra restano fermi.
// Nei calci il corpo si muove sopra il piede d'appoggio, che resta inchiodato dov'era: prima scivolava e il corpo galleggiava.
const COL={jab:['testa'],cross:['mento'],kick:['testa'],sweep:['caviglia'],spazzata:['caviglia'],flykick:['testa','petto'],combo:['testa','corpo','testa','mento'],spartan:['petto'],montanteV:['mento'],scivolata:['caviglia'],teletrasporto:['testa'],muro:['petto']};
const COLPT={spartan:1,muro:1,flykick:1};// di pianta: tocca la suola, non il collo del piede
const COLK={kick:1,sweep:1,spazzata:1,spartan:1};// calci con un piede d'appoggio
const COLZ={testa:0,mento:0,petto:1,corpo:1,gamba:2,caviglia:2};
const cW=(c,n)=>c.rig.B[n].getWorldPosition(new THREE.Vector3()),cSm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function limbIK(R,ks,T,w,pole){const B=R.B,t=B[ks[0]],k=B[ks[1]],n=B[ks[2]];if(!t||!k||!n||w<=0)return;const H=t.getWorldPosition(new THREE.Vector3()),K=k.getWorldPosition(new THREE.Vector3()),F=n.getWorldPosition(new THREE.Vector3()),G=F.clone().lerp(T,w),a=H.distanceTo(K),b=K.distanceTo(F),D=G.sub(H),d=Math.max(Math.abs(a-b)+2,Math.min((a+b)*.996,D.length()));D.normalize();const pl=K.clone().sub(H);pl.addScaledVector(D,-pl.dot(D));if(pole&&pole.leg){const q=Math.min(1,pl.length()/60),y=new THREE.Vector3(0,1,0).addScaledVector(D,-D.y);if(y.lengthSq()>.01){y.normalize();if(pl.dot(y)<0)pl.addScaledVector(y,-pl.dot(y)*1.4);pl.normalize().multiplyScalar(q).addScaledVector(y,1.02-q)}}// il ginocchio non si piega mai al contrario
 if(pole&&pole.arm){const q=Math.min(1,pl.length()/48),y=new THREE.Vector3(0,-1,0).addScaledVector(D,D.y);if(y.lengthSq()>.01)pl.normalize().multiplyScalar(q).addScaledVector(y.normalize(),1.02-q)}// gomito stabile, verso il basso quando il braccio è quasi teso
 if(pl.lengthSq()<1e-3)pl.set(0,-1,0).addScaledVector(D,D.y);pl.normalize();
 const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),N=H.clone().addScaledVector(D,x).addScaledVector(pl,h);xrTurn(t,K.clone().sub(H).normalize(),N.clone().sub(H).normalize());k.getWorldPosition(K);n.getWorldPosition(F);xrTurn(k,F.clone().sub(K).normalize(),H.addScaledVector(D,d).sub(K).normalize())}
// punto da colpire sulla superficie dell'avversario, visto da "from"
function colPunto(o,z,from,blk){const up=new THREE.Vector3(0,1,0);let C,r;
 if(blk&&z!=='caviglia'&&z!=='gamba'){const s=cW(o,'lR').distanceTo(from)<cW(o,'lL').distanceTo(from)?'R':'L';C=cW(o,'l'+s).lerp(cW(o,'w'+s),z==='testa'||z==='mento'?.62:.3);r=12}
 else if(z==='testa'||z==='mento'){const n=cW(o,'neck'),h=cW(o,'head'),u=h.clone().sub(n).normalize();C=h.addScaledVector(u,z==='mento'?8:21);r=z==='mento'?20:23}
 else if(z==='petto'){C=cW(o,'spine').lerp(cW(o,'neck'),.55);r=33}else if(z==='corpo'){C=cW(o,'spine').lerp(cW(o,'neck'),.12);r=33}
 else{const s=Math.abs(cW(o,'fR').x-from.x)<Math.abs(cW(o,'fL').x-from.x)?'R':'L';if(z==='gamba'){C=cW(o,'t'+s).lerp(cW(o,'s'+s),.8);r=20}else{C=cW(o,'f'+s);C.y+=20;r=15}}
 const d=from.clone().sub(C);d.z*=.55;if(z==='mento')d.y-=40;else if(z!=='testa')d.y*=.4;d.normalize();return{P:C.addScaledVector(d,r),d}}
function colpoFix(c){const m=c.m,M=m&&MOVES[m],Z=m&&COL[m],R=c.rig,B=R&&R.B;let A=c.A;if(!A||!B||!B.hips)return;
 if(!Z||state==='raggix'||state==='fatality'||state==='passaggio'||c.ko||c.gone||c.vanish||c.fclip){A.col=null;return}
 const o=c===p1?p2:p1,HS=M.hits||[M.hit];let S=A.col;if(!S||S.q!==c.mseq)S=A.col={q:c.mseq,h:-1,sh:new THREE.Vector3(),an:null,P:null};R.G.updateMatrixWorld(true);const sy=R.G.scale.y,gy=R.G.position.y;
 // ---- piede d'appoggio inchiodato ----
 const near=c.f>0?'R':'L',far=near==='R'?'L':'R';const dt=tick-(S.t==null?tick-1:S.t);S.t=tick;
 const kS=Array.isArray(COLK[m])?COLK[m].find(q=>c.t>=q[0]&&c.t<=q[1]):COLK[m],sup=Array.isArray(kS)&&kS[2]==='n'?near:far;if(S.su!==sup||!kS&&S.lx!=null){if(S.su!=null)S.lx=S.lz=null,S.an=null,S.u0=c.t;S.su=sup}
 if(kS&&c.y===0){const T0=S.u0||0,f=cW(c,'f'+sup),kp=A.fin;if(!S.an)S.an=kp&&tick-kp.t<3?{x:kp[sup].x-c.x,z:kp[sup].z,cx:c.x}:{x:f.x-c.x,z:f.z,cx:c.x};
  // nei primi 5 tick il piede d'appoggio si sistema sotto il corpo (passetto di carica), poi resta inchiodato nel mondo fino alla fine del calcio
  const L=moveLen(m),out=1-cSm((c.t-(L-9))/9),u5=cSm((c.t-T0)/5);if(c.t-T0>=5&&S.lx==null){S.lx=f.x;S.lz=f.z}let ex,ez;if(S.lx==null){ex=(S.an.cx+S.an.x-f.x)*(1-u5);ez=(S.an.z-f.z)*(1-u5)}else{ex=S.lx-f.x;ez=S.lz-f.z}ex=Math.max(-80,Math.min(80,ex));ez=Math.max(-50,Math.min(50,ez));
  const rest=(R.model.J?R.model.J['f'+sup].y+1:.12)*sy,ey=Math.max(-46,Math.min(20,gy-sy+rest-f.y));const k=out;S.sh.x=ex*k;S.sh.z=ez*k;const hy=Math.min(0,ey+0)*k||0;S.sy=(S.sy||0)+((m==='spazzata'?hy*.6:hy)-(S.sy||0))*.6;
  B.hips.getWorldPosition(_f3);_f3.x+=S.sh.x;_f3.z+=S.sh.z;_f3.y+=S.sy;B.hips.parent.worldToLocal(_f3);B.hips.position.copy(_f3);R.G.updateMatrixWorld(true)}
 // ---- mira ----
 S.P=S.P||{};const pw=(H,t)=>{const leg=H.pt[1]==='A',mul=HS.length>2,ri=leg?8:mul?5:6,fa=leg?13:mul?7:11;return t<=H.from?cSm((t-(H.from-ri))/ri):t<=H.from+2?1:1-cSm((t-H.from-2)/fa)};let sum=0;const bA={};HS.forEach((H,i)=>{if(!H||!H.pt)return;const x=pw(H,c.t);if(bA[H.pt]==null||x>pw(HS[bA[H.pt]],c.t))bA[H.pt]=i});for(let hi=0;hi<HS.length;hi++){const H=HS[hi];if(!(H&&H.pt&&o&&o.rig&&o.rig.B&&!o.gone))continue;const leg=H.pt[1]==='A',sd=H.pt[0]==='n'?near:far,t=c.t,mul=HS.length>2,rise=leg?8:mul?5:6,fall=leg?13:mul?7:11;if(bA[H.pt]!==hi)continue;
  let w=t<=H.from?cSm((t-(H.from-rise))/rise):t<=H.from+2?1:1-cSm((t-H.from-2)/fall);
  if(w>.001&&(o.x-c.x)*c.f>-20&&!(o.ko&&t<H.from)){const ks=leg?['t'+sd,'s'+sd,'f'+sd]:['u'+sd,'l'+sd,'w'+sd],J0=cW(c,ks[0]),K0=cW(c,ks[1]),F0=cW(c,ks[2]),el=H.pt[1]==='E',len=el?J0.distanceTo(K0):J0.distanceTo(K0)+K0.distanceTo(F0);
   let q;if(S.P[hi])q=S.P[hi];else{q=colPunto(o,Z[hi]||Z[0],J0,o.block&&!H.unblock);if((c.hitDone|0)&1<<hi||t>H.from)S.P[hi]=q}
   const dir=q.P.clone().sub(J0).normalize(),T=q.P.clone().addScaledVector(dir,leg?(COLPT[m]?-24*sy/249:-9):el?-6*sy/249:-19*sy/249);if((c.hitDone|0)&1<<hi)T.addScaledVector(dir,7);// affonda appena
   let need=J0.distanceTo(T)-len*.985;const MX=leg?52:el?92:64,wm=1-cSm((need-MX)/46);w*=wm;
   if(w>.001){const back=leg&&c.y===0?Math.max(0,Math.min(m==='sweep'||m==='spazzata'?74:48,len*(m==='kick'?.93:.96)-J0.distanceTo(T))):0;if(need>0||back>1){// il corpo accompagna (o si tira indietro se è troppo vicino, così la gamba si distende): bacino avanti, i piedi a terra non si muovono
     let s=(need>0?Math.min(MX,need):-back)*w;S.lu=S.lu||0;if(dt>0||S.lt!==tick){S.lt=tick;S.lu+=Math.max(-13,Math.min(13,(s-S.lu)*.55))}s=S.lu;const hv=T.clone().sub(J0);hv.y*=leg?.0:.25;hv.normalize();const ft={};for(const q2 of'RL')if(!(leg&&q2===sd))ft[q2]=cW(c,'f'+q2);B.hips.getWorldPosition(_f3);_f3.addScaledVector(hv,s);B.hips.parent.worldToLocal(_f3);B.hips.position.copy(_f3);R.G.updateMatrixWorld(true);if(c.y===0&&!(back>1&&(m==='sweep'||m==='spazzata')))for(const q2 in ft){const fq=B['f'+q2].getWorldQuaternion(new THREE.Quaternion());xrLeg(R,q2,ft[q2],1);B['f'+q2].parent.getWorldQuaternion(_f1).invert();B['f'+q2].quaternion.copy(_f1.multiply(fq));B['f'+q2].updateMatrixWorld(true)}}
    if(el){// gomitata: il braccio si orienta col gomito verso il bersaglio, l'avambraccio resta chiuso
     const h2=cW(c,ks[0]),k2=cW(c,ks[1]),a=k2.sub(h2).normalize(),b=T.clone().sub(h2).normalize();xrTurn(B[ks[0]],a,a.clone().lerp(b,w).normalize())}else limbIK(R,ks,T,w,leg?{leg:1}:{arm:1})}}}
 if(c.y===0){const F=A.fin||(A.fin={R:new THREE.Vector3(),L:new THREE.Vector3()});for(const s of'RL')B['f'+s].getWorldPosition(F[s]);F.t=tick}}
