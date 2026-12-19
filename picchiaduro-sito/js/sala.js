// sala.js: «Sala giochi», arena 3D con tre oggetti veri (GLB di Meshy compressi: oggetti/cabinato.js, boxe.js, biliardo.js)
// e con cui si interagisce col tasto Interazione:
//  - cabinato Pac-Man (a sinistra): lo spingi e cade di lato sull'avversario (caduta con gravità, rimbalzo, schermo in frantumi);
//  - macchina della boxe (al centro): pugno da record, la macchina dondola, compare il punteggio e per 5 secondi i tuoi colpi fanno +40%;
//  - biliardo (a destra): prendi tre palle e le lanci una dopo l'altra, la terza lo fa cadere.
// La logica (chi può usare cosa, caduta del cabinato, danni) è deterministica e va bene online; il resto è solo grafica.
const SALA={CABX:360,BOXX:900,BILX:1390,G:null,cab:null,box:null,balls:[],score:null,neon:[]};
function salaReset(){INTER.sala={cab:{st:0,a:0,v:0,d:1,by:0,land:0},box:{t:-9999,rt:0,score:0},bil:{rt:0}}}
salaReset();
function salaPick(c){const S=INTER.sala,o=c===p1?p2:p1;
 if(S.cab.st===0&&Math.abs(c.x-SALA.CABX)<220){c.cabD=o.x>=SALA.CABX?1:-1;return'spinta'}
 if(tick>=S.box.rt&&Math.abs(c.x-SALA.BOXX)<170)return'boxe';
 if(tick>=S.bil.rt&&c.x>SALA.BILX-340&&c.x<SALA.BILX+270)return'biliardo';return null}
function salaMove(c,o,M){const S=INTER.sala;
 if(M.sala==='cab'&&c.t===M.pushAt&&S.cab.st===0){S.cab.st=1;S.cab.d=c.cabD||1;S.cab.v=.028;S.cab.by=c===p1?0:1;sfx('legno');shake=Math.max(shake,3)}
 if(M.sala==='box'&&c.t===M.punchAt){S.box.t=tick;S.box.rt=tick+600;S.box.score=780+(tick*37)%219;S.box.by=c===p1?0:1;c.furia=tick+300;sfx('colpone');shake=Math.max(shake,8);spark(SALA.BOXX,GROUND-330,c.f,0)}
 if(M.sala==='bil'){const k=M.balls.indexOf(c.t);if(k>=0){if(k===0)S.bil.rt=tick+600;const dr=o.x>=c.x?1:-1;shots.push({x:c.x+dr*100,y:GROUND-400,vx:dr*17,vy:-1.6,o:c,a:0,ball:1,col:k,h:{dmg:5,kb:k===2?8:4,hs:12,bs:6,proj:1,launch:k===2?9:0}});sfx('swing')}}}
// caduta del cabinato: ruota attorno allo spigolo in basso, accelera con la gravità, sbatte a terra e rimbalza un poco
function salaStep(){const S=INTER.sala,C=S.cab;
 if(C.st===1){C.v+=.0022+.0065*Math.sin(C.a);C.a+=C.v;
  if(C.a>=Math.PI/2){C.a=Math.PI/2;if(!C.land){C.land=1;const by=C.by?p2:p1,vi=by===p1?p2:p1,x0=SALA.CABX+C.d*40,x1=SALA.CABX+C.d*470,lo=Math.min(x0,x1)-70,hi=Math.max(x0,x1)+70;
    shake=Math.max(shake,16);sfx('schianto');sfx('vetro');dust((x0+x1)/2,9);
    for(let i=0;i<26;i++){const a=Math.random()*Math.PI,v=3+Math.random()*9;fx.push({x:SALA.CABX+C.d*(330+Math.random()*120),y:GROUND-40,z:(Math.random()-.5)*80,vz:0,vx:Math.cos(a)*v,vy:-Math.sin(a)*v,l:30+Math.random()*25,c:i%3?'#bfe8ff':'#ffe08a',r:1.5+Math.random()*2.5,g:.4,chunk:i%3?1:0,glow:i%3?0:1})}
    if(vi.x>lo&&vi.x<hi&&vi.y>-220&&!vi.ko&&!vi.gone&&!invul(vi))damage(vi,by,{dmg:15,kb:6,hs:16,bs:10,launch:7,cab:1,proj:1,unblock:1,pt:'nW'},[vi.x,GROUND-140])}
   C.v=-Math.abs(C.v)*.22;if(Math.abs(C.v)<.004){C.v=0;C.st=2}}}
 for(const c of[p1,p2]){if(c.m==='boxe'){c.zO=-205;c.yawO=Math.PI+c.f*1.0;c.boxPose=1}else if(c.boxPose){c.zO=0;c.yawO=null;c.boxPose=0}}
 // furia della macchina della boxe: fiammelle attorno a chi l'ha presa (solo grafica)
 for(const c of[p1,p2])if(c.furia>tick&&tick%3===0&&!c.gone)fx.push({x:c.x+(Math.random()-.5)*120,y:GROUND-60-Math.random()*380+c.y,z:(Math.random()-.5)*50,vz:0,vx:(Math.random()-.5),vy:-1.5-Math.random()*2,l:20+Math.random()*12,L:32,c:'#f80',r:9+Math.random()*10,g:-.05,fire:1,drag:.95,grow:.3})}
