// ---------- Passaggio d'arena: Pescheria → vicolo di sotto ----------
// Un colpo forte contro il bancone sul bordo destro: il bancone si sfonda, la vittima rotola giù per la scalinata
// di pietra lavica, chi l'ha colpita salta giù dietro di lei e si continua nel vicolo, senza caricamenti né stacchi.
// Tutta la logica sta dentro step() con tempi fissi (nessun numero a caso): online resta identico sui due dispositivi.
// Durante il passaggio i lottatori si muovono nelle coordinate dell'arena; alla fine l'arena si sposta di (OX, D)
// e il vicolo prende il posto della piazza, così il resto del gioco (bordi, telecamera, IA) non cambia.
const PASS={X0:1960,D:300,OX:2280,BZ:-700,on:false,T:0,u:0,used:false,zone:0,a:null,v:null,deb:[],G:null,counter:null,hit:false};
function passFloor(x){const P=PASS;if(x<P.X0)return 0;if(x>=P.X0+400)return P.D;return Math.floor((x-P.X0)/50)*P.D/8}
function buildPassMerc(G,pavI,lava,bnM,vic){const P=PASS,X0=P.X0,D=P.D;P.G=G;
 const stT=pavI?pavI.clone():null;if(stT){stT.needsUpdate=true;stT.wrapS=stT.wrapT=THREE.MirroredRepeatWrapping;stT.repeat.set(.35,.6)}
 const stone=lava.clone();stone.color=new THREE.Color(0xc8c4be);stone.emissive=new THREE.Color(0x1c1a18);const stTop=new THREE.MeshStandardMaterial(stT?{map:stT,color:0x6e6c6a,roughness:.88,metalness:0}:{color:0x3a3836,roughness:.6});
 // scalinata: 8 gradini da 37,5 che scendono verso destra
 for(let i=0;i<8;i++){const h=D-i*D/8,s=new THREE.Mesh(new THREE.BoxGeometry(52,h,810),[stone,stone,stTop,stone,stone,stone]);s.position.set(X0+25+i*50,-D+h/2,-315);s.receiveShadow=true;G.add(s)}
 // muro di sostegno dietro la scalinata e pavimento del vicolo
 const wall=new THREE.Mesh(new THREE.BoxGeometry(2600,D,60),stone);wall.position.set(X0-1000,-D/2,-740);G.add(wall);
 // fianco della piazza di sopra verso la telecamera (si vede dal vicolo guardando a sinistra)
 const side=new THREE.Mesh(new THREE.BoxGeometry(200,D,1600),stone);side.position.set(X0-100,-D/2,890);G.add(side);
 
 const flT=pavI?pavI.clone():null;if(flT){flT.needsUpdate=true;flT.wrapS=flT.wrapT=THREE.MirroredRepeatWrapping;flT.repeat.set(3800/1700,2600/(MERC.PD||700))}
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(3800,2600),new THREE.MeshStandardMaterial(flT?{map:flT,color:0x6e6c6a,roughness:.88,metalness:0}:{color:0x2e2d2c,roughness:.5}));fl.rotation.x=-Math.PI/2;fl.position.set(X0+400+1900,-D,-300);fl.receiveShadow=true;G.add(fl);
 // sfondo del vicolo (immagine), parte dopo la scalinata
 if(vic){const FW=3000,FH=FW*898/1920,b=new THREE.Mesh(new THREE.PlaneGeometry(FW,FH),new THREE.MeshBasicMaterial({map:vic,toneMapped:false,fog:false}));b.position.set(2250+FW/2,-D+FH/2-6,P.BZ);G.add(b)}
 // colonna di lava sul bordo destro del vicolo
 {const c=new THREE.Mesh(new THREE.BoxGeometry(180,1100,180),lava);c.position.set(P.OX+AW+40,-D+550,-160);G.add(c)}
 for(const x of[300,900,1500]){const l=new LProxy(0xffd9a0,.8,1100,1.4);l.position.set(P.OX+x,-D+690,-480);G.add(l)}
 // il bancone da sfondare, di traverso sul bordo destro della piazza
 if(bnM){const C=fitModel(bnM,{w:560});C.rotation.y=Math.PI/2;C.position.set(1870,0,-130);G.add(C);P.counter=C}
 // pezzi che volano quando si sfonda: assi di legno, cubetti di ghiaccio, pesci
 const wood=new THREE.MeshStandardMaterial({color:0x6b4a2e,roughness:.8}),ice=new THREE.MeshStandardMaterial({color:0xe6f4ff,roughness:.12,metalness:.05,transparent:true,opacity:.9}),fish=new THREE.MeshStandardMaterial({color:0xb8c4cf,roughness:.2,metalness:.6});
 const mk=(geo,m,k)=>{const o=new THREE.Mesh(geo,m);o.visible=false;o.castShadow=true;G.add(o);P.deb.push({o,k,p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3()})};
 for(let i=0;i<9;i++)mk(new THREE.BoxGeometry(110-i*6,14,26),wood,'w');for(let i=0;i<18;i++)mk(new THREE.BoxGeometry(20,18,20),ice,'i');
 const fg=new THREE.SphereGeometry(1,10,6);for(let i=0;i<7;i++){const o=new THREE.Mesh(fg,fish);o.scale.set(34,9,7);o.visible=false;G.add(o);P.deb.push({o,k:'f',p:new THREE.Vector3(),v:new THREE.Vector3(),r:new THREE.Vector3()})}}
