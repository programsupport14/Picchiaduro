// ---------- Passaggi d'arena e zone sbloccabili ----------
// Pescheria → vicolo: colpo forte contro il bancone sul bordo destro, il bancone si sfonda, la vittima rotola giù per la
// scalinata e chi l'ha colpita salta giù dietro di lei. Nel vicolo c'è il cassonetto (sbatti la testa, poco dopo vomita).
// Sala giochi → strada: colpo forte vicino alla vetrina, la vittima sfonda il vetro e finisce sul marciapiede.
// In strada c'è la Seicento rossa: sbatti la testa sulla macchina (si ammacca, parte l'allarme) e Accoppalo «auto».
// Tutta la logica sta dentro step() con tempi fissi (nessun numero a caso): online resta identico sui due dispositivi.
// Durante il passaggio i lottatori si muovono nelle coordinate dell'arena; alla fine l'arena si sposta di (OX, D)
// e la zona nuova prende il posto di quella vecchia, così bordi, telecamera e IA non cambiano.
const PASS={on:false,T:0,u:0,used:false,zone:0,ar:null,a:null,v:null,hit:false,vom:null,
 M:{X0:1960,D:300,OX:2280,G:null,counter:null,chunks:[],ice:[],bin:null,binX:1250},
 S:{XW:2060,D:0,OX:2400,G:null,glass:null,car:null,carX:1230,carZ:-560,carF:-330,shards:[],dents:0,alarm:0,burn:0,blink:[]}};
const P_=(o)=>P(o);
const passC=()=>PASS[PASS.ar==='sala'?'S':'M'];
function passFloor(x){const M=PASS.M;if(x<M.X0)return 0;if(x>=M.X0+400)return M.D;return Math.floor((x-M.X0)/50)*M.D/8}
// pezzi veri di un modello: lo taglio in una griglia (nx × 2 × nz) e ogni cella diventa un pezzo che può volare
function chunksOf(src,nx,nz){const G0=new THREE.Group(),m=src.clone(true);G0.add(m);G0.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(G0),sz=bb.getSize(new THREE.Vector3()),out=[];
 for(let i=0;i<nx;i++)for(let j=0;j<2;j++)for(let k=0;k<nz;k++){const x0=bb.min.x+sz.x*i/nx-(i?0:1),x1=bb.min.x+sz.x*(i+1)/nx+(i===nx-1?1:0),y0=j?bb.min.y+sz.y*.55:bb.min.y-1,y1=j?bb.max.y+1:bb.min.y+sz.y*.55,z0=bb.min.z+sz.z*k/nz-(k?0:1),z1=bb.min.z+sz.z*(k+1)/nz+(k===nz-1?1:0);
  const g=bakeKeep(G0,(x,y,z)=>x>=x0&&x<x1&&y>=y0&&y<y1&&z>=z0&&z<z1);let n=0;g.traverse(o=>{if(o.isMesh&&o.geometry.index)n+=o.geometry.index.count});if(n<30)continue;
  const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());g.traverse(o=>{if(o.isMesh){o.geometry.translate(-c.x,-c.y,-c.z);o.castShadow=true}});
  out.push({g,c,h:(b.max.y-b.min.y)/2})}return out}
// ======================= PESCHERIA =======================
function buildPassMerc(G,pavI,lava,bnM,vic,bin){const C=PASS.M,X0=C.X0,D=C.D;C.G=G;
 const stT=pavI?pavI.clone():null;if(stT){stT.needsUpdate=true;stT.wrapS=stT.wrapT=THREE.MirroredRepeatWrapping;stT.repeat.set(.35,.6)}
 const stone=lava.clone();stone.color=new THREE.Color(0xc8c4be);stone.emissive=new THREE.Color(0x1c1a18);const stTop=new THREE.MeshStandardMaterial(stT?{map:stT,color:0x6e6c6a,roughness:.88,metalness:0}:{color:0x3a3836,roughness:.6});
 for(let i=0;i<8;i++){const h=D-i*D/8,s=new THREE.Mesh(new THREE.BoxGeometry(52,h,810),[stone,stone,stTop,stone,stone,stone]);s.position.set(X0+25+i*50,-D+h/2,-315);s.receiveShadow=true;G.add(s)}
 const wall=new THREE.Mesh(new THREE.BoxGeometry(2600,D,60),stone);wall.position.set(X0-1000,-D/2,-740);G.add(wall);
 const side=new THREE.Mesh(new THREE.BoxGeometry(200,D,1600),stone);side.position.set(X0-100,-D/2,890);G.add(side);
 const flT=pavI?pavI.clone():null;if(flT){flT.needsUpdate=true;flT.wrapS=flT.wrapT=THREE.MirroredRepeatWrapping;flT.repeat.set(3800/1700,2600/(MERC.PD||700))}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(3800,2600),new THREE.MeshStandardMaterial(flT?{map:flT,color:0x6e6c6a,roughness:.88,metalness:0}:{color:0x2e2d2c,roughness:.5}));fl.rotation.x=-Math.PI/2;fl.position.set(X0+400+1900,-D,-300);fl.receiveShadow=true;G.add(fl);
 if(vic){const FW=3000,FH=FW*898/1920,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:vic,toneMapped:false,fog:false}));b.position.set(2250+FW/2,-D+FH/2-6,-700);G.add(b)}
 {const c=new THREE.Mesh(new THREE.BoxGeometry(180,1100,180),lava);c.position.set(C.OX+AW+40,-D+550,-160);G.add(c)}
 for(const x of[300,900,1500]){const l=new LProxy(0xffd9a0,.8,1100,1.4);l.position.set(C.OX+x,-D+690,-480);G.add(l)}
 // il bancone da sfondare, di traverso sul bordo destro della piazza, e i suoi pezzi veri (tavola con il pesce, gambe, fianchi)
 if(bnM){const Cn=fitModel(bnM,{w:560});Cn.rotation.y=Math.PI/2;Cn.position.set(1870,0,-130);G.add(Cn);C.counter=Cn;
  for(const ch of chunksOf(Cn,2,4)){const o=ch.g;o.visible=false;o.position.copy(ch.c);G.add(o);C.chunks.push({o,home:ch.c.clone(),hq:new THREE.Quaternion(),h:ch.h,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3()})}}
 // ghiaccio tritato: cubetti piccoli e trasparenti
 const ice=new THREE.MeshStandardMaterial({color:0xe6f4ff,roughness:.08,metalness:.05,transparent:true,opacity:.75});
 for(let i=0;i<22;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(9+i%3*3,8+i%4*2,9+i%2*3),ice);o.visible=false;G.add(o);C.ice.push({o,h:5,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3()})}
 // il cassonetto del vicolo (nella zona di sotto)
 if(bin){const B=fitModel(bin,{h:430});B.position.set(C.OX+C.binX,-D,-430);G.add(B);C.bin=B;C.binHome=B.position.clone()}}
