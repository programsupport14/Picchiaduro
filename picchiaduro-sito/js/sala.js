// sala.js: «Sala giochi». La stanza è il modello 3D fornito da Lorenzo (oggetti/sala_stage.js: parete di mattoni, insegna «Iucati!»,
// cabinati, sgabelli, poster); i lottatori combattono sul pavimento davanti, tra gli oggetti. Gli schermi dei cabinati sono animati.
// Oggetti con cui si interagisce (tasto Interazione), GLB di Meshy compressi in oggetti/:
//  - cabinato Pac-Man: lo spingi e cade di lato sull'avversario;
//  - macchina della boxe: se l'avversario è lì vicino lo afferri per la testa e gliela sbatti due volte sul punching ball;
//  - biliardo: prendi tre palle dal tavolo e le lanci una alla volta (palle vere: rimbalzano e rotolano se mancano);
//  - bersaglio delle freccette: lanci una freccetta in testa all'avversario, che resta conficcata fino alla fine dell'incontro.
// La logica (chi può usare cosa, posizioni, danni, proiettili) è deterministica e va bene online; il resto è solo grafica.
// posizione della macchina su cui si sbatte la testa: in metro è il distributore di bibite
const boxX=()=>typeof PASS!=='undefined'&&PASS.zone&&passBoxX()!=null?passBoxX():curArena==='metro'&&typeof METRO!=='undefined'?METRO.VX:curArena==='mercato'&&typeof MERC!=='undefined'?MERC.BX:SALA.BOXX;
const SALA={FW:2400,FY:-150,BW:110,MQ:900,CABX:330,BOXX:640,BILX:1030,DARTX:1460,Z:-315,G:null,cab:null,box:null,balls:[],hand:[],darts:[],score:null,screens:[],ev:[]};
function salaReset(){INTER.sala={cab:{st:0,a:0,v:0,d:1,by:0,land:0},box:{t:-9999,score:0,by:0,rt:0},bil:{rt:0},dart:{rt:0},proj:[]};if(typeof p1!=='undefined'&&p1)p1.grab=0;if(typeof p2!=='undefined'&&p2)p2.grab=0}
salaReset();
function salaPick(c){if(typeof PASS!=='undefined'&&PASS.zone)return passPick(c);const S=INTER.sala,o=c===p1?p2:p1;
 if(S.cab.st===0&&Math.abs(c.x-SALA.CABX)<130){c.cabD=o.x>=SALA.CABX?1:-1;return'spinta'}
 if(tick>=S.box.rt&&Math.abs(c.x-SALA.BOXX)<130&&Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!invul(o)&&!(o.m&&MOVES[o.m]&&MOVES[o.m].stun&&o.m!=='hurt'))return'sbatti';
 if(tick>=S.bil.rt&&Math.abs(c.x-SALA.BILX)<160)return'biliardo';
 if(tick>=S.dart.rt&&Math.abs(c.x-SALA.DARTX)<120)return'freccetta';return null}