async function buildSala(){const G=new THREE.Group(),rnd=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(909);
 const [cab,box,bil]=await Promise.all(['cabinato','boxe','biliardo'].map(loadOgg));
 // pavimento: moquette da sala giochi (blu notte con forme al neon)
 const carT=canvasTex(1024,1024,b=>{b.fillStyle='#120c2a';b.fillRect(0,0,1024,1024);const C=['#ff3fb4','#33e1ff','#ffe14a','#7cff6a','#a065ff'];
  for(let i=0;i<140;i++){b.strokeStyle=C[i%5];b.globalAlpha=.55+rnd()*.35;b.lineWidth=5+rnd()*5;const x=rnd()*1024,y=rnd()*1024,t=rnd();b.beginPath();if(t<.3){b.arc(x,y,12+rnd()*26,0,7)}else if(t<.6){b.moveTo(x,y);for(let k=0;k<4;k++)b.lineTo(x+k*22,y+(k%2?20:-20))}else{b.moveTo(x,y);b.lineTo(x+20+rnd()*30,y+rnd()*20);b.lineTo(x+rnd()*20,y+30+rnd()*20);b.closePath()}b.stroke()}b.globalAlpha=1});
 carT.wrapS=carT.wrapT=THREE.RepeatWrapping;carT.repeat.set(7,4);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(4200,2400),new THREE.MeshStandardMaterial({map:carT,roughness:.95,metalness:0}));fl.rotation.x=-Math.PI/2;fl.position.set(900,0,-500);fl.receiveShadow=true;G.add(fl);
 // pareti scure con strisce al neon e insegna
 const wallM=new THREE.MeshStandardMaterial({color:0x1a1426,roughness:.9});
 const back=new THREE.Mesh(new THREE.PlaneGeometry(4400,1700),wallM);back.position.set(900,800,-1150);G.add(back);
 for(const x of[-140,1940]){const w=new THREE.Mesh(new THREE.PlaneGeometry(1800,1700),wallM);w.rotation.y=x<0?Math.PI/2:-Math.PI/2;w.position.set(x,800,-300);G.add(w)}
 const neon=(w,h,col,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,6),new THREE.MeshBasicMaterial({color:col,toneMapped:false}));m.position.set(x,y,z);if(ry)m.rotation.y=ry;G.add(m);const gT=SALA.glowT||(SALA.glowT=canvasTex(64,64,b=>{const q=b.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');b.fillStyle=q;b.fillRect(0,0,64,64)}));
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(w+120,h+120),new THREE.MeshBasicMaterial({map:gT,color:col,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));gl.position.set(x,y,z+4);if(ry)gl.rotation.y=ry;G.add(gl);SALA.neon.push(gl);return m};
 neon(4200,10,0xff3fb4,900,420,-1140);neon(4200,10,0x33e1ff,900,1020,-1140);neon(10,560,0x33e1ff,-130,700,-600,Math.PI/2);
 // insegna luminosa
 const signT=canvasTex(1024,256,b=>{b.clearRect(0,0,1024,256);b.font='900 120px Impact,"Arial Narrow",sans-serif';b.textAlign='center';b.textBaseline='middle';for(const[bl,c]of[[40,'#ff3fb4'],[14,'#ff8ad6'],[0,'#fff0fa']]){b.shadowColor='#ff3fb4';b.shadowBlur=bl;b.fillStyle=c;b.fillText('SALA GIOCHI',512,128)}});
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(1300,325),new THREE.MeshBasicMaterial({map:signT,transparent:true,toneMapped:false,depthWrite:false}));sign.position.set(900,700,-1130);G.add(sign);
 const fit=(s,h)=>{const m=s.clone(),bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),k=h/sz.y;m.scale.setScalar(k);m.position.y=-bb.min.y*k;const W=new THREE.Group();W.add(m);W.userData={w:sz.x*k,d:sz.z*k,h};return W};
 // file di cabinati di sfondo lungo la parete (stessa geometria, solo decorazione)
 if(cab)for(let i=0;i<7;i++){const c=fit(cab,450);c.position.set(-60+i*320,0,-1000);c.rotation.y=(rnd()-.5)*.12;G.add(c)}
 if(box){const b2=fit(box,520);b2.position.set(1700,0,-980);G.add(b2)}
 // cabinato interattivo: un perno sullo spigolo in basso (si sceglie il lato quando cade)
 if(cab){const c=fit(cab,450),P=new THREE.Group();P.add(c);P.position.set(SALA.CABX,0,-200);G.add(P);SALA.cab={P,c}}
 if(box){const b=fit(box,520);b.position.set(SALA.BOXX,0,-300);G.add(b);SALA.box=b}
 if(bil){const t=fit(bil,200);t.scale.setScalar(640/t.userData.w);t.position.set(SALA.BILX,0,-430);G.add(t)}
 // punteggio della macchina della boxe (cifre LED)
 const scT=document.createElement('canvas');scT.width=256;scT.height=96;const scTex=new THREE.CanvasTexture(scT);scTex.colorSpace=THREE.SRGBColorSpace;
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(190,70),new THREE.MeshBasicMaterial({map:scTex,transparent:true,toneMapped:false,depthWrite:false}));sc.position.set(SALA.BOXX,430,-238);sc.visible=false;G.add(sc);SALA.score={m:sc,cv:scT,tex:scTex,last:''};
 // palle da biliardo lanciate
 for(const col of[0xffd21f,0xd8231d,0x2050d8]){const m=new THREE.Mesh(new THREE.SphereGeometry(13,16,12),new THREE.MeshStandardMaterial({color:col,roughness:.15,metalness:.05}));m.castShadow=true;m.visible=false;G.add(m);SALA.balls.push(m)}
 // luci al neon (segnaposto: le luci vere sono 4 condivise)
 const l1=new LProxy(0xff3fb4,1.4,1800,1.2);l1.position.set(300,500,-700);G.add(l1);const l2=new LProxy(0x33e1ff,1.4,1800,1.2);l2.position.set(1500,500,-700);G.add(l2);
 SALA.G=G;G.visible=false;scene.add(G);ARENAS.sala=G}