function passPostM(){const P=PASS,C=P.M,a=P.a,v=P.v;P.T++;const slow=P.u>=14&&P.u<32;P.u+=slow?.4:1;const u=P.u,D=C.D;
 let vx,vy,rot=-70;
 if(u<14){const s=u/14;vx=P.v0+(1850-P.v0)*s;vy=-Math.sin(Math.PI*s*.85)*60;rot=-25-45*s}
 else if(u<30){const s=(u-14)/16;vx=1850+170*s;vy=-50*(1-s*s)+passFloor(2020)*s*s;rot=-70-40*s}
 else if(u<66){const s=(u-30)/36,e=1-(1-s)*(1-s);vx=2020+(2780-2020)*e;vy=passFloor(vx)-Math.abs(Math.sin(s*Math.PI*2.5))*60*(1-s);rot=-80-55*Math.sin(s*Math.PI*3.5)}
 else{vx=2780;vy=D}
 v.x=vx;v.y=vy;v.vx=v.vy=0;v.f=-1;passVictimPose(v,u,rot,66,100,()=>{sfx('thud');shake=Math.max(shake,10);dust(v.x,6)});
 if(u>=14&&!P.hit){P.hit=true;v.hp=Math.max(1,v.hp-12);v.flash=7;sfx('legno');sfx('schianto');sfx('kickH');shake=Math.max(shake,24);flash=Math.max(flash,.35);
  if(C.counter)C.counter.visible=false;if(typeof iceBurst==='function')iceBurst(1870,GROUND-170,60);
  // i pezzi del bancone partono da dove erano, spinti dalla vittima verso destra (più forte quelli in alto)
  C.chunks.forEach((d,i)=>{const q=(i*7919%997)/997,q2=(i*104729%991)/991,q3=(i*1299709%983)/983;d.o.visible=true;d.p.copy(d.home);d.o.quaternion.copy(d.hq);d.v.set(3+q*7+(d.home.y>100?4:0),3+q2*6,(q3-.5)*5);d.r.set((q-.5)*.12,(q2-.5)*.1,(q3-.5)*.14);d.rest=false});
  C.ice.forEach((d,i)=>{const q=(i*7919%997)/997,q2=(i*104729%991)/991,q3=(i*1299709%983)/983;d.o.visible=true;d.p.set(1850+q*50,170+q2*40,-300+q3*360);d.v.set(3+q*9,4+q2*8,(q3-.5)*7);d.r.set(q*.3,q2*.3,q3*.3);d.rest=false})}
 for(const d of C.chunks.concat(C.ice)){if(!d.o.visible||d.rest)continue;d.v.y-=.55;d.p.add(d.v);const fy=-passFloor(d.p.x)+d.h*.6;if(d.p.y<fy){d.p.y=fy;if(Math.abs(d.v.y)>3){d.v.y=-d.v.y*.28;d.v.x*=.55;d.v.z*=.55;d.r.multiplyScalar(.5)}else{d.v.set(0,0,0);d.rest=true}}else{d.o.rotation.x+=d.r.x;d.o.rotation.y+=d.r.y;d.o.rotation.z+=d.r.z}d.o.position.copy(d.p)}
 if(u>=20&&u<46){const s=(u-20)/26;a.m=null;a.x=P.a0+(1930-P.a0)*s;a.y=0;a.fpose=null;a.fclip={c:'walkF',f:(P.T*.6)%29,fp:Math.max(0,(P.T-1)*.6)%29,b:4}}
 else if(u>=46&&u<72){const s=(u-46)/26;a.m=null;a.fclip=null;a.x=1930+(2480-1930)*s;a.y=D*s*s-Math.sin(Math.PI*s)*170;a.fpose=P_({h:470,t:22,hd:6,n:[220,80],f:[170,40],nl:[-200,40,0],fl:[200,40,0]});a.fk=.25;if(u-1<46)sfx('swing')}
 else if(u>=72&&u<88){a.m=null;a.fclip=null;a.x=2480;a.y=D;a.fpose=P_({h:420,t:30,hd:10,n:[200,40],f:[150,60],nl:[-260,0,0],fl:[220,0,0]});a.fk=.35;if(!P.aland){P.aland=true;sfx('thud');dust(a.x,5)}}
 else if(u>=88){a.fpose=null;a.fclip=null;a.x=2480;a.y=D}
 a.vx=a.vy=0;a.f=1;
 if(u<14)passShot(v.x-140,P.h0,P.z0,{ease:.3});
 else if(u<30){if(!P.c1){P.c1=1;shot(1820,250,1.3,1,{yaw:-.1,pitch:.02,roll:0,fov:26,dof:0})}}
 else if(u<66)passShot(v.x-180,310-passFloor(v.x)*.9,.95,{yaw:-.06,pitch:.05,ease:.12});
 else if(u<100)passShot((a.x+v.x)/2,300-D*.8,.9,{yaw:-.03,pitch:.03,ease:.08});
 else if(u<128)passShot(v.x-60,220-D,1.25,{yaw:.22,pitch:-.04,ease:.1});
 else passShotEnd(a,v,C);
 if(u>=150)passEnd()}