// colpo «crudo»: danno senza far partire la reazione normale (serve quando la vittima è tenuta ferma)
function hitRaw(o,c,dmg,at){if(o.ko||o.gone)return;o.hp=Math.max(0,o.hp-dmg);o.flash=7;o.rx={tick,hi:true,zone:0,hv:true,mag:1.2,side:1,blk:false};spark(at[0],at[1],c.f,1);sfx('hitH');shake=Math.max(shake,12);if(o.hp<=0)endRound(c,o)}
function salaMove(c,o,M){const S=INTER.sala,dr=o.x>=c.x?1:-1;
 if(M.sala==='cab'&&c.t===M.pushAt&&S.cab.st===0){S.cab.st=1;S.cab.d=c.cabD||1;S.cab.v=.028;S.cab.by=c===p1?0:1;sfx('legno');shake=Math.max(shake,3)}
 if(M.sala==='box'){
  if(c.t===M.grabAt){S.box.rt=tick+480;if(o.block&&Math.abs(o.x-c.x)<330){// parata: la presa non riesce, l'avversario viene solo spinto via
    sfx('block');spark((c.x+o.x)/2,GROUND-360,c.f,0);o.vx=(o.x>=c.x?1:-1)*7;o.bstun=Math.max(o.bstun||0,8)}
   else if(Math.abs(o.x-c.x)<330&&o.y===0&&!o.ko&&!o.gone&&!invul(o)){start(o,'sbattuto');o.vx=0;c.grab=1;o.grab=1;c.grabS=c.x<=o.x?-1:1;S.box.by=c===p1?0:1;sfx('stoffa1')}}
  if(c.grab&&o.m==='sbattuto'){// la vittima va davanti alla macchina, chi la tiene le sta di fianco
   const BX=boxX(),ZN=typeof PASS!=='undefined'&&PASS.zone?1:0;o.x+=(BX+(ZN?c.grabS*92:0)-o.x)*.12;c.x+=(BX+c.grabS*(ZN?212:135)-c.x)*.12;c.f=c.grabS>0?-1:1;
   const k=M.slams.indexOf(c.t);if(k>=0){S.box.t=tick;S.box.score=650+(tick*37)%300+k*120;if(typeof PASS!=='undefined'&&PASS.zone){if(!o.ko&&!o.gone){o.hp=Math.max(0,o.hp-(k?10:8));sfx('hitH');if(o.hp<=0)endRound(c,o)}}else hitRaw(o,c,k?10:8,[BX,GROUND-330]);sfx('colpone');if(typeof slamHook==='function')slamHook(c,o,k,BX);if(curArena==='metro')sfx('vetro');camKick={t:14,x:BX,a:.06}}
   if(c.t===M.release||o.ko){c.grab=0;o.grab=0;if(!o.ko){const bin=curArena==='mercato'&&typeof PASS!=='undefined'&&PASS.zone;start(o,bin?'nausea':'stordito');o.vx=-c.grabS*(bin?7:3);if(bin){o.safe=tick+106;c.vx=c.grabS*9}}}}
  else if(c.grab){c.grab=0;o.grab=0}}
 if(M.sala==='bil'){if(c.t===1)S.bil.rt=tick+720;const k=M.balls.indexOf(c.t);if(k>=0){S.proj.push({k:'ball',dir:1,x:c.x+dr*90,y:GROUND-400,vx:dr*21,vy:0,o:c===p1?0:1,col:k,b:0,l:200,h:{dmg:6,kb:k===2?8:3,hs:14,bs:6,proj:1,launch:k===2?9:0}});sfx('swing')}}
 if(M.sala==='dart'&&c.t===M.dartAt){S.dart.rt=tick+300;const x0=c.x+dr*80,y0=GROUND-450,tx=o.x,ty=GROUND-(o.crouch?300:438)+o.y,n=Math.max(8,Math.abs(tx-x0)/17),g=.1,vy=(ty-y0-.5*g*n*n)/n;S.proj.push({k:'dart',x:x0,y:y0,vx:dr*17,vy,o:c===p1?0:1,l:160,g});sfx('swing')}}
