// mercato.js: «Pescheria», il mercato del pesce di Catania, arena 3D costruita nel codice (niente foto, niente file da scaricare):
// basole di pietra lavica bagnate, muro di lava con gli archi e la facciata barocca chiara sopra, bancarelle con gli ombrelloni,
// pesce sul ghiaccio, la testa del pesce spada dritta sul bancone, cassette di polistirolo, lampadine appese.
// Interazioni (tasto Interazione):
//  - pesce spada: lo prendi dalla bancarella a sinistra e lo usi come una lancia (colpo lungo);
//  - cassetta di ghiaccio: la prendi dalla pila a destra e la lanci (ghiaccio e pesci dappertutto);
//  - bancone del pesce al centro: afferri l'avversario e gli sbatti la faccia sul ghiaccio (come la macchina della boxe).
// La logica (chi può usare cosa, attese, colpi, lanci) è deterministica e va bene online; il resto è solo grafica.
const MERC={FW:3400,FZ:-760,PD:700,SPX:330,CSX:1470,BX:900,G:null,sw:null,swHand:null,crate:null,crHand:null,crFly:null,counter:null,fishIM:null,fishT:null,fishM:[],flops:[]};
function mercReset(){if(typeof krakenClean==='function')krakenClean();MERC.flops.length=0;INTER.merc={sp:0,cs:0,bn:0}}
mercReset();
function mercPick(c){if(typeof PASS!=='undefined'&&PASS.zone)return passPick(c);const I=INTER.merc,S=INTER.sala,o=c===p1?p2:p1;
 if(tick>=I.sp&&Math.abs(c.x-MERC.SPX)<200)return'pescespada';
 if(tick>=I.cs&&Math.abs(c.x-MERC.CSX)<200)return'cassetta';
 if(S&&tick>=S.box.rt&&Math.abs(c.x-MERC.BX)<260&&Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!invul(o)&&!(o.m&&MOVES[o.m]&&MOVES[o.m].stun&&o.m!=='hurt'))return'sbatti';return null}
function mercMove(c,o,M){const I=INTER.merc;
 if(M.merc==='sp'&&c.t===1)I.sp=tick+600;
 if(M.merc==='cs'&&c.t===M.throwAt&&!c.fired){c.fired=true;I.cs=tick+420;shots.push({x:c.x+c.f*110,y:GROUND-420,vx:c.f*14,vy:-3,o:c,a:0,ball:1,cassa:1,h:{dmg:11,kb:9,hs:18,bs:10,launch:9,proj:1}})}}
// ghiaccio e pesci che saltano (solo grafica)
function iceBurst(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI,s=3+Math.random()*10;fx.push({x:x+(Math.random()-.5)*40,y,z:(Math.random()-.5)*80,vz:(Math.random()-.5)*5,vx:Math.cos(a)*s,vy:-Math.sin(a)*s-2,l:40+Math.random()*30,L:40+Math.random()*30,c:Math.random()<.7?'#e8f6ff':'#bfe2f5',r:2+Math.random()*4,g:.5,chunk:1})}
 if(MERC.G)for(let i=0;i<3;i++)MERC.flops.push({x,y:GROUND-y,z:(Math.random()-.5)*120,vx:(Math.random()-.5)*12,vy:8+Math.random()*8,vz:(Math.random()-.5)*6,r:Math.random()*6,k:(MERC.flops.length+i)%3,t:0})}