// ======================= SALA GIOCHI =======================
function buildPassSala(G,room,street,swT,asT,car){const C=PASS.S;C.G=G;const XW=C.XW=room?room.max.x-140:2060,ZB=room?room.min.z+60:-480,HT=620;
 const al=new THREE.MeshStandardMaterial({color:0x8e969e,metalness:.8,roughness:.35}),dark=new THREE.MeshStandardMaterial({color:0x221a30,roughness:.9});
 for(const z of[ZB,-260,-40,180]){const p=new THREE.Mesh(new THREE.BoxGeometry(26,HT,26),al);p.position.set(XW,HT/2,z);G.add(p)}
 const sill=new THREE.Mesh(new THREE.BoxGeometry(40,60,180-ZB+30),al);sill.position.set(XW,30,(ZB+180)/2);G.add(sill);
 const head=new THREE.Mesh(new THREE.BoxGeometry(60,900,180-ZB+60),dark);head.position.set(XW,HT+450,(ZB+180)/2);G.add(head);
 const glass=new THREE.Mesh(new THREE.PlaneGeometry(180-ZB,HT-70),new THREE.MeshStandardMaterial({color:0x9fd0e8,transparent:true,opacity:.2,roughness:.04,metalness:.3,depthWrite:false,side:THREE.DoubleSide}));glass.rotation.y=Math.PI/2;glass.position.set(XW,35+(HT-70)/2,(ZB+180)/2);G.add(glass);C.glass=glass;
 const shM=new THREE.MeshStandardMaterial({color:0xcfeaf7,transparent:true,opacity:.55,roughness:.03,metalness:.3,side:THREE.DoubleSide,depthWrite:false});
 for(let i=0;i<46;i++){const s=new THREE.Mesh(new THREE.PlaneGeometry(14+(i*37%40),10+(i*53%34)),shM);s.visible=false;G.add(s);C.shards.push({o:s,h:2,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3()})}
 if(swT){swT.wrapS=swT.wrapT=THREE.MirroredRepeatWrapping;swT.repeat.set(3600/1600,1150/260)}
 const sw=new THREE.Mesh(new THREE.PlaneGeometry(3600,1150),(swT?new THREE.MeshBasicMaterial({map:swT,color:0x8c8a96,toneMapped:false}):new THREE.MeshStandardMaterial({color:0x55525a,roughness:.6})));sw.rotation.x=-Math.PI/2;sw.position.set(XW+1800,1,-325);sw.receiveShadow=true;G.add(sw);
 const curb=new THREE.Mesh(new THREE.BoxGeometry(3600,24,34),new THREE.MeshStandardMaterial({color:0x76747a,roughness:.7}));curb.position.set(XW+1800,0,250);G.add(curb);
 if(asT){asT.wrapS=asT.wrapT=THREE.MirroredRepeatWrapping;asT.repeat.set(3600/1600,2000/420)}
 const as=new THREE.Mesh(new THREE.PlaneGeometry(3600,2000),(asT?new THREE.MeshBasicMaterial({map:asT,color:0x9a9aa4,toneMapped:false}):new THREE.MeshStandardMaterial({color:0x1b1c1f,roughness:.3})));as.rotation.x=-Math.PI/2;as.position.set(XW+1800,-12,1267);G.add(as);
 if(street){const FW=2790,FH=FW*969/1944,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:street,toneMapped:false,fog:false}));b.position.set(XW+90+FW/2,FH/2-4,-900);G.add(b)}
 for(const x of[300,900,1500]){const l=new LProxy(0xffc27a,1.1,1300,1.2);l.position.set(C.OX+x,700,-250);G.add(l)}
 // insegna a bandiera «Iucati!» sul fianco della sala giochi, sopra la vetrina
 {const T=canvasTex(512,180,b=>{b.fillStyle='#14081c';b.fillRect(0,0,512,180);b.strokeStyle='#ff4fc8';b.lineWidth=6;b.strokeRect(8,8,496,164);b.font='italic 900 104px Georgia';b.textAlign='center';b.shadowColor='#ff3fb4';b.shadowBlur=30;b.fillStyle='#ffd6f2';b.fillText('Iucati!',256,124);b.shadowBlur=12;b.fillText('Iucati!',256,124)});
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(400,140),new THREE.MeshBasicMaterial({map:T,toneMapped:false,side:THREE.DoubleSide}));sg.position.set(XW+235,700,-60);G.add(sg);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(440,10,10),al);arm.position.set(XW+220,780,-60);G.add(arm);const l=new LProxy(0xff4fc8,.7,700,1.4);l.position.set(XW+235,760,-60);G.add(l)}
 
 if(car){const A=fitModel(car,{w:880});A.position.set(C.OX+C.carX,0,C.carZ);A.updateMatrixWorld(true);{const b=new THREE.Box3().setFromObject(A);C.carF=b.max.z-12}G.add(A);C.car=A;C.carHome=A.position.clone();C.parts=[];
  A.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;const g=o.geometry.clone(),pa=g.attributes.position,arr=new Float32Array(pa.count*3);for(let i=0;i<pa.count;i++){arr[i*3]=pa.getX(i);arr[i*3+1]=pa.getY(i);arr[i*3+2]=pa.getZ(i)}
   g.setAttribute('position',new THREE.BufferAttribute(arr,3));if(g.attributes.normal&&!(g.attributes.normal.array instanceof Float32Array)){const n=g.attributes.normal,na=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){na[i*3]=n.getX(i);na[i*3+1]=n.getY(i);na[i*3+2]=n.getZ(i)}g.setAttribute('normal',new THREE.BufferAttribute(na,3))}
   o.geometry=g;o.material=o.material.clone();C.parts.push({o,orig:arr.slice(),col:o.material.color.clone()})});
  const bl=new THREE.MeshBasicMaterial({color:0xffa020,toneMapped:false,transparent:true,opacity:0});for(const dx of[-415,415]){const s=new THREE.Mesh(new THREE.SphereGeometry(20,10,8),bl.clone());s.position.set(C.OX+C.carX+dx,160,C.carF-15);G.add(s);C.blink.push(s)}
  C.fireL=new LProxy(0xff7a26,0,1600,1);C.fireL.position.set(C.OX+C.carX,350,C.carF-60);G.add(C.fireL)}}