function passReset(){const P=PASS;P.on=false;P.used=false;P.zone=0;P.hit=false;P.a=P.v=null;if(P.G)P.G.position.set(0,0,0);if(P.counter)P.counter.visible=true;for(const d of P.deb)d.o.visible=false}
// chiamata da damage(): parte se il colpo è forte, la vittima è vicino al bancone e viene spinta verso di lui
function passCheck(a,t,h,real){const P=PASS;if(real||P.used||P.zone||P.on||state!=='fight'||curArena!=='mercato'||!P.G||!P.counter)return false;
 if(a.f<=0||a.x>=t.x||t.x<AW-300||t.y<0||h.proj||h.cab||!(h.dmg>=10||h.heavy||h.launch))return false;passStart(a,t);return true}
function passStart(a,t){const P=PASS;P.on=true;P.used=true;P.T=0;P.u=0;P.hit=false;P.a=a;P.v=t;P.v0=t.x;P.a0=a.x;P.rz=false;P.land=false;state='passaggio';say('',0);
 t.m=null;t.bstun=0;t.block=false;t.crouch=false;t.vx=t.vy=0;t.f=-1;a.f=1;
 const z=cam.z||1;P.z0=z;P.h0=(GROUND-H/2+(cam.y||0))/z;shot(cam.x,P.h0,z,1,{yaw:0,pitch:0,roll:0,fov:26,dof:0});sfx('hitH');shake=Math.max(shake,14);flash=Math.max(flash,.2)}