function swordfishMesh(){if(OGG.pescespada){const W=fitModel(OGG.pescespada,{w:480,ry:Math.PI/2}),G=new THREE.Group();W.position.y=-W.userData.h/2;G.add(W);return G}const G=new THREE.Group(),top=new THREE.MeshStandardMaterial({color:0x3b3c5a,roughness:.25,metalness:.55}),bel=new THREE.MeshStandardMaterial({color:0xc9d2dc,roughness:.2,metalness:.7}),bill=new THREE.MeshStandardMaterial({color:0x2c2d40,roughness:.35,metalness:.4});
 const b1=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),top);b1.scale.set(150,30,24);b1.position.y=4;G.add(b1);const b2=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),bel);b2.scale.set(146,24,22);b2.position.y=-6;G.add(b2);
 const sw=new THREE.Mesh(new THREE.ConeGeometry(7,170,8),bill);sw.rotation.z=-Math.PI/2;sw.position.x=225;G.add(sw);
 const tail=new THREE.Shape();tail.moveTo(0,0);tail.quadraticCurveTo(-30,40,-50,80);tail.quadraticCurveTo(-30,20,-26,0);tail.quadraticCurveTo(-30,-20,-50,-80);tail.quadraticCurveTo(-30,-40,0,0);
 const tl=new THREE.Mesh(new THREE.ShapeGeometry(tail),new THREE.MeshStandardMaterial({color:0x2c2d40,side:THREE.DoubleSide,roughness:.4}));tl.position.x=-142;G.add(tl);
 const fin=new THREE.Shape();fin.moveTo(0,0);fin.lineTo(30,70);fin.lineTo(50,0);const fn=new THREE.Mesh(new THREE.ShapeGeometry(fin),tl.material);fn.position.set(40,26,0);G.add(fn);
 const eye=new THREE.Mesh(new THREE.SphereGeometry(6,10,8),new THREE.MeshStandardMaterial({color:0x111,roughness:.1}));eye.position.set(118,6,16);G.add(eye);const e2=eye.clone();e2.position.z=-16;G.add(e2);
 return G}
function crateMesh(){const G=new THREE.Group(),ps=new THREE.MeshStandardMaterial({color:0xf3f4f2,roughness:.85}),ice=new THREE.MeshStandardMaterial({color:0xe6f4ff,roughness:.15,metalness:.1,transparent:true,opacity:.9});
 const b=new THREE.Mesh(new THREE.BoxGeometry(130,50,80),ps);G.add(b);const i=new THREE.Mesh(new THREE.BoxGeometry(118,10,68),ice);i.position.y=26;G.add(i);
 for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),new THREE.MeshStandardMaterial({color:[0xb8c4cf,0xc0392b,0x9aa7b4,0xd0d6dc][k],roughness:.2,metalness:.6}));f.scale.set(28,7,6);f.position.set(-36+k*24,33,(k%2?-1:1)*14);f.rotation.y=(k-1.5)*.3;G.add(f)}return G}