function passPostS(){const P=PASS,C=P.S,a=P.a,v=P.v,XW=C.XW;P.T++;const slow=P.u>=14&&P.u<32;P.u+=slow?.4:1;const u=P.u;
 let vx,vy,rot=-70;
 if(u<14){const s=u/14;vx=P.v0+(XW-30-P.v0)*s;vy=-Math.sin(Math.PI*s*.85)*70;rot=-25-45*s}
 else if(u<30){const s=(u-14)/16;vx=XW-30+220*s;vy=-60+40*s;rot=-70-30*s}
 else if(u<62){const s=(u-30)/32,e=1-(1-s)*(1-s);vx=XW+190+(2850-XW-190)*e;vy=-Math.abs(Math.sin(s*Math.PI*1.5))*40*(1-s)-20*(1-Math.min(1,s*4));rot=-90-50*Math.sin(s*Math.PI*2.5)}
 else{vx=2850;vy=0}
 v.x=vx;v.y=vy;v.vx=v.vy=0;v.f=-1;passVictimPose(v,u,rot,62,100,()=>{sfx('thud');shake=Math.max(shake,10);dust(v.x,6)});
 if(u>=14&&!P.hit){P.hit=true;v.hp=Math.max(1,v.hp-12);v.flash=7;sfx('vetro');sfx('schianto');sfx('kickH');shake=Math.max(shake,24);flash=Math.max(flash,.35);if(C.glass)C.glass.visible=false;
  C.shards.forEach((d,i)=>{const q=(i*7919%997)/997,q2=(i*104729%991)/991,q3=(i*1299709%983)/983;d.o.visible=true;d.p.set(XW+(q-.3)*30,80+q2*520,-460+q3*620);d.v.set(4+q*12,1+q2*6,(q3-.5)*6);d.r.set((q-.5)*.4,(q2-.5)*.4,(q3-.5)*.4);d.o.rotation.set(q*6,q2*6,q3*6);d.rest=false});
  for(let i=0;i<40;i++){const q=Math.random();fx.push({x:XW+(Math.random()-.3)*40,y:GROUND-140-Math.random()*380,z:(Math.random()-.5)*200,vx:4+Math.random()*10,vy:-Math.random()*5,vz:(Math.random()-.5)*4,l:30+Math.random()*20,L:50,c:q<.5?'#dff4ff':'#9fd0e8',r:1.5+Math.random()*2.5,g:.3,glow:1})}}
 for(const d of C.shards){if(!d.o.visible||d.rest)continue;d.v.y-=.5;d.p.add(d.v);if(d.p.y<3){d.p.y=3;if(Math.abs(d.v.y)>2.5){d.v.y=-d.v.y*.25;d.v.x*=.5;d.v.z*=.5}else{d.v.set(0,0,0);d.rest=true;d.o.rotation.x=-Math.PI/2}}else{d.o.rotation.x+=d.r.x;d.o.rotation.y+=d.r.y;d.o.rotation.z+=d.r.z}d.o.position.copy(d.p)}
 if(u>=20&&u<52){const s=(u-20)/32;a.m=null;a.x=P.a0+(XW-70-P.a0)*s;a.y=0;a.fpose=null;a.fclip={c:'walkF',f:(P.T*.6)%29,fp:Math.max(0,(P.T-1)*.6)%29,b:4}}
 else if(u>=52&&u<70){const s=(u-52)/18;a.fclip=null;a.m=null;a.x=XW-70+170*s;a.y=-Math.sin(Math.PI*s)*80;a.fpose=P_({h:500,t:18,hd:8,n:[200,60],f:[160,30],nl:[-120,60,0],fl:[180,20,0]});a.fk=.3;if(u-1<52)sfx('stoffa')}
 else if(u>=70&&u<96){const s=(u-70)/26;a.fpose=null;a.y=0;a.x=XW+100+(2600-XW-100)*s;a.fclip={c:'walkF',f:(P.T*.6)%29,fp:Math.max(0,(P.T-1)*.6)%29,b:4}}
 else if(u>=96){a.fpose=null;a.fclip=null;a.x=2600;a.y=0}
 a.vx=a.vy=0;a.f=1;
 if(u<14)passShot(v.x-140,P.h0,P.z0,{ease:.3});
 else if(u<30){if(!P.c1){P.c1=1;shot(XW+70,280,1.1,1,{yaw:-.12,pitch:.02,roll:0,fov:26,dof:0})}}
 else if(u<66)passShot(v.x-60,300,.95,{yaw:-.05,pitch:.03,ease:.14});
 else if(u<100)passShot((a.x+v.x)/2,300,.9,{yaw:-.02,pitch:.02,ease:.08});
 else if(u<128)passShot(v.x-60,220,1.25,{yaw:.22,pitch:-.04,ease:.1});
 else passShotEnd(a,v,C);
 if(u>=150)passEnd()}
