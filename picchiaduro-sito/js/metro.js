// metro.js: «Metro Stesicoro», arena 3D costruita nel codice (niente file da scaricare): banchina di granito, binari nella fossa,
// parete con i cartelli della fermata, gallerie ai due lati, tabellone degli arrivi. Durante l'incontro il treno non passa mai.
// Interazione: il distributore di bibite (afferri l'avversario e gli sbatti la testa sul vetro, come la macchina della boxe).
// Accoppalo della metro (tasto Interazione con FINISCILO!): il vincitore salta sui binari con l'avversario, glielo tiene davanti
// al treno che arriva e il treno gli si spacca addosso in due metà (come Omni-Man in Invincible). Solo grafica, tranne la presa al distributore.
const METRO={VX:1300,BNX:480,TZ:-1000,TZ2:-1720,PE:-330,TD:360,WZ:-2250,G:null,vend:null,crack:null,board:null,train:null,sig:null};
// profondità del pavimento sotto un punto (fossa dei binari): serve a sangue, schegge e pezzi che cadono dentro la fossa
function floorDrop(z){return curArena==='metro'&&z!=null&&z<METRO.PE?METRO.TD:0}
// adatta un modello caricato: misura, scala e appoggio (base a y=0, centrato in x e z), dentro un gruppo
function fitModel(s,o){const m=s.clone(true),W=new THREE.Group();if(o.ry)m.rotation.y=o.ry;W.add(m);W.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(W),sz=bb.getSize(new THREE.Vector3()),k=o.w?o.w/sz.x:o.h?o.h/sz.y:o.l/sz.z;
 m.scale.multiplyScalar(k);m.position.set(-(bb.min.x+sz.x/2)*k,-bb.min.y*k,-(bb.min.z+sz.z/2)*k);W.userData={w:sz.x*k,h:sz.y*k,d:sz.z*k};return W}
// divide un modello in due metà lungo z (triangoli col baricentro sopra o sotto zc), già nelle coordinate del gruppo G
function splitZ(G,zc){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),out=[new THREE.Group(),new THREE.Group()],mm=new THREE.Matrix4(),v=new THREE.Vector3();
 G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count;mm.multiplyMatrices(inv,o.matrixWorld);const nm=new THREE.Matrix3().getNormalMatrix(mm);
  const pos=new Float32Array(n*3),nor=N?new Float32Array(n*3):null,uv=U?new Float32Array(n*2):null;for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(mm);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;if(N){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z}if(U){uv[i*2]=U.getX(i);uv[i*2+1]=U.getY(i)}}
  const ix=g.index?g.index.array:null,nt=ix?ix.length/3:n/3,I=t=>ix?ix[t]:t,A=[[],[]];for(let t=0;t<nt;t++){const a=I(t*3),b=I(t*3+1),c=I(t*3+2);A[(pos[a*3+2]+pos[b*3+2]+pos[c*3+2])/3>=zc?0:1].push(a,b,c)}
  for(let h=0;h<2;h++){if(!A[h].length)continue;const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(h?pos.slice():pos,3));if(nor)q.setAttribute('normal',new THREE.BufferAttribute(h?nor.slice():nor,3));if(uv)q.setAttribute('uv',new THREE.BufferAttribute(uv,2));q.setIndex(A[h]);const me=new THREE.Mesh(q,o.material);me.frustumCulled=false;out[h].add(me)}});
 return out}
// copia di un modello tenendo solo i triangoli che passano il filtro (coordinate del gruppo)
function bakeKeep(G,keep){G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),mm=new THREE.Matrix4(),v=new THREE.Vector3(),out=new THREE.Group();
 G.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count;mm.multiplyMatrices(inv,o.matrixWorld);const nm=new THREE.Matrix3().getNormalMatrix(mm);
  const pos=new Float32Array(n*3),nor=N?new Float32Array(n*3):null,uv=U?new Float32Array(n*2):null;for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(mm);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;if(N){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z}if(U){uv[i*2]=U.getX(i);uv[i*2+1]=U.getY(i)}}
  const ix=g.index?g.index.array:null,nt=ix?ix.length/3:n/3,I=t=>ix?ix[t]:t,A=[];for(let t=0;t<nt;t++){const a=I(t*3),b=I(t*3+1),c=I(t*3+2);if(keep((pos[a*3]+pos[b*3]+pos[c*3])/3,(pos[a*3+1]+pos[b*3+1]+pos[c*3+1])/3,(pos[a*3+2]+pos[b*3+2]+pos[c*3+2])/3))A.push(a,b,c)}
  const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(pos,3));if(nor)q.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)q.setAttribute('uv',new THREE.BufferAttribute(uv,2));q.setIndex(A);out.add(new THREE.Mesh(q,o.material))});return out}
function metroPick(c){const S=INTER.sala,o=c===p1?p2:p1;if(INTER.merc&&tick>=INTER.merc.bn&&Math.abs(c.x-METRO.BNX)<230)return'estintore';
 if(tick>=S.box.rt&&Math.abs(c.x-METRO.VX)<260&&Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!invul(o)&&!(o.m&&MOVES[o.m]&&MOVES[o.m].stun&&o.m!=='hurt'))return'sbatti';return null}