function salaStep(){const S=INTER.sala,C=S.cab;
 // caduta del cabinato: ruota attorno allo spigolo in basso, accelera con la gravità, sbatte a terra e rimbalza un poco
 if(C.st===1){C.v+=.0022+.0065*Math.sin(C.a);C.a+=C.v;
  if(C.a>=Math.PI/2){C.a=Math.PI/2;if(!C.land){C.land=1;const by=C.by?p2:p1,vi=by===p1?p2:p1,x0=SALA.CABX+C.d*40,x1=SALA.CABX+C.d*470,lo=Math.min(x0,x1)-70,hi=Math.max(x0,x1)+70;
    shake=Math.max(shake,16);sfx('schianto');sfx('vetro');dust((x0+x1)/2,9);
    for(let i=0;i<26;i++){const a=Math.random()*Math.PI,v=3+Math.random()*9;fx.push({x:SALA.CABX+C.d*(330+Math.random()*120),y:GROUND-40,z:-250+(Math.random()-.5)*80,vz:0,vx:Math.cos(a)*v,vy:-Math.sin(a)*v,l:30+Math.random()*25,c:i%3?'#bfe8ff':'#ffe08a',r:1.5+Math.random()*2.5,g:.4,chunk:i%3?1:0,glow:i%3?0:1})}
    if(vi.x>lo&&vi.x<hi&&vi.y>-220&&!vi.ko&&!vi.gone&&!invul(vi))damage(vi,by,{dmg:15,kb:6,hs:16,bs:10,launch:7,cab:1,proj:1,unblock:1,pt:'nW'},[vi.x,GROUND-140])}
   C.v=-Math.abs(C.v)*.22;if(Math.abs(C.v)<.004){C.v=0;C.st=2}}}
 // palle e freccette in volo
 for(const P of S.proj){const own=P.o?p2:p1,t=own===p1?p2:p1;P.l--;P.x+=P.vx;P.y+=P.vy;P.vy+=P.k==='dart'?P.g:P.dir&&!P.b?0:.18;if(P.dir&&!P.b&&(P.x<40||P.x>AW-40))P.b=1;
  if(P.k==='ball'){if(!P.b&&!t.ko&&!t.gone&&!invul(t)&&Math.abs(P.x-t.x)<70&&P.y>GROUND-(t.crouch?300:470)+t.y&&P.y<GROUND-30+t.y){damage(t,own,P.h,[P.x,P.y]);sfx('legno');P.vx=-P.vx*.25;P.vy=-3;P.b=1}
   if(P.y>GROUND-14){P.y=GROUND-14;if(Math.abs(P.vy)>1.5){P.vy=-P.vy*.45;if(!P.snd){sfx('legno');P.snd=1}}else P.vy=0;P.vx*=.9;P.b=1}}
  else{if(!P.done&&!t.ko&&!t.gone&&!invul(t)&&Math.abs(P.x-t.x)<52){const top=GROUND-(t.crouch?350:490)+t.y,bot=GROUND-(t.crouch?240:380)+t.y;if(P.y>top&&P.y<bot){P.done=1;P.l=0;
     if(t.block&&!t.crouch){sfx('block');spark(P.x,P.y,own.f,0)}else{damage(t,own,{dmg:7,kb:2,hs:14,bs:6,proj:1,pt:'nW'},[P.x,P.y]);sfx('lama');SALA.ev.push({vi:t===p1?0:1,dir:Math.sign(P.vx)||1,n:(tick*13)%7})}}}
   if(P.y>GROUND-6)P.l=0}
  if(P.x<-60||P.x>AW+60)P.l=0}
 S.proj=S.proj.filter(P=>P.l>0);
 // presa interrotta (chi tiene viene colpito, fine round...): si libera tutto
 for(const c of[p1,p2]){const o=c===p1?p2:p1;if(c.grab&&c.m!=='sbatti'&&c.m!=='sbattuto'){c.grab=0;if(o.m==='sbattuto'&&!o.ko)start(o,'stordito');o.grab=0}}
 // grafica: chi sbatte e chi è sbattuto si girano verso la macchina e le vanno davanti; chi prende le palle si gira verso il tavolo
 for(const c of[p1,p2]){if(typeof PASS!=='undefined'&&PASS.zone){c.salaPose=0;continue}if(c.m==='sbattuto'){c.zO=-95;c.yawO=Math.PI;c.salaPose=1}else if(c.m==='sbatti'&&c.grab){c.zO=-55;c.yawO=Math.PI+(c.grabS||1)*.9;c.salaPose=1}
  else if(c.m==='biliardo'&&c.t<34){c.zO=-120;c.yawO=Math.PI-(c.f||1)*.6;c.salaPose=1}else if(c.salaPose){c.zO=0;c.yawO=null;c.salaPose=0}}}