// ======================= comune =======================
function passVictimPose(v,u,rot,tLand,tUp,onLand){const P=PASS;v.m=null;v.fpose=null;
 // fotogrammi della clip: 14→24 volo, 24→31 contro la parete (rallentatore), 31→44 caduta, 44→56 a terra, 56→80 si rialza
 let f;if(u<14)f=14+u/14*10;else if(u<30)f=24+(u-14)/16*7;else if(u<tLand)f=31+(u-30)/(tLand-30)*13;else if(u<tUp)f=44+(u-tLand)/(tUp-tLand)*12;else f=Math.min(80,56+(u-tUp)*.5);
 v.fclip={c:'caduta',f,fp:Math.max(0,f-(u<14||u>=30?1:.4)),b:u<1?6:1};v.fk=1;
 if(u>=tLand&&!P.land){P.land=true;onLand()}}
function passShot(x,h,z,o){cam.shot=Object.assign({x,h,z,yaw:0,pitch:0,roll:0,fov:26,dof:0,ease:.1,free:1,age:0},o||{})}
function passShotEnd(a,v,C){const d=Math.abs(a.x-v.x),zf=Math.max(.74,Math.min(1.16,1000/(d+620))),hw=W/2/zf,mx=Math.max(hw,Math.min(AW-hw,(a.x+v.x)/2-C.OX))+C.OX;passShot(mx,(GROUND-H/2)/zf-C.D,zf,{ease:.16})}
function passReset(){const P=PASS;P.on=false;P.used=false;P.zone=0;P.hit=false;P.a=P.v=null;P.vom=null;P.ar=null;
 const M=P.M;if(M.G)M.G.position.set(0,0,0);if(M.counter)M.counter.visible=true;for(const d of M.chunks.concat(M.ice))d.o.visible=false;if(M.bin){M.bin.position.copy(M.binHome);M.bin.rotation.set(0,0,0)}
 const S=P.S;if(S.G)S.G.position.set(0,0,0);if(S.glass)S.glass.visible=true;for(const d of S.shards)d.o.visible=false;carRepair()}
function passCheck(a,t,h,real){return false;const P=PASS;if(real||P.used||P.zone||P.on||state!=='fight')return false;const ar=curArena==='mercato'?'M':curArena==='sala'?'S':null;if(!ar)return false;const C=P[ar];
 if(!C.G||(ar==='M'&&!C.counter)||(ar==='S'&&!C.glass))return false;
 if(a.f<=0||a.x>=t.x||t.x<AW-300||t.y<0||h.proj||h.cab||!(h.dmg>=10||h.heavy||h.launch))return false;P.ar=curArena;passStart(a,t);return true}
function passStart(a,t){const P=PASS;P.on=true;P.used=true;P.T=0;P.u=-16;start(a,'spartan');P.hit=false;P.a=a;P.v=t;P.v0=t.x;P.a0=a.x;P.rz=false;P.land=false;P.aland=false;P.c1=0;state='passaggio';say('',0);
 t.m=null;t.bstun=0;t.block=false;t.crouch=false;t.vx=t.vy=0;t.f=-1;a.f=1;
 const z=cam.z||1;P.z0=z;P.h0=(GROUND-H/2+(cam.y||0))/z;shot(cam.x,P.h0,z,1,{yaw:0,pitch:0,roll:0,fov:26,dof:0})}
// chi può sfondare adesso: vicino al bordo destro, rivolto verso l'avversario che ha la parete alle spalle
function sfondaWho(){const P=PASS;if(state!=='fight'||P.used||P.zone||P.on||!p1||!p2)return null;const ar=curArena==='mercato'?P.M:curArena==='sala'?P.S:null;if(!ar||!ar.G||(curArena==='mercato'&&!ar.counter)||(curArena==='sala'&&!ar.glass))return null;
 for(const[c,o]of[[p1,p2],[p2,p1]]){const d=o.x-c.x;if(c.f>0&&o.x>AW-330&&d>60&&d<430&&o.y===0&&c.y===0&&!o.ko&&!c.ko&&!o.gone&&!invul(o))return c}return null}
function passSfonda(c){if(sfondaWho()!==c||busy(c))return false;const o=c===p1?p2:p1;PASS.ar=curArena;passStart(c,o);return true}
// scritta in basso: «SFONDA!» con i tasti
function passHud(g){const c=typeof sfondaWho==='function'?sfondaWho():null;if(!c)return;const pad=pads().length,keys=pad?'R1 + □':(keyName((CFG.k.block||[])[0])+' + '+keyName((CFG.k.jab||[])[0]));
 g.save();g.textAlign='center';g.lineJoin='round';const pulse=1+.06*Math.sin(tick*.25);g.translate(W/2,H-96);g.scale(pulse,pulse);g.font='bold 46px Impact,"Arial Narrow",sans-serif';g.lineWidth=8;g.strokeStyle='#150404';g.strokeText('SFONDA!',0,0);g.fillStyle='#ffcf3a';g.fillText('SFONDA!',0,0);
 g.font='bold 24px Impact,"Arial Narrow",sans-serif';g.lineWidth=6;g.strokeText(keys,0,32);g.fillStyle='#fff';g.fillText(keys,0,32);g.restore()}