async function buildMetro(){const [vmM,,,estG,fondo]=await Promise.all([loadOgg('distributori'),loadOgg('treno'),loadOgg('persone'),loadOgg('estintore'),new THREE.TextureLoader().loadAsync('arene/metro_fondo.jpg').catch(()=>null)]);const G=new THREE.Group(),rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(7713),M=METRO;
 // banchina: lastre di granito chiaro lucide, con le fughe
 const granT=canvasTex(1024,1024,b=>{b.fillStyle='#b9b6b0';b.fillRect(0,0,1024,1024);for(let i=0;i<26000;i++){const v=rnd();b.fillStyle=v<.45?`rgba(40,38,36,${rnd()*.22})`:v<.8?`rgba(255,255,255,${rnd()*.18})`:`rgba(120,90,80,${rnd()*.15})`;b.fillRect(rnd()*1024,rnd()*1024,1+rnd()*3,1+rnd()*3)}
  b.strokeStyle='rgba(60,58,56,.55)';b.lineWidth=3;for(let i=0;i<=4;i++){b.beginPath();b.moveTo(i*256,0);b.lineTo(i*256,1024);b.stroke();b.beginPath();b.moveTo(0,i*256);b.lineTo(1024,i*256);b.stroke()}});
 granT.wrapS=granT.wrapT=THREE.RepeatWrapping;granT.repeat.set(9,3);
 const gran=new THREE.MeshStandardMaterial({map:granT,color:0x8a8a8a,roughness:.26,metalness:.05});
 const plat=new THREE.Mesh(new THREE.BoxGeometry(7000,60,1500),gran);plat.position.set(900,-30,M.PE+750);plat.receiveShadow=true;G.add(plat);
 // striscia gialla tattile e linea bianca sul bordo
 const tacT=canvasTex(256,64,b=>{b.fillStyle='#e8b818';b.fillRect(0,0,256,64);b.fillStyle='rgba(0,0,0,.18)';for(let x=8;x<256;x+=16)for(let y=8;y<64;y+=16){b.beginPath();b.arc(x,y,4,0,7);b.fill()}});tacT.wrapS=THREE.RepeatWrapping;tacT.repeat.set(60,1);
 const tac=new THREE.Mesh(new THREE.PlaneGeometry(7000,62),new THREE.MeshStandardMaterial({map:tacT,roughness:.6}));tac.rotation.x=-Math.PI/2;tac.position.set(900,.6,M.PE+64);G.add(tac);
 const wl=new THREE.Mesh(new THREE.PlaneGeometry(7000,10),new THREE.MeshBasicMaterial({color:0xf2f2ee}));wl.rotation.x=-Math.PI/2;wl.position.set(900,.7,M.PE+108);G.add(wl);
 // fossa: parete della banchina, fondo di ghiaia e cemento, traversine e rotaie
 const conc=new THREE.MeshStandardMaterial({color:0x56534f,roughness:.9});
 const face=new THREE.Mesh(new THREE.BoxGeometry(7000,M.TD+40,40),conc);face.position.set(900,-(M.TD+40)/2,M.PE-20);G.add(face);
 const lip=new THREE.Mesh(new THREE.BoxGeometry(7000,24,50),new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:.5}));lip.position.set(900,-12,M.PE+5);G.add(lip);
 const gravT=canvasTex(512,512,b=>{b.fillStyle='#3b3835';b.fillRect(0,0,512,512);for(let i=0;i<9000;i++){const v=40+rnd()*90|0;b.fillStyle=`rgb(${v},${v-4},${v-8})`;b.beginPath();b.arc(rnd()*512,rnd()*512,1+rnd()*4,0,7);b.fill()}});gravT.wrapS=gravT.wrapT=THREE.RepeatWrapping;gravT.repeat.set(20,4);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(9000,M.PE-M.WZ+40),new THREE.MeshStandardMaterial({map:gravT,roughness:.95}));gr.rotation.x=-Math.PI/2;gr.position.set(900,-M.TD,(M.PE+M.WZ)/2);gr.receiveShadow=true;G.add(gr);
 {const n=46,sl=new THREE.InstancedMesh(new THREE.BoxGeometry(80,26,780),new THREE.MeshStandardMaterial({color:0x5d5852,roughness:.85}),n),m=new THREE.Matrix4();for(let i=0;i<n;i++){m.makeTranslation(-3200+i*210,-M.TD+13,M.TZ);sl.setMatrixAt(i,m)}G.add(sl);const s2=sl.clone();s2.position.z=M.TZ2-M.TZ;G.add(s2)}
 const steel=new THREE.MeshStandardMaterial({color:0x9a9a9e,roughness:.3,metalness:.85});
 for(const z0 of[M.TZ,M.TZ2])for(const dz of[-255,255]){const r=new THREE.Mesh(new THREE.BoxGeometry(9000,46,26),steel);r.position.set(900,-M.TD+26+23,z0+dz);G.add(r)}
 // parete di fondo: pannelli smaltati chiari, fascia rossa, cartelli STESICORO e manifesti
 const wallT=canvasTex(1024,512,b=>{b.fillStyle='#d9d6cf';b.fillRect(0,0,1024,512);for(let x=0;x<1024;x+=128)for(let y=0;y<512;y+=128){const v=rnd()*14|0;b.fillStyle=`rgba(${v},${v},${v},.08)`;b.fillRect(x+2,y+2,124,124)}
  b.strokeStyle='rgba(90,90,90,.45)';b.lineWidth=3;for(let x=0;x<=1024;x+=128){b.beginPath();b.moveTo(x,0);b.lineTo(x,512);b.stroke()}for(let y=0;y<=512;y+=128){b.beginPath();b.moveTo(0,y);b.lineTo(1024,y);b.stroke()}
  b.fillStyle='#b3161b';b.fillRect(0,250,1024,26);b.fillStyle='#262626';b.fillRect(0,276,1024,6);
  // parte bassa (dentro la fossa): cemento scuro sporco, così da davanti si vede lo stacco dei binari
  const q=b.createLinearGradient(0,372,0,512);q.addColorStop(0,'#3a3835');q.addColorStop(1,'#1c1b1a');b.fillStyle=q;b.fillRect(0,372,1024,140);for(let i=0;i<900;i++){b.fillStyle=`rgba(0,0,0,${rnd()*.25})`;b.fillRect(rnd()*1024,372+rnd()*140,2+rnd()*8,1+rnd()*5)}b.fillStyle='#111';b.fillRect(0,368,1024,6)});wallT.wrapS=THREE.RepeatWrapping;wallT.repeat.set(7,1);
 const wallM=new THREE.MeshStandardMaterial({map:wallT,roughness:.4,metalness:.05});
 const WALL0=G.children.length;
 const wall=new THREE.Mesh(new THREE.PlaneGeometry(9000,1560),wallM);wall.position.set(900,1200-780-M.TD,M.WZ);G.add(wall);
 const sign=canvasTex(1024,192,b=>{b.fillStyle='#14233f';b.fillRect(0,0,1024,192);b.fillStyle='#b3161b';b.fillRect(0,0,1024,14);b.fillRect(0,178,1024,14);
  b.fillStyle='#fff';b.fillRect(40,36,120,120);b.fillStyle='#b3161b';b.font='900 112px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText('M',100,100);
  b.fillStyle='#fff';b.font='800 104px Arial';b.textAlign='left';b.fillText('STESICORO',200,102)});
 for(const x of[-520,900,2320]){const s=new THREE.Mesh(new THREE.PlaneGeometry(760,142),new THREE.MeshBasicMaterial({map:sign,toneMapped:false}));s.position.set(x,560,M.WZ+4);G.add(s)}
 const ad=(t1,t2,c1,c2,ic)=>canvasTex(512,360,b=>{const q=b.createLinearGradient(0,0,0,360);q.addColorStop(0,c1);q.addColorStop(1,c2);b.fillStyle=q;b.fillRect(0,0,512,360);b.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<9;i++){b.beginPath();b.arc(rnd()*512,rnd()*360,20+rnd()*60,0,7);b.fill()}
  b.font='120px serif';b.textAlign='center';b.fillText(ic,256,170);b.fillStyle='#fff';b.font='900 46px Arial';b.fillText(t1,256,262);b.font='700 26px Arial';b.fillStyle='rgba(255,255,255,.9)';b.fillText(t2,256,306)});
 const ads=[ad('GRANITA & BRIOSCIA','dalle 6 del mattino','#e35b2a','#7a1c10','🍧'),ad('ARANCINI CALDI','uscita Via Etnea','#e9a92c','#8a4a10','🍙'),ad('CAFUDDRA!','il torneo in piazza','#3a0d10','#0c0405','🥊'),ad('CAVALLO IN BRODO','solo il giovedì','#1f6b4a','#0b2a1d','🍲')];
 [-140,420,1380,1940].forEach((x,i)=>{const fr=new THREE.Mesh(new THREE.BoxGeometry(400,290,12),new THREE.MeshStandardMaterial({color:0x2a2a2c,metalness:.6,roughness:.4}));fr.position.set(x,240,M.WZ+8);G.add(fr);const p=new THREE.Mesh(new THREE.PlaneGeometry(376,266),new THREE.MeshStandardMaterial({map:ads[i],roughness:.25,emissive:0xffffff,emissiveMap:ads[i],emissiveIntensity:.35}));p.position.set(x,240,M.WZ+15);G.add(p)});
 // canalina dei cavi lungo la parete e luci di servizio
 const tray=new THREE.Mesh(new THREE.BoxGeometry(9000,30,40),new THREE.MeshStandardMaterial({color:0x3b3d40,metalness:.5,roughness:.5}));tray.position.set(900,-120,M.WZ+30);G.add(tray);
 const WALL1=G.children.length;
 // soffitto e neon (due file: sopra la banchina e sopra i binari)
 const ceil=new THREE.Mesh(new THREE.PlaneGeometry(9000,2400),new THREE.MeshStandardMaterial({color:0x2f2f33,roughness:.9}));ceil.rotation.x=Math.PI/2;ceil.position.set(900,1180,-900);ceil.scale.y=1.5;G.add(ceil);
 const neonM=new THREE.MeshBasicMaterial({color:0xf4f8ff,toneMapped:false}),hous=new THREE.MeshStandardMaterial({color:0x555559,metalness:.4,roughness:.5});
 const neonFar=[];for(const z of[-120,M.TZ,M.TZ2])for(let x=-1400;x<=3200;x+=460){const h=new THREE.Mesh(new THREE.BoxGeometry(330,14,46),hous);h.position.set(x,1150,z);G.add(h);const n=new THREE.Mesh(new THREE.BoxGeometry(300,8,22),neonM);n.position.set(x,1140,z);G.add(n);if(z===M.TZ2)neonFar.push(h,n)}
 // sfondo dipinto (stazione Giovanni XXIII: banchina di fronte, piastrelle, orologio, tabellone Stesicoro / Poggio Lupo):
 // sostituisce parete, cartelli e manifesti fatti col codice; i binari, la fossa e le gallerie restano in 3D
 if(fondo){for(const o of G.children.slice(WALL0,WALL1))o.visible=false;fondo.colorSpace=THREE.SRGBColorSpace;fondo.anisotropy=8;const H=2420,Wd=H*2048/790,bd=new THREE.Mesh(new THREE.PlaneGeometry(Wd,H),new THREE.MeshBasicMaterial({map:fondo,toneMapped:false,fog:false}));bd.position.set(900,-M.TD+H/2-40,M.WZ);G.add(bd);
  ceil.scale.y=.85;ceil.position.z=-560;for(const o of neonFar)o.visible=false}
 // colonne alle estremità della banchina: i muri da cui si rimbalza (in partita il bordo è a 90 e a 1710)
 const colM=new THREE.MeshStandardMaterial({map:wallT.clone(),roughness:.35});colM.map.repeat.set(.5,1.6);colM.map.needsUpdate=true;
 // i due capi della banchina: muro piastrellato con l'uscita (scale) e il cartello verde; i distributori e la panchina stanno qui, lontano dai binari
 const usc=canvasTex(256,96,b=>{b.fillStyle='#1d7a3a';b.fillRect(0,0,256,96);b.fillStyle='#fff';b.font='800 44px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText('USCITA',140,50);b.beginPath();b.moveTo(18,50);b.lineTo(46,28);b.lineTo(46,72);b.fill()});
 for(const x of[-170,1970]){const s=x<0?1:-1,w=new THREE.Mesh(new THREE.BoxGeometry(60,1200,2400),colM);w.position.set(x,600,M.PE+1200);G.add(w);
  const op=new THREE.Mesh(new THREE.PlaneGeometry(520,620),new THREE.MeshBasicMaterial({color:0x0c0c0e}));op.rotation.y=s*Math.PI/2;op.position.set(x+s*31,310,700);G.add(op);
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(220,82),new THREE.MeshBasicMaterial({map:usc,toneMapped:false}));sg.rotation.y=s*Math.PI/2;sg.position.set(x+s*32,700,700);if(s<0)sg.scale.x=1;G.add(sg)}
 // panchina e cestino (arredo)
 // estintore su un supporto a colonnina (interattivo) e il cartello rosso; la panchina vera è sullo sfondo, sulla banchina di fronte
 const estM=()=>{const E=new THREE.Group(),red=new THREE.MeshStandardMaterial({color:0xc8141c,roughness:.3,metalness:.2}),blk=new THREE.MeshStandardMaterial({color:0x151515,roughness:.5}),chr=new THREE.MeshStandardMaterial({color:0xcccccc,metalness:.9,roughness:.2});
  const b=new THREE.Mesh(new THREE.CylinderGeometry(34,34,230,18),red);b.position.y=115;E.add(b);const tp=new THREE.Mesh(new THREE.SphereGeometry(34,18,10,0,6.29,0,1.57),red);tp.position.y=230;E.add(tp);
  const v=new THREE.Mesh(new THREE.CylinderGeometry(12,14,40,10),chr);v.position.y=270;E.add(v);const hd=new THREE.Mesh(new THREE.BoxGeometry(70,12,18),blk);hd.position.set(18,292,0);hd.rotation.z=-.2;E.add(hd);
  const hose=new THREE.Mesh(new THREE.TorusGeometry(46,6,6,16,Math.PI*1.2),blk);hose.position.set(30,230,0);hose.rotation.z=-1.9;E.add(hose);const nz=new THREE.Mesh(new THREE.ConeGeometry(12,46,10),blk);nz.position.set(74,186,0);nz.rotation.z=Math.PI*.9;E.add(nz);
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(50,70),new THREE.MeshBasicMaterial({color:0xf2f2f2}));lb.position.set(0,120,34.5);E.add(lb);return E};
 {const st=new THREE.Mesh(new THREE.BoxGeometry(90,420,60),new THREE.MeshStandardMaterial({color:0x9a9fa4,metalness:.7,roughness:.35}));st.position.set(M.BNX,210,-262);G.add(st);M.stand=[st];
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(80,80),new THREE.MeshBasicMaterial({map:canvasTex(128,128,b=>{b.fillStyle='#c8141c';b.fillRect(0,0,128,128);b.fillStyle='#fff';b.fillRect(52,18,24,70);b.beginPath();b.arc(64,96,14,0,7);b.fill();b.font='900 20px Arial';b.textAlign='center';b.fillText('ESTINTORE',64,124)}),toneMapped:false}));sg.position.set(M.BNX,470,-231);G.add(sg);M.stand.push(sg);
  const E=estG?fitModel(estG,{h:300}):estM();E.position.set(M.BNX,40,-200);G.add(E);M.bench=E;
  if(estG){const EH=fitModel(estG,{h:300}),bb=new THREE.Box3().setFromObject(EH),W=bb.max.x-bb.min.x,Hh=bb.max.y-bb.min.y,cut=bb.min.x+W*.62;
   const kept=bakeKeep(EH,(x,y)=>!(x>cut&&y<Hh*.8));kept.visible=false;scene.add(kept);M.benchH=kept;M.estA=new THREE.Vector3(bb.min.x+W*.66,Hh*.8,0);M.estH=Hh;
   M.hose=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({color:0x111111,roughness:.6}));M.hose.frustumCulled=false;M.hose.visible=false;scene.add(M.hose);
   M.nozzle=new THREE.Mesh(new THREE.ConeGeometry(11,46,10),new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:.4}));M.nozzle.visible=false;scene.add(M.nozzle)}else{const EH=estM();EH.children.forEach(o=>{if(o.geometry&&o.geometry.type==='TorusGeometry')o.visible=false;if(o.geometry&&o.geometry.type==='ConeGeometry')o.visible=false});
  const blk=new THREE.MeshStandardMaterial({color:0x151515,roughness:.5});const hs=new THREE.Mesh(new THREE.CylinderGeometry(6,6,150,8),blk);hs.rotation.z=Math.PI/2;hs.position.set(100,235,0);EH.add(hs);
  const nz=new THREE.Mesh(new THREE.ConeGeometry(14,50,10),blk);nz.rotation.z=-Math.PI/2;nz.position.set(195,235,0);EH.add(nz);const tip=new THREE.Object3D();tip.position.set(225,235,0);EH.add(tip);M.estTip=tip;
  EH.visible=false;scene.add(EH);M.benchH=EH}}
 {const c=new THREE.Mesh(new THREE.CylinderGeometry(40,36,150,14,1,true),new THREE.MeshStandardMaterial({color:0x6b7377,metalness:.7,roughness:.4,side:THREE.DoubleSide}));c.position.set(-80,75,380);G.add(c)}
 // distributore di bibite (interattivo): vetrina illuminata con le lattine, il vetro si crepa quando ci sbatte una testa
 {const V=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(300,560,190),new THREE.MeshStandardMaterial({color:0xb5121b,roughness:.35,metalness:.25}));body.position.y=280;V.add(body);
  const shelfT=canvasTex(256,384,b=>{b.fillStyle='#0d0f14';b.fillRect(0,0,256,384);const C=['#e3262d','#f2f2f2','#2a6fe0','#f0a020','#2ea44f','#7a2ad0'];for(let r=0;r<5;r++){b.fillStyle='#444';b.fillRect(0,64+r*72,256,5);for(let i=0;i<5;i++){const x=18+i*48,y=24+r*72;b.fillStyle=C[(r*2+i)%6];b.fillRect(x,y,30,40);b.fillStyle='rgba(255,255,255,.45)';b.fillRect(x+4,y+3,5,34);b.fillStyle='#bbb';b.fillRect(x,y,30,4)}}});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(190,380),new THREE.MeshStandardMaterial({map:shelfT,emissive:0xffffff,emissiveMap:shelfT,emissiveIntensity:.65,roughness:.1}));gl.position.set(-35,330,96);V.add(gl);
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(70,380),new THREE.MeshStandardMaterial({color:0x1d1d1f,roughness:.4,metalness:.5}));panel.position.set(110,330,96);V.add(panel);
  const slot=new THREE.Mesh(new THREE.PlaneGeometry(220,60),new THREE.MeshStandardMaterial({color:0x111,roughness:.6}));slot.position.set(-20,70,96);V.add(slot);
  const crackT=canvasTex(256,512,b=>{b.clearRect(0,0,256,512);b.strokeStyle='rgba(235,245,255,.95)';b.lineWidth=2.2;const cx=120,cy=210;for(let i=0;i<16;i++){let a=i/16*6.28+rnd()*.3,x=cx,y=cy;b.beginPath();b.moveTo(x,y);for(let k=0;k<6;k++){x+=Math.cos(a)*(18+rnd()*26);y+=Math.sin(a)*(18+rnd()*26);a+=(rnd()-.5)*.6;b.lineTo(x,y)}b.stroke()}
   b.lineWidth=1.4;for(let r=20;r<140;r+=26){b.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.28,rr=r*(.8+rnd()*.4);b.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}b.stroke()}const q=b.createRadialGradient(cx,cy,0,cx,cy,40);q.addColorStop(0,'rgba(140,10,15,.85)');q.addColorStop(1,'rgba(140,10,15,0)');b.fillStyle=q;b.fillRect(0,0,256,512)});
  const ck=new THREE.Mesh(new THREE.PlaneGeometry(190,380),new THREE.MeshBasicMaterial({map:crackT,transparent:true,depthWrite:false}));ck.position.set(-35,330,98);ck.visible=false;V.add(ck);
  const top=new THREE.Mesh(new THREE.PlaneGeometry(280,60),new THREE.MeshBasicMaterial({map:canvasTex(256,64,b=>{b.fillStyle='#fff';b.fillRect(0,0,256,64);b.fillStyle='#b5121b';b.font='900 30px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText('BIBITE FRESCHE',128,34)}),toneMapped:false}));top.position.set(0,515,96);V.add(top);
  V.position.set(M.VX,0,-250);G.add(V);M.vend=V;M.crack=ck;M.cans=[];
  if(vmM){// modello Meshy dei due distributori (blu e giallo): sostituisce quello fatto col codice; il vetro crepato va su quello blu
   const W=fitModel(vmM,{h:540});for(const o of[...V.children])if(o!==ck)V.remove(o);V.add(W);const w=W.userData.w,d=W.userData.d;ck.position.set(-w*.275,330,d/2+4);ck.scale.set(.85,.8,1);V.position.x=M.VX+w*.275;V.position.z=-250}}
 // tabellone degli arrivi appeso al soffitto (LED arancioni)
 {const cv=document.createElement('canvas');cv.width=512;cv.height=96;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;const B=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(560,120,40),new THREE.MeshStandardMaterial({color:0x1a1a1c,metalness:.5,roughness:.5}));B.add(box);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(520,96),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));scr.position.z=21;B.add(scr);for(const x of[-200,200]){const r=new THREE.Mesh(new THREE.CylinderGeometry(3,3,330,6),hous);r.position.set(x,225,0);B.add(r)}
  B.position.set(900,930,-380);G.add(B);M.board={cv,tx,last:''}}
 // gallerie ai due lati: muro con l'arco nero, segnale luminoso
 const tun=x=>{const sh=new THREE.Shape();sh.moveTo(-1200,-M.TD);sh.lineTo(1200,-M.TD);sh.lineTo(1200,1200);sh.lineTo(-1200,1200);sh.lineTo(-1200,-M.TD);const h=new THREE.Path();h.moveTo(-700,-M.TD);h.lineTo(700,-M.TD);h.lineTo(700,500);h.absarc(0,500,700,0,Math.PI,false);h.lineTo(-700,-M.TD);sh.holes.push(h);
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,16),new THREE.MeshStandardMaterial({color:0x4a4845,roughness:.9,side:THREE.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(x,0,(M.TZ+M.TZ2)/2);G.add(m);
  const dk=new THREE.Mesh(new THREE.BoxGeometry(3000,1500,1500),new THREE.MeshBasicMaterial({color:0x050506,side:THREE.BackSide}));dk.position.set(x+(x>900?1500:-1500),300,(M.TZ+M.TZ2)/2);G.add(dk)};
 tun(-1500);tun(3300);
 {const S=new THREE.Group(),bx=new THREE.Mesh(new THREE.BoxGeometry(40,110,40),new THREE.MeshStandardMaterial({color:0x111}));S.add(bx);const lr=new THREE.Mesh(new THREE.SphereGeometry(13,12,8),new THREE.MeshBasicMaterial({color:0xff2a1a,toneMapped:false}));lr.position.set(0,26,22);S.add(lr);const lg=new THREE.Mesh(new THREE.SphereGeometry(13,12,8),new THREE.MeshBasicMaterial({color:0x103a18,toneMapped:false}));lg.position.set(0,-24,22);S.add(lg);
  S.position.set(3200,420,M.TZ+560);S.rotation.y=-Math.PI/2;G.add(S);M.sig={lr,lg}}
 // luci (segnaposto: le luci vere sono poche e condivise)
 for(const x of[300,1500]){const l=new LProxy(0xe8f0ff,1.1,2200,1.1);l.position.set(x,1000,-300);G.add(l)}
 M.G=G;G.visible=false;scene.add(G);ARENAS.metro=G}
// panchina: attesa di 10 s dopo che si è rotta (logica deterministica)
function metroMove(c,o,M){if(M.metro==='bn'&&c.t===1)INTER.merc.bn=tick+600;if(M.foam&&c.t>=16&&c.t<=42&&o.m==='hurt'&&!(o.foam>tick))o.foam=tick+70}
// ---------- disegno in partita: tabellone, distributore, panchina ----------
function metroDraw(){if(METRO.benchH)METRO.benchH.visible=false;if(!METRO.G||curArena!=='metro')return;const M=METRO,S=INTER.sala;const tf=state==='fatality'&&fatKind==='treno';if(M.vend)M.vend.visible=!tf;for(const o of M.stand||[])o.visible=!tf;if(tf){if(M.bench)M.bench.visible=false;}
 if(M.bench&&INTER.merc&&!tf){const b=[p1,p2].find(c=>c.m==='estintore');M.bench.visible=tick>=INTER.merc.bn&&!b;
  if(M.hose){M.hose.visible=false;M.nozzle.visible=false}
  if(b&&b.rig&&b.rig.B){const ns=nearS(b),fs=ns==='R'?'L':'R',hN=handW(b,ns),hF=handW(b,fs),H=M.benchH;H.visible=true;
   if(M.hose){const ry=b.f>0?0:Math.PI;H.rotation.set(0,ry,0);H.position.set(hF.x,hF.y-M.estH*.96,hF.z+10);H.updateMatrixWorld(true);
    const A=M.estA.clone().applyMatrix4(H.matrixWorld),dir=new THREE.Vector3(b.f,0,0),tipP=hN.clone().addScaledVector(dir,34),mid=A.clone().lerp(hN,.5);mid.y-=70;
    const curve=new THREE.CatmullRomCurve3([A,A.clone().add(new THREE.Vector3(b.f*20,-60,0)),mid,hN.clone().addScaledVector(dir,-10)]);M.hose.geometry.dispose();M.hose.geometry=new THREE.TubeGeometry(curve,20,6,6);M.hose.visible=true;
    M.nozzle.visible=true;M.nozzle.position.copy(hN).addScaledVector(dir,14);M.nozzle.rotation.set(0,0,b.f>0?-Math.PI/2:Math.PI/2);
    if(b.t>=4&&b.t<8&&M.pinT!==INTER.merc.bn){M.pinT=INTER.merc.bn;sfx('click');fx.push({x:hF.x,y:GROUND-hF.y+20,z:hF.z+20,vx:-b.f*4,vy:-7,vz:2,l:40,L:40,c:'#c0c0c0',r:3,g:.5,chunk:1})}
    // getto di schiuma: cono che si allarga, rallenta e ricade; dove tocca il pavimento resta una chiazza bianca
    if(b.t>=10&&b.t<42){if(b.t===10||b.t===22||b.t===34)sfx('aria');for(let i=0;i<14;i++){const sp=.12*(Math.random()-.5),v0=24+Math.random()*10;fx.push({x:tipP.x,y:GROUND-tipP.y+(Math.random()-.5)*4,z:tipP.z+(Math.random()-.5)*4,vx:b.f*v0*Math.cos(sp),vy:v0*Math.sin(sp)-1.5,vz:(Math.random()-.5)*2,l:30+Math.random()*20,L:50,c:'#f4f7f9',r:1.6+Math.random()*2.2,g:.42,smoke:1,foam:1,liq:1,drag:.985,stain:Math.random()<.35?1:0})}for(let i=0;i<4;i++){const sp=.3*(Math.random()-.5),v0=10+Math.random()*10;fx.push({x:tipP.x+b.f*20,y:GROUND-tipP.y,z:tipP.z,vx:b.f*v0*Math.cos(sp),vy:v0*Math.sin(sp),vz:(Math.random()-.5)*3,l:40+Math.random()*24,L:64,c:'#f2f5f7',r:4+Math.random()*5,g:.12,smoke:1,foam:1,drag:.92,grow:.9,stain:Math.random()<.2?1:0})}}}
   else{const hb=b.rig.B[b.f>0?'wR':'wL']||b.rig.B.lR;if(hb){const a=new THREE.Vector3();hb.getWorldPosition(a);H.scale.setScalar(.8);H.rotation.set(0,b.f>0?0:Math.PI,0);H.position.copy(a);H.position.x-=b.f*190*.8;H.position.y-=200*.8;H.position.z+=40}}}
  // chi è stato colpito ha la faccia piena di schiuma
  for(const c of[p1,p2])if(c.foam>tick&&c.rig&&(tick%2===0)){const hp=headW(c);for(let i=0;i<2;i++)fx.push({x:hp.x+(Math.random()-.5)*60,y:GROUND-hp.y+(Math.random()-.5)*60,z:hp.z+20,vx:(Math.random()-.5)*1.2,vy:.6+Math.random()*1.2,l:40,L:40,c:'#f4f7f9',r:5+Math.random()*7,g:.08,smoke:1,foam:1,drag:.9,stain:Math.random()<.1?1:0})}}
 const arr=state==='fatality'&&fatKind==='treno'&&fatT>60&&fatT<230,txt=arr?((tick>>4)&1?'TRENO IN ARRIVO':'  ALLONTANARSI  '):((tick>>8)&1?'POGGIO LUPO  6\'':'STESICORO    2\'');
 if(M.board&&txt!==M.board.last){M.board.last=txt;const b=M.board.cv.getContext('2d');b.fillStyle='#0a0705';b.fillRect(0,0,512,96);b.font='700 40px "Courier New",monospace';b.textAlign='center';b.textBaseline='middle';b.shadowColor='#ff9a20';b.shadowBlur=10;b.fillStyle=arr?'#ffb02a':'#ff9a20';b.fillText(txt,256,50);b.shadowBlur=0;b.fillStyle='rgba(0,0,0,.35)';for(let x=0;x<512;x+=4)b.fillRect(x,0,1,96);M.board.tx.needsUpdate=true}
 if(M.sig){const g=arr;M.sig.lr.material.color.set(g?0x3a0806:0xff2a1a);M.sig.lg.material.color.set(g?0x2aff5a:0x103a18)}
 if(M.vend&&S){const a=tick-S.box.t;M.vend.rotation.x=a>=0&&a<90?-.05*Math.exp(-a/14)*Math.sin(a*.55):0;M.crack.visible=S.box.t>0&&a>=0&&a<900;
  // a ogni colpo cade una lattina dallo sportello
  if(a>=0&&a<20&&M.lastBox!==S.box.t){M.lastBox=S.box.t;const c=new THREE.Mesh(new THREE.CylinderGeometry(14,14,44,12),new THREE.MeshStandardMaterial({color:[0xe3262d,0x2a6fe0,0xf0a020][M.cans.length%3],metalness:.7,roughness:.3}));c.position.set(M.VX,40,-150);METRO.G.add(c);M.cans.push({m:c,vx:(Math.random()-.5)*5,vy:6,vz:6+Math.random()*3,r:(Math.random()-.5)*.3});if(M.cans.length>8){const o=M.cans.shift();METRO.G.remove(o.m)}sfx('lattina')}
  for(const c of M.cans){if(c.vy===0&&c.vx===0)continue;c.vy-=.8;c.m.position.x+=c.vx;c.m.position.y+=c.vy;c.m.position.z+=c.vz;c.m.rotation.z+=c.r;if(c.m.position.y<14){c.m.position.y=14;c.vy=Math.abs(c.vy)>3?-c.vy*.35:0;c.vx*=.7;c.vz*=.7;c.m.rotation.x=Math.PI/2;if(c.vy===0){c.vx=0;c.vz=0}}}}}
// ---------- il treno: due carrozze, ognuna fatta di due metà (destra e sinistra) che si possono aprire ----------
const TR={L:4600,gap:70,Wd:900,cars:[],G:null,lights:[],pax:[],deb:[],splat:[]};
// passeggeri: manichini semplici (gambe, busto, braccia, testa) dentro le carrozze. Quelli sulla linea del taglio vengono fatti a pezzi.
const PAXG={leg:new THREE.CapsuleGeometry(25,200,4,10),tor:new THREE.CapsuleGeometry(56,120,6,12),arm:new THREE.CapsuleGeometry(18,170,4,8),head:new THREE.SphereGeometry(40,16,12),hair:new THREE.SphereGeometry(43,14,8,0,6.29,0,1.5)};
PAXG.tor.scale(1,1,.62);
const PAXC=[0x2b3a52,0x5a2626,0x34483a,0x8f7b5a,0x3c3c40,0x56465e,0x9a958a,0x1d1d20,0x6a5a48];
function paxMesh(i,y0,sit){const G=new THREE.Group(),cl=new THREE.MeshStandardMaterial({color:PAXC[i%PAXC.length],roughness:.8}),pa=new THREE.MeshStandardMaterial({color:PAXC[(i*3+2)%PAXC.length],roughness:.85}),sk=new THREE.MeshStandardMaterial({color:[0xe0b08a,0xc58e66,0x8d5a3b,0xf0c8a8][i%4],roughness:.6});
 const parts={};const add=(k,g,m,x,y,z,rx)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;G.add(o);parts[k]=o};
 const ly=sit?160:125;add('lL',PAXG.leg,pa,-30,ly,sit?60:0,sit?-1.45:0);add('lR',PAXG.leg,pa,30,ly,sit?60:0,sit?-1.45:0);
 const ty=sit?300:360;add('t',PAXG.tor,cl,0,ty,0);add('aL',PAXG.arm,cl,-85,ty-10,0);add('aR',PAXG.arm,cl,85,ty-10,sit?0:20,sit?0:-.3);add('h',PAXG.head,sk,0,ty+150,0);const hr=new THREE.Mesh(PAXG.hair,new THREE.MeshStandardMaterial({color:[0x1a120c,0x3a2414,0x0c0c0c,0x6a5030][i%4],roughness:.9}));hr.position.set(0,ty+156,-2);G.add(hr);parts.hr=hr;
 G.userData={parts,cl,pa,sk};return G}