// ---------- costruzione ----------
async function buildSala(){const G=new THREE.Group(),Z=SALA.Z;
 const [stage,cab,box,bil,board,dart,auto]=await Promise.all(['sala_stage','cabinato','boxe','biliardo','bersaglio','freccetta','auto'].map(loadOgg)),[street,streetL,swT,asT,fondo,moq]=await Promise.all([new THREE.TextureLoader().loadAsync('arene/strada_fondo.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/strada_fondo_sx.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/strada_marciapiede.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/strada_asfalto.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/sala_fondo.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null),new THREE.TextureLoader().loadAsync('arene/sala_moquette.jpg').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}).catch(()=>null)]);
 // pavimento: moquette da sala giochi
 const rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(909);
 const carT=canvasTex(1024,1024,b=>{b.fillStyle='#120c2a';b.fillRect(0,0,1024,1024);const C=['#ff3fb4','#33e1ff','#ffe14a','#7cff6a','#a065ff'];
  for(let i=0;i<140;i++){b.strokeStyle=C[i%5];b.globalAlpha=.5+rnd()*.3;b.lineWidth=5+rnd()*5;const x=rnd()*1024,y=rnd()*1024,t=rnd();b.beginPath();if(t<.3){b.arc(x,y,12+rnd()*26,0,7)}else if(t<.6){b.moveTo(x,y);for(let k=0;k<4;k++)b.lineTo(x+k*22,y+(k%2?20:-20))}else{b.moveTo(x,y);b.lineTo(x+20+rnd()*30,y+rnd()*20);b.lineTo(x+rnd()*20,y+30+rnd()*20);b.closePath()}b.stroke()}b.globalAlpha=1});
 carT.wrapS=carT.wrapT=THREE.RepeatWrapping;carT.repeat.set(7,4);
 if(moq){moq.wrapS=moq.wrapT=THREE.MirroredRepeatWrapping;moq.repeat.set(4200/2600,2400/SALA.MQ)}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(4200,2400),new THREE.MeshStandardMaterial({map:moq||carT,roughness:.95,metalness:0}));fl.rotation.x=-Math.PI/2;fl.position.set(900,0,-400);fl.receiveShadow=true;G.add(fl);
 // la stanza: il modello fornito, largo 2600, spinto indietro perché cabinati e sgabelli stiano dietro ai lottatori
 if(stage){const s=stage.clone(),bb=new THREE.Box3().setFromObject(s),sz=bb.getSize(new THREE.Vector3()),k=2600/sz.x;s.scale.setScalar(k);s.position.set(900-(bb.min.x+sz.x/2)*k,-bb.min.y*k,-(bb.min.z+sz.z/2)*k+Z);s.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});G.add(s);
  // con l'immagine di fondo tolgo dalla stanza la parete in fondo e il soffitto: restano le pareti laterali e i cabinati
  if(fondo&&typeof bakeKeep==='function'){s.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(s),k=bakeKeep(s,(x,y,z)=>{const w=new THREE.Vector3(x,y,z).applyMatrix4(s.matrixWorld);return w.z>b2.min.z+SALA.BW&&w.y<b2.max.y-40&&w.x<b2.max.x-140&&w.x>b2.min.x+140});k.applyMatrix4(s.matrixWorld);G.remove(s);k.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});G.add(k);SALA.room=b2}}
 if(fondo){const b2=SALA.room,FW=SALA.FW,FH=FW*807/1920,z=b2?b2.min.z+SALA.BW-4:-600,m=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:fondo,toneMapped:false,fog:false}));m.position.set(900,FH/2-4+SALA.FY,z);G.add(m);SALA.fondo=m}
 // la moquette finisce alla vetrina; fuori c'è la strada con la Seicento (passaggi.js)
 if(SALA.room){const x0=SALA.room.min.x+140,x1=SALA.room.max.x-140;fl.geometry=new THREE.PlaneGeometry(x1-x0,2400);fl.position.x=(x0+x1)/2;if(moq)moq.repeat.set((x1-x0)/2600,2400/SALA.MQ)}
 if(typeof buildPassSala==='function')buildPassSala(G,SALA.room,street,streetL,swT,asT,auto);
 const fit=(s,h)=>{const m=s.clone(),bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),k=h/sz.y;m.scale.setScalar(k);m.position.set(-(bb.min.x+sz.x/2)*k,-bb.min.y*k,-(bb.min.z+sz.z/2)*k);const W=new THREE.Group();W.add(m);W.userData={w:sz.x*k,d:sz.z*k,h};return W};
 // schermi animati dei cabinati della stanza (misurati sul modello: inclinati all'indietro di circa 25°)
 const scr=(x,y,z,w,h,rx,kind)=>{const cv=document.createElement('canvas');cv.width=160;cv.height=120;const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));m.position.set(x,y,z);m.rotation.x=rx;G.add(m);const S={m,cv,tx,kind,seed:SALA.screens.length*1.7};SALA.screens.push(S);return S};
 scr(-116,310,-108+Z+4,160,118,-.43,'sf');scr(134,310,-106+Z+4,160,118,-.43,'sf');scr(1660,310,-106+Z+4,160,118,-.43,'race');
 // cabinato Pac-Man interattivo (perno sullo spigolo in basso) con il suo schermo
 if(cab){const c=fit(cab,450),P=new THREE.Group();P.add(c);P.position.set(SALA.CABX,0,-280);G.add(P);SALA.cab={P,c};const s=scr(12,282,-38,108,118,-.54,'pac');G.remove(s.m);c.add(s.m);SALA.cab.scr=s}
 if(box){const b=fit(box,520);b.position.set(SALA.BOXX,0,-250);G.add(b);SALA.box=b}
 if(bil){const t=fit(bil,240);t.scale.x*=560/t.userData.w;t.position.set(SALA.BILX,0,-250);G.add(t)}
 // bersaglio delle freccette sulla parete
 if(board){const b=fit(board,150);b.position.set(SALA.DARTX,315,-217+Z+75);G.add(b);SALA.board=b}
 SALA.dartModel=dart;
 // punteggio della macchina della boxe (cifre LED)
 const scT=document.createElement('canvas');scT.width=256;scT.height=96;const scTex=new THREE.CanvasTexture(scT);scTex.colorSpace=THREE.SRGBColorSpace;
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.MeshBasicMaterial({map:scTex,transparent:true,toneMapped:false,depthWrite:false}));sc.position.set(SALA.BOXX,430,-160);sc.visible=false;G.add(sc);SALA.score={m:sc,cv:scT,tex:scTex,last:''};
 // palle da biliardo vere: 1 gialla, 3 rossa, 8 nera, con il cerchio bianco e il numero (si vede girare)
 const ballTex=(col,n)=>canvasTex(256,128,b=>{b.fillStyle=col;b.fillRect(0,0,256,128);for(const cx of[64,192]){b.fillStyle='#fffdf4';b.beginPath();b.arc(cx,64,26,0,7);b.fill();b.fillStyle='#111';b.font='700 34px Arial';b.textAlign='center';b.textBaseline='middle';b.fillText(n,cx,66)}});
 [['#f5c400','1'],['#c8141a','3'],['#141414','8']].forEach(([c,n])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(18,24,16),new THREE.MeshStandardMaterial({map:ballTex(c,n),roughness:.12,metalness:.05}));m.castShadow=true;m.visible=false;G.add(m);SALA.balls.push(m);const h=m.clone();h.visible=false;G.add(h);SALA.hand.push(h)});
 // luci al neon (segnaposto: le luci vere sono 4 condivise)
 const l1=new LProxy(0xff3fb4,1.4,1800,1.2);l1.position.set(300,600,-300);G.add(l1);const l2=new LProxy(0x33e1ff,1.2,1800,1.2);l2.position.set(1500,600,-300);G.add(l2);
 SALA.G=G;G.visible=false;scene.add(G);ARENAS.sala=G}
