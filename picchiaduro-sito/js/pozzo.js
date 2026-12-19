// pozzo.js: «Il Pozzo», arena 3D vera (non una foto) nello stile di The Pit di Mortal Kombat XL: ponte di pietra sospeso
// sopra un pozzo di spuntoni, luna enorme, vulcano che erutta, lanterne sui pali. Le lanterne si possono staccare e lanciare
// (tasto Interazione vicino al palo); i pilastri ai bordi sono i muri da cui si rimbalza. Tutto costruito nel codice: niente file da scaricare.
// Qui c'è anche la grafica delle mosse nuove (catena dell'arpione, lanterna in volo, crepe sul muro).
let POZ=null;
function buildPozzo(){const G=new THREE.Group(),rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(4242);
 // cielo: viola notte con nuvole, luna con alone
 const sky=canvasTex(1024,512,b=>{const s=b.createLinearGradient(0,0,0,512);s.addColorStop(0,'#0b0716');s.addColorStop(.45,'#2a1b49');s.addColorStop(.8,'#4b3366');s.addColorStop(1,'#6a3a4a');b.fillStyle=s;b.fillRect(0,0,1024,512);
  for(let i=0;i<70;i++){const x=rnd()*1024,y=60+rnd()*300,w=80+rnd()*220,h=8+rnd()*22;const q=b.createRadialGradient(x,y,1,x,y,w);q.addColorStop(0,'rgba(120,96,170,.16)');q.addColorStop(1,'rgba(120,96,170,0)');b.fillStyle=q;b.save();b.translate(x,y);b.scale(1,h/w);b.beginPath();b.arc(0,0,w,0,7);b.fill();b.restore()}
  for(let i=0;i<160;i++){b.fillStyle=`rgba(255,255,255,${rnd()*.5})`;b.fillRect(rnd()*1024,rnd()*200,1.2,1.2)}});
 const skyM=new THREE.Mesh(new THREE.PlaneGeometry(12000,5200),new THREE.MeshBasicMaterial({map:sky,toneMapped:false,fog:false}));skyM.position.set(900,1200,-3600);G.add(skyM);
 const moonT=canvasTex(512,512,b=>{const q=b.createRadialGradient(256,256,0,256,256,256);q.addColorStop(0,'rgba(235,235,255,1)');q.addColorStop(.36,'rgba(210,210,255,1)');q.addColorStop(.4,'rgba(170,160,255,.55)');q.addColorStop(.62,'rgba(130,110,230,.18)');q.addColorStop(1,'rgba(90,70,200,0)');b.fillStyle=q;b.fillRect(0,0,512,512);
  for(let i=0;i<26;i++){const x=256+(rnd()-.5)*300,y=256+(rnd()-.5)*300;if(Math.hypot(x-256,y-256)>170)continue;b.fillStyle=`rgba(150,150,200,${.12+rnd()*.15})`;b.beginPath();b.arc(x,y,6+rnd()*26,0,7);b.fill()}});
 const moon=new THREE.Mesh(new THREE.PlaneGeometry(2300,2300),new THREE.MeshBasicMaterial({map:moonT,transparent:true,toneMapped:false,fog:false,depthWrite:false}));moon.position.set(1350,1250,-3500);G.add(moon);
 // montagne a punta, castello e vulcano (sagome in strati, sempre più scure davanti)
 const ridge=(w,h,col,seed,peaks,cast)=>canvasTex(w,h,b=>{let r=seed;const R=()=>(r=(r*16807)%2147483647)/2147483647;b.clearRect(0,0,w,h);b.fillStyle=col;b.beginPath();b.moveTo(0,h);let x=0;while(x<=w){const ph=h*(.25+R()*.5);b.lineTo(x,h-ph*(peaks?1:.5));x+=w*(.01+R()*.03);b.lineTo(x,h-ph*(.35+R()*.3));x+=w*(.008+R()*.02)}b.lineTo(w,h);b.fill();
  if(cast){for(let i=0;i<7;i++){const cx=w*(.12+i*.12+R()*.04),tw=w*.012,th=h*(.35+R()*.35);b.fillRect(cx,h-th,tw,th);b.beginPath();b.moveTo(cx-tw*.4,h-th);b.lineTo(cx+tw/2,h-th-h*.16);b.lineTo(cx+tw*1.4,h-th);b.fill()}}});
 for(const[z,y,hh,col,sd,cs]of[[-3000,560,1100,'#2b2142',11,0],[-2500,420,900,'#1c1630',23,1],[-1900,250,700,'#120e1e',37,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(9000,hh),new THREE.MeshBasicMaterial({map:ridge(2048,320,col,sd,1,cs),transparent:true,toneMapped:false,fog:false,depthWrite:false}));m.position.set(900,y,z);G.add(m)}
 // parete lontana del pozzo: buio con il riflesso della lava in basso (riempie lo spazio tra il ponte e le montagne)
 {const wT=canvasTex(64,256,b=>{const q=b.createLinearGradient(0,0,0,256);q.addColorStop(0,'#120e1e');q.addColorStop(.6,'#1a0f14');q.addColorStop(1,'#5a1a08');b.fillStyle=q;b.fillRect(0,0,64,256)});const w=new THREE.Mesh(new THREE.PlaneGeometry(9000,900),new THREE.MeshBasicMaterial({map:wT,toneMapped:false,fog:false}));w.position.set(900,-550,-1890);G.add(w)}
 // vulcano con la bocca che brilla e un pennacchio
 {const sh=new THREE.Shape();sh.moveTo(-900,0);sh.lineTo(-170,760);sh.lineTo(-90,720);sh.lineTo(-40,775);sh.lineTo(70,730);sh.lineTo(170,770);sh.lineTo(900,0);sh.lineTo(-900,0);
  const vm=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0x1a1222,toneMapped:false,fog:false}));vm.position.set(-200,80,-2700);G.add(vm);
  const glowT=canvasTex(256,256,b=>{const q=b.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,200,90,1)');q.addColorStop(.3,'rgba(255,110,30,.8)');q.addColorStop(1,'rgba(255,60,10,0)');b.fillStyle=q;b.fillRect(0,0,256,256)});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(520,520),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,depthWrite:false}));gl.position.set(-210,850,-2690);G.add(gl);
  const lavaT=canvasTex(64,512,b=>{const q=b.createLinearGradient(0,0,0,512);q.addColorStop(0,'rgba(255,160,60,.9)');q.addColorStop(1,'rgba(180,30,0,0)');b.fillStyle=q;for(let i=0;i<3;i++){b.fillRect(18+i*10+rnd()*4,0,2+rnd()*2,120+rnd()*300)}});
  const lava=new THREE.Mesh(new THREE.PlaneGeometry(260,520),new THREE.MeshBasicMaterial({map:lavaT,transparent:true,blending:THREE.AdditiveBlending,toneMapped:false,fog:false,depthWrite:false}));lava.position.set(-120,600,-2680);lava.rotation.z=-.5;G.add(lava);
  G.userData.vglow=gl}
 // il pozzo: buio rossastro in fondo, una selva di spuntoni (InstancedMesh: un solo disegno)
 // il fondo del pozzo: roccia scura con crepe di lava che brillano (lontano, sotto il ponte)
 const pitT=canvasTex(1024,1024,b=>{b.fillStyle='#1b1418';b.fillRect(0,0,1024,1024);for(let i=0;i<5000;i++){b.fillStyle=`rgba(${rnd()<.5?'0,0,0':'90,70,80'},${rnd()*.15})`;b.fillRect(rnd()*1024,rnd()*1024,rnd()*30,rnd()*30)}
  b.lineCap='round';for(let k=0;k<26;k++){let x=rnd()*1024,y=rnd()*1024;const w=2+rnd()*6;b.strokeStyle='rgba(255,90,20,.9)';b.lineWidth=w;b.shadowColor='#ff5a10';b.shadowBlur=18;b.beginPath();b.moveTo(x,y);for(let j=0;j<8;j++){x+=(rnd()-.5)*140;y+=(rnd()-.5)*60;b.lineTo(x,y)}b.stroke()}});
 pitT.wrapS=pitT.wrapT=THREE.RepeatWrapping;pitT.repeat.set(4,2);
 const pit=new THREE.Mesh(new THREE.PlaneGeometry(12000,4000),new THREE.MeshBasicMaterial({map:pitT,toneMapped:false}));pit.rotation.x=-Math.PI/2;pit.position.set(900,-460,-2400);G.add(pit);
 const iron=new THREE.MeshStandardMaterial({color:0x6a5a54,roughness:.45,metalness:.6});
 {const n=420,sp=new THREE.InstancedMesh(new THREE.ConeGeometry(14,1,6),iron,n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let k=0;
  for(let i=0;i<n;i++){const z=-600-rnd()*2200,x=-1400+rnd()*4600,h=300+rnd()*600,base=-470;e.set((rnd()-.5)*.25,0,(rnd()-.5)*.25);q.setFromEuler(e);m.compose(new THREE.Vector3(x,base+h/2,z),q,new THREE.Vector3(1+rnd()*.8,h,1+rnd()*.8));sp.setMatrixAt(k++,m)}sp.count=k;G.add(sp)}
 // il ponte: lastre di pietra scura con crepe, bordo spezzato
 const stoneT=canvasTex(1024,1024,b=>{b.fillStyle='#3d3634';b.fillRect(0,0,1024,1024);for(let i=0;i<14000;i++){const v=rnd();b.fillStyle=v<.5?`rgba(10,8,8,${rnd()*.12})`:`rgba(180,160,150,${rnd()*.05})`;b.fillRect(rnd()*1024,rnd()*1024,rnd()*18+1,rnd()*18+1)}
  b.strokeStyle='rgba(8,6,6,.75)';b.lineWidth=6;for(let r=0;r<4;r++){const y=r*256;b.beginPath();b.moveTo(0,y);b.lineTo(1024,y);b.stroke();for(let c=0;c<3;c++){const x=(c*341+(r%2?170:0))%1024;b.beginPath();b.moveTo(x,y);b.lineTo(x+(rnd()-.5)*30,y+256);b.stroke()}}
  b.strokeStyle='rgba(5,4,4,.6)';b.lineWidth=2;for(let i=0;i<40;i++){let x=rnd()*1024,y=rnd()*1024;b.beginPath();b.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*60;y+=(rnd()-.5)*60;b.lineTo(x,y)}b.stroke()}});
 stoneT.wrapS=stoneT.wrapT=THREE.RepeatWrapping;stoneT.repeat.set(5,1.4);
 const stone=new THREE.MeshStandardMaterial({map:stoneT,roughness:.86,metalness:.04,color:0xd8ccc8});
 const deck=new THREE.Mesh(new THREE.BoxGeometry(3600,60,760),stone);deck.position.set(900,-30,10);deck.receiveShadow=true;G.add(deck);
 const rockM=new THREE.MeshStandardMaterial({color:0x2c2626,roughness:.95,flatShading:true});
 for(let i=0;i<30;i++){const r=new THREE.Mesh(new THREE.DodecahedronGeometry(40+rnd()*70,0),rockM);r.position.set(-800+rnd()*3400,-80-rnd()*60,-370+rnd()*30);r.rotation.set(rnd()*3,rnd()*3,rnd()*3);r.scale.y=.6+rnd()*.6;G.add(r)}
 // sotto il ponte: archi di pietra verso il buio
 for(let i=0;i<6;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(120,700,120),rockM);p.position.set(-300+i*500,-410,-300);G.add(p)}
 // pilastri ai bordi: i muri da cui si rimbalza (in partita il bordo è a 90 e a 1710)
 const pillar=x=>{const P=new THREE.Group(),b=new THREE.Mesh(new THREE.BoxGeometry(150,860,170),stone);b.position.y=430;b.castShadow=true;b.receiveShadow=true;P.add(b);const cap=new THREE.Mesh(new THREE.BoxGeometry(200,50,210),rockM);cap.position.y=880;P.add(cap);for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.ConeGeometry(16,120,6),iron);s.position.set((k-1)*55,960,0);P.add(s)}P.position.set(x,0,-120);G.add(P);return P};
 const pilL=pillar(-20),pilR=pillar(1820);
 // lanterne sui pali (interattive): gabbia di ferro con fiamma e luce che tremola
 const flameT=canvasTex(128,256,b=>{const q=b.createRadialGradient(64,170,2,64,150,110);q.addColorStop(0,'rgba(255,250,200,1)');q.addColorStop(.25,'rgba(255,190,80,.95)');q.addColorStop(.6,'rgba(255,90,20,.45)');q.addColorStop(1,'rgba(255,60,10,0)');b.fillStyle=q;b.beginPath();b.moveTo(64,10);b.quadraticCurveTo(120,150,64,250);b.quadraticCurveTo(8,150,64,10);b.fill()});
 const makeLant=()=>{const L=new THREE.Group();const cage=new THREE.Mesh(new THREE.CylinderGeometry(26,30,70,6,1,true),new THREE.MeshStandardMaterial({color:0x2a2220,roughness:.5,metalness:.7,wireframe:true}));L.add(cage);const top=new THREE.Mesh(new THREE.ConeGeometry(36,30,6),iron);top.position.y=50;L.add(top);const bot=new THREE.Mesh(new THREE.CylinderGeometry(30,24,10,6),iron);bot.position.y=-38;L.add(bot);
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:flameT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fl.scale.set(48,90,1);fl.position.y=6;L.add(fl);const glow=new THREE.Sprite(new THREE.SpriteMaterial({map:G.userData.vglow.material.map,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.5}));glow.scale.set(260,260,1);L.add(glow);L.userData={fl,glow};return L};
 const posts=[];for(let i=0;i<2;i++){const x=LANTX[i],P=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(9,13,470,8),iron);pole.position.y=235;pole.castShadow=true;P.add(pole);const arm=new THREE.Mesh(new THREE.BoxGeometry(110,10,10),iron);arm.position.set(i?-50:50,460,0);P.add(arm);const L=makeLant();L.position.set(i?-95:95,400,0);P.add(L);
  const lt=new LProxy(0xff8a3a,0,900,1.6);lt.position.set(i?-95:95,400,30);P.add(lt);P.position.set(x,0,-250);G.add(P);posts.push({P,L,lt})}
 const fly=makeLant();fly.visible=false;G.add(fly);const flyL=new LProxy(0xff8a3a,0,700,1.6);fly.add(flyL);
 // braci che salgono dal pozzo
 const nE=140,eg=new THREE.BufferGeometry(),ep=new Float32Array(nE*3),eSeed=[];for(let i=0;i<nE;i++){eSeed.push([rnd()*3600-900,rnd()*900,-300-rnd()*900,rnd()]);}eg.setAttribute('position',new THREE.BufferAttribute(ep,3));
 const emb=new THREE.Points(eg,new THREE.PointsMaterial({color:0xff8a3a,size:7,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));emb.frustumCulled=false;G.add(emb);
 // catena dell'arpione (una per lottatore)
 const chainM=new THREE.MeshStandardMaterial({color:0x8a8178,roughness:.4,metalness:.85});
 POZ={G,posts,fly,flyL,emb,eSeed,pilL,pilR};
 G.visible=false;scene.add(G);ARENAS.pozzo=G;
 if(!ROPE.length)ropeInit(chainM)}