function trainPax(L,y0){// 2 carrozze: 16 passeggeri ciascuna, 6 proprio sulla linea del taglio
 TR.pax=[];TR.cars.forEach((car,ci)=>{for(let i=0;i<16;i++){const cut=i<6,z=cut?(i%2?1:-1)*(20+((i*37)%90)):(i%2?1:-1)*(160+((i*53)%170)),sit=!cut&&i%3===0,x=260+((i*613+ci*311)%Math.max(600,L-520)),m=paxMesh(i+ci*5,y0,sit);
  m.position.set(x,y0,z);m.rotation.y=Math.PI/2+(i%2?.4:-.4)+(sit?(z>0?Math.PI/2:-Math.PI/2):0);const half=car.halves[z>=0?0:1].userData.Hf;half.add(m);TR.pax.push({m,ci,x,z,cut,done:0})}})}
// persone vere (modello Meshy con 24 persone in 3 file da 8): divise una per una al caricamento, piedi a y=0
function extractPeople(src,nx,ny){const R=src.clone(true);R.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(R),inv=new THREE.Matrix4().copy(R.matrixWorld).invert(),mm=new THREE.Matrix4(),v=new THREE.Vector3(),cells=[];for(let i=0;i<nx*ny;i++)cells.push([]);
 R.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,n=P.count;mm.multiplyMatrices(inv,o.matrixWorld);const nm=new THREE.Matrix3().getNormalMatrix(mm);
  const pos=new Float32Array(n*3),nor=N?new Float32Array(n*3):null,uv=U?new Float32Array(n*2):null;for(let i=0;i<n;i++){v.fromBufferAttribute(P,i).applyMatrix4(mm);pos[i*3]=v.x;pos[i*3+1]=v.y;pos[i*3+2]=v.z;if(N){v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();nor[i*3]=v.x;nor[i*3+1]=v.y;nor[i*3+2]=v.z}if(U){uv[i*2]=U.getX(i);uv[i*2+1]=U.getY(i)}}
  const ix=g.index?g.index.array:null,nt=ix?ix.length/3:n/3,I=t=>ix?ix[t]:t,A=cells.map(()=>[]);const W=bb.max.x-bb.min.x,H=bb.max.y-bb.min.y;
  for(let t=0;t<nt;t++){const a=I(t*3),b=I(t*3+1),c=I(t*3+2),cx=(pos[a*3]+pos[b*3]+pos[c*3])/3,cy=(pos[a*3+1]+pos[b*3+1]+pos[c*3+1])/3,col=Math.min(nx-1,Math.max(0,Math.floor((cx-bb.min.x)/W*nx))),row=Math.min(ny-1,Math.max(0,Math.floor((bb.max.y-cy)/H*ny)));A[row*nx+col].push(a,b,c)}
  A.forEach((tri,ci)=>{if(!tri.length)return;const map=new Map(),P2=[],N2=[],U2=[],I2=[];for(const k of tri){let j=map.get(k);if(j===undefined){j=map.size;map.set(k,j);P2.push(pos[k*3],pos[k*3+1],pos[k*3+2]);if(nor)N2.push(nor[k*3],nor[k*3+1],nor[k*3+2]);if(uv)U2.push(uv[k*2],uv[k*2+1])}I2.push(j)}
   const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));if(nor)q.setAttribute('normal',new THREE.Float32BufferAttribute(N2,3));if(uv)q.setAttribute('uv',new THREE.Float32BufferAttribute(U2,2));q.setIndex(I2);cells[ci].push(new THREE.Mesh(q,o.material))})});
 const out=[];for(const ms of cells){if(!ms.length)continue;const G=new THREE.Group();for(const m of ms)G.add(m);const b=new THREE.Box3().setFromObject(G),c=b.getCenter(new THREE.Vector3()),h=b.max.y-b.min.y;if(h<=0)continue;
  for(const m of ms)m.geometry.translate(-c.x,-b.min.y,-c.z);G.userData.h=h;out.push(G)}return out}