// pesce vero e proprio (corpo affusolato, coda, dorso scuro e pancia chiara) al posto dell'ellissoide
function fishGeo(){const N=18,K=10,p=[],c=[],ix=[],pr=x=>x<-.72?.2+(-.72-x)*2.9:Math.pow(Math.max(0,1-Math.pow(Math.abs((x-.12)/.9),2.1)),.62)*.98+.05,th=x=>x<-.72?.12:Math.pow(Math.max(0,1-Math.pow(Math.abs((x-.15)/.88),2)),.7)*.95+.05;
 for(let i=0;i<=N;i++){const x=-1+2*i/N;for(let j=0;j<=K;j++){const a=j/K*6.2832,y=Math.sin(a)*pr(x),z=Math.cos(a)*th(x);p.push(x,y,z);const u=Math.sin(a)*.5+.5,b=.9-.62*u*u;c.push(b*.82,b*.9,b)}}for(let i=0;i<N;i++)for(let j=0;j<K;j++){const a=i*(K+1)+j,b=a+K+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();return g}
async function buildMercato(){const [bnM,sfM,fondo,pavI,vic,bin]=await Promise.all([loadOgg('bancone_pesce'),loadOgg('pescespada'),new THREE.TextureLoader().loadAsync('arene/pescheria_fondo.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/vicolo_pavimento.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/vicolo_fondo.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),loadOgg('cestino')]);const G=new THREE.Group(),rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(5151),M=MERC;
 // basole di pietra lavica bagnate (lucide, con pozzanghere)
 const pavT=canvasTex(1024,1024,b=>{b.fillStyle='#2f2d2c';b.fillRect(0,0,1024,1024);for(let r=0;r<8;r++){const y=r*128,off=(r%2)*90;for(let x=-200;x<1024;x+=180+((r*7)%3)*20){const v=34+rnd()*18|0;b.fillStyle=`rgb(${v},${v-2},${v-3})`;b.fillRect(x+off+3,y+3,174,122)}}
  for(let i=0;i<16000;i++){b.fillStyle=`rgba(${rnd()<.5?'0,0,0':'120,115,110'},${rnd()*.18})`;b.fillRect(rnd()*1024,rnd()*1024,1+rnd()*2,1+rnd()*2)}});
 pavT.wrapS=pavT.wrapT=THREE.RepeatWrapping;pavT.repeat.set(8,3);
 const wetT=canvasTex(512,512,b=>{b.fillStyle='#fff';b.fillRect(0,0,512,512);for(let i=0;i<30;i++){const x=rnd()*512,y=rnd()*512,r=20+rnd()*70;const q=b.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#3a3a3a');q.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=q;b.fillRect(x-r,y-r,2*r,2*r)}});wetT.wrapS=wetT.wrapT=THREE.RepeatWrapping;wetT.repeat.set(5,2);
 // la piazza va da una scalinata all'altra (x −160 … 1960): da tutti e due i lati si può sfondare
 if(pavI&&typeof photoFloor==='function'){const pf=photoFloor(2120,2600,texTile(pavI,2120/860,2600/900),0xa8a19a);pf.position.set(900,0,-300);G.add(pf)}else{const pav=new THREE.Mesh(new THREE.PlaneGeometry(2120,2600),new THREE.MeshStandardMaterial({map:pavT,color:0x8a8886,roughness:.42,metalness:.05}));pav.rotation.x=-Math.PI/2;pav.position.set(900,0,-300);pav.receiveShadow=true;G.add(pav)}
 // muro di lava con gli archi (botteghe illuminate dentro) e sopra la facciata barocca chiara con balconi e persiane verdi
 const lavaT=canvasTex(1024,512,b=>{b.fillStyle='#2b2a2a';b.fillRect(0,0,1024,512);for(let r=0;r<8;r++)for(let x=-(r%2)*60;x<1024;x+=120){const v=58+rnd()*26|0;b.fillStyle=`rgb(${v},${v-1},${v-2})`;b.fillRect(x+3,r*64+3,114,58)}for(let i=0;i<9000;i++){b.fillStyle=`rgba(0,0,0,${rnd()*.3})`;b.fillRect(rnd()*1024,rnd()*512,1+rnd()*3,1+rnd()*3)}});lavaT.wrapS=THREE.RepeatWrapping;lavaT.repeat.set(6,1);
 const lava=new THREE.MeshStandardMaterial({map:lavaT,roughness:.92});
 const lime=new THREE.MeshStandardMaterial({color:0xe7dcc2,roughness:.85}),limeD=new THREE.MeshStandardMaterial({color:0xcbbd9e,roughness:.85});
 const WZ=-1050;
 // sfondo: l'immagine della facciata (Meshy) al posto della facciata disegnata
 if(fondo){const FW=MERC.FW,FH=FW*853/1920,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:fondo,toneMapped:false,fog:false}));b.position.set(900,FH/2-6,MERC.FZ);G.add(b);M.fondo=b}
 if(!fondo){const sh=new THREE.Shape();sh.moveTo(-1600,0);sh.lineTo(3400,0);sh.lineTo(3400,620);sh.lineTo(-1600,620);sh.lineTo(-1600,0);const ARX=[-900,-200,500,1300,2000,2700];for(const x of ARX){const h=new THREE.Path();h.moveTo(x-200,0);h.lineTo(x+200,0);h.lineTo(x+200,330);h.absarc(x,330,200,0,Math.PI,false);h.lineTo(x-200,0);sh.holes.push(h)}
  const geo=new THREE.ShapeGeometry(sh,16);{const p=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+1600)/5000*6,p.getY(i)/620)}
  const w=new THREE.Mesh(geo,lava);w.position.set(0,0,WZ);G.add(w);
  const shopT=canvasTex(256,256,b=>{const q=b.createLinearGradient(0,0,0,256);q.addColorStop(0,'#3a2412');q.addColorStop(1,'#a8682a');b.fillStyle=q;b.fillRect(0,0,256,256);for(let i=0;i<5;i++){b.fillStyle=`rgba(255,210,140,${.3+rnd()*.3})`;b.fillRect(20+i*46,60+rnd()*40,30,120)}b.fillStyle='rgba(255,230,170,.9)';b.beginPath();b.arc(128,40,10,0,7);b.fill()});
  for(const x of ARX){const s=new THREE.Mesh(new THREE.PlaneGeometry(400,540),new THREE.MeshBasicMaterial({map:shopT,toneMapped:false,color:0xd8c0a0}));s.position.set(x,270,WZ-100);G.add(s);const sd=new THREE.Mesh(new THREE.BoxGeometry(400,540,120),new THREE.MeshStandardMaterial({color:0x1d1b1a,roughness:.9,side:THREE.BackSide}));sd.position.set(x,270,WZ-60);G.add(sd)}
  const fac=new THREE.Mesh(new THREE.BoxGeometry(5000,900,40),lime);fac.position.set(900,620+450,WZ-10);G.add(fac);
  const cor=new THREE.Mesh(new THREE.BoxGeometry(5000,40,80),limeD);cor.position.set(900,640,WZ+10);G.add(cor);const cor2=new THREE.Mesh(new THREE.BoxGeometry(5000,50,90),limeD);cor2.position.set(900,1520,WZ+10);G.add(cor2);
  const shutT=canvasTex(128,256,b=>{b.fillStyle='#3f6b4a';b.fillRect(0,0,128,256);b.fillStyle='rgba(0,0,0,.35)';for(let y=6;y<256;y+=10)b.fillRect(4,y,120,4);b.fillStyle='rgba(0,0,0,.5)';b.fillRect(62,0,4,256)});
  const iron=new THREE.MeshStandardMaterial({color:0x151515,roughness:.5,metalness:.6});
  for(let x=-1300;x<=3200;x+=350){const win=new THREE.Mesh(new THREE.PlaneGeometry(130,250),new THREE.MeshStandardMaterial({map:shutT,roughness:.7}));win.position.set(x,980,WZ+12);G.add(win);const fr=new THREE.Mesh(new THREE.BoxGeometry(170,30,30),limeD);fr.position.set(x,1125,WZ+20);G.add(fr);
   const bal=new THREE.Mesh(new THREE.BoxGeometry(200,14,70),limeD);bal.position.set(x,850,WZ+45);G.add(bal);for(let k=0;k<9;k++){const r=new THREE.Mesh(new THREE.BoxGeometry(4,80,4),iron);r.position.set(x-90+k*22.5,895,WZ+78);G.add(r)}const rl=new THREE.Mesh(new THREE.BoxGeometry(200,6,6),iron);rl.position.set(x,936,WZ+78);G.add(rl)}
  // cielo del mattino sopra i tetti
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(9000,2000),new THREE.MeshBasicMaterial({map:canvasTex(512,256,b=>{const q=b.createLinearGradient(0,0,0,256);q.addColorStop(0,'#5d93d6');q.addColorStop(1,'#cfe2f2');b.fillStyle=q;b.fillRect(0,0,512,256);for(let i=0;i<14;i++){b.fillStyle='rgba(255,255,255,.5)';b.beginPath();b.ellipse(rnd()*512,40+rnd()*120,30+rnd()*60,8+rnd()*12,0,0,7);b.fill()}}),toneMapped:false,fog:false}));sky.position.set(900,2200,WZ-400);G.add(sky)}
 // colonne di lava alle estremità: i muri da cui si rimbalza
 // ombrelloni delle bancarelle (tela bianca e a strisce), con le lampadine appese
 const tela=(c1,c2)=>canvasTex(256,256,b=>{b.fillStyle=c1;b.fillRect(0,0,256,256);if(c2){b.fillStyle=c2;for(let i=0;i<8;i+=2)b.fillRect(i*32,0,32,256)}b.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<300;i++)b.fillRect(rnd()*256,rnd()*256,2,2)});
 const pole=new THREE.MeshStandardMaterial({color:0x8a8478,metalness:.6,roughness:.4}),bulbM=new THREE.MeshBasicMaterial({color:0xffe2a0,toneMapped:false});
 const umb=(x,z,col)=>{const U=new THREE.Group(),p=new THREE.Mesh(new THREE.CylinderGeometry(6,6,820,8),pole);p.position.y=380;U.add(p);const c=new THREE.Mesh(new THREE.ConeGeometry(430,140,4,1,true),new THREE.MeshStandardMaterial({map:col,side:THREE.DoubleSide,roughness:.9}));c.rotation.y=Math.PI/4;c.position.y=760;U.add(c);
  for(let i=0;i<3;i++){const w=new THREE.Mesh(new THREE.CylinderGeometry(1,1,80,4),pole);w.position.set(-120+i*120,660,0);U.add(w);const bl=new THREE.Mesh(new THREE.SphereGeometry(11,10,8),bulbM);bl.position.set(-120+i*120,618,0);U.add(bl)}U.position.set(x,0,z);G.add(U)};
 if(!fondo){umb(300,-480,tela('#f2efe8','#b3262b'));umb(900,-470,tela('#f4f1ea'));umb(1500,-480,tela('#f2efe8','#2a5ea8'));umb(-300,-560,tela('#f4f1ea'));umb(2100,-560,tela('#f2efe8','#b3262b'))}
 // banconi: legno con il ghiaccio inclinato e il pesce sopra (InstancedMesh: un solo disegno per tutti i pesci)
 const wood=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.8}),iceM=new THREE.MeshStandardMaterial({color:0xe9f5ff,roughness:.12,metalness:.05}),steel=new THREE.MeshStandardMaterial({color:0xb7bcc0,metalness:.8,roughness:.3});
 const fishB=new THREE.SphereGeometry(1,12,8),fishTail=new THREE.ConeGeometry(1,1,4);fishTail.rotateZ(Math.PI/2);
 const fcols=[0xb8c4cf,0xc0392b,0x9aa7b4,0xd8dde2,0x7f8c99],NF=260,fb=new THREE.InstancedMesh(fishB,new THREE.MeshStandardMaterial({roughness:.18,metalness:.65}),NF),ft=new THREE.InstancedMesh(fishTail,new THREE.MeshStandardMaterial({roughness:.3,metalness:.5}),NF);let nf=0;const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),cl=new THREE.Color();
 const counter=(x,z,w,steelTop)=>{if(bnM){// bancone del pesce di Meshy (con il pesce sopra)
   const C=fitModel(bnM,{w:w+40});C.rotation.y=(x*7%5-2)*.02;C.position.set(x,0,z);G.add(C);return C}const C=new THREE.Group(),base=new THREE.Mesh(new THREE.BoxGeometry(w,170,240),steelTop?steel:wood);base.position.y=85;C.add(base);const ice=new THREE.Mesh(new THREE.BoxGeometry(w-30,30,230),iceM);ice.position.set(0,188,-10);ice.rotation.x=.32;C.add(ice);
  for(let i=0;i<Math.floor(w/28)*3&&nf<NF;i++){const fx0=-w/2+30+rnd()*(w-60),fz=-80+rnd()*150,fy=198+(-fz)*.33+6,L=24+rnd()*22;e4.set(.32,rnd()*.6-.3,(rnd()-.5)*.3);q4.setFromEuler(e4);m4.compose(new THREE.Vector3(x+fx0,fy,z+fz),q4,new THREE.Vector3(L,L*.26,L*.2));fb.setMatrixAt(nf,m4);cl.setHex(fcols[(i*7+nf)%5]);fb.setColorAt(nf,cl);
   const tp=new THREE.Vector3(-L*1.05,0,0).applyQuaternion(q4).add(new THREE.Vector3(x+fx0,fy,z+fz));m4.compose(tp,q4,new THREE.Vector3(L*.4,L*.32,L*.06));ft.setMatrixAt(nf,m4);ft.setColorAt(nf,cl);nf++}
  C.position.set(x,0,z);G.add(C);return C};
 counter(300,-400,460);M.counter=counter(900,-340,560,1);counter(1500,-400,460);
 if(bnM)nf=0;fb.count=ft.count=nf;fb.instanceMatrix.needsUpdate=true;G.add(fb);G.add(ft);
 // cartelli dei prezzi scritti a mano
 const price=(t,p)=>canvasTex(256,160,b=>{b.fillStyle='#f4ead0';b.fillRect(0,0,256,160);b.fillStyle='#b3262b';b.font='italic 700 40px Georgia';b.textAlign='center';b.fillText(t,128,62);b.fillStyle='#111';b.font='800 50px Arial';b.fillText(p,128,128)});
 [[300,-400,'Pesce spada','18 €'],[900,-340,'Sarde','3 €'],[1500,-400,'Calamari','12 €']].forEach(([x,z,t,p])=>{const s=new THREE.Mesh(new THREE.PlaneGeometry(110,70),new THREE.MeshStandardMaterial({map:price(t,p),roughness:.9}));s.position.set(x+150,285,z-90);G.add(s);if(x===900)M.ctop=[s]});
 // la testa del pesce spada dritta sul bancone (classica della Pescheria) e il pesce spada da prendere
 {const H=swordfishMesh();H.scale.setScalar(.8);H.rotation.z=Math.PI/2;H.position.set(1500,370,-470);G.add(H)}
 const sw=swordfishMesh();sw.position.set(M.SPX,bnM?262:218,-380);sw.rotation.set(.32,0,0);G.add(sw);M.sw=sw;
 const swh=swordfishMesh();swh.visible=false;scene.add(swh);M.swHand=swh;
 // pila di cassette di polistirolo con il ghiaccio (quella in cima si prende)
 for(let i=0;i<7;i++){const c=crateMesh(),row=i<3?0:i<5?1:2,k=i<3?i:i<5?i-3:0;c.position.set(M.CSX-140+k*140+row*70,25+row*52,-300-(i%2)*20);c.rotation.y=(rnd()-.5)*.2;G.add(c);if(i===6)M.crate=c}
 const ch=crateMesh();ch.visible=false;scene.add(ch);M.crHand=ch;const cf=crateMesh();cf.visible=false;scene.add(cf);M.crFly=cf;
 // secchi e cassette sparse, una bilancia sul bancone centrale
 for(const[x,z]of[[600,-250],[1220,-260],[70,-420],[1720,-420]]){const s=new THREE.Mesh(new THREE.CylinderGeometry(40,32,70,14),new THREE.MeshStandardMaterial({color:[0x2a6fe0,0x2ea44f,0xe3262d,0xf0a020][Math.abs(x)%4],roughness:.5}));s.position.set(x,35,z);G.add(s)}
 {const sc=new THREE.Group(),bs=new THREE.Mesh(new THREE.BoxGeometry(70,40,60),new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.3})),dl=new THREE.Mesh(new THREE.CylinderGeometry(26,26,8,16),new THREE.MeshStandardMaterial({color:0xddd,metalness:.7,roughness:.2}));dl.position.y=28;sc.add(bs);sc.add(dl);sc.position.set(1110,248,-420);G.add(sc);(M.ctop=M.ctop||[]).push(sc)}
 // pesci che saltano (lanci e colpi sul bancone)
 {const IM=new THREE.InstancedMesh(fishGeo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.35,envMap:window.ENVTEX||null}),40);IM.count=0;IM.frustumCulled=false;scene.add(IM);M.fishIM=IM}
 // luci (segnaposto)
 for(const x of[300,900,1500]){const l=new LProxy(0xffd9a0,.8,1100,1.4);l.position.set(x,690,-480);G.add(l)}
 if(typeof buildPassMerc==='function')buildPassMerc(G,pavI,lava,bnM,vic,bin);
 M.G=G;G.visible=false;scene.add(G);ARENAS.mercato=G}