// ---------- freccette conficcate: attaccate all'osso della testa, seguono ogni movimento; restano fino al prossimo incontro ----------
const _dv=new THREE.Vector3(),_dd=new THREE.Vector3(),_dz=new THREE.Vector3(0,0,1);
function dartMesh(){const m=SALA.dartModel;if(!m)return null;const g=new THREE.Group(),d=m.clone();// il modello va dalle piume (indietro, in alto) alla punta (avanti, in basso): lo allineo all'asse +z, punta in avanti
 const bb=new THREE.Box3().setFromObject(d),c=bb.getCenter(new THREE.Vector3());d.position.sub(c);const ax=new THREE.Vector3(0,-1.3,1.9).normalize();d.quaternion.setFromUnitVectors(ax,_dz);d.position.applyQuaternion(d.quaternion);const k=58/2.3;d.position.multiplyScalar(k);d.scale.setScalar(k);
 g.add(d);g.userData.len=58;return g}
function dartStick(e){const c=e.vi?p2:p1,R=c&&c.rig;if(!R||!R.B||!R.B.head)return;const g=dartMesh();if(!g)return;const hb=R.B.head;R.G.updateMatrixWorld(true);hb.getWorldPosition(_dv);
 // la punta entra di lato nella testa, dalla parte da cui arriva la freccetta, un po' più in alto o più in basso ogni volta
 const up=[-14,4,18,-6,10,26,-20][e.n]||0;_dv.y+=20+up;_dd.set(e.dir,-.25,(e.n%3-1)*.25).normalize();g.position.copy(_dv).addScaledVector(_dd,-51);g.quaternion.setFromUnitVectors(_dz,_dd);scene.add(g);g.updateMatrixWorld(true);hb.attach(g);
 (R.darts||(R.darts=[])).push(g);if(R.darts.length>6){const o=R.darts.shift();o.parent&&o.parent.remove(o)}}