const FLESH=new THREE.MeshStandardMaterial({color:0x7a0710,roughness:.3,side:THREE.BackSide,emissive:0x220000});
function trainPaxReal(L,y0){const PE=TR.people||(TR.people=extractPeople(OGG.persone,8,3));if(!PE.length)return false;TR.pax=[];let k=0;
 TR.cars.forEach((car,ci)=>{for(let i=0;i<14;i++){const cut=i<6,P0=PE[(k++*5+ci*7)%PE.length],h=560+((i*37)%60),sc=h/P0.userData.h,x=700+((i*577+ci*311)%Math.max(600,L-1400));
   if(!cut){const z=(i%2?1:-1)*(150+((i*53)%120)),m=P0.clone();m.scale.setScalar(sc);m.position.set(x,y0,z);m.rotation.y=(i*1.7)%6.28;car.halves[z>=0?0:1].userData.Hf.add(m);TR.pax.push({m,ci,x,z,cut:false});continue}
   const tmp=new THREE.Group(),m=P0.clone();m.scale.setScalar(sc);m.position.set(x,y0,(i%2?1:-1)*12);m.rotation.y=i%3?Math.PI/2:-Math.PI/2;tmp.add(m);const hs=splitZ(tmp,0);
   hs.forEach((g,hI)=>{const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),seen=new Set();for(const me of[...g.children]){if(!seen.has(me.geometry)){seen.add(me.geometry);me.geometry.translate(-c.x,-c.y,-c.z)}const f=new THREE.Mesh(me.geometry,FLESH);f.frustumCulled=false;g.add(f)}g.position.copy(c);g.userData.home={p:c.clone()};car.halves[hI].userData.Hf.add(g)});TR.pax.push({ci,x,z:0,cut:true,real:true,hs})}});return true}