function passPost(){const P=PASS;if(!P.a||!P.v)return;if(P.u<0){P.u++;P.T++;const v=P.v,a=P.a;v.x=P.v0;v.y=0;v.vx=v.vy=0;a.x=P.a0;a.vx=0;if(P.u===-4){start(v,'hurt');v.hsT=20;sfx('hitH');sfx('kickH');shake=Math.max(shake,18);flash=Math.max(flash,.25);spark(v.x,GROUND-380,1,1);slowmo=0}passShot((a.x+v.x)/2,P.h0,P.z0+.08*(1+P.u/16),{ease:.2});return}if(P.ar==='sala')passPostS();else passPostM()}
function passEnd(){const P=PASS,C=passC(),a=P.a,v=P.v;P.on=false;P.zone=1;if(C.G)C.G.position.set(-C.OX,C.D,0);
 for(const c of[a,v]){c.x-=C.OX;c.y=0;c.vx=c.vy=0;c.fpose=null;c.fclip=null}if(v.m!=='rialzo')v.m=null;a.m=null;
 cam.x-=C.OX;cam.y=0;cam.h=null;cam.shot=null;cam.sx=null;fx=[];decals=[];state='fight'}
// salto diretto nella zona nuova (per guardare l'Accoppalo dal menu)
function passJump(ar){const P=PASS;P.ar=ar;const C=passC();if(!C.G)return;P.used=true;P.zone=1;C.G.position.set(-C.OX,C.D,0);if(ar==='sala'&&C.glass)C.glass.visible=false}
// oggetti della zona nuova contro cui si sbatte la testa
function passBoxX(){const P=PASS;if(!P.zone)return null;if(curArena==='mercato'&&P.M.bin)return P.M.binX;if(curArena==='sala'&&P.S.car)return P.S.carX;return null}
function passPick(c){const S=INTER.sala,o=c===p1?p2:p1,X=passBoxX();if(X==null)return null;
 if(tick>=S.box.rt&&Math.abs(c.x-X)<(curArena==='sala'?260:240)&&Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!invul(o)&&!(o.m&&MOVES[o.m]&&MOVES[o.m].stun&&o.m!=='hurt'))return'sbatti';return null}
// botta sulla macchina o sul cassonetto (chiamata dal codice di «sbatti»)
function slamHook(c,o,k,X){const P=PASS;if(!P.zone)return;
 if(curArena==='sala'&&P.S.car){carDent(X-(c.grabS||1)*40,360-k*30,1);if(k>=1){sfx('vetro');glassBits(X,GROUND-400,26)}carAlarm(260)}
 if(curArena==='mercato'&&P.M.bin){P.M.binHit=tick;sfx('legno');for(let i=0;i<16;i++)fx.push({x:X+(Math.random()-.5)*160,y:GROUND-380-Math.random()*60,z:-200+(Math.random()-.5)*120,vx:(Math.random()-.5)*8,vy:-4-Math.random()*7,vz:(Math.random()-.5)*4,l:40,L:40,c:['#e8e2d0','#3b3b3b','#7a6a50','#c8c0a8'][i%4],r:3+Math.random()*4,g:.35})}}
// fine della presa: dal cassonetto si esce con la nausea
function slamRelease(c,o){if(PASS.zone&&curArena==='mercato'&&PASS.M.bin)PASS.vom={v:o,t0:tick+8,t1:tick+62}}
function glassBits(x,y,n){for(let i=0;i<n;i++)fx.push({x:x+(Math.random()-.5)*80,y:y+(Math.random()-.5)*60,z:-180+(Math.random()-.5)*60,vx:(Math.random()-.5)*9,vy:-Math.random()*6,vz:Math.random()*5,l:30+Math.random()*20,L:50,c:Math.random()<.5?'#dff4ff':'#9fd0e8',r:1.5+Math.random()*2,g:.35,glow:1})}
// ---- la macchina: ammaccature, allarme, fuoco ----
function carDent(x,y,s){const C=PASS.S;if(!C.car)return;C.dents++;const W0=new THREE.Vector3(x,y,C.carF),R=120,inv=new THREE.Matrix4(),v=new THREE.Vector3();C.car.updateMatrixWorld(true);
 for(const p of C.parts){const o=p.o,a=o.geometry.attributes.position,arr=a.array,M=o.matrixWorld;inv.copy(M).invert();const pl=W0.clone().applyMatrix4(inv),dl=new THREE.Vector3(0,0,-1).transformDirection(inv),sc=new THREE.Vector3().setFromMatrixScale(M).x;
  for(let i=0;i<a.count;i++){v.set(arr[i*3],arr[i*3+1],arr[i*3+2]);const d=v.distanceTo(pl)*sc;if(d<R){const k=Math.pow(1-d/R,2)*36*s/sc;arr[i*3]+=dl.x*k;arr[i*3+1]+=dl.y*k-k*.2;arr[i*3+2]+=dl.z*k}}
  a.needsUpdate=true;o.geometry.computeVertexNormals()}}
