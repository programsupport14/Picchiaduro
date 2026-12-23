// piedi.js (solo grafica): caviglie dentro i limiti veri, suole mai sotto il pavimento, atterraggi sulle gambe larghe della guardia.
// piedeFix() è l'ultimo passaggio sulla posa, dopo colpoFix. legsAir() prepara le gambe allo stacco e all'atterraggio, così toccando terra i piedi sono già al loro posto.
const PF={su:-.5,giu:.82,yaw:.55,roll:.3},pfX=new THREE.Vector3(),pfY=new THREE.Vector3(0,1,0),pfZ=new THREE.Vector3(),pfa=new THREE.Quaternion(),pfb=new THREE.Quaternion(),pfc=new THREE.Quaternion(),pfv=new THREE.Vector3(),pfF=new THREE.Vector3(),pfP=new THREE.Vector3(),pfW=new THREE.Quaternion(),pfm=new THREE.Matrix4();
// posa di riposo del piede (dalla legatura dello scheletro): rotazione rispetto allo stinco, assi, altezza e distanza della punta
function pieRest(R){if(R.pb!==undefined)return R.pb;let sk=null;R.G.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});const B=R.B,o={},at=b=>{const i=sk?sk.skeleton.bones.indexOf(b):-1;return i<0?null:sk.skeleton.boneInverses[i].clone().invert()};
 for(const sd of'RL'){const f=B['f'+sd],s=f&&f.parent,t=f&&f.children.find(b=>b.isBone),mf=f&&at(f),ms=s&&at(s),mt=t&&at(t);if(!mf||!ms||!mt)return R.pb=null;const p=new THREE.Vector3().setFromMatrixPosition(mf),q=new THREE.Vector3().setFromMatrixPosition(mt),d=q.clone().sub(p),sc=new THREE.Vector3(),qs=new THREE.Quaternion(),qf=new THREE.Quaternion();ms.decompose(new THREE.Vector3(),qs,sc);mf.decompose(new THREE.Vector3(),qf,sc);
  const inv=qs.clone().invert(),Z=new THREE.Vector3(d.x,0,d.z).normalize(),Y=new THREE.Vector3(0,1,0),X=new THREE.Vector3().crossVectors(Y,Z);o[sd]={rel:inv.clone().multiply(qf),X:X.applyQuaternion(inv),Y:Y.applyQuaternion(inv),Z:Z.applyQuaternion(inv),dy:-d.y,len:d.length(),toe:t}}
 return R.pb=o}
function pieClamp(b,P){pfa.copy(b.quaternion).multiply(pfb.copy(P.rel).invert());if(pfa.w<0)pfa.set(-pfa.x,-pfa.y,-pfa.z,-pfa.w);qLog(pfa,pfv);const x=pfv.dot(P.X),y=pfv.dot(P.Y),z=pfv.dot(P.Z),x2=Math.max(PF.su,Math.min(PF.giu,x)),y2=Math.max(-PF.yaw,Math.min(PF.yaw,y)),z2=Math.max(-PF.roll,Math.min(PF.roll,z));if(Math.abs(x-x2)+Math.abs(y-y2)+Math.abs(z-z2)<1e-3)return false;
 pfv.set(0,0,0).addScaledVector(P.X,x2).addScaledVector(P.Y,y2).addScaledVector(P.Z,z2);b.quaternion.copy(qExp(pfv,pfa)).multiply(P.rel);b.updateMatrixWorld(true);return true}
// alza la caviglia piegando il ginocchio, il piede resta orientato com'era
function pieSu(R,sd,y){const f=R.B['f'+sd];f.getWorldQuaternion(pfW);f.getWorldPosition(pfP);pfP.y=y;xrLeg(R,sd,pfP.clone(),1);f.parent.getWorldQuaternion(pfc).invert();f.quaternion.copy(pfc.multiply(pfW));f.updateMatrixWorld(true)}
function pieGira(f,T,y){// ruota il piede attorno alla caviglia finché la punta sta all'altezza y
 f.getWorldPosition(pfF);T.getWorldPosition(pfP);pfv.copy(pfP).sub(pfF);const L=pfv.length(),h=Math.hypot(pfv.x,pfv.z);if(L<1e-3||h<1e-3)return;const a=Math.asin(Math.max(-1,Math.min(1,(y-pfF.y)/L))),c=Math.cos(a)*L/h;pfZ.set(pfv.x*c,Math.sin(a)*L,pfv.z*c).normalize();xrTurn(f,pfv.clone().normalize(),pfZ.clone())}