function trenoClean(){for(const d of TR.deb){if(d.keep&&d.m.userData.home&&d.m.userData.home.par){const h=d.m.userData.home;h.par.add(d.m);d.m.position.copy(h.p);d.m.quaternion.copy(h.q);d.m.visible=true}else scene.remove(d.m)}TR.deb=[];for(const s of TR.splat)if(s.parent)s.parent.remove(s);TR.splat=[];for(const p of TR.pax){if(p.m){p.m.visible=true;p.m.rotation.x=0}p.done=0}}
const SPLT=()=>TR.splT||(TR.splT=canvasTex(128,128,b=>{b.clearRect(0,0,128,128);b.fillStyle='#7d0610';b.beginPath();b.arc(64,64,34,0,7);b.fill();for(let i=0;i<14;i++){const a=Math.random()*6.28,r=30+Math.random()*28;b.beginPath();b.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,4+Math.random()*9,0,7);b.fill()}b.fillStyle='rgba(190,20,30,.7)';b.beginPath();b.arc(56,58,16,0,7);b.fill()}));
// macchie di sangue attaccate alle ossa (restano addosso fino al round dopo)
function bloodSplat(c,bone,sz){if(!c||!c.rig||!c.rig.B[bone])return;const b=c.rig.B[bone],s=new THREE.Sprite(new THREE.SpriteMaterial({map:SPLT(),transparent:true,depthWrite:false,rotation:Math.random()*6.28}));const w=new THREE.Vector3();b.getWorldPosition(w);s.position.copy(w).add(new THREE.Vector3((Math.random()-.5)*50,(Math.random()-.5)*50,(Math.random()-.5)*50+20));s.scale.set(sz,sz,1);scene.add(s);b.attach(s);TR.splat.push(s)}
// un passeggero tagliato: sparisce e al suo posto volano i pezzi, con il sangue
function paxCut(p,dir){const M=METRO,w=new THREE.Vector3(),q=new THREE.Quaternion();if(p.real){const bx=TR.G.position.x+TR.cars[p.ci].halves[0].position.x+p.x,bz=METRO.TZ;for(let i=0;i<90;i++){const a=Math.random()*6.28,s=4+Math.random()*18;fx.push({x:bx,y:GROUND+METRO.TD-150-Math.random()*520,z:bz+(Math.random()-.5)*120,vz:Math.sin(a)*s,vx:-Math.random()*30,vy:-Math.random()*11,l:55+Math.random()*40,L:55+Math.random()*40,c:Math.random()<.3?'#6d0a12':'#b80c1c',r:2+Math.random()*5,g:.5,blood:1,stain:1})}for(const g of p.hs)paxLaunch(g,(g===p.hs[0]?1:-1),1);sfx('sangue');sfx('ossa');return}p.m.visible=false;const parts=p.m.userData.parts;
 for(const k in parts){const o=parts[k];o.getWorldPosition(w);o.getWorldQuaternion(q);const halves=k==='t'?2:1;for(let h=0;h<halves;h++){const g=k==='t'?new THREE.CapsuleGeometry(56,40,6,12):o.geometry,m=new THREE.Mesh(g,o.material);if(k==='t'||Math.random()<.5){const cap=new THREE.Mesh(new THREE.SphereGeometry(k==='t'?52:24,10,8),GORE_M);cap.position.y=(h?-1:1)*(k==='t'?40:60);cap.scale.y=.35;m.add(cap)}m.position.copy(w);if(k==='t')m.position.y+=h?55:-55;m.quaternion.copy(q);scene.add(m);
  TR.deb.push({m,vx:-14-Math.random()*32,vy:6+Math.random()*14,vz:(p.z>=0?1:-1)*(4+Math.random()*12)+(Math.random()-.5)*6,rx:(Math.random()-.5)*.5,rz:(Math.random()-.5)*.5,fl:-M.TD+20})}}
 p.m.getWorldPosition(w);for(let i=0;i<55;i++){const a=Math.random()*6.28,s=4+Math.random()*16;fx.push({x:w.x,y:GROUND-w.y-280-Math.random()*200,z:w.z,vz:Math.sin(a)*s,vx:-Math.random()*26,vy:-Math.random()*10,l:50+Math.random()*40,L:50+Math.random()*40,c:Math.random()<.3?'#6d0a12':'#c8101f',r:1.8+Math.random()*4.5,g:.5,blood:1,stain:1})}
 if(Math.random()<.6)sfx('sangue');sfx('ossa')}
var GORE_M=new THREE.MeshStandardMaterial({color:0x8a0a12,roughness:.35,emissive:0x2a0000});
// lancia un passeggero (o metà): si stacca dal treno e vola, gira, sbatte a terra o sulla banchina lasciando sangue
function paxLaunch(g,side,cut){const par=g.parent;if(!par)return;g.userData.home=g.userData.home||{};g.userData.home.par=par;g.userData.home.p=g.userData.home.p||g.position.clone();g.userData.home.q=g.quaternion.clone();scene.attach(g);
 TR.deb.push({m:g,keep:1,cut,age:0,side,vx:-(cut?34:14)-Math.random()*(cut?30:26),vy:(cut?6:8)+Math.random()*12,vz:side*((cut?16:14)+Math.random()*(cut?18:20)),rx:(Math.random()-.5)*.28,rz:side*(.08+Math.random()*.2),hit:0});
 const w=g.getWorldPosition(new THREE.Vector3());for(let i=0;i<(cut?20:35);i++){const a=Math.random()*6.28,s=3+Math.random()*12;fx.push({x:w.x,y:GROUND-w.y-Math.random()*200,z:w.z,vz:Math.sin(a)*s+side*6,vx:-Math.random()*18,vy:-Math.random()*9,l:50+Math.random()*30,L:50+Math.random()*30,c:Math.random()<.3?'#6d0a12':'#b80c1c',r:2+Math.random()*4,g:.5,blood:1,stain:1})}}
function debStep(){for(const d of TR.deb){if(d.st)continue;if(Math.random()<.5)fx.push({x:d.m.position.x,y:GROUND-d.m.position.y,z:d.m.position.z,vx:d.vx*.2,vy:-1,vz:0,l:30+Math.random()*20,L:30+Math.random()*20,c:'#a00c18',r:1.5+Math.random()*2.5,g:.4,blood:1,stain:1});d.vy-=1.1;d.m.position.x+=d.vx;d.m.position.y+=d.vy;d.m.position.z+=d.vz;d.m.rotation.x+=d.rx;d.m.rotation.z+=d.rz;d.vx*=.985;
  const P=d.m.position,fl=(P.z>METRO.PE?0:-METRO.TD)+(d.keep?60:0);if(d.keep){d.age++;const n=d.cut?(d.age<90?7:2):(d.age<50?2:0);for(let i=0;i<n;i++)fx.push({x:P.x+(Math.random()-.5)*40,y:GROUND-P.y-(Math.random()-.3)*160,z:P.z-(d.side||1)*(d.cut?30:0)+(Math.random()-.5)*30,vx:d.vx*.4+(Math.random()-.5)*6,vy:d.vy*-.3-Math.random()*5,vz:-(d.side||1)*(d.cut?3+Math.random()*8:Math.random()*3),l:45+Math.random()*30,L:45+Math.random()*30,c:Math.random()<.3?'#6d0a12':'#b40c1a',r:1.8+Math.random()*3.8,g:.5,blood:1,stain:1})}if(d.keep&&P.z<METRO.WZ+120){P.z=METRO.WZ+120;d.vz=-d.vz*.3}if(P.y<fl+20){P.y=fl+20;if(Math.abs(d.vy)>5){d.vy=-d.vy*.25;d.vx*=.5;d.vz*=.4;d.rx*=.4;d.rz*=.4;const dd=fl<-10?METRO.TD:0;for(let i=0;i<(d.keep?26:3);i++){const a=Math.random()*6.28,s=2+Math.random()*9;fx.push({x:P.x,y:GROUND+dd-6,z:P.z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:-2-Math.random()*6,l:35+Math.random()*25,L:35+Math.random()*25,c:Math.random()<.4?'#6d0a12':'#a00c18',r:2+Math.random()*3.5,g:.45,blood:1,stain:1})}if(d.keep){decals.push({x:P.x,z:P.z,dy:dd,r:0,R:90+Math.random()*80,c:'#7a0711',slow:1});if(!d.hit){d.hit=1;sfx('squish')}}}else{d.st=1}}}}