function salaDraw(){if(!SALA.G||curArena!=='sala'||!INTER.sala)return;const S=INTER.sala,t=performance.now()*.001;
 if(SALA.cab){const C=S.cab,P=SALA.cab.P,w=SALA.cab.c.userData.w;P.position.x=SALA.CABX+C.d*w/2;SALA.cab.c.position.x=-C.d*w/2;P.rotation.z=-C.d*C.a}
 if(SALA.box){const a=tick-S.box.t;SALA.box.rotation.x=a>=0&&a<90?-.07*Math.exp(-a/14)*Math.sin(a*.55):0}
 if(SALA.score){const a=tick-S.box.t,on=a>=0&&a<150,M=SALA.score;M.m.visible=on&&(a<100||(a>>3)%2===0);{const by=S.box.by?p2:p1;M.m.position.x+=((SALA.BOXX-(by.f||1)*190)-M.m.position.x)*.2}if(on){const n=Math.min(S.box.score,Math.floor(S.box.score*Math.min(1,a/40))),txt=String(n).padStart(3,'0');if(txt!==M.last){M.last=txt;const b=M.cv.getContext('2d');b.clearRect(0,0,256,96);b.fillStyle='rgba(10,0,0,.85)';b.fillRect(0,0,256,96);b.font='900 76px "Courier New",monospace';b.textAlign='center';b.textBaseline='middle';b.shadowColor='#ff2a2a';b.shadowBlur=18;b.fillStyle='#ff5040';b.fillText(txt,128,52);M.tex.needsUpdate=true}}}
 const bs=shots.filter(s=>s.ball);SALA.balls.forEach((m,i)=>{const s=bs.find(x=>x.col===i);m.visible=!!s;if(s){m.position.set(s.x,GROUND-s.y,30);m.rotation.z-=.3}});
 for(const g of SALA.neon)g.material.opacity=.3+.06*Math.sin(t*7+g.id)}