const _mv=new THREE.Vector3(),_mq=new THREE.Quaternion(),_mx=new THREE.Vector3(1,0,0),_mm=new THREE.Matrix4();
function mercDraw(){const M=MERC;const on=M.G&&curArena==='mercato';if(M.swHand)M.swHand.visible=false;if(M.crHand)M.crHand.visible=false;if(M.crFly)M.crFly.visible=false;if(M.fishIM&&!on)M.fishIM.count=0;if(!on)return;const I=INTER.merc,S=INTER.sala;
 // pesce spada: sul bancone finché è libero, in mano durante la mossa
 const sp=[p1,p2].find(c=>c.m==='pescespada'&&c.t>=6);M.sw.visible=tick>=I.sp&&!sp;
 if(sp&&sp.rig&&sp.rig.B){const sd=sp.f>0?'R':'L',hb=sp.rig.B['w'+sd]||sp.rig.B['l'+sd];if(hb){hb.getWorldPosition(_mv);const H=M.swHand;H.visible=true;H.position.copy(_mv);const up=sp.t<12?1.1:sp.t<15?.5:-.06;H.rotation.set(0,sp.f>0?0:Math.PI,up);H.position.x+=sp.f*170*Math.cos(up);H.position.y+=170*Math.sin(up)}}
 // cassetta: in mano prima del lancio, in volo dopo
 const cs=[p1,p2].find(c=>c.m==='cassetta'&&c.t>=4&&!c.fired);if(M.crate)M.crate.visible=tick>=I.cs&&!cs&&!shots.some(s=>s.cassa);
 if(cs&&cs.rig&&cs.rig.B){const hb=cs.rig.B.wR||cs.rig.B.lR,hb2=cs.rig.B.wL||cs.rig.B.lL;if(hb&&hb2){hb.getWorldPosition(_mv);hb2.getWorldPosition(M.crHand.position);M.crHand.position.add(_mv).multiplyScalar(.5);M.crHand.position.y+=10;M.crHand.rotation.set(0,0,0);M.crHand.visible=true}}
 const fl=shots.find(s=>s.cassa);if(fl){M.crFly.visible=true;M.crFly.position.set(fl.x,GROUND-fl.y,20);M.crFly.rotation.z=-fl.a*.5*Math.sign(fl.vx)}
 // bancone centrale: trema quando ci sbatte una faccia, il ghiaccio salta
 if(S&&M.counter){const a=tick-S.box.t;M.counter.rotation.x=a>=0&&a<60&&!(typeof PASS!=='undefined'&&PASS.zone)?-.03*Math.exp(-a/10)*Math.sin(a*.6):0;if(a>=0&&a<20&&M.lastBox!==S.box.t){M.lastBox=S.box.t;if(!(typeof PASS!=='undefined'&&PASS.zone))iceBurst(M.BX,GROUND-210,24);sfx('squish')}}
 // pesci che saltano e sbattono a terra
 const IM=M.fishIM;let n=0;for(const f of M.flops){f.t++;f.vy-=.9;f.x+=f.vx;f.y+=f.vy;f.z+=f.vz;if(f.y<10){f.y=10;f.vy=f.t<90?Math.abs(f.vy)*.5+(Math.random()<.3?6:0):0;f.vx*=.6;f.vz*=.6}f.r+=f.vy?.3:0;if(n<40){_mq.setFromAxisAngle(_mx,f.r);_mm.compose(_mv.set(f.x,f.y,f.z),_mq,new THREE.Vector3(30,8,6));IM.setMatrixAt(n++,_mm)}}
 if(M.flops.length>40)M.flops.splice(0,M.flops.length-40);IM.count=n;IM.instanceMatrix.needsUpdate=true}
