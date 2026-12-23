// kraken.js: Accoppalo ambientale della Pescheria (tasto Interazione durante ACCOPPALO!): «Pescato del giorno».
// Vive nascosto dietro i banconi: durante l'incontro ogni tanto un tentacolo spunta e si ritira (krSpia). Nella mossa finale un calcio manda l'avversario
// contro il bancone, un tentacolo gli striscia sulla spalla, poi il kraken si alza da dietro il bancone, lo solleva, lo stira per braccia e gambe e lo strappa. Finale: la testa sul ghiaccio della bancarella accanto, col cartellino del prezzo.
// Tentacoli, testa, acqua e pietre sono costruiti nel codice; i tentacoli si ricalcolano a ogni disegno e si avvolgono sulle ossa vere. Solo grafica.
const KR={G:null,on:0,X:900,Z:-575,t:0,rise:0,pc:null,red:0};
const krV=(x,y,z)=>new THREE.Vector3(x,y,z),krE=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},krK=(t,a,b)=>krE((t-a)/(b-a)),krMix=(a,b,u)=>a+(b-a)*u;
const KSEG=76,KRAD=18,KSMP=60;
// ---------- pelle: rosso ruggine a chiazze sul dorso, crema sotto, bagnata ----------
function krSkin(){if(KR.skin)return KR.skin;const R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(991);
 const map=canvasTex(512,1024,b=>{b.fillStyle='#fff';b.fillRect(0,0,512,1024);for(let i=0;i<260;i++){const x=R()*512,y=R()*1024,r=14+R()*60,q=b.createRadialGradient(x,y,0,x,y,r),d=R()<.6;q.addColorStop(0,d?'rgba(70,16,20,.5)':'rgba(255,190,140,.16)');q.addColorStop(1,d?'rgba(70,16,20,0)':'rgba(255,214,170,0)');b.fillStyle=q;for(const ox of[-512,0,512])b.fillRect(x-r+ox,y-r,2*r,2*r)}
  for(let i=0;i<5200;i++){const x=R()*512,y=R()*1024,r=.8+R()*R()*5;b.fillStyle=R()<.62?`rgba(48,8,14,${.25+R()*.45})`:`rgba(255,226,190,${.2+R()*.4})`;b.beginPath();b.ellipse(x,y,r,r*(.7+R()*.6),R()*3,0,7);b.fill()}});
 const bump=canvasTex(512,1024,b=>{b.fillStyle='#808080';b.fillRect(0,0,512,1024);for(let i=0;i<46;i++){const y=R()*1024;b.strokeStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${.04+R()*.06})`;b.lineWidth=4+R()*12;b.beginPath();b.moveTo(-10,y);for(let x=0;x<=530;x+=40)b.lineTo(x,y+(R()-.5)*16);b.stroke()}
  for(let i=0;i<3400;i++){const x=R()*512,y=R()*1024,r=1.5+R()*6,q=b.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);q.addColorStop(0,'rgba(255,255,255,.6)');q.addColorStop(1,'rgba(90,90,90,0)');b.fillStyle=q;b.fillRect(x-r,y-r,2*r,2*r)}});bump.colorSpace=THREE.NoColorSpace;
 for(const t of[map,bump]){t.wrapS=t.wrapT=THREE.RepeatWrapping}
 const C=THREE.MeshPhysicalMaterial||THREE.MeshStandardMaterial,mk=(ru,rv)=>{const a=map.clone(),c=bump.clone();a.repeat.set(ru,rv);c.repeat.set(ru,rv);a.needsUpdate=c.needsUpdate=true;return new C({map:a,bumpMap:c,bumpScale:3.2,vertexColors:true,roughness:.42,metalness:0,envMap:window.ENVTEX||null,envMapIntensity:.42,clearcoat:.7,clearcoatRoughness:.27})};
 return KR.skin={ten:mk(1,3),head:mk(3,2),suck:new C({side:THREE.DoubleSide,color:0xe9c3ac,roughness:.38,envMap:window.ENVTEX||null,envMapIntensity:.4,clearcoat:.6,clearcoatRoughness:.25})}}
// ---------- un tentacolo: tubo di pelle lungo un percorso, con due file di ventose dal lato interno ----------
class Tent{constructor(r0,pow){this.r0=r0;this.pow=pow||.82;const n=(KSEG+1)*(KRAD+1),g=this.g=new THREE.BufferGeometry(),uv=new Float32Array(n*2),col=new Float32Array(n*3),ix=[];this.p=new Float32Array(n*3);this.n=new Float32Array(n*3);
  const cD=new THREE.Color(0x8f2a22),cM=new THREE.Color(0xc4573a),cV=new THREE.Color(0xf0cbb0),c=new THREE.Color();
  for(let i=0;i<=KSEG;i++)for(let j=0;j<=KRAD;j++){const k=i*(KRAD+1)+j,a=j/KRAD*Math.PI*2,under=.5-.5*Math.cos(a);uv[k*2]=j/KRAD;uv[k*2+1]=i/KSEG;const s=Math.sin(i*.9+r0)*.12;c.copy(cD).lerp(cM,Math.min(1,under*1.6+s+.1*Math.sin(i*2.3+j)));c.lerp(cV,krE((under-.66)/.26));c.multiplyScalar(.82+.18*Math.sin(i*.37+r0));col[k*3]=c.r;col[k*3+1]=c.g;col[k*3+2]=c.b;
   if(i<KSEG&&j<KRAD){const q=k+KRAD+1;ix.push(k,q,k+1,q,q+1,k+1)}}
  g.setAttribute('position',new THREE.BufferAttribute(this.p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(this.n,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(ix);
  this.m=new THREE.Mesh(g,krSkin().ten);this.m.castShadow=true;this.m.frustumCulled=false;this.m.visible=false;KR.G.add(this.m);this.S=null}
 rad(s){return this.r0*(Math.pow(1-s*.985,this.pow)*.94+.02)+1.2}
 // S = campioni [x,y,z,nx,ny,nz]: posizione e lato interno (dove stanno le ventose)
 set(S){this.S=S;this.m.visible=true;const N=S.length,L=[0];for(let i=1;i<N;i++)L.push(L[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1],S[i][2]-S[i-1][2]));const tot=L[N-1]||1;let j=0;const P=[],T=krV(0,1,0),U=krV(),B=krV(),pU=krV(1,0,0);this.F=P;
  for(let i=0;i<=KSEG;i++){const d=i/KSEG*tot;while(j<N-2&&L[j+1]<d)j++;const u=Math.max(0,Math.min(1,(d-L[j])/Math.max(1e-4,L[j+1]-L[j]))),a=S[j],b=S[j+1];P.push({p:krV(krMix(a[0],b[0],u),krMix(a[1],b[1],u),krMix(a[2],b[2],u)),n:krV(krMix(a[3],b[3],u),krMix(a[4],b[4],u),krMix(a[5],b[5],u))})}
  for(let k=0;k<2;k++){for(let i=1;i<KSEG;i++)P[i].q=P[i-1].p.clone().add(P[i+1].p).multiplyScalar(.25).addScaledVector(P[i].p,.5);for(let i=1;i<KSEG;i++)P[i].p=P[i].q}
  for(let i=0;i<=KSEG;i++){const s=i/KSEG,r=this.rad(s),f=P[i];T.copy(P[Math.min(KSEG,i+1)].p).sub(P[Math.max(0,i-1)].p).normalize();U.copy(f.n).addScaledVector(T,-f.n.dot(T));if(U.lengthSq()<.02)U.copy(pU).addScaledVector(T,-pU.dot(T));U.normalize();if(i){U.lerp(pU.addScaledVector(T,-pU.dot(T)).normalize(),.6);if(U.lengthSq()<1e-4)U.copy(pU);U.normalize()}pU.copy(U);B.crossVectors(T,U).normalize();f.t=T.clone();f.u=U.clone();f.b=B.clone();f.r=r;
   for(let k=0;k<=KRAD;k++){const a=k/KRAD*Math.PI*2,ca=-Math.cos(a),sa=Math.sin(a),flat=ca>0?1-.16*ca:1,o=(i*(KRAD+1)+k)*3,nx=U.x*ca+B.x*sa,ny=U.y*ca+B.y*sa,nz=U.z*ca+B.z*sa;this.p[o]=f.p.x+nx*r*flat;this.p[o+1]=f.p.y+ny*r*flat;this.p[o+2]=f.p.z+nz*r*flat;this.n[o]=nx;this.n[o+1]=ny;this.n[o+2]=nz}}
  this.g.attributes.position.needsUpdate=this.g.attributes.normal.needsUpdate=true}
 // ventose: istanze condivise da tutti i tentacoli
 suck(IM,n0){if(!this.m.visible||!this.F)return n0;const m=krSM,x=krV(),y=krV(),z=krV(),q=krV();let d=this.r0*.5,len=0;const F=this.F,seg=F[0].p.distanceTo(F[1].p);let acc=0,i=2;
  while(i<KSEG-1&&n0<IM.instanceMatrix.count-2){const f=F[i],r=f.r,step=Math.max(3.4,r*.74);const sg=F[i].p.distanceTo(F[i+1].p);acc+=sg;if(acc<step){i++;continue}acc=0;const sz=r*.3;for(const e of[-1,1]){const a=e*.43;y.copy(f.u).multiplyScalar(Math.cos(a)).addScaledVector(f.b,Math.sin(a)).normalize();q.copy(f.p).addScaledVector(y,r*.86);x.crossVectors(y,f.t).normalize();z.crossVectors(x,y);m.makeBasis(x.multiplyScalar(sz),y.clone().multiplyScalar(sz),z.multiplyScalar(sz));m.setPosition(q);IM.setMatrixAt(n0++,m)}i++}
  return n0}}
const krSM=new THREE.Matrix4();
// percorso libero: si alza da root e ondeggia (a = verso l'alto, si piega verso side), punta arricciata
function krFree(root,side,len,o){const t=KR.t,out=krV(0,1,0).cross(side).normalize(),S=[],p=root.clone(),N=KSMP,h=len/(N-1),A=o.A||.5,w=o.w||.07,ph=o.ph||0,le=o.lean||0,cu=o.curl||0,A2=o.A2==null?A*.6:o.A2;
 for(let i=0;i<N;i++){const s=i/(N-1),a=le*s+A*(.25+s)*Math.sin(s*(o.k||4.2)-t*w+ph)+cu*Math.pow(s,o.cp||3.2),b=A2*s*Math.sin(s*3.1-t*w*.83+ph*1.7),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);S.push([p.x,p.y,p.z,side.x*ca,-sa,side.z*ca]);p.x+=h*(sa*cb*side.x+sb*out.x);p.y+=h*ca*cb;p.z+=h*(sa*cb*side.z+sb*out.z)}return S}
// percorso che arriva ad a→b (un osso, il busto) e ci si avvolge attorno; R = raggio di quello che stringe
function krWrap(root,a,b,R,turns,o){o=o||{};const ax=b.clone().sub(a),H=ax.length();ax.normalize();const c0=a.clone(),rd=root.clone().sub(a);rd.addScaledVector(ax,-rd.dot(ax));if(rd.lengthSq()<1)rd.set(0,0,-1);rd.normalize();if(o.dir)rd.copy(o.dir).addScaledVector(ax,-o.dir.dot(ax)).normalize();const sd=krV().crossVectors(ax,rd).multiplyScalar(o.sg||1),P=[],nm=krV();
 const push=(p,n)=>P.push([p.x,p.y,p.z,n.x,n.y,n.z]);const d0=root.distanceTo(a),lift=o.lift==null?.35:o.lift,m1=root.clone().lerp(a,.33).addScaledVector(o.out||_up,o.out?1:0).add(krV(0,d0*lift,0)).addScaledVector(rd,d0*.12),m2=root.clone().lerp(a,.72).addScaledVector(o.out||_up,o.out?1:0).add(krV(0,d0*lift*.7,0)).addScaledVector(rd,d0*.18);
 const wob=o.wob||0;if(wob){m1.x+=Math.sin(KR.t*.11+(o.ph||0))*wob;m1.z+=Math.cos(KR.t*.09+(o.ph||0))*wob;m2.x+=Math.sin(KR.t*.13+1+(o.ph||0))*wob*.6}
 nm.copy(rd).multiplyScalar(-1);push(root,nm);push(m1,nm);push(m2,nm);const n=Math.ceil(turns*9);for(let i=0;i<=n;i++){const u=i/n,th=-.5+u*turns*Math.PI*2,rr=R*(1.0+(i===0?.5:0));const q=rd.clone().multiplyScalar(Math.cos(th)).addScaledVector(sd,Math.sin(th));push(a.clone().addScaledVector(ax,H*u).addScaledVector(q,rr),q.clone().multiplyScalar(-1))}
 const l=P[P.length-1],q=krV(-l[3],-l[4],-l[5]),e=krV(l[0],l[1],l[2]),tg=sd.clone().multiplyScalar(Math.cos(-.5+turns*6.283)).addScaledVector(rd,-Math.sin(-.5+turns*6.283));push(e.clone().addScaledVector(tg,R*.9).addScaledVector(q,R*.25).addScaledVector(ax,R*.4),q.clone().multiplyScalar(-1));push(e.clone().addScaledVector(tg,R*1.3).addScaledVector(q,R*1.0).addScaledVector(ax,R*.8),q.clone().multiplyScalar(-1));
 return krSpline(P,KSMP)}
function krSpline(P,N){const S=[],n=P.length-1,D=[];const f=(a,b,c,d,u)=>.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u);const M=n*10;for(let i=0;i<=M;i++){const x=i/M*n,k=Math.min(n-1,Math.floor(x)),u=x-k,a=P[Math.max(0,k-1)],b=P[k],c=P[k+1],d=P[Math.min(n,k+2)],o=[];for(let j=0;j<6;j++)o.push(j<3?f(a[j],b[j],c[j],d[j],u):b[j]+(c[j]-b[j])*u);D.push(o)}
 const L=[0];for(let i=1;i<=M;i++)L.push(L[i-1]+Math.hypot(D[i][0]-D[i-1][0],D[i][1]-D[i-1][1],D[i][2]-D[i-1][2]));let j=0;for(let i=0;i<N;i++){const d=i/(N-1)*L[M];while(j<M-1&&L[j+1]<d)j++;const u=(d-L[j])/Math.max(1e-4,L[j+1]-L[j]),a=D[j],b=D[j+1];S.push(a.map((v,q)=>v+(b[q]-v)*Math.max(0,Math.min(1,u))))}return S}
// dal percorso A al percorso B: la base va prima, la punta dopo (come una frusta)
function krBlend(A,B,w){if(w<=0)return A;if(w>=1)return B;return A.map((a,i)=>{const s=i/(A.length-1),u=krE(w*1.6-s*.6);return a.map((v,k)=>v+(B[i][k]-v)*u)})}
// ---------- testa: mantello, arcate, pieghe della pelle, occhi veri ----------
function krHead(){const H=new THREE.Group(),nu=120,nv=96,p=[],uv=[],col=[],ix=[],E=[krV(-.66,-.16,.74).normalize(),krV(.66,-.16,.74).normalize()],d=krV(),c=new THREE.Color(),cD=new THREE.Color(0x7d231f),cM=new THREE.Color(0xc25538),cV=new THREE.Color(0xe7b796),N=(x,y,z)=>Math.sin(x*3.1+y*2.3)*Math.sin(y*4.1-z*2.7)*Math.sin(z*3.3+x*1.9);
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=i/nu*Math.PI*2,b=j/nv*Math.PI;d.set(Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a));let r=1+.05*N(d.x*1.6,d.y*1.6,d.z*1.6)+.022*N(d.x*5,d.y*5,d.z*5)+.012*N(d.x*11,d.y*11,d.z*11);let lid=0;
   for(const e of E){const q=d.distanceTo(e);r+=.3*Math.exp(-q*q/.095);const k=Math.exp(-q*q/.017);r-=.17*k;lid=Math.max(lid,Math.exp(-Math.pow((q-.2)/.055,2)));const by=d.y-e.y-.26,bx=d.distanceTo(krV(e.x,e.y+.26,e.z));r+=.1*Math.exp(-bx*bx/.03)*(1+0*by)}
   r+=.018*lid;const fr=Math.max(0,d.z),fold=Math.sin(d.y*26+Math.sin(d.x*7)*1.2);r+=.014*fold*fr*Math.exp(-d.x*d.x/.1)*krE((.35-d.y)/.5);
   const up=Math.max(0,d.y),dn=Math.max(0,-d.y);let x=d.x*r*(1+.16*up-.2*dn),y=d.y*r*(1+.62*up),z=d.z*r*(1+.1*up-.12*dn)-.34*up*up;p.push(x*215,y*232,z*205);uv.push(i/nu,j/nv);
   c.copy(cD).lerp(cM,.35+.5*N(d.x*3,d.y*3,d.z*3)+.25*fr);c.lerp(cV,.55*lid+.3*krE((-d.y-.35)/.4));col.push(c.r,c.g,c.b);if(i<nu&&j<nv){const k=j*(nu+1)+i,q=k+nu+1;ix.push(k,q,k+1,q,q+1,k+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();{const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*(nu+1),b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
 const m=new THREE.Mesh(g,krSkin().head);m.castShadow=true;H.add(m);KR.hm=m;
 // occhio da polpo: iride d'oro, pupilla orizzontale, velo lucido
 KR.eyeC=document.createElement('canvas');KR.eyeC.width=KR.eyeC.height=512;const t=new THREE.CanvasTexture(KR.eyeC);t.colorSpace=THREE.SRGBColorSpace;KR.eyeT=t;krEye(.5);const C=THREE.MeshPhysicalMaterial||THREE.MeshStandardMaterial,em=new C({map:t,roughness:.08,envMap:window.ENVTEX||null,envMapIntensity:1.1,clearcoat:1,clearcoatRoughness:.03,emissive:0x5a3206,emissiveMap:t,emissiveIntensity:.55});KR.em=em;KR.eyes=[];
 const lidM=krSkin().head;for(const e of E){const o=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(35,40,28),em);b.rotation.y=-Math.PI/2;o.add(b);o.position.set(e.x*215*1.09,e.y*232*1.04,e.z*205*1.06);
  const lg=()=>{const q=new THREE.SphereGeometry(38,30,14,0,Math.PI*2,0,Math.PI*.5),n=q.attributes.position.count,cc=new Float32Array(n*3);for(let i=0;i<n;i++){cc[i*3]=.58;cc[i*3+1]=.22;cc[i*3+2]=.16}q.setAttribute('color',new THREE.BufferAttribute(cc,3));return q};const up=new THREE.Mesh(lg(),lidM),lo=new THREE.Mesh(lg(),lidM);o.add(up,lo);o.userData={up,lo,b};o.scale.setScalar(1.22);H.add(o);KR.eyes.push(o)}
 return H}
function krEye(op){if(KR.eop===op)return;KR.eop=op;const b=KR.eyeC.getContext('2d'),R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(77);b.fillStyle='#2a0d08';b.fillRect(0,0,512,512);b.save();b.translate(256,256);b.scale(.5,1);const q=b.createRadialGradient(0,0,8,0,0,150);q.addColorStop(0,'#ffe07a');q.addColorStop(.45,'#e2961e');q.addColorStop(.85,'#7c3a08');q.addColorStop(1,'#1d0803');b.fillStyle=q;b.beginPath();b.arc(0,0,150,0,7);b.fill();for(let i=0;i<220;i++){const a=R()*6.283,r0=30+R()*30,r1=90+R()*58;b.strokeStyle=R()<.5?'rgba(255,240,170,.28)':'rgba(70,24,0,.35)';b.lineWidth=1+R()*2;b.beginPath();b.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);b.lineTo(Math.cos(a+.05)*r1,Math.sin(a+.05)*r1);b.stroke()}
 b.fillStyle='#050203';b.beginPath();const w=112,h=10+58*op;b.moveTo(-w,-h*.35);b.quadraticCurveTo(0,-h*1.25,w,-h*.35);b.quadraticCurveTo(w+12,0,w,h*.35);b.quadraticCurveTo(0,h*1.0,-w,h*.35);b.quadraticCurveTo(-w-12,0,-w,-h*.35);b.fill();b.restore();KR.eyeT.needsUpdate=true}
function krLook(tg,open,pup){KR.hg.updateMatrixWorld(true);krEye(Math.round(pup*12)/12);const w=krV(),q=krV();for(const e of KR.eyes){e.getWorldPosition(w);q.copy(tg);KR.hg.worldToLocal(q).sub(e.position).normalize();const h=krV(e.position.x*.5,0,170).normalize();q.lerp(h,.45).normalize();e.quaternion.setFromUnitVectors(lgZ,q);e.userData.up.rotation.x=krMix(1.5,-.62,open);e.userData.lo.rotation.x=Math.PI-krMix(1.6,-.5,open)}}
// ---------- buca nel pavimento, acqua, pietre sollevate, gocce ----------
function buildKraken(){if(KR.G)return;const G=KR.G=new THREE.Group();G.visible=false;scene.add(G);const R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(4711),X=KR.X,Z=KR.Z;krSkin();
 KR.main=new Tent(60,.7);KR.limb=[0,1,2,3].map(i=>new Tent(44+i%2*3,.74));KR.dan=[0,1,2,3].map(i=>new Tent([58,50,54,46][i],.8));KR.crp=new Tent(21,.7);KR.spy=[new Tent(54,.8),new Tent(40,.78)];KR.all=[KR.main,...KR.limb,...KR.dan,KR.crp,...KR.spy];
 const sg=new THREE.LatheGeometry([[0,.06],[.42,.02],[.62,.22],[.78,.46],[.98,.44],[1.06,.18],[.94,-.3]].map(a=>new THREE.Vector2(a[0],a[1])),12);KR.sk=new THREE.InstancedMesh(sg,krSkin().suck,820);KR.sk.frustumCulled=false;KR.sk.castShadow=false;KR.sk.count=0;G.add(KR.sk);
 KR.hg=krHead();G.add(KR.hg);
 // bagnato attorno
 const pt=canvasTex(512,512,b=>{b.clearRect(0,0,512,512);const q=b.createRadialGradient(256,256,120,256,256,250);q.addColorStop(0,'rgba(8,16,20,.8)');q.addColorStop(.7,'rgba(8,16,20,.55)');q.addColorStop(1,'rgba(8,16,20,0)');b.fillStyle=q;b.fillRect(0,0,512,512)});KR.wet=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshStandardMaterial({map:pt,transparent:true,roughness:.12,metalness:.1,envMap:window.ENVTEX||null,depthWrite:false}));KR.wet.rotation.x=-Math.PI/2;KR.wet.position.set(X,1.2,-150);G.add(KR.wet);
 // gocce d'acqua
 KR.dm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshStandardMaterial({color:0xd6ecf2,roughness:.05,metalness:.1,transparent:true,opacity:.62,envMap:window.ENVTEX||null,envMapIntensity:1.3}),620);KR.dm.frustumCulled=false;KR.dm.count=0;G.add(KR.dm);KR.dr=[];
 KR.li=new LProxy(0x58d8d0,0,1500,1.2);KR.li.position.set(X,330,-300);G.add(KR.li);KR.l2=new LProxy(0xffb070,0,1700,1.2);KR.l2.position.set(X-420,620,330);G.add(KR.l2);
 // sangue sul ghiaccio sotto la testa
 KR.gb=new THREE.Mesh(new THREE.CircleGeometry(1,30),new THREE.MeshStandardMaterial({map:canvasTex(256,256,b=>{b.clearRect(0,0,256,256);b.fillStyle='rgba(120,6,14,.92)';for(let i=0;i<46;i++){const a=R()*6.283,d=R()*R()*96;b.beginPath();b.ellipse(128+Math.cos(a)*d,128+Math.sin(a)*d,8+R()*30,6+R()*20,R()*3,0,7);b.fill()}}),transparent:true,depthWrite:false,roughness:.15,envMap:window.ENVTEX||null}));KR.gb.rotation.x=-Math.PI/2+.1;KR.gb.position.set(296,264,-376);KR.gb.renderOrder=2;KR.gb.visible=false;G.add(KR.gb);
 // cartellino e monconi
 KR.tag=new THREE.Mesh(new THREE.PlaneGeometry(128,84),new THREE.MeshStandardMaterial({map:canvasTex(384,252,b=>{b.fillStyle='#f4ead0';b.fillRect(0,0,384,252);b.strokeStyle='#b3262b';b.lineWidth=8;b.strokeRect(8,8,368,236);b.fillStyle='#b3262b';b.textAlign='center';b.font='italic 700 46px Georgia';b.fillText('Pescato del giorno',192,78);b.fillStyle='#111';b.font='800 88px Arial';b.fillText('3 €/kg',192,184)}),roughness:.9,side:THREE.DoubleSide}));KR.tag.visible=false;G.add(KR.tag);
 KR.fm=new THREE.MeshStandardMaterial({color:0x7a0b14,roughness:.2,metalness:.05,envMap:window.ENVTEX||null,envMapIntensity:.8});KR.bm=new THREE.MeshStandardMaterial({color:0xefe2cc,roughness:.45});KR.st=[];KR.sc=[KR.hg,KR.wet,KR.dm,KR.tag,KR.gb,KR.li,KR.l2]}
// moncone: carne bagnata con l'osso che spunta e qualche brandello
function krStump(par,at,dir,r){const g=new THREE.Group(),R=Math.random,s=new THREE.IcosahedronGeometry(r,2),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.2*Math.sin(x*.7+y*.9)*Math.cos(z*.8);p.setXYZ(i,x*k,y*k*.6,z*k)}s.computeVertexNormals();g.add(new THREE.Mesh(s,KR.fm));const b=new THREE.Mesh(new THREE.CylinderGeometry(r*.24,r*.3,r*1.1,9),KR.bm);b.position.y=r*.55;g.add(b);
 for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(r*.16,r*(.7+R()*.9),5),KR.fm);const a=i/5*6.28;c.position.set(Math.cos(a)*r*.6,r*.3,Math.sin(a)*r*.6);c.rotation.set(Math.sin(a)*.6+(R()-.5),0,-Math.cos(a)*.6);g.add(c)}g.quaternion.setFromUnitVectors(krV(0,1,0),dir.clone().normalize());g.position.copy(at);par.add(g);KR.st.push(g)}
function krDrop(x,y,z,n,sp,up,r){for(let i=0;i<n&&KR.dr.length<620;i++){const a=Math.random()*6.283,s=Math.random()*sp;KR.dr.push({x:x+(Math.random()-.5)*60,y,z:z+(Math.random()-.5)*60,vx:Math.cos(a)*s,vy:up*(.35+Math.random()*.75),vz:Math.sin(a)*s,r:(r||4)*(.4+Math.random()*Math.random()*1.6)})}}
function krMist(x,y,z,n,w){for(let i=0;i<n;i++)fx.push({x:x+(Math.random()-.5)*w,y:GROUND-y-Math.random()*80,z:z+(Math.random()-.5)*w*.6,vx:(Math.random()-.5)*7,vy:-2-Math.random()*7,vz:(Math.random()-.5)*4,l:50+Math.random()*30,L:50+Math.random()*30,c:'#b9cfd4',r:26+Math.random()*36,g:-.01,smoke:1,drag:.94,grow:1})}
// verso del kraken: gorgoglio profondo + soffio
function krRoar(d,f0,vol){vol=vol==null?1:vol;if(typeof ac==='undefined'||!ac||ac.state!=='running')return;try{const t=ac.currentTime,out=window.__out||ac.destination,g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.linearRampToValueAtTime(900,t+d*.35);lp.frequency.linearRampToValueAtTime(220,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5*vol,t+.12);g.gain.setValueAtTime(.45*vol,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);lp.connect(g);g.connect(out);
 for(const k of[1,1.51,.5]){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f0*k*.8,t);o.frequency.linearRampToValueAtTime(f0*k*1.25,t+d*.3);o.frequency.linearRampToValueAtTime(f0*k*.55,t+d);l.frequency.value=17+k*6;lg.gain.value=f0*k*.22;l.connect(lg);lg.connect(o.frequency);o.connect(lp);o.start(t);l.start(t);o.stop(t+d);l.stop(t+d)}
 const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*.35;n.buffer=b;n.connect(lp);n.start(t)}catch(e){}}
function krakenClean(){const M=MERC;if(M.counter&&KR.c0){M.counter.position.copy(KR.c0.p);M.counter.rotation.copy(KR.c0.r);M.counter.visible=true;KR.c0=null}if(!KR.G)return;KR.on=0;KR.G.visible=false;for(const o of KR.sc)o.visible=false;KR.pc=null;KR.dr.length=0;KR.red=0;KR.wet.material.color.set(0xffffff);for(const s of KR.st)if(s.parent)s.parent.remove(s);KR.st=[];for(const t of KR.all)t.m.visible=false}
// chi può usarla: dopo il K.O. in Pescheria, sulla piazza (non nel vicolo sfondato)
const krakenReady=()=>curArena==='mercato'&&!(typeof PASS!=='undefined'&&PASS.zone);
// ---------- sceneggiatura ----------
const KT={hit:16,wall:26,crp:58,burst:104,eye:166,str:190,tear:238,sink:272,kil:306,ice:334,end:440};
function fKraken(T,k,v,f){const X=KR.X,Z=KR.Z,Q=KT,J=()=>Math.random()-.5,M=MERC;
 if(T===1){buildKraken();krakenClean();KR.on=1;KR.G.visible=true;KR.hg.visible=false;KR.c0=M.counter?{p:M.counter.position.clone(),r:M.counter.rotation.clone()}:null;for(const c of[k,v]){c.m=null;c.fclip=null;c.y=0;c.vx=c.vy=0;c.pitchO=0;ikOff(c)}
  v.x=X-10;setZ(v,-10);v.yawO=v.yawX=.25;v.fpose=DAZE();v.fk=1;k.x=X+30;setZ(k,205);k.yawO=k.yawX=Math.PI;CUT(X+10,285,1.12,{yaw:.66,pitch:.06,fov:30,tz:40,dol:.0009})}
 // 1) calcio al petto: vola all'indietro contro il bancone
 if(T<26){const g=Math.min(33,T*1.25);k.fclip={c:'spartan',f:g,fp:Math.max(0,g-1.25),b:T<2?1:3};k.fpose=null;k.yawX=k.yawO=Math.PI}
 if(T===Q.hit){sfx('calcio');sfx('colpone');sfx('ossa');shake=22;stop=5;goreSet(v,.12);camKick={t:12,x:X,a:.05}}
 if(T>=Q.hit&&T<Q.wall){const e=(T-Q.hit)/(Q.wall-Q.hit);setZ(v,krMix(-10,-112,Math.pow(e,.8)));v.y=-26*Math.sin(e*Math.PI);v.fpose=P({h:600,t:-16-10*e,hd:26,tw:0,n:[260,-120],f:[240,-90],nl:[260,30,0],fl:[330,20,0]});v.fk=.55}
 if(T===Q.wall){v.y=0;sfx('schianto');sfx('legno');shake=26;stop=4;iceBurst(X-10,GROUND-230,60);KR.cb=T;
  v.fpose=P({h:520,t:-30,hd:-18,tw:0,n:[-40,120],f:[-60,130],nl:[250,30,0],fl:[330,24,0]});v.fk=.4;CUT(X+6,235,1.35,{yaw:.3,pitch:.05,fov:30,tz:-100,dol:.0008})}
 if(T>=Q.wall&&T<Q.burst){// steso all'indietro sul bancone, le mani sul ghiaccio
  setZ(v,-112);const b=krK(T,Q.wall,Q.wall+10);ikSet(v,'R',b,()=>krV(X-140,216,-205),krV(-.6,-.5,.8));ikSet(v,'L',b,()=>krV(X+118,216,-205),krV(.6,-.5,.8));v.fpose.hd=-14+8*Math.sin(T*.12)+(T>Q.crp+22?22*krK(T,Q.crp+22,Q.crp+30):0);v.fpose.tw=T>Q.crp+22?-40*krK(T,Q.crp+22,Q.crp+30):0}
 if(T===26){k.fclip=null;k.fpose=P({h:580,t:4,hd:4,tw:10,n:[180,20],f:[140,40],...LEG(-160,170)});k.fk=.2;k.x=X-520;setZ(k,190);k.yawO=k.yawX=2}
 // 2) il ghiaccio trema, l'acqua sale tra le pietre
 if(T>=42&&T<Q.burst){const u=(T-42)/(Q.burst-42);shake=Math.max(shake,1.5+7*u*u);if(T%Math.max(3,Math.round(11-8*u))===0)iceBurst(X+J()*460,GROUND-235,3+Math.round(6*u));if(T%7===0)krDrop(X+J()*420,230,-190+J()*60,3,2,6,2.4);if(T===44||T===70||T===92){sfx('boato')}}
 if(T===46)krRoar(2.2,34);
 if(T===Q.crp){k.x=X-800;const h=headW(v);CUT(h.x+26,h.y-24,2.55,{yaw:-.28,pitch:.03,fov:27,tz:-150,dol:.0011});sfx('squish')}
 if(T===Q.crp+24)sfx('squish');if(T===Q.crp+36){sfx('urlo');goreSet(v,.16)}
 // 3) si alza da dietro il bancone
 if(T===Q.burst){ikOff(v);v.yawX=null;v.yawO=0;KR.hg.visible=true;sfx('esplosione');sfx('schianto');sfx('lamiera');krRoar(3.4,46);shake=80;flash=Math.max(flash,.35);slowN=2;stop=4;krDrop(X,300,Z+60,260,15,36,7);krMist(X,250,Z+110,30,620);iceBurst(X,GROUND-260,150);iceBurst(300,GROUND-260,24);iceBurst(1500,GROUND-260,24);
  k.fpose=P({h:540,t:-16,hd:-6,tw:-30,x:-20,n:[230,-230],f:[250,-190],nl:[-260,10,0],fl:[300,20,0]});k.fk=.4;k.x=X-330;setZ(k,190);k.yawO=k.yawX=2.5;CUT(X+10,430,.74,{yaw:.1,pitch:-.03,fov:34,tz:-260,free:1,dol:.0007})}
 if(T===Q.burst+12)slowN=1;
 if(T>Q.burst&&T<Q.burst+60){if(T%3===0)krDrop(X+J()*420,330+Math.random()*260,Z+J()*160,7,6,7,4.5);if(T%9===0)krMist(X+J()*360,260,Z+130,3,300);shake=Math.max(shake,16*(1-(T-Q.burst)/60))}
 if(T===Q.burst+34){CUT(X+40,470,.86,{yaw:-.26,pitch:-.05,fov:36,tz:-330,free:1,dol:.0009});k.x=X-430;setZ(k,250);sfx('urlolungo')}
 // 4) l'occhio
 if(T===Q.eye){const e=KR.eyes[0].getWorldPosition(krV());CUT(e.x+34,e.y+6,3.0,{yaw:-.12,pitch:.02,fov:26,tz:e.z,free:1,dol:.0012});sfx('drone');krRoar(1.6,30)}
 // 5) lo stira per braccia e gambe
 if(T===Q.str){CUT(X,590,.7,{yaw:.05,pitch:-.04,fov:33,tz:-330,free:1,dol:.0014});sfx('stoffa');sfx('urlo')}if(T===Q.str+20){sfx('ossa');goreSet(v,.3)}if(T===Q.str+30){sfx('urlolungo');sfx('ossa');CUT(X+4,800,1.8,{yaw:-.16,pitch:.02,fov:28,tz:-290,free:1,dol:.0016})}
 if(T>Q.str+16&&T<Q.tear){shake=Math.max(shake,2+7*krK(T,Q.str+16,Q.tear));if(T%3===0)for(const n of['uR','uL','tR','tL']){const p=bw(v,n);gushAt([p.x,GROUND-p.y],2,4,0)}}
 if(T===Q.tear-7)CUT(X,590,.7,{yaw:.1,pitch:-.04,fov:33,tz:-330,free:1});
 if(T===Q.tear){pose3D(v);holdFrame();krLegs(v);v.rig.G.updateMatrixWorld(true);const B=n=>V3(bonePos(v,n)),sp=B('spine'),mk=(part,c)=>{const p=spawn(v,{c:[c.x,c.y,c.z],part,held:1});p.c0=c.clone();return p};
  KR.pc={t:mk(0,sp),h:mk(5,sp),R:mk(1,B('uR')),L:mk(2,B('uL')),r:mk(3,B('tR')),l:mk(4,B('tL')),neck:B('neck').sub(sp),head:B('head').sub(sp),ix:n=>v.rig.bones.indexOf(v.rig.B[n])};
  const P0=KR.pc.t.it.P;for(const[n,ky,r]of[['uR','R',17],['uL','L',17],['tR','r',25],['tL','l',25]]){const at=B(n),far=B({uR:'lR',uL:'lL',tR:'sR',tL:'sL'}[n]).sub(at).normalize(),q=KR.pc[ky];krStump(P0,at.clone().sub(sp).addScaledVector(far,6),far,r);krStump(q.it.P,far.clone().multiplyScalar(10),far.clone().multiplyScalar(-1),r*.92);q.far=far;gushAt([at.x,GROUND-at.y],46,20,far.x*5);bones([at.x,GROUND-at.y],7)}
  v.gone=true;stop=10;slowN=3;shake=60;flash=Math.max(flash,.3);sfx('rip');sfx('taglio');sfx('ossa');sfx('sangue');sfx('squish');krRoar(2.6,52);goreSet(k,.12);
  for(let i=0;i<220;i++){const a=Math.random()*6.283,s=3+Math.random()*19;fx.push({x:sp.x+J()*90,y:GROUND-sp.y+J()*150,z:-290+J()*70,vx:Math.cos(a)*s,vy:Math.sin(a)*s-7,vz:J()*13,l:80+Math.random()*50,c:Math.random()<.35?'#5e070d':'#a80e1a',r:1.6+Math.random()*4.6,g:.5,blood:1,stain:1})}}
 if(T===Q.tear+9)slowN=1;
 if(T>Q.tear&&T<Q.sink+14&&KR.pc){if(T%2===0)for(const n of['R','L','r','l']){const p=KR.pc[n].it.P.position,o=KR.pc.t.it.P.position;gushAt([p.x,GROUND-p.y],3,5,0);gushAt([o.x+J()*50,GROUND-o.y+(n==='r'||n==='l'?70:-40)],2,8,J()*3)}if(T===Q.tear+14){decals.push({x:X-90,z:-60,r:0,R:150,c:'#7a0711',slow:1},{x:X+190,z:-40,r:0,R:110,c:'#7a0711',slow:1},{x:X+20,z:60,r:0,R:80,c:'#7a0711',slow:1})}}
 // 6) torna giù con i pezzi, l'acqua diventa rossa
 if(T===Q.sink){CUT(X,380,.84,{yaw:-.2,pitch:.06,fov:33,tz:-330,free:1,dol:.0008});sfx('sangue');krRoar(2,30)}if(T>Q.sink)KR.red=krK(T,Q.sink,Q.sink+22);if(T===Q.sink+16){krDrop(X,290,Z+30,130,10,24,6);krMist(X,240,Z+90,12,420);iceBurst(X,GROUND-250,60);sfx('tonfo');shake=30}
 if(T>Q.sink+16&&T<Q.kil&&T%5===0)krDrop(X+J()*300,285,Z+J()*80,3,2,6,3.4);
 // 7) il vincitore
 if(T===Q.kil){k.x=X-330;setZ(k,60);k.yawX=null;k.yawO=.55;k.fpose=P({h:590,t:0,hd:4,tw:6,n:[60,320],f:[20,330],nl:[-90,0,0],fl:[110,0,0]});k.fk=1;k.y=0;goreSet(k,.22);const h=headW(k);CUT(X-318,455,2.3,{yaw:.22,pitch:.03,fov:28,tz:60,dol:.0008})}
 if(T===Q.kil+4)sottot('«Pisci friscu!»',62);
 // 8) la testa sul ghiaccio
 if(T===Q.ice){sottot('',0);KR.hg.visible=false;KR.tag.visible=true;KR.tag.position.set(424,292,-330);KR.tag.rotation.set(-.12,-.22,.05);CUT(318,318,2.25,{yaw:.1,pitch:.1,fov:28,tz:-380,free:1,dol:.0007});sfx('squish')}
 if(T===Q.ice+26){sfx('squish');sfx('thud');krDrop(300,262,-370,10,3,5,2);shake=5;for(let i=0;i<44;i++){const a=Math.random()*6.283,s2=1+Math.random()*4;fx.push({x:296+Math.cos(a)*26,y:GROUND-258,z:-380+Math.sin(a)*24,vx:Math.cos(a)*s2,vy:-1-Math.random()*4,vz:Math.sin(a)*s2,l:60,c:'#8e0c17',r:1.4+Math.random()*2.6,g:.4,blood:1})}}if(T===Q.ice+48||T===Q.ice+58)sfx('squish');
 if(T===Q.ice+50)say('ACCOPPALO',420);
 if(T===Q.end){k.yawO=k.yawX=null;setZ(k,0);k.x=X-330;KR.on=2;endWin(k)}}
// gambe tirate: bersagli delle caviglie
function krLegs(v){if(!KR.lgW||v.gone)return;for(const sd of'RL')xrLeg(v.rig,sd,KR.lgT[sd],KR.lgW,krV(sd==='R'?-.2:.2,.1,1).normalize())}
// ---------- a ogni disegno: posizioni continue (il tempo della scena avanza anche tra un passo e l'altro) ----------
function krDraw(){const on=KR.on&&curArena==='mercato'&&(state==='fatality');if(!KR.G){if(curArena==='mercato'&&!KR.wu&&!window.__noSpia){KR.wu=1;setTimeout(()=>{try{buildKraken();KR.G.visible=true;for(const t of KR.all)t.m.visible=true;for(const o of KR.sc)o.visible=true;if(renderer.compileAsync)renderer.compileAsync(KR.G,cam3,scene).catch(()=>{});krakenClean()}catch(e){console.warn('kraken',e)}},30)}return}
 if(!on||fatKind!=='kraken'){if(KR.on&&state!=='fatality')krakenClean();krSpia();return}for(const o of KR.sc)if(o!==KR.hg&&o!==KR.tag&&o!==KR.gb&&o!==KR.wet)o.visible=true;const v=victim,k=killer,Q=KT,X=KR.X,Z=KR.Z,t=KR.t=Math.max(1,fatT+Math.min(.99,fatAcc)),dt=Math.max(0,Math.min(3,t-(KR.lt||t)));KR.lt=t;const M=MERC,b=t-Q.burst;
 KR.lgW=0;if(t>=Q.ice&&M.sw)M.sw.visible=false;
 // bancone: trema, sobbalza quando il kraken si alza dietro e resta un po' storto
 if(M.counter&&KR.c0){const c=M.counter,p=KR.c0.p,tr=t>42&&b<0?(t-42)/60:0,wh=t>=Q.wall&&t<Q.wall+20?Math.exp(-(t-Q.wall)/5):0,dn=t>Q.sink+14?Math.exp(-(t-Q.sink-14)/7)*Math.sin((t-Q.sink)*.9):0;if(b<0){c.position.set(p.x+Math.sin(t*2.3)*2.2*tr,p.y+Math.abs(Math.sin(t*3.1))*5*tr*tr,p.z-10*wh);c.rotation.set(-.05*wh,KR.c0.r.y,0)}else{const e=krK(b,0,7),h=Math.exp(-b/9);c.position.set(p.x+8*e,p.y+46*Math.abs(Math.sin(b*.34))*h+6*Math.abs(dn),p.z+34*e);c.rotation.set(.035*e+.12*h*Math.sin(b*.5),KR.c0.r.y+.05*e,-.03*e+.09*h*Math.sin(b*.42)+.02*dn)}}
 // acqua che cola dal bancone sul pavimento; poi si tinge di rosso
 {const a=krK(t,50,Q.burst)*.3+krK(t,Q.burst,Q.burst+30)*.7;KR.wet.visible=a>.01;KR.wet.scale.set(Math.max(1,560*a),Math.max(1,330*a),1);KR.wet.material.color.setRGB(1+1.5*KR.red,1-.7*KR.red,1-.75*KR.red)}
 // testa: esce, respira, si immerge
 const hr=krK(t,Q.burst+2,Q.burst+32)*(1-krK(t,Q.sink+4,Q.sink+26));KR.hg.position.set(X+Math.sin(t*.045)*16,krMix(-420,372,hr)+Math.sin(t*.09)*7,Z);KR.hg.rotation.set(.1+.05*Math.sin(t*.06),Math.sin(t*.037)*.12,Math.sin(t*.05)*.05);const br=Math.sin(t*.11);KR.hm.scale.set(1+.018*br,1-.012*br,1+.02*br);KR.hg.scale.setScalar(.9);
 const pup=t<Q.eye?.75:t<Q.str?krMix(.95,.12,krK(t,Q.eye+7,Q.eye+15)):.35,bl=t>Q.eye-1&&t<Q.str?krK(t,Q.eye,Q.eye+6):Math.abs(((t+20)%70)-35)>33?.25:1;
 KR.li.intensity=b>0?1.7*krK(b,0,8)*(1-.8*krK(t,Q.sink+10,Q.sink+30)):0;KR.li.color.setHex(KR.red>.3?0xd04838:0x58d8d0);KR.l2.intensity=b>0&&t<Q.kil?1.5:0;
 // dove si trova la vittima: sollevata, scossa, stirata al centro
 let hip=null;if(!v.gone&&b>=0){const up=krK(t,Q.burst,Q.burst+30),st=krK(t,Q.str-6,Q.str+8),sw=(1-st)*up;const hx=X+(250*krK(t,Q.burst+16,Q.burst+40)+Math.sin(b*.1)*60)*sw,hy=krMix(250,krMix(600,735,st),up)+Math.sin(b*.17)*46*sw,hz=krMix(-112,-296,up)+Math.cos(b*.1)*30*sw;v.x=hx;v.y=-(hy-250);setZ(v,hz);v.vy=0;v.yawO=0;v.pitchO=-.12*up+.1*Math.sin(b*.13)*sw;const tr=Math.sin(t*1.7)*krK(t,Q.str+14,Q.tear)*7;
  v.fpose=P({h:640,t:-8+10*Math.sin(b*.4)*sw,hd:-22+14*Math.sin(b*.33)-tr,tw:0,n:[200+120*Math.sin(b*.5)*sw,-160],f:[190-120*Math.sin(b*.45)*sw,-150],nl:[160+180*Math.sin(b*.42)*sw,20,0],fl:[60-180*Math.sin(b*.42)*sw,20,0]});v.fk=1;v.rx=null;
  pose3D(v);if(st>0){const ex=krK(t,Q.str+10,Q.tear)*26+tr,sR=bw(v,'uR'),sL=bw(v,'uL'),hR=bw(v,'tR'),hL=bw(v,'tL');ikSet(v,'R',st,()=>krV(sR.x-(230+ex),sR.y+96+tr,hz+26),krV(-.2,-1,-.2));ikSet(v,'L',st,()=>krV(sL.x+230+ex,sL.y+104-tr,hz+26),krV(.2,-1,-.2));KR.lgT={R:krV(hR.x-150-ex,hR.y-205-ex*.6,hz+20),L:krV(hL.x+150+ex,hL.y-200-ex*.6,hz+20)};KR.lgW=st;holdFrame();krLegs(v)}else holdFrame();v.rig.G.updateMatrixWorld(true)}
 // pezzi tenuti dai tentacoli
 const pc=KR.pc,bone=n=>{if(!pc)return bw(v,n);const q={uR:'R',lR:'R',wR:'R',uL:'L',lL:'L',wL:'L',tR:'r',sR:'r',fR:'r',tL:'l',sL:'l',fL:'l'}[n]||'t',r=pc[q].it.r,i=pc.ix(n);return r.bones[i].getWorldPosition(krV())};
 if(pc){const u=t-Q.tear,a=1-Math.exp(-u*.16),dn=krK(t,Q.sink-6,Q.sink+18);for(const[q,dx,dy,rz]of[['R',-210,70,.5],['L',215,95,-.5],['r',-165,-110,-.35],['l',170,-95,.35]]){const p=pc[q],o=p.it.P;o.position.copy(p.c0).add(krV((dx+Math.sin(t*.12+dx)*26)*a*(1-.55*dn),(dy+Math.cos(t*.1+dy)*22)*a-dn*900,(Math.sin(t*.09+dx)*24)*a-dn*285));o.rotation.set(0,Math.sin(t*.07+dy)*.2*a,rz*a+Math.sin(t*.13+dx)*.12*a);o.visible=t<Q.kil}
  const c=pc.t.c0,ty=c.y+Math.sin(t*.14)*16*a-40*a-dn*900;for(const q of[pc.t,pc.h]){q.it.P.position.set(c.x+Math.sin(t*.11)*20*a,ty,c.z-dn*285);q.it.P.rotation.set(.18*a,Math.sin(t*.08)*.25*a,Math.sin(t*.1)*.14*a);q.it.P.visible=t<Q.kil}}
 // ---- tentacoli ----
 for(const T of KR.all)T.m.visible=false;const sinkA=krK(t,Q.sink,Q.sink+24);
 if(b>0&&t<Q.kil){const rise=krK(t,Q.burst,Q.burst+20),low=-1300*(1-rise)-1250*sinkA;
  // danzatori: frustano l'aria ai lati
  [[-1,.35,1120,.62,0],[1,.35,1040,.6,2],[-1,-.5,1180,.35,4],[1,-.55,1100,.32,5.4]].forEach(([sx,sz,len,le,ph],i)=>{const sd=krV(sx,0,sz).normalize();KR.dan[i].set(krFree(krV(X+sx*(i<2?330:215),low,Z+(i<2?25:-70)+sz*40),sd,len,{A:.42,w:.085+.01*i,ph,lean:le,curl:2.2+.5*Math.sin(t*.05+ph),k:4+i*.3}))});
  // principale: afferra la vita e solleva
  const wp=pc?pc.t.it.P.position.clone().add(krV(0,-26,0)):bw(v,'hips').add(krV(0,34,0)),ra=krV(X+215,low*.4-40,Z+70);const A=krFree(krV(X+215,low,Z+70),krV(-.6,0,.5).normalize(),1150,{A:.35,w:.1,ph:1,lean:.3,curl:1.4});
  KR.main.set(krBlend(A,krWrap(ra,wp.clone().add(krV(0,-22,0)),wp.clone().add(krV(0,46,0)),66,1.7,{lift:.1,wob:30,dir:krV(.35,0,-1)}),krK(t,Q.burst,Q.burst+6)));
  // quattro per braccia e gambe
  const D=[['lR','wR',-1,.2,0,31],['lL','wL',1,.2,1.2,31],['sR','fR',-1,.7,2.1,37],['sL','fL',1,.7,3.3,37]];D.forEach(([a,c,sx,sz,ph,R],i)=>{const g=krK(t,Q.str-10+i*2,Q.str+6+i*2),rt=krV(X+sx*(300-24*(i>1)),low*.6-30,Z+60+sz*30),F=krFree(krV(rt.x,low,rt.z),krV(sx,0,.1+.25*(i>1)).normalize(),[960,900,760,820][i],{A:.5,w:.095+.012*i,ph:ph*1.7+1,lean:[.5,.72,.95,.85][i],curl:[2.6,-1.8,3,-2.2][i]});if(g<=0){KR.limb[i].set(F);return}const p=bone(a),q=bone(c),ax=q.clone().sub(p);const p1=p.clone().addScaledVector(ax,.3),p2=p.clone().addScaledVector(ax,.98);KR.limb[i].set(krBlend(F,krWrap(rt,p2,p1,R,1.8,{lift:i<2?.1:.06,wob:26,ph,out:krV(sx*(i<2?120:95),0,0),dir:krV(sx,i<2?.1:-.4,-.35),sg:sx}),g))})}
 // tentacolino: striscia sulla spalla prima; alla fine posa la testa sul ghiaccio
 if(t>=Q.crp-8&&b<2&&!v.gone){const u=krK(t,Q.crp-8,Q.crp+26),nk=bw(v,'neck'),sh=bw(v,'uL'),hd=headW(v),g=krK(t,Q.crp+30,Q.crp+40);const slide=(1-u)*150,rt=krV(X+215,-60,-560),P1=[[rt.x,rt.y,rt.z,0,0,1],[X+205,330,-520,-.3,-.4,.6],[X+180,352,-400,-.6,-.8,0],[X+150,318,-300,-.7,-.7,0],[sh.x+74,sh.y+64-slide*.35,sh.z-78,-.6,-.8,0],[sh.x+18,sh.y+30-slide*.5,sh.z-8,0,-1,0],[sh.x-22,sh.y+10-slide*.8,sh.z+40-slide*.4,.1,-.5,-.9],[nk.x+22-3*Math.sin(t*.3),nk.y+34*u-slide,nk.z+54-slide*.5,-.1,0,-1],[hd.x+30,hd.y-22+14*Math.sin(t*.21)-slide,hd.z+44-slide*.6,-.3,0,-1]];
  const A=krSpline(P1,KSMP);KR.crp.r0=21;KR.crp.set(g>0?krBlend(A,krWrap(krV(X+205,300,-470),nk.clone().add(krV(0,-14,0)),nk.clone().add(krV(0,16,0)),31,1.6,{lift:.25,dir:krV(.8,0,-.6)}),g):A)}
 if(t>=Q.ice&&pc){const u=t-Q.ice,dw=krK(u,2,26),gx=296,gz=-388,gy=226,off=pc.neck,hp=pc.h.it.P,ta=u>46&&u<66?Math.max(0,Math.sin((u-46)/10*Math.PI)):0,nod=u>26?Math.exp(-(u-26)/7)*Math.sin((u-26)*.8)*.09:0;hp.visible=true;hp.rotation.set(.04+nod,.12,krMix(-.35,.07,dw)+nod);const o=off.clone().applyQuaternion(hp.quaternion);hp.position.set(gx,gy+230*(1-dw),gz).sub(o);hp.updateMatrixWorld(true);KR.gb.visible=u>24;KR.gb.scale.setScalar(22+18*krK(u,24,60));
  const hd=pc.head.clone().applyQuaternion(hp.quaternion).add(hp.position),c=hd.clone().add(krV(0,30,0)),rel=krK(u,30,44),bye=krK(u,68,96),rt=krV(120,-200*bye,-560);
  const W=krWrap(rt,c.clone().add(krV(0,-26,0)),c.clone().add(krV(0,12,0)),44,1.15,{lift:.55,dir:krV(-.7,0,-.7)}),tp=c.clone().add(krV(-6,46+34*(1-ta),10)),P2=[[rt.x,rt.y,rt.z,1,0,0],[150,330-300*bye,-560,1,-.2,0],[205,430-420*bye,-500,.6,-.8,0],[tp.x-34-150*bye,tp.y+46-380*bye,tp.z-40-90*bye,.2,-1,0],[tp.x-170*bye,tp.y-430*bye,tp.z-120*bye,0,-1,.1],[tp.x+26-190*bye,tp.y-6-440*bye,tp.z+22-130*bye,0,-1,-.2]];
  KR.crp.r0=27;KR.crp.set(krBlend(W,krSpline(P2,KSMP),rel));if(bye>=1)KR.crp.m.visible=false}
 let n=0;for(const T of KR.all)n=T.suck(KR.sk,n);KR.sk.count=n;KR.sk.instanceMatrix.needsUpdate=true;
 krLook(pc||v.gone||t<Q.str?t<Q.eye||t>=Q.str?krV(X,520,260):cam3.position:bw(v,'spine'),bl,pup);
 // gocce
 {const o=KR.dr;let i=0,m=krSM,q=krDQ,s=krV(),p=krV(),d=krV();for(const e of o){e.vy-=.62*dt*1.4;e.x+=e.vx*dt*1.2;e.y+=e.vy*dt*1.2;e.z+=e.vz*dt*1.2;const sp=Math.hypot(e.vx,e.vy,e.vz);d.set(e.vx,e.vy,e.vz).normalize();q.setFromUnitVectors(_Y,d);s.set(e.r,e.r+sp*.5,e.r);m.compose(p.set(e.x,e.y,e.z),q,s);if(i<620)KR.dm.setMatrixAt(i++,m)}KR.dr=o.filter(e=>e.y>0||e.vy>0);KR.dm.count=i;KR.dm.instanceMatrix.needsUpdate=true}}
// ---------- durante l'incontro: dietro i banconi c'è qualcosa. Ogni 8-16 secondi un tentacolo (a volte due) si alza, tasta il bancone e si ritira ----------
const KSX=[300,900,1500];
function krSpia(){const S=KR.s||(KR.s={t0:tick+300,n:0,k:0});if(tick<S.lt)S.t0=tick+260;S.lt=tick;const ok=KR.G&&curArena==='mercato'&&!(typeof PASS!=='undefined'&&(PASS.zone||PASS.on))&&(state==='fight'||state==='roundEnd'||state==='intro'||state==='finish')&&!window.__noSpia;
 if(!ok){if(KR.G&&KR.G.visible&&!KR.on){KR.G.visible=false}S.a=null;return}const R=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(S.n*7919+tick%997+31);
 if(!S.a&&tick>=S.t0){S.n++;const near=[0,1,2].sort((a,b)=>Math.abs(KSX[a]-cam.x)-Math.abs(KSX[b]-cam.x));const i=near[R()<.72?0:1];S.a={t:tick,k:Math.floor(R()*3),x:KSX[i]+(R()-.5)*140,sd:R()<.5?-1:1,L:210+Math.floor(R()*110),h:.8+R()*.35};for(const o of KR.sc)o.visible=false;if(typeof krRoar==='function')krRoar(1.6,28,.16)}
 if(!S.a){if(KR.G.visible)KR.G.visible=false;return}
 const a=S.a,u=tick-a.t;if(u>a.L){S.a=null;S.t0=tick+600+Math.floor(R()*720);KR.G.visible=false;return}KR.G.visible=true;KR.t=u*.62;for(const T of KR.all)T.m.visible=false;const up=krK(u,0,46)*(1-krK(u,a.L-44,a.L)),z=-590;
 if(a.k===0){// si alza dietro il bancone e ondeggia
  KR.spy[0].set(krFree(krV(a.x,-760*(1-up)-30,z),krV(a.sd,0,.25).normalize(),820*a.h,{A:.42,w:.075,ph:a.x,lean:.25,curl:2.3+.5*Math.sin(u*.03),k:4.1}))}
 else if(a.k===1){// scavalca il bancone e tasta il ghiaccio
  const o=up,x=a.x,s=a.sd,q=Math.sin(u*.09)*22,tp=Math.max(0,Math.sin(u*.13))*26,P=[[x,-500*(1-o)-40,z,0,0,1],[x,krMix(-300,255,o),z+6,0,-.1,1],[x+s*12,krMix(-160,392,o),-520,0,-.7,.7],[x+s*34+q*.3,krMix(-90,372,o),-440,0,-1,.2],[x+s*70+q*.6,krMix(-60,300+tp*.4,o),krMix(-520,-372,o),0,-1,0],[x+s*120+q,krMix(-60,280+tp,o),krMix(-540,-340,o),0,-1,-.1],[x+s*158+q,krMix(-60,304+tp*1.3,o),krMix(-540,-350,o),-s*.6,-.6,-.2]];KR.spy[0].r0=46;KR.spy[0].set(krSpline(P,KSMP))}
 else{// due insieme, uno grande e uno piccolo
  KR.spy[0].set(krFree(krV(a.x-90,-760*(1-up)-30,z),krV(-1,0,.2).normalize(),760*a.h,{A:.4,w:.07,ph:1,lean:.3,curl:2.5,k:4}));const up2=krK(u,16,66)*(1-krK(u,a.L-62,a.L-14));KR.spy[1].set(krFree(krV(a.x+110,-620*(1-up2)-30,z+10),krV(1,0,.3).normalize(),600*a.h,{A:.5,w:.095,ph:3,lean:.2,curl:-2.4,k:4.4}))}
 if(u<40&&u%6===0)krDropFx(a.x,300,-470);if(u===44)iceBurst(a.x,GROUND-262,7);
 let n=0;for(const T of KR.spy)n=T.suck(KR.sk,n);KR.sk.count=n;KR.sk.instanceMatrix.needsUpdate=true;KR.sk.visible=true}
function krDropFx(x,y,z){for(let i=0;i<3;i++)fx.push({x:x+(Math.random()-.5)*120,y:GROUND-y,z,vx:(Math.random()-.5)*3,vy:-3-Math.random()*4,vz:Math.random()*2,l:36,L:36,c:'#cfe6ee',r:1.6+Math.random()*2.2,g:.4,chunk:1})}
const krDQ=new THREE.Quaternion();
if(typeof FATF_EXTRA!=='undefined'){FATF_EXTRA.kraken=fKraken;FAT_INFO.kraken=['Pescheria','Pescato del giorno'];OGGK.kraken=[]}