function piedeFix(c){const R=c.rig,B=R&&R.B,M=R&&R.model,A=c.A;if(!A||!B||!B.fR||!B.fL||!B.hips||!M||!M.J||c.gone||c.vanish||c.fpose||c.flat||c.squash||window.__noPie)return;const src=A.src||'';if(src==='rag'||src==='proc'&&!(c.m&&c.y===0&&state==='fight')||src==='kof')return;const P=pieRest(R);if(!P)return;
 R.G.updateMatrixWorld(true);const sy=R.G.scale.y,fl=R.G.position.y+c.y,cad=src.startsWith('cad'),air=c.y<0,mc=c.m&&MOVECLIP[c.m],vola=mc&&mc.vola&&c.t>=mc.vola[0]&&c.t<=mc.vola[1];
 for(const sd of'RL'){const f=B['f'+sd],Q=P[sd];pieClamp(f,Q);if(cad&&c.m!=='rialzo')continue;
  f.getWorldPosition(pfF);Q.toe.getWorldPosition(pfP);const k=pfF.distanceTo(pfP)/Q.len,ra=fl+M.J['f'+sd].y*sy,tr=ra-Q.dy*k;
  if(pfF.y<ra-.5)pieSu(R,sd,ra);
  Q.toe.getWorldPosition(pfP);f.getWorldPosition(pfF);
  const h=pfF.y-ra,w=air||vola?0:1-cSm((h-2)/16);// piede basso a terra: la suola si appiattisce
  if(pfP.y<tr-.5)pieGira(f,Q.toe,tr);else if(w>.01&&pfP.y>tr+1)pieGira(f,Q.toe,pfP.y+(tr-pfP.y)*w);
  if(pieClamp(f,Q)){Q.toe.getWorldPosition(pfP);if(pfP.y<tr-.5){f.getWorldPosition(pfF);pieSu(R,sd,pfF.y+tr-pfP.y)}}}}
// ---- stacco e atterraggio ----
function legsAir(c,R,M,A,FIN,fHip){if(!(c.y<0)||c.m||c.ko||c.fpose||c.gone||!A.src.startsWith('jump')||!M.J||!R.B.fR||!R.B.fL||!R.B.tR)return;const vy=c.vy,tl=(-vy+Math.sqrt(Math.max(0,vy*vy-1.64*c.y)))/.82,wd=1-cSm((tl-2)/13),wu=1-cSm((tick-A.air)/8),w=Math.max(wd,wu*.9);if(w<=.01)return;
 const B=R.B,G=R.G,rest=lgRest(R,M,FIN);applyPose(R,FIN);G.updateMatrixWorld(true);const sy=G.scale.y,ld=c.f>0?'L':'R',id=typeof MATCH!=='undefined'&&MATCH&&MATCH.ids?MATCH.ids[c===p2?1:0]:'',ry=G.rotation.y,oy=Math.atan2(c.f*Math.cos(ry),c.f*Math.sin(ry)),sg=Math.sign(oy)||1,H=new THREE.Vector3(),K=new THREE.Vector3(),F=new THREE.Vector3(),T=new THREE.Vector3();
 for(const sd of'RL'){B['t'+sd].getWorldPosition(H);B['s'+sd].getWorldPosition(K);B['f'+sd].getWorldPosition(F);const Ln=H.distanceTo(K)+K.distanceTo(F),q=sd===ld,W=LG.W*Ln*(LGW[id]||1)*.5,tx=c.x+c.f*(q?W:-W)+(wd>wu?0:-c.vx*1.6),tz=(c.zc||0)+(q?-1:1)*LG.D*Ln,dh=Math.hypot(tx-H.x,tz-H.z),fl=G.position.y+c.y+M.J['f'+sd].y*sy,ph=wd>wu?.34:.75,
   ty=Math.max(fl+rest[sd].len*sy*Math.sin(ph)*(wd>wu?Math.min(1,tl/4):.5),H.y-Math.sqrt(Math.max(.1,(.95*Ln)**2-dh*dh)));T.set(tx,ty,tz);F.lerp(T,w);legTo(R,FIN,sd,F.clone(),new THREE.Vector3(sd==='R'?-.25:.25,.35,1));
  const yaw=oy-sg*(q?.2:1.0);FIN['f'+sd].slerp(lgQ.setFromAxisAngle(_Y,yaw).multiply(lgQ2.setFromAxisAngle(ikN.set(1,0,0),ph*(wd>wu?Math.min(1,tl/4):1))).multiply(lgQ2.setFromAxisAngle(_Y,-rest[sd].y)),w)}
 applyPose(R,FIN);G.updateMatrixWorld(true);if(wd>.6){A.airF={t:tick,R:B.fR.getWorldPosition(new THREE.Vector3()),L:B.fL.getWorldPosition(new THREE.Vector3()),v:vy}}}