function dartsClear(){for(const R of RIG||[])if(R&&R.darts){for(const g of R.darts)g.parent&&g.parent.remove(g);R.darts=[]}}
// ---------- disegno ----------
function scrDraw(S,t,broken){const b=S.cv.getContext('2d'),w=160,h=120;if(broken){if(S.br)return;S.br=1;b.fillStyle='#050505';b.fillRect(0,0,w,h);for(let i=0;i<220;i++){const v=Math.random()*200|0;b.fillStyle=`rgb(${v},${v},${v})`;b.fillRect(Math.random()*w,Math.random()*h,2,2)}b.strokeStyle='#ddd';b.lineWidth=1.5;b.beginPath();b.moveTo(30,0);b.lineTo(70,60);b.lineTo(50,120);b.moveTo(70,60);b.lineTo(160,40);b.stroke();S.tx.needsUpdate=true;return}S.br=0;
 const u=t+S.seed;
 if(S.kind==='pac'){b.fillStyle='#000';b.fillRect(0,0,w,h);b.strokeStyle='#2233ff';b.lineWidth=3;for(const[x,y,ww,hh]of[[6,6,148,108],[24,24,40,22],[96,24,40,22],[24,74,40,22],[96,74,40,22],[70,52,20,16]])b.strokeRect(x,y,ww,hh);
  const px=(u*40)%180-10;b.fillStyle='#ffb8ae';for(let x=14;x<150;x+=10)if(x>px+4)b.fillRect(x,60,3,3);const mo=Math.abs(Math.sin(u*10))*.8;b.fillStyle='#ffe000';b.beginPath();b.moveTo(px,61);b.arc(px,61,8,mo,Math.PI*2-mo);b.fill();
  const gx=px-34;b.fillStyle=['#ff0000','#ffb8ff','#00ffff'][Math.floor(u)%3];b.beginPath();b.arc(gx,59,7,Math.PI,0);b.lineTo(gx+7,68);b.lineTo(gx-7,68);b.fill();b.fillStyle='#fff';b.fillRect(gx-4,56,3,4);b.fillRect(gx+1,56,3,4);
  b.fillStyle='#fff';b.font='10px monospace';b.fillText('1UP  '+String(Math.floor(u*90)%9000).padStart(4,'0'),10,118)}
 else if(S.kind==='sf'){const sky=b.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#ffb060');sky.addColorStop(1,'#a04030');b.fillStyle=sky;b.fillRect(0,0,w,h);b.fillStyle='#5a3a2a';b.fillRect(0,86,w,34);
  const sw=Math.sin(u*3),a=w/2-26+sw*10,c2=w/2+26-sw*10,hit=Math.sin(u*3)>.8;const fig=(x,col,f,atk)=>{b.fillStyle=col;b.fillRect(x-6,50,12,22);b.fillRect(x-5,72,4,16);b.fillRect(x+1,72,4,16);b.fillStyle='#f0c090';b.fillRect(x-5,40,10,10);b.fillStyle=col;b.fillRect(x+(atk?f*6:f*2),54,atk?f*16:f*6,5)};
  fig(a,'#f8f8f8',1,hit);fig(c2,'#d02020',-1,!hit&&Math.sin(u*3)<-.8);if(hit){b.fillStyle='#fff6a0';b.beginPath();b.arc(c2-8,56,7,0,7);b.fill()}
  b.fillStyle='#ff2';b.fillRect(8,8,60*(.5+.5*Math.sin(u*.7)),6);b.fillRect(92,8,60*(.5+.5*Math.cos(u*.5)),6);b.fillStyle='#fff';b.font='bold 11px monospace';b.fillText('VS',72,16)}
 else{b.fillStyle='#1a7a20';b.fillRect(0,0,w,h);b.fillStyle='#444';b.beginPath();b.moveTo(60,0);b.lineTo(100,0);b.lineTo(150,h);b.lineTo(10,h);b.fill();b.fillStyle='#fff';for(let i=0;i<6;i++){const y=((u*120+i*24)%140)-10;b.fillRect(78,y,4,10)}
  const cx=80+Math.sin(u*1.3)*30;b.fillStyle='#e01010';b.fillRect(cx-10,92,20,18);b.fillStyle='#222';b.fillRect(cx-12,94,4,6);b.fillRect(cx+8,94,4,6);b.fillStyle='#ffe000';b.font='bold 11px monospace';b.fillText('LAP '+(1+Math.floor(u/5)%3),6,14)}
 for(let y=0;y<h;y+=3){b.fillStyle='rgba(0,0,0,.18)';b.fillRect(0,y,w,1)}S.tx.needsUpdate=true}