function carRepair(){const C=PASS.S;if(!C.parts)return;C.dents=0;C.alarm=0;C.burn=0;for(const p of C.parts){const a=p.o.geometry.attributes.position;a.array.set(p.orig);a.needsUpdate=true;p.o.geometry.computeVertexNormals();p.o.material.color.copy(p.col);if(p.o.material.emissive)p.o.material.emissive.setRGB(0,0,0)}if(C.car){C.car.position.copy(C.carHome);C.car.rotation.set(0,0,0)}for(const b of C.blink)b.material.opacity=0;if(C.fireL)C.fireL.intensity=0}
function carAlarm(n){const C=PASS.S;C.alarm=Math.max(C.alarm,n);if(C.alT&&performance.now()-C.alT<200)return;C.alT=performance.now();
 if(typeof ac==='undefined'||!ac||ac.state!=='running')return;try{const t0=ac.currentTime,out=window.__out||ac.destination,g=ac.createGain();g.gain.value=0;g.connect(out);const o=ac.createOscillator();o.type='square';o.connect(g);
  const dur=n/60;for(let t=0;t<dur;t+=.5){o.frequency.setValueAtTime(880,t0+t);o.frequency.setValueAtTime(660,t0+t+.25);g.gain.setValueAtTime(.05,t0+t);g.gain.setValueAtTime(.05,t0+t+.49)}g.gain.setValueAtTime(0,t0+dur);o.start(t0);o.stop(t0+dur+.05)}catch(e){}}
function carBurn(b,e){const C=PASS.S;C.burn=b;for(const p of C.parts){const m=p.o.material;m.color.copy(p.col).multiplyScalar(1-.94*b);if(m.emissive)m.emissive.setRGB(.2*e*b,.06*e*b,0)}}
// ---- grafica per fotogramma: lampeggianti, cassonetto che traballa, vomito ----
function passDraw(){const P=PASS;
 const S=P.S;if(S.blink.length){const on=S.alarm>0&&curArena==='sala'&&Math.floor(tick/15)%2===0;for(const b of S.blink)b.material.opacity=on?.95:0;if(S.alarm>0&&state!=='fatality')S.alarm--}
 const M=P.M;if(M.bin){const d=tick-(M.binHit||-999);M.bin.rotation.z=d<40?Math.sin(d*.6)*.05*(1-d/40):0;M.bin.rotation.x=d<40?Math.sin(d*.45)*.03*(1-d/40):0}
 const V=P.vom;if(V&&curArena==='mercato'&&tick>=V.t0&&tick<V.t1&&V.v&&V.v.rig&&!V.v.ko){const h=headW(V.v),f=V.v.f||1;
  if(Math.floor(tick/9)%4!==3)for(let i=0;i<11;i++){const y=Math.random()<.6;fx.push({x:h.x+f*26,y:GROUND-h.y+26,z:h.z+20,vx:f*(2+Math.random()*3),vy:1+Math.random()*2.5,vz:(Math.random()-.5)*1.5+1.5,l:46,L:46,c:y?'#9c9a2e':'#c2b048',rgb:y?'156,154,46':'194,176,72',r:4+Math.random()*5,g:.42,smoke:1,liq:1,stain:Math.random()<.5?1:0})}}
 if(V&&tick>=V.t1)P.vom=null}