function buildTrain(){if(TR.G)return TR.G;if(OGG.treno){try{return buildTrainModel()}catch(e){console.warn('treno',e)}}const G=new THREE.Group(),M=METRO,y0=-M.TD+60,H=1020,hw=TR.Wd/2,rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(3131);
 const sideT=canvasTex(2048,512,b=>{b.fillStyle='#e9ebec';b.fillRect(0,0,2048,512);b.fillStyle='#b3161b';b.fillRect(0,360,2048,40);b.fillStyle='#1d2a44';b.fillRect(0,400,2048,16);
  for(let i=0;i<6;i++){const x=40+i*335;if(i===2||i===4){b.fillStyle='#c9cdd0';b.fillRect(x,70,150,330);b.fillStyle='#2b3a4a';b.fillRect(x+12,90,56,200);b.fillRect(x+82,90,56,200);b.fillStyle='#e8c24a';b.fillRect(x+12,300,126,8)}else{const q=b.createLinearGradient(0,90,0,300);q.addColorStop(0,'#fff6d8');q.addColorStop(1,'#d9c89a');b.fillStyle='#22262b';b.fillRect(x-4,86,288,218);b.fillStyle=q;b.fillRect(x,90,280,210);b.fillStyle='rgba(60,50,40,.35)';for(let k=0;k<3;k++)b.fillRect(x+20+k*90,190,50,110)}}
  b.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<60;i++)b.fillRect(rnd()*2048,rnd()*512,2+rnd()*60,1)});
 const sideM=new THREE.MeshStandardMaterial({map:sideT,roughness:.35,metalness:.35,emissive:0xffe9b0,emissiveMap:canvasTex(2048,512,b=>{b.fillStyle='#000';b.fillRect(0,0,2048,512);b.fillStyle='#fff';for(let i=0;i<6;i++){if(i===2||i===4)continue;b.fillRect(40+i*335,90,280,210)}}),emissiveIntensity:.9});
 const roofM=new THREE.MeshStandardMaterial({color:0xcfd3d6,roughness:.4,metalness:.5}),dark=new THREE.MeshStandardMaterial({color:0x26282b,roughness:.7,metalness:.4}),inner=new THREE.MeshStandardMaterial({color:0x9ea6ad,roughness:.6}),seatM=new THREE.MeshStandardMaterial({color:0x2c4f8a,roughness:.7}),lampM=new THREE.MeshBasicMaterial({color:0xfff6dc,toneMapped:false});
 const frontT=canvasTex(512,512,b=>{b.fillStyle='#e9ebec';b.fillRect(0,0,512,512);b.fillStyle='#10161e';b.beginPath();b.moveTo(40,70);b.lineTo(472,70);b.lineTo(452,250);b.lineTo(60,250);b.fill();b.fillStyle='rgba(120,170,220,.35)';b.beginPath();b.moveTo(70,80);b.lineTo(200,80);b.lineTo(120,240);b.lineTo(75,240);b.fill();
  b.fillStyle='#0a0a0a';b.fillRect(150,18,212,40);b.fillStyle='#ffb02a';b.font='700 28px "Courier New",monospace';b.textAlign='center';b.textBaseline='middle';b.fillText('CAPOLINEA',256,39);b.fillStyle='#b3161b';b.fillRect(0,360,512,40);b.fillStyle='#1d2a44';b.fillRect(0,400,512,16)});
 const frontM=new THREE.MeshStandardMaterial({map:frontT,roughness:.3,metalness:.35});
 for(let ci=0;ci<2;ci++){const car={halves:[]};for(const s of[1,-1]){const Hf=new THREE.Group();// metà s: +1 verso la banchina, -1 verso il muro
   const side=new THREE.Mesh(new THREE.BoxGeometry(TR.L,H-120,24),sideM);side.position.set(TR.L/2,y0+120+(H-120)/2,s*hw);Hf.add(side);
   const und=new THREE.Mesh(new THREE.BoxGeometry(TR.L-200,140,hw-30),dark);und.position.set(TR.L/2,y0+60,s*(hw-30)/2);Hf.add(und);
   const fl=new THREE.Mesh(new THREE.BoxGeometry(TR.L,20,hw),inner);fl.position.set(TR.L/2,y0+180,s*hw/2);Hf.add(fl);
   const rf=new THREE.Mesh(new THREE.BoxGeometry(TR.L,24,hw),roofM);rf.position.set(TR.L/2,y0+H,s*hw/2);rf.rotation.x=s*-.06;Hf.add(rf);
   const lp=new THREE.Mesh(new THREE.BoxGeometry(TR.L-300,10,40),lampM);lp.position.set(TR.L/2,y0+H-24,s*hw*.4);Hf.add(lp);
   for(let k=0;k<7;k++){const st=new THREE.Mesh(new THREE.BoxGeometry(380,80,170),seatM);st.position.set(300+k*620,y0+230,s*(hw-110));Hf.add(st);const bk=new THREE.Mesh(new THREE.BoxGeometry(380,170,26),seatM);bk.position.set(300+k*620,y0+330,s*(hw-30));Hf.add(bk)}
   for(const x of[500,TR.L-500])for(const dx of[-130,130]){const w=new THREE.Mesh(new THREE.CylinderGeometry(70,70,30,16),dark);w.rotation.x=Math.PI/2;w.position.set(x+dx,y0-5,s*255);Hf.add(w)}
   for(const x of[0,TR.L]){const e=new THREE.Mesh(new THREE.BoxGeometry(24,H-120,hw),x===0&&ci===0?frontM:roofM);e.position.set(x,y0+120+(H-120)/2,s*hw/2);if(x===0&&ci===0){// muso: metà del frontale con il suo pezzo di parabrezza
      e.material=frontM.clone();e.material.map=frontT.clone();e.material.map.needsUpdate=true;e.material.map.repeat.set(.5,1);e.material.map.offset.set(s>0?.5:0,0)}Hf.add(e)}
   const P=new THREE.Group();P.add(Hf);P.userData={s,Hf};G.add(P);car.halves.push(P)}
  TR.cars.push(car)}
 trainPax(TR.L,y0+190);
 // fari e luce del muso
 const flT=canvasTex(256,256,b=>{const q=b.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(.2,'rgba(255,250,210,.8)');q.addColorStop(1,'rgba(255,240,200,0)');b.fillStyle=q;b.fillRect(0,0,256,256)});
 for(const dz of[-300,300]){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));f.scale.set(520,520,1);f.position.set(-30,y0+300,dz);G.add(f);TR.lights.push(f)}
 const hl=new LProxy(0xfff2d0,0,3200,1);hl.position.set(-200,y0+400,0);G.add(hl);TR.hl=hl;
 G.visible=false;scene.add(G);TR.G=G;return G}
// treno dal modello Meshy (carrozza della metro con la cabina a ogni capo): ruotato col muso verso -x, appoggiato sulle rotaie
function buildTrainModel(){const G=new THREE.Group(),M=METRO,y0=-M.TD+46;
 const W=fitModel(OGG.treno,{w:4200,ry:Math.PI});const L=W.userData.w;TR.L=L;TR.Wd=W.userData.d;W.position.set(L/2,y0,0);const tmp=new THREE.Group();tmp.add(W);
 const halves=splitZ(tmp,0);// metà 0: z>=0 (verso la banchina), metà 1: z<0 (verso il muro)
 for(let ci=0;ci<2;ci++){const car={halves:[]};[1,-1].forEach((s,h)=>{const Hf=ci?halves[h].clone():halves[h],P=new THREE.Group();P.add(Hf);
   // luce dentro la carrozza: si vede quando le due metà si aprono
   const lp=new THREE.Mesh(new THREE.BoxGeometry(L-500,8,30),new THREE.MeshBasicMaterial({color:0xfff2d0,toneMapped:false}));lp.position.set(L/2,y0+W.userData.h-90,s*TR.Wd*.25);Hf.add(lp);P.userData={s,Hf};G.add(P);car.halves.push(P)});TR.cars.push(car)}
 if(!(OGG.persone&&trainPaxReal(L,y0+W.userData.h*.17)))trainPax(L,y0+W.userData.h*.17);
 const flT=canvasTex(256,256,b=>{const q=b.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,240,1)');q.addColorStop(.2,'rgba(255,250,210,.8)');q.addColorStop(1,'rgba(255,240,200,0)');b.fillStyle=q;b.fillRect(0,0,256,256)});
 for(const dz of[-TR.Wd*.3,TR.Wd*.3]){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));f.scale.set(480,480,1);f.position.set(-30,y0+W.userData.h*.28,dz);G.add(f);TR.lights.push(f)}
 const hl=new LProxy(0xfff2d0,0,3200,1);hl.position.set(-200,y0+400,0);G.add(hl);TR.hl=hl;G.visible=false;scene.add(G);TR.G=G;return G}
// posizione del treno: xf = muso della prima carrozza; le metà si aprono di "op" (0..1) a partire dal punto d'impatto XI
// w = quanto il treno si è fermato dopo l'impatto (0..1), sp = velocità rimasta (0..1): le metà si aprono, deragliano, si inclinano e restano lì come un rottame
function trainSet(xf,XI,T,w,sp){const M=METRO;w=w||0;sp=sp==null?1:sp;TR.G.position.set(0,0,M.TZ);let x=xf;TR.cars.forEach((car,ci)=>{const past=XI-x;// quanto la carrozza è già passata oltre il punto d'impatto
  for(const P of car.halves){const s=P.userData.s,o=past>0?1-Math.exp(-past/160):0,d=o*(s>0?215:450),sh=o>0?sp:0,j=sh>.02?(Math.sin(T*2.3+ci*2+s)*14+(Math.random()-.5)*10)*sh:0,fr=ci===0?w:w*.45;
   // carrozza di testa: deraglia di più (si gira e si piega su un fianco); quella dietro si accartoccia contro chi la tiene
   P.position.set(x+(ci===1?-60*w:0),j-(ci===0?50*w:20*w)*o,s*(d+(ci===0?(s>0?40:160)*w:0)));
   P.rotation.set(s*-(.06+(ci===0?.2:.05)*fr)*o+(sh>.02?(Math.random()-.5)*.02*sh:0),s*(ci===0?.03*fr:0)*o,(o>0?Math.sin(T*.9+ci)*.012*sh:0)+(ci===0?-.05*w:0))}x+=TR.L+TR.gap});
 for(const f of TR.lights)f.position.x=xf-30;TR.hl.position.x=xf-200}
// ---------- Accoppalo della metro ----------
function tromba(){if(typeof ac==='undefined'||!ac||ac.state!=='running')return;try{const t=ac.currentTime,out=window.__out||ac.destination,lp=ac.createBiquadFilter(),g=ac.createGain();lp.type='lowpass';lp.frequency.value=1500;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.setValueAtTime(.16,t+1.1);g.gain.linearRampToValueAtTime(0,t+1.3);lp.connect(g);g.connect(out);
 for(const f of[220,277,330]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.06,t+1.2);o.connect(lp);o.start(t);o.stop(t+1.32)}}catch(e){}}