function passShot(x,h,z,o){const s=cam.shot||{};const n=Object.assign({x,h,z,yaw:0,pitch:0,roll:0,fov:26,dof:0,ease:.1,free:1,age:0},o||{});cam.shot=n}
// dopo update(): posizioni, pose, telecamera e pezzi in volo
function passPost(){const P=PASS,a=P.a,v=P.v;if(!a||!v)return;P.T++;const slow=P.u>=14&&P.u<32;P.u+=slow?.4:1;const u=P.u,D=P.D;
 // ---- vittima: volo contro il bancone, lo sfonda, rotola giù per la scalinata, resta a terra e si rialza
 let vx,vy,rot=-70;
 if(u<14){const s=u/14;vx=P.v0+(1850-P.v0)*s;vy=-Math.sin(Math.PI*s*.85)*150;rot=-25-45*s}
 else if(u<30){const s=(u-14)/16;vx=1850+170*s;vy=-110*(1-s*s)+passFloor(2020)*s*s;rot=-70-40*s}
 else if(u<66){const s=(u-30)/36,e=1-(1-s)*(1-s);vx=2020+(2780-2020)*e;vy=passFloor(vx)-Math.abs(Math.sin(s*Math.PI*3.5))*95*(1-s);rot=-80-55*Math.sin(s*Math.PI*3.5)}
 else{vx=2780;vy=D}
 v.x=vx;v.y=vy;v.vx=v.vy=0;v.f=-1;
 if(u<66){v.m=null;v.fpose=P_({h:600,t:-10,hd:-18,x:-20,n:[-60,260],f:[40,280],nl:[-40,200,10],fl:[120,180,-10],rot:rad(rot)});v.fk=.35}
 else if(u<102){v.m=null;v.fpose=POSE.ko2;v.fk=.3;if(!P.land){P.land=true;sfx('thud');shake=Math.max(shake,10);dust(v.x,6)}}
 else if(!P.rz){P.rz=true;v.fpose=null;start(v,'rialzo')}
 // ---- lo sfondamento del bancone
 if(u>=14&&!P.hit){P.hit=true;v.hp=Math.max(1,v.hp-12);v.flash=7;sfx('legno');sfx('vetro');sfx('kickH');shake=Math.max(shake,24);flash=Math.max(flash,.35);
  if(P.counter)P.counter.visible=false;if(typeof iceBurst==='function')iceBurst(1870,GROUND-170,44);
  P.deb.forEach((d,i)=>{const q=(i*7919%997)/997,q2=(i*104729%991)/991,q3=(i*1299709%983)/983;d.o.visible=true;d.p.set(1840+q*60,90+q2*110,-380+q3*440);d.v.set(4+q*9,4+q2*7,(q3-.5)*6);d.r.set((q-.5)*.4,(q2-.5)*.4,(q3-.5)*.5);d.o.position.copy(d.p);d.rest=false})}
 for(const d of P.deb){if(!d.o.visible||d.rest)continue;d.v.y-=.5;d.p.add(d.v);const fy=-passFloor(d.p.x);if(d.p.y<fy+6){d.p.y=fy+6;if(Math.abs(d.v.y)>3){d.v.y=-d.v.y*.3;d.v.x*=.6;d.v.z*=.6}else{d.v.set(0,0,0);d.rest=true}}else{d.o.rotation.x+=d.r.x;d.o.rotation.y+=d.r.y;d.o.rotation.z+=d.r.z}d.o.position.copy(d.p)}
 // ---- chi ha colpito: finisce il colpo, cammina fino al bordo e salta giù
 if(u>=20&&u<46){const s=(u-20)/26;a.m=null;a.x=P.a0+(1930-P.a0)*s;a.y=0;a.fpose=null;a.fclip={c:'walkF',f:(P.T*.6)%29,fp:Math.max(0,(P.T-1)*.6)%29,b:4}}
 else if(u>=46&&u<72){const s=(u-46)/26;a.m=null;a.fclip=null;a.x=1930+(2480-1930)*s;a.y=D*s*s-Math.sin(Math.PI*s)*170;a.fpose=P_({h:470,t:22,hd:6,n:[220,80],f:[170,40],nl:[-200,40,0],fl:[200,40,0]});a.fk=.25;if(u-1<46)sfx('swing')}
 else if(u>=72&&u<88){a.m=null;a.fclip=null;a.x=2480;a.y=D;a.fpose=P_({h:420,t:30,hd:10,n:[200,40],f:[150,60],nl:[-260,0,0],fl:[220,0,0]});a.fk=.35;if(!P.aland){P.aland=true;sfx('thud');dust(a.x,5)}}
 else if(u>=88){a.fpose=null;a.fclip=null;a.x=2480;a.y=D}
 a.vx=a.vy=0;a.f=1;
 // ---- telecamera: sempre di fronte (come in partita), segue chi vola e poi inquadra tutti e due
 if(u<14)passShot(v.x-140,P.h0,P.z0,{ease:.3});
 else if(u<30){if(!P.c1){P.c1=1;shot(1820,250,1.3,1,{yaw:-.1,pitch:.02,roll:0,fov:26,dof:0})}}
 else if(u<66)passShot(v.x-180,310-passFloor(v.x)*.9,.95,{yaw:-.06,pitch:.05,ease:.12});
 else if(u<100)passShot((a.x+v.x)/2,300-D*.8,.9,{yaw:-.03,pitch:.03,ease:.08});
 else{const d=Math.abs(a.x-v.x),zf=Math.max(.74,Math.min(1.16,1000/(d+620))),hw=W/2/zf,mx=Math.max(hw,Math.min(AW-hw,(a.x+v.x)/2-P.OX))+P.OX;passShot(mx,(GROUND-H/2)/zf-D,zf,{ease:.16})}
 if(u>=124)passEnd()}
function passEnd(){const P=PASS,a=P.a,v=P.v;P.on=false;P.zone=1;if(P.G)P.G.position.set(-P.OX,P.D,0);
 for(const c of[a,v]){c.x-=P.OX;c.y=0;c.vx=c.vy=0;c.fpose=null;c.fclip=null}if(v.m!=='rialzo')v.m=null;a.m=null;
 cam.x-=P.OX;cam.y=0;cam.h=null;cam.shot=null;cam.sx=null;fx=[];decals=[];state='fight'}
// la funzione P delle pose del gioco (qui con un altro nome per non confonderla con PASS)
const P_=(o)=>P(o);