// ---------- grafica delle mosse nuove: vale in tutte le arene ----------
const ROPE=[];
function ropeInit(mat){for(let i=0;i<2;i++){const G=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,1,6,1,true),mat||new THREE.MeshStandardMaterial({color:0x8a8178,roughness:.4,metalness:.85}));m.castShadow=true;G.add(m);const tip=new THREE.Mesh(new THREE.ConeGeometry(12,40,4),mat||m.material);G.add(tip);G.visible=false;scene.add(G);ROPE.push({G,m,tip})}}
const _rA=new THREE.Vector3(),_rB=new THREE.Vector3(),_rD=new THREE.Vector3(),_rU=new THREE.Vector3(0,1,0);
function extraDraw(){if(!p1||!p2)return;if(!ROPE.length)ropeInit();
 [p1,p2].forEach((c,i)=>{const R=ROPE[i],r=c.rope;if(!r||!c.rig||!c.rig.B){R.G.visible=false;return}const side=c.f>0?'R':'L',hb=c.rig.B['w'+side]||c.rig.B['l'+side];if(!hb){R.G.visible=false;return}hb.getWorldPosition(_rA);
  const o=c===p1?p2:p1;if(r.hit)_rB.set(o.x,330-o.y,0);else _rB.set(c.x+c.f*(120+r.len),360,0);_rD.copy(_rB).sub(_rA);const L=_rD.length();if(L<5){R.G.visible=false;return}
  R.G.visible=true;R.m.scale.set(1,L,1);R.m.position.copy(_rA).addScaledVector(_rD,.5);R.m.quaternion.setFromUnitVectors(_rU,_rD.clone().normalize());R.tip.position.copy(_rB);R.tip.quaternion.copy(R.m.quaternion)});
 if(POZ&&curArena==='pozzo'){const t=performance.now()*.001;
  const grab=[p1,p2].find(c=>c.m==='lanterna'&&!c.fired);POZ.posts.forEach((q,i)=>{const on=INTER.lant[i]<=tick&&!(grab&&(grab.lantI|0)===i);q.L.visible=on;const fk=.8+.2*Math.sin(t*13+i*3)+.1*Math.sin(t*31+i);q.lt.intensity=on?.8*fk:0;q.L.userData.fl.scale.set(48*fk,90*(.9+.1*fk),1)});
  const s=shots.find(x=>x.lant);POZ.fly.visible=!!s||!!grab;if(s){POZ.fly.position.set(s.x,GROUND-s.y,40);POZ.fly.rotation.z=-s.a*.6;POZ.flyL.intensity=3}else if(grab&&grab.rig&&grab.rig.B){const hb=grab.rig.B[grab.f>0?'wL':'wR']||grab.rig.B[grab.f>0?'lL':'lR'];if(hb){hb.getWorldPosition(_rA);POZ.fly.position.copy(_rA);POZ.fly.position.y-=40;POZ.fly.rotation.z=0}POZ.flyL.intensity=2}else POZ.flyL.intensity=0;
  const P=POZ.emb.geometry.attributes.position;for(let i=0;i<POZ.eSeed.length;i++){const e=POZ.eSeed[i],u=(t*.08*(.6+e[3])+e[3])%1;P.setXYZ(i,e[0]+Math.sin(t*.7+i)*40,-300+u*1300,e[2])}P.needsUpdate=true;POZ.emb.material.opacity=.6+.25*Math.sin(t*2);
  const vg=POZ.G.userData.vglow;vg.material.opacity=.75+.25*Math.sin(t*1.7)*Math.sin(t*.9)}}
// colpo contro il muro: polvere e schegge
function wallHit(c){const x=c.x<900?95:AW-95;dust(x,6);for(let i=0;i<16;i++){const a=Math.random()*6.28,v=3+Math.random()*7;fx.push({x,y:GROUND-200-Math.random()*200+c.y,z:(Math.random()-.5)*40,vz:0,vx:(c.x<900?1:-1)*Math.abs(Math.cos(a))*v,vy:Math.sin(a)*v-3,l:30+Math.random()*20,c:'#6b625d',r:2+Math.random()*3,g:.45,chunk:1})}}