const _bh=new THREE.Vector3();
function salaDraw(){if(!INTER.sala)return;
 // freccette conficcate: nuove, e visibili solo se la testa c'è
 while(SALA.ev.length)dartStick(SALA.ev.shift());
 for(const c of[p1,p2]){const R=c.rig;if(R&&R.darts){const on=!c.gone&&!c.vanish&&!c.noHead&&!(state==='fatality'&&(victim===c||killer===c)&&fatKind!=='heart');for(const g of R.darts)g.visible=on}}
 if(!SALA.G||curArena!=='sala')return;const S=INTER.sala,t=performance.now()*.001;
 if(SALA.cab){const C=S.cab,P=SALA.cab.P,w=SALA.cab.c.userData.w;P.position.x=SALA.CABX+C.d*w/2;SALA.cab.c.position.x=-C.d*w/2;P.rotation.z=-C.d*C.a}
 if(SALA.box){const a=tick-S.box.t;SALA.box.rotation.x=a>=0&&a<90?-.07*Math.exp(-a/14)*Math.sin(a*.55):0}
 if(SALA.score){const a=tick-S.box.t,on=a>=0&&a<150,M=SALA.score;M.m.visible=on&&(a<100||(a>>3)%2===0);{const by=S.box.by?p2:p1;M.m.position.x=SALA.BOXX-(by.grabS||1)*200}if(on){const n=Math.min(S.box.score,Math.floor(S.box.score*Math.min(1,a/40))),txt=String(n).padStart(3,'0');if(txt!==M.last){M.last=txt;const b=M.cv.getContext('2d');b.clearRect(0,0,256,96);b.fillStyle='rgba(10,0,0,.85)';b.fillRect(0,0,256,96);b.font='900 76px "Courier New",monospace';b.textAlign='center';b.textBaseline='middle';b.shadowColor='#ff2a2a';b.shadowBlur=18;b.fillStyle='#ff5040';b.fillText(txt,128,52);M.tex.needsUpdate=true}}}
 // schermi: ridisegnati 15 volte al secondo
 if(!SALA.lt||t-SALA.lt>.066){SALA.lt=t;for(const s of SALA.screens)scrDraw(s,t,s===(SALA.cab&&SALA.cab.scr)&&S.cab.land)}
 // palle in volo (girano nel verso del movimento) e palle in mano a chi le ha prese
 const bl=S.proj.filter(p=>p.k==='ball');SALA.balls.forEach((m,i)=>{const p=bl.find(x=>x.col===i);m.visible=!!p;if(p){m.position.set(p.x,GROUND-p.y,20);m.rotation.z-=p.vx/14}});
 const th=[p1,p2].find(c=>c.m==='biliardo'&&c.t>=20);SALA.hand.forEach((m,i)=>{const show=th&&th.t<MOVES.biliardo.balls[i]&&th.rig&&th.rig.B;m.visible=!!show;if(show){const hb=th.rig.B[th.f>0?'wR':'wL']||th.rig.B[th.f>0?'lR':'lL'];if(hb){hb.getWorldPosition(_bh);m.position.copy(_bh);m.position.y-=12+i*4;m.position.x+=i*6}}});
 // freccette in volo
 const dl=S.proj.filter(p=>p.k==='dart');while(SALA.darts.length<dl.length){const g=dartMesh();if(!g)break;scene.add(g);SALA.darts.push(g)}SALA.darts.forEach((g,i)=>{const p=dl[i];g.visible=!!p;if(p){g.position.set(p.x,GROUND-p.y,20);_dd.set(p.vx,-p.vy,0).normalize();g.quaternion.setFromUnitVectors(_dz,_dd)}});
 // freccetta in mano prima del lancio
 const dt=[p1,p2].find(c=>c.m==='freccetta'&&c.t>=10&&c.t<MOVES.freccetta.dartAt);if(dt&&dt.rig&&dt.rig.B){if(!SALA.dHand){SALA.dHand=dartMesh();if(SALA.dHand)scene.add(SALA.dHand)}const g=SALA.dHand,hb=dt.rig.B[dt.f>0?'wR':'wL'];if(g&&hb){g.visible=true;hb.getWorldPosition(_bh);g.position.copy(_bh);_dd.set(dt.f,.1,0).normalize();g.quaternion.setFromUnitVectors(_dz,_dd)}}else if(SALA.dHand)SALA.dHand.visible=false}