function rombo2(){if(typeof ac==='undefined'||!ac||ac.state!=='running')return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),lp=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(38,t);o.frequency.linearRampToValueAtTime(70,t+1.6);lp.type='lowpass';lp.frequency.value=260;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+1.6);g.gain.linearRampToValueAtTime(0,t+2.2);o.connect(lp);lp.connect(g);g.connect(window.__out||ac.destination);o.start(t);o.stop(t+2.25)}catch(e){}}
function dustAt(x,z){for(let i=0;i<24;i++){const a=Math.random()*Math.PI;fx.push({x:x+(Math.random()-.5)*160,y:GROUND+METRO.TD-6,z:z+(Math.random()-.5)*200,vz:(Math.random()-.5)*2,vx:Math.cos(a)*4,vy:-Math.sin(a)*3,l:40+Math.random()*30,L:40+Math.random()*30,c:'#776',r:10+Math.random()*16,g:-.02,smoke:1,drag:.93,grow:.6})}}
function fTreno(T,k,v,f){propsInit();const M=METRO,TZ=M.TZ,TD=M.TD,ez=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},TJ=50,TL=112,TI=232,V=95;
 buildTrain();if(T===1){trenoClean();PROPS.tr={XI:Math.max(520,Math.min(1250,(k.x+v.x)/2)),k0:[k.x,0],v0:[v.x,0],hold:0};TR.G.visible=false;v.fpose=DAZE();v.fk=.2;k.fpose=P({h:575,t:8,hd:8,tw:20,n:[200,60],f:[160,40]});k.fk=.2;CUT((k.x+v.x)/2,330,1.1,{yaw:-f*.1,dol:.001})}
 const S=PROPS.tr;if(!S)return;const XI=S.XI;
 // 1) lo afferra per la nuca e salta giù sui binari
 if(T<=26){k.x+=(v.x-f*150-k.x)*.12}
 if(T===24){sfx('stoffa');k.fpose=P({h:575,t:14,hd:10,tw:0,n:[300,-250],f:[200,-60]});k.fk=.25;v.fpose=P({h:640,t:-10,hd:-24,tw:0,n:[80,-280],f:[40,-300],nl:[-200,0,0],fl:[160,0,0]});v.fk=.25;const h=headW(v);CUT(h.x,h.y-40,2.1,{yaw:-f*.42,fov:30,dol:.002});sottot('',0)}
 // 1) la trascina per il collo fino al bordo, la butta giù sui binari, scende anche lui (si cala, non salta) e la rialza per la nuca
 const xk=XI-140,xv=XI,EZ=M.PE+60;
 if(T===TJ-6){S.k0=[k.x,0];S.v0=[v.x,0];CUT(XI-80,160,.82,{yaw:-f*.22,pitch:.32,fov:32,tz:TZ*.55,ease:.05});sfx('sforzo')}
 if(T>=TJ&&T<=TJ+22){const e=ez((T-TJ)/22);// trascinata all'indietro verso il bordo: i piedi della vittima strisciano
  k.x=S.k0[0]+(xk-S.k0[0])*e;v.x=S.v0[0]+(xv-S.v0[0])*e;k.zO=k.zc=(EZ+40)*e;v.zO=v.zc=EZ*e;k.yawO=null;v.y=-20*Math.sin(e*Math.PI);
  if(T===TJ){k.fpose=P({h:560,t:20,hd:6,tw:-30,x:-30,n:[260,-200],f:[180,40],nl:[-200,0,0],fl:[260,0,0]});k.fk=.18;v.fpose=P({h:600,t:-24,hd:-30,tw:0,n:[80,-300],f:[60,-280],nl:[260,0,0],fl:[340,0,0]});v.fk=.2}}
 if(T===TJ+22){S.vz0=v.zc;S.vy0=v.y;sfx('swing');sfx('urlo');k.fpose=P({h:540,t:36,hd:16,tw:60,x:60,n:[420,-120],f:[200,40],nl:[-380,0,0],fl:[300,0,0]});k.fk=.35;v.fpose=P({h:640,t:-30,hd:-40,tw:0,n:[-60,-330],f:[140,-300],nl:[-300,0,0],fl:[200,0,0]});v.fk=.3}
 if(T>TJ+22&&T<=TJ+40){const u=(T-TJ-22)/18;// lanciata: va in avanti e cade con la gravità
  v.zO=v.zc=S.vz0+(TZ-S.vz0)*Math.min(1,u*1.15);v.y=TD*u*u-110*Math.sin(Math.min(1,u*1.6)*Math.PI*.5)*(1-u);v.x=xv;v.yawO=Math.PI/2*Math.min(1,u*1.5)+(1-Math.min(1,u*1.5))*(v.f>0?YAW:-YAW)}
 if(T===TJ+40){v.y=TD;shake=16;sfx('thud');sfx('ossa');v.fpose=P({h:640,rot:-rad(84),drop:505,t:-8,hd:-14,tw:0,n:[-160,300],f:[240,280],nl:[-220,0,10],fl:[220,0,-10]});v.fk=.5;dustAt(xv,TZ)}
 if(T===TJ+44){CUT(XI-60,-60,1.05,{yaw:-f*.35,pitch:.45,fov:32,tz:TZ*.8,ease:.06})}
 if(T>=TJ+44&&T<=TJ+52){const e=ez((T-TJ-44)/8);k.zO=k.zc=(EZ+40)+(EZ-30-(EZ+40))*e;if(T===TJ+44){k.fpose=P({h:470,t:26,hd:20,tw:0,n:[200,120],f:[180,140],nl:[-150,0,0],fl:[150,0,0]});k.fk=.25}}// si accovaccia sul bordo
 if(T>TJ+52&&T<=TJ+64){const u=(T-TJ-52)/12;k.zO=k.zc=(EZ-30)+(xk===xk?(TZ-(EZ-30))*ez(u):0);k.y=TD*u*u;if(T===TJ+53){k.fpose=P({h:600,t:4,hd:0,tw:0,n:[140,-120],f:[120,-140],nl:[-120,0,0],fl:[120,0,0]});k.fk=.3}}// si cala giù
 if(T===TJ+64){k.y=TD;sfx('thud');dustAt(xk,TZ);k.fpose=P({h:430,t:30,hd:14,tw:0,n:[230,60],f:[200,80],nl:[-200,0,0],fl:[200,0,0]});k.fk=.45}// atterra piegato
 if(T>TJ+64&&T<=TJ+72){k.yawO=Math.PI/2*ez((T-TJ-64)/8)}
 if(T===TJ+72){k.fpose=P({h:560,t:24,hd:10,tw:0,n:[330,-60],f:[150,40],nl:[-260,0,0],fl:[260,0,0]});k.fk=.2;sfx('stoffa')}
 if(T>TJ+72&&T<TL){const e=ez((T-TJ-72)/(TL-TJ-72));// la rialza per la nuca
  v.fpose=P({h:640,rot:-rad(84)*(1-e),drop:505*(1-e),t:-10,hd:-24,tw:0,n:[80,-280],f:[40,-300],nl:[-200,0,0],fl:[160,0,0]});v.fk=.35;v.y=TD-70*e;v.yawO=Math.PI/2}
 if(T===TL){k.fpose=P({h:560,t:4,hd:-4,tw:0,n:[330,-300],f:[150,40],nl:[-330,0,0],fl:[330,0,0]});k.fk=.2;S.hold=1;v.fpose=P({h:640,t:-10,hd:-24,tw:0,n:[80,-280],f:[40,-300],nl:[-200,0,0],fl:[160,0,0]});v.fk=.6}
 // la vittima resta appesa alla mano: il collo segue il pugno di chi la tiene
 if(S.hold){k.x=xk;k.zO=k.zc=TZ;k.yawO=Math.PI/2;v.zO=v.zc=TZ;v.yawO=Math.PI/2;if(!v.gone){pose3D(k);pose3D(v);const hw=handW(k,'R'),nk=V3(bonePos(v,v.rig.B.neck?'neck':'spine'));v.x+=(hw.x+6-nk.x)*.5;v.y-=(hw.y-6-nk.y)*.5;v.y=Math.min(TD,v.y)}}
 // 2) arriva il treno: tabellone, segnale verde, fari nella galleria, tromba
 // prima dell'impatto il treno corre; dopo frena di colpo contro chi lo ferma e si accartoccia fino a fermarsi
 const V1=62,LT=2*TR.L+TR.gap,T1=(120+LT+60)/V1,SB=22,tt=T-TI,xf=T<TI?XI+120+(TI-T)*V:tt<T1?XI+120-V1*tt:XI+120-V1*T1-V1*SB*(1-Math.exp(-(tt-T1)/SB)),spd=T<TI?1:tt<T1?V1/V:(V1/V)*Math.exp(-(tt-T1)/SB),wk=T<TI?0:1-Math.min(1,spd/(V1/V)*.9+(tt<T1?.1:0));
 const TE=TI+150;
 if(T>=TL+10){TR.G.visible=true;trainSet(xf,XI,T,wk,spd);const near=Math.max(0,Math.min(1,1-(xf-XI)/7000));TR.hl.intensity=near*5*(T>TI+40?(Math.random()<.2?.1:.6):1);for(const s of TR.lights)s.material.opacity=(.3+.7*near)*(T>TI+40?(Math.random()<.2?.15:.7):1)}
 // rottame: fumo e qualche scintilla anche da fermo
 if(T>TI+20&&T%4===0){const xs=xf+Math.random()*(2*TR.L);fx.push({x:xs,y:GROUND-200-Math.random()*600,z:TZ+(Math.random()-.5)*700,vx:(Math.random()-.5)*1.5,vy:-1-Math.random(),vz:0,l:70,L:70,c:'#333',r:20+Math.random()*30,g:-.01,smoke:1,drag:.97,grow:.5});if(Math.random()<.5)fx.push({x:XI+(Math.random()-.5)*300,y:GROUND-100-Math.random()*700,z:TZ+(Math.random()<.5?-1:1)*(150+Math.random()*120),vx:(Math.random()-.5)*8,vy:-Math.random()*6,vz:(Math.random()-.5)*6,l:16,L:16,c:'#ffd27a',r:1.4,g:.4,glow:1})}
 if(T===TL+12){CUT(xk-640,330,1.25,{yaw:-Math.PI/2+.16,pitch:.05,fov:30,tz:TZ+60,free:1});sfx('drone');v.fpose=P({h:640,t:-12,hd:-30,tw:0,n:[60,-320],f:[20,-300],nl:[-150,0,0],fl:[120,0,0]});v.fk=.3}
 if(T===TL+24)tromba();if(T===TL+40)rombo2();if(T===TL+70)tromba();
 if(T===TL+58){const h=headW(v);CUT(h.x+120,h.y-30,2.4,{yaw:Math.PI/2-.35,fov:28,tz:TZ+20,dol:.003,free:1});sfx('urlo')}
 if(T>TL+58&&T<TI){const n=Math.max(0,Math.min(1,1-(xf-XI)/5000));flash=Math.max(flash,n*n*.12);v.fpose.n=[60+Math.sin(T*1.3)*40,-320+Math.sin(T*.9)*30];v.fpose.f=[20-Math.sin(T*1.1)*40,-300];v.fpose.nl=[-150+Math.sin(T*.7)*120,0,0];v.fpose.fl=[120-Math.sin(T*.8+1)*120,0,0]}
 if(T===TI-42){CUT(XI-560,300,1.3,{yaw:-Math.PI/2+.2,pitch:.04,fov:30,tz:TZ+80,free:1});tromba()}
 if(T===TI-20){CUT(XI+300,300,.78,{yaw:-.8,pitch:.12,fov:36,tz:TZ,free:1,dol:.002})}
 // 3) l'impatto: il muso si spacca sulla faccia della vittima e le due metà del treno si aprono attorno a loro
 if(T===TI){stop=8;shake=90;flash=.7;slowN=3;sfx('schianto');sfx('lamiera');sfx('vetro');sfx('ossa');camKick={t:18,x:XI,a:.16};goreSet(v,.35);for(let i=0;i<90;i++){const a=Math.random()*6.28,s=6+Math.random()*22;fx.push({x:XI+20,y:GROUND-150-Math.random()*800,z:TZ+(Math.random()-.5)*600,vz:Math.sin(a)*s,vx:-Math.random()*s-4,vy:Math.cos(a)*s*.6-6,l:60+Math.random()*40,L:60+Math.random()*40,c:Math.random()<.5?'#55585c':'#8a8e94',r:4+Math.random()*7,g:.6,chunk:1})}
  CUT(XI+60,280,1,{yaw:-.5,pitch:.06,fov:34,tz:TZ,free:1});
  const hp=headW(v);for(let i=0;i<120;i++){const a=(Math.random()-.5)*2.2,s=8+Math.random()*26;fx.push({x:hp.x+4,y:GROUND-hp.y+(Math.random()-.5)*60,z:TZ+(Math.random()-.5)*60,vz:Math.sin(a)*s*.6,vx:-Math.cos(a)*s*.25-Math.random()*V*.25,vy:-Math.random()*9,l:60+Math.random()*40,L:60+Math.random()*40,c:Math.random()<.25?'#6d0a12':'#c8101f',r:1.6+Math.random()*4.5,g:.5,blood:1,stain:1})}
  for(let i=0;i<70;i++){const a=Math.random()*6.28,s=6+Math.random()*18;fx.push({x:XI+10,y:GROUND-300-Math.random()*500,z:TZ+(Math.random()-.5)*500,vz:Math.sin(a)*s,vx:-Math.random()*s,vy:Math.cos(a)*s*.6-4,l:50+Math.random()*30,L:50+Math.random()*30,c:'#cfe9ff',r:2+Math.random()*3,g:.55,chunk:1})}}
 if(T===TI+5)CUT(XI-1250,330,1.05,{yaw:-Math.PI/2,pitch:.03,fov:38,tz:TZ,free:1});
 if(T===TI+14)slowN=2;
 if(T>TI&&T<TI+95&&!v.gone){const u=(T-TI)/95;goreSet(v,.3+.42*u);goreSet(k,.28*u);if(T%3===0){v.fpose.n=[(Math.random()-.3)*260,-200+(Math.random()-.5)*200];v.fpose.f=[(Math.random()-.3)*260,-150+(Math.random()-.5)*200];v.fpose.hd=-30+Math.random()*50;v.fpose.t=-14+Math.random()*24}}
 if(T>TI&&spd>.12){// scintille sul taglio, sulla banchina e sul muro; sangue e schegge trascinati dal treno
  for(let i=0;i<6;i++)fx.push({x:XI+20+Math.random()*40,y:GROUND-60-Math.random()*900+TD*.4,z:TZ+(Math.random()<.5?-1:1)*(60+Math.random()*80),vz:(Math.random()-.5)*14,vx:-6-Math.random()*22,vy:-Math.random()*10,l:14+Math.random()*12,L:14+Math.random()*12,c:Math.random()<.5?'#ffd27a':'#fff4c0',r:1.2+Math.random()*2,g:.4,glow:1});
  for(let i=0;i<4;i++){const xs=XI-Math.random()*1800;fx.push({x:xs,y:GROUND-6,z:M.PE+10,vz:4+Math.random()*8,vx:-4-Math.random()*14,vy:-3-Math.random()*8,l:16+Math.random()*12,L:16+Math.random()*12,c:'#ffcf6a',r:1.4+Math.random()*2,g:.45,glow:1});fx.push({x:xs,y:GROUND-200-Math.random()*700,z:M.TZ2+40,vz:Math.random()*6,vx:-4-Math.random()*14,vy:-2-Math.random()*6,l:16+Math.random()*12,L:16+Math.random()*12,c:'#ffcf6a',r:1.4+Math.random()*2,g:.45,glow:1})}
  if(T%2===0&&!v.gone){const hp=headW(v);for(let i=0;i<5;i++)fx.push({x:hp.x,y:GROUND-hp.y+(Math.random()-.2)*300,z:TZ+(Math.random()-.5)*120,vz:(Math.random()-.5)*10,vx:-10-Math.random()*30,vy:-Math.random()*5,l:40+Math.random()*30,L:40+Math.random()*30,c:Math.random()<.3?'#6d0a12':'#c8101f',r:1.5+Math.random()*3.5,g:.45,blood:1,stain:1})}
  if(T%3===0)fx.push({x:XI,y:GROUND-200-Math.random()*600,z:TZ+(Math.random()-.5)*400,vz:(Math.random()-.5)*16,vx:-8-Math.random()*20,vy:-4-Math.random()*8,l:40+Math.random()*30,L:40+Math.random()*30,c:Math.random()<.5?'#9aa0a6':'#cfe9ff',r:3+Math.random()*5,g:.55,chunk:1});
  if(T%9===0)sfx('lamiera');if(T%7===0)sfx('sgommata');shake=Math.max(shake,16);
  for(const p of TR.pax){if(!p.cut){const xw=xf+p.ci*(TR.L+TR.gap)+p.x;if(!p.done&&xw<XI+60){p.done=1;if(p.m.parent&&p.m.parent!==scene)paxLaunch(p.m,p.z>=0?1:-1,0)}else if(!p.done&&spd<.5){p.m.rotation.x+=((p.z>=0?1:-1)*1.3-p.m.rotation.x)*.1;p.m.position.x+=(-260-(p.m.position.x-p.x))*.02}continue}if(p.done)continue;const xw=xf+p.ci*(TR.L+TR.gap)+p.x;if(xw<=XI+40){p.done=1;paxCut(p)}}}
 if(TR.deb.length)debStep();
 if(T===TI+92)CUT(XI-40,-TD+240,1.7,{yaw:-Math.PI/2+.2,pitch:.3,fov:34,tz:TZ,free:1,dol:.0008});
 if(T===TI+30){const h=headW(v);CUT(XI,h.y-40,1.25,{yaw:-Math.PI/2+.06,pitch:.1,fov:34,tz:TZ,free:1,dol:.0015})}
 // 4) passato il treno: lo lascia cadere, morto, tra le rotaie; poi risale sulla banchina
 // dopo il passaggio le inquadrature sono strette sulla vittima: i corpi vicini non devono coprirle
 if(T>=TI+30){for(const d of TR.deb)if(d.keep&&d.m.visible&&d.m.position.x>XI-(T>TI+58?700:150))d.m.visible=false}
 // lasciata andare: le ginocchia cedono e crolla di lato tra le rotaie
 if(T>=TE&&T<=TE+26){const u=(T-TE)/26,a=ez(Math.min(1,u*2.2)),b=ez(Math.max(0,(u-.3)/.7));v.fpose=P({h:640-150*a*(1-b),rot:-rad(88)*b,drop:505*b,t:-4+30*a*(1-b),hd:-8-20*a,tw:0,x:0,n:[-200*b+40,330*b-100*(1-b)],f:[260*b,300*b-60*(1-b)],nl:[-250*b-120*a*(1-b),0,10*b],fl:[240*b+80*a*(1-b),0,-10*b]});v.fk=.4;v.y=Math.min(TD,v.y+8+u*30);if(T===TE+18){sfx('thud');shake=10}}
 if(T===TE){slowN=1;S.hold=0;goreSet(v,.78);
  for(let i=0;i<5;i++)decals.push({x:v.x+(Math.random()-.5)*260,z:TZ+(Math.random()-.5)*200,dy:TD,r:0,R:60+Math.random()*90,c:'#7a0711',slow:1});
  k.fpose=P({h:575,t:-2,hd:4,tw:10,n:[170,90],f:[150,60]});k.fk=.15;CUT(XI-40,-TD+240,1.7,{yaw:-Math.PI/2+.2,pitch:.3,fov:34,tz:TZ,free:1,dol:.0008})}
 if(T===TE+2){for(let i=0;i<6;i++)decals.push({x:XI-200-Math.random()*1400,z:TZ+(Math.random()-.5)*500,dy:TD,r:0,R:70+Math.random()*120,c:'#7a0711',slow:1})}
 if(T===TE+60){const h=headW(k);CUT(h.x,h.y-40,2.1,{yaw:Math.PI/2+.12,pitch:.06,fov:28,tz:TZ,free:1});sottot('«Capolinea.»',70)}
 const TU=TE+110;
 // risalita: cammina fino alla parete della banchina, appoggia le mani sul bordo (restano lì: la posa viene corretta a ogni fotogramma),
 // si piega, spinge sulle braccia salendo lungo la parete, porta un ginocchio sul bordo e si alza
 const WZ0=M.PE-78,LEDGE=8,LZ=M.PE+28;
 if(T===TU-6){S.k0=[k.x,k.y];CUT(XI-130,60,1.05,{yaw:.5,pitch:.22,fov:32,tz:M.PE-200,ease:.05,free:1});sottot('',0);k.fpose=null}
 if(T>=TU&&T<TU+26){const e=(T-TU)/26;k.yawO=0;k.zO=k.zc=TZ+(WZ0-TZ)*e;k.x=S.k0[0]+(XI-200-S.k0[0])*e;k.fclip={c:'walkF',f:((T-TU)*.55)%29,fp:Math.max(0,(T-TU-1)*.55)%29,b:T<TU+3?10:4}}
 if(T===TU+26){k.fclip=null;k.zO=k.zc=WZ0;S.hn=[200,140];S.hf=[200,140];k.fpose=P({h:575,t:12,hd:-6,tw:0,n:S.hn,f:S.hf});k.fk=.35;sfx('stoffa')}
 if(T>TU+26&&T<=TU+82&&k.fpose){const r=T-TU;let h=575,t=12,hd=-6,y=TD,z=WZ0,nl=null,fl=null;
  if(r<=34){}
  else if(r<=40){const e=ez((r-34)/6);h=575-60*e;t=12+8*e}
  else if(r<=58){const e=ez((r-40)/18);h=515+50*e;t=20+16*e;hd=-6+14*e;y=TD-305*e;nl=[-60*e,0,0];fl=[160*e,0,0];if(r===41)sfx('sforzo')}
  else if(r<=70){const e=ez((r-58)/12);y=TD-305-55*e;z=WZ0+(M.PE+130-WZ0)*e;h=565-185*e;t=36+6*e;hd=8;nl=[-60+260*e,0,0];fl=[160-90*e,0,0];if(r===64)sfx('thud')}
  else{const e=ez((r-70)/12);y=0;z=M.PE+130;h=380+195*e;t=42-38*e;hd=8-8*e;nl=[200*(1-e),0,0];fl=[70*(1-e),0,0]}
  k.y=y;k.zO=k.zc=z;k.yawO=0;
  const P0={h,t,hd,tw:0,n:S.hn.slice(),f:S.hf.slice()};if(nl)P0.nl=nl;if(fl)P0.fl=fl;
  if(r>=70){const e=ez((r-70)/12);P0.n=[S.hn[0]+(170-S.hn[0])*e,S.hn[1]+(90-S.hn[1])*e];P0.f=[S.hf[0]+(150-S.hf[0])*e,S.hf[1]+(60-S.hf[1])*e]}
  k.fpose=P(P0);k.fk=.5;
  if(r<70){pose3D(k);for(const sd of['R','L']){const hw=handW(k,sd),dy=hw.y-LEDGE,dz=LZ-hw.z,tg=sd==='R'?(k.f>0?S.hn:S.hf):(k.f>0?S.hf:S.hn);tg[1]+=dy*.5;tg[0]+=dz*.5;tg[0]=Math.max(20,Math.min(360,tg[0]));tg[1]=Math.max(-200,Math.min(380,tg[1]))}}}
 if(T===TU+80)CUT(XI-200,230,.75,{yaw:.35,pitch:.25,fov:38,tz:-60,ease:.04,free:1});if(T>TU+82&&T<=TU+98){const e=ez((T-TU-82)/16);k.zO=k.zc=(M.PE+130)*(1-e);k.yawO=e*(k.f>0?YAW:-YAW);if(T===TU+83){k.fpose=P({h:575,t:4,hd:0,tw:0,n:[170,90],f:[150,60]});k.fk=.15}}
 if(T===TU+98){k.zO=k.zc=0;k.yawO=null;k.fpose=null}
 if(T===TU+100){say('ACCOPPALO',420)}
 if(T===TU+220){endWin(k)}}
if(typeof FATF_EXTRA!=='undefined'){FATF_EXTRA.treno=fTreno;FAT_INFO.treno=['Metro Giovanni XXIII','Capolinea'];OGGK.treno=['treno','persone']}