// ======================= Accoppalo «auto»: dentro la Seicento e poi a fuoco =======================
function fAuto(T,k,v,f){const C=PASS.S,X=C.carX,DZ=C.carF+190,CZ=C.carZ;if(T===1){if(!PASS.zone||curArena!=='sala')passJump('sala');carRepair();fire3Init();v.m=null;k.m=null;v.x=X-60;k.x=X-420;k.f=1;v.f=-1;v.y=k.y=0;v.fpose=P_({h:560,t:20,hd:24,x:-10,n:[140,90],f:[110,110]});v.fk=.3;CUT(X-200,330,.85,{yaw:.15,pitch:.05,fov:30});sfx('stoffa')}
 if(T>1&&T<=26){const s=(T-1)/25;k.x=X-420+(X-60-140-(X-420))*s;k.fclip={c:'walkF',f:(T*.6)%29,fp:Math.max(0,(T-1)*.6)%29,b:4}}
 if(T===26){k.fclip=null;CUT(X-120,390,1.35,{yaw:-.5,pitch:.06,fov:28});sfx('stoffa')}
 if(T>=26&&T<70){const s=Math.min(1,(T-26)/12);k.x=X-60-135;v.x=X-60;v.yawO=Math.PI;k.yawO=Math.PI+.9;k.zO=k.zc=(-55+DZ)*s;
  const hit=Math.max(...[40,56].map(t=>Math.max(0,1-Math.abs(T-t)/5)));v.zO=v.zc=(-95+DZ)*s-55*hit;v.fpose=P_({h:520,t:30+hit*30,hd:20+hit*25,x:-10,n:[160,120],f:[120,140]});v.fk=.45;k.fpose=P_({h:520,t:24,x:30,tw:-20,n:[300,40+hit*40],f:[250,30]});k.fk=.4;
  if(T===40||T===56){carDent(X-40,410,1.2);sfx('colpone');sfx('vetro');shake=Math.max(shake,26);glassBits(X-60,GROUND-410,T===56?40:18);carAlarm(600);if(typeof goreSet==='function')goreSet(v,T===40?.2:.35)}}
 if(T===70)CUT(X+320,330,1.0,{yaw:.62,pitch:.12,fov:30});
 // lo infila nel finestrino a testa avanti: il corpo si stende verso l'interno, fuori restano le gambe
 if(T>=70&&T<=100){const s=(T-70)/30,e=s*s*(3-2*s);v.yawO=Math.PI*(1-e);v.pitchO=-Math.PI/2*e;v.zO=v.zc=(-95+DZ)*(1-e)+(C.carF-170)*e;v.y=-125*e;v.vy=0;v.fpose=P_({h:575,t:-4*e,hd:-8,n:[120,240],f:[100,260]});v.fk=.4;
  k.zO=k.zc=-55+DZ-40*e;k.fpose=P_({h:540,t:16,x:40,tw:0,n:[420,-60],f:[400,-40]});k.fk=.4;if(T===80)sfx('squish')}
 if(T>100){const kick=T<240?Math.sin(T*.55)*(T<200?1:(240-T)/40):0;v.yawO=0;v.pitchO=-Math.PI/2;v.zO=v.zc=C.carF-170;v.y=-125;v.vy=0;v.fpose=P_({h:575,t:0,hd:-8,n:[120,240],f:[100,260],nl:[kick*80,0,0],fl:[-kick*80,0,0]});v.fk=.5}
 if(T>100&&T<=118){const s=(T-100)/18;k.zO=k.zc=(-115+DZ)*(1-s);k.yawO=Math.PI+.9-(.9+Math.PI*.5)*s;k.fpose=null}
 if(T===118){k.yawO=Math.PI/2;CUT(X-330,430,1.9,{yaw:-.35,pitch:.02,fov:26});sfx('click')}
 const hand=()=>{try{return V3(bonePos(k,k.f>0?'lR':'lL'))}catch(e){return new THREE.Vector3(k.x,420,0)}};
 if(T>=118&&T<150){k.fpose=P_({h:560,t:4,hd:-6,n:[260,-200],f:[120,60]});k.fk=.3;const h=hand();if(T>124)flame3(h.x+8,h.y+30,h.z,0,.6,0,10,6,10,{bu:.05,dr:.9,tu:.1});if(T===126)sfx('click')}
 if(T===150){CUT(X-120,380,.95,{yaw:-.2,pitch:.06,fov:30});sfx('swing');C.lt={p:hand()}}
 if(T>=150&&T<166){const s=(T-150)/16,L=C.lt,tx=X-40,ty=400,tz=C.carF;k.fpose=P_({h:550,t:10,x:30,n:[420,-120],f:[160,40]});k.fk=.4;const x=L.p.x+(tx-L.p.x)*s,y=L.p.y+(ty-L.p.y)*s+Math.sin(Math.PI*s)*90,z=L.p.z+(tz-L.p.z)*s;flame3(x,y,z,0,.3,0,8,8,12,{bu:.02,dr:.9,tu:.05})}
 if(T===166){sfx('fuoco');flash=Math.max(flash,.5);shake=Math.max(shake,18);CUT(X,360,.78,{yaw:.12,pitch:.08,fov:32,dol:.0006})}
 if(T>=166){const b=Math.min(1,(T-166)/110),n=T<240?3+Math.floor(b*7):8;for(let i=0;i<n;i++){const q=Math.random(),cx=X-380+q*760,cy=150+Math.random()*(200+b*200),cz=CZ+(Math.random()-.5)*420;flame3(cx,cy,cz,(Math.random()-.5)*.8,1.4+Math.random()*1.8,(Math.random()-.5)*.8,26+Math.random()*24,(14+Math.random()*12)*(.6+b),(50+Math.random()*40)*(.6+b),{bu:.1,dr:.97,tu:.25})}
  if(T%5===0)smoke3(X-300+Math.random()*600,500+b*200,CZ,60,220,90);carBurn(b,T<300?.6+.4*Math.abs(Math.sin(T*.23)):Math.max(.2,1-(T-300)/200));
  if(C.fireL)C.fireL.intensity=(T<240?.5+1*b:1.6)*(.8+.2*Math.sin(T*.7));
  const vb=Math.min(1,(T-166)/90);v.burn=vb;if(typeof burnU==='function')burnU(v,vb,.7+.3*Math.sin(T*.6));if(typeof bodyFire3==='function'&&T<300)bodyFire3(v,2,.8)}
 if(T===240){sfx('esplosione');sfx('schianto');flash=Math.max(flash,.85);shake=Math.max(shake,60);stop=6;for(let i=0;i<60;i++){const a=Math.random()*6.28,s=4+Math.random()*12;flame3(X+(Math.random()-.5)*500,300+Math.random()*200,CZ+(Math.random()-.5)*300,Math.cos(a)*s,4+Math.random()*10,Math.sin(a)*s*.5,30+Math.random()*30,40,160,{bu:.05,dr:.95,tu:.2})}glassBits(X,GROUND-380,60)}
 if(C.car){const d=T-240;C.car.position.y=C.carHome.y+(d>=0&&d<30?Math.sin(Math.PI*d/30)*70:0);C.car.rotation.z=d>=0&&d<30?Math.sin(Math.PI*d/30)*.04:0}
 if(T===262){k.fpose=null;k.yawO=0;k.zO=k.zc=-60;k.x=X-520;CUT(X-480,330,1.05,{yaw:-.08,pitch:.02,fov:30})}
 if(T>262&&T<=360){const s=(T-262)/98;k.zO=k.zc=-60+260*s;k.fclip={c:'walkF',f:(T*.55)%29,fp:Math.max(0,(T-1)*.55)%29,b:4}}
 if(T===360)k.fclip=null;
 if(T===330)say('ACCOPPALO',420);
 if(T===450)endWin(k)}
if(typeof FATF_EXTRA!=='undefined'){FATF_EXTRA.auto=fAuto;FAT_INFO.auto=['Seicento in fiamme','Pieno di benzina'];OGGK.auto=['auto']}

// profondità della botta contro la macchina (più indietro del solito)
function slamDZ(){return PASS.zone&&curArena==='sala'&&PASS.S.car?PASS.S.carF+190:0}
