// modalita.js: regole dell'incontro (Normale, Vampiro, Bomba, Teste giganti, Casuale). Si scelgono dopo l'arena; online vale la scelta di chi crea la partita.
// regStep() gira dentro step() e usa solo lo stato della partita: stesso risultato sui due computer. Bomba 3D, sangue e scritte sono solo grafica.
const REGOLE=[{id:'normale',nome:'Normale',d:'Le regole di sempre.'},
 {id:'vampiro',nome:'Vampiro',d:'La vita di tutti e due cala da sola: ogni colpo a segno te ne ridà una parte. Chi scappa si spegne.'},
 {id:'bomba',nome:'Bomba',d:'Uno dei due ha la bomba addosso: colpisci l\'altro per passargliela. Allo scadere esplode.'},
 {id:'teste',nome:'Teste giganti',d:'Stesse regole, teste enormi.'},
 {id:'casuale',nome:'Casuale',d:'A ogni round esce una modalità diversa, a sorpresa.'}];
const REG={sel:'normale',seed:0,cur:'normale',hp:[100,100],b:null,heal:[0,0],ht:[-99,-99],d:[],pos:null};
try{const v=localStorage.getItem('cafRegola');if(REGOLE.some(r=>r.id===v))REG.sel=v}catch(e){}
const regola=()=>REG.cur,regNome=id=>(REGOLE.find(r=>r.id===id)||REGOLE[0]).nome;
function regPick(id){REG.sel=REGOLE.some(r=>r.id===id)?id:'normale';REG.net=null;try{localStorage.setItem('cafRegola',REG.sel)}catch(e){}}
// online: chi crea la partita manda regola e numero di partenza
function regNet(){return[REG.sel,(Math.random()*1e6)|0]}
function regSet(r){REG.net=Array.isArray(r)&&REGOLE.some(x=>x.id===r[0])?[r[0],Math.abs(r[1]|0)]:['normale',0]}
function regReset(keep){const story=typeof STORY!=='undefined'&&STORY.on,on=typeof net!=='undefined'&&net;let id=story?'normale':on?(REG.net||['normale',0])[0]:REG.sel;if(!keep)REG.seed=on?(REG.net||[0,0])[1]:window.__seed!=null?window.__seed:(Math.random()*1e6)|0;
 // casuale: le tre modalità speciali a rotazione, mai due volte di fila la stessa
 if(id==='casuale'){const L=['vampiro','bomba','teste'],st=REG.seed%2?1:2;id=L[(Math.floor(REG.seed/2)+(roundN-1)*st)%3]}
 REG.cur=id;REG.hp=[100,100];REG.heal=[0,0];REG.ht=[-99,-99];REG.d=[];REG.b=id==='bomba'?{h:(REG.seed+roundN)%2,t:0,n:0,w:70,last:-99,pt:-99,from:0}:null;regBanner(story?null:id)}
const regHash=()=>REG.cur==='normale'?'':REG.cur+(REG.b?[REG.b.h,REG.b.t,REG.b.n,REG.b.w].join():'');
const BOMT=[12,10,8,7];
function regStep(){if(!p1||!p2||REG.cur==='normale'||REG.cur==='teste')return;const C=[p1,p2],lost=[0,1].map(i=>Math.max(0,REG.hp[i]-C[i].hp)),live=state==='fight'||state==='raggix'||state==='passaggio';
 if(REG.cur==='vampiro'){
  if(live||state==='roundEnd')for(let i=0;i<2;i++)if(lost[i]>0&&!C[1-i].ko&&C[1-i].hp>0){const c=C[1-i],h=Math.min(100-c.hp,Math.max(1,Math.round(lost[i]*.6)));if(h>0){c.hp+=h;REG.heal[1-i]=h;REG.ht[1-i]=tick}vampDrops(C[i],c,lost[i])}
  // il sangue cala piano a tutti e due, ma l'ultimo colpo deve darlo qualcuno
  if(state==='fight'&&tick%38===0){for(const c of C)if(c.hp>1)c.hp--;if(tick%76===0)sfx('battito')}}
 else if(REG.b){const b=REG.b;if(state==='fight'){
   if(b.w>0){if(--b.w===0){b.t=BOMT[Math.min(b.n,BOMT.length-1)]*60;b.n++;b.pt=tick;b.from=-1;sfx('manette')}}
   else{const c=C[b.h],o=C[1-b.h];if(lost[1-b.h]>0&&tick-b.last>14&&!o.ko&&o.hp>0){b.from=b.h;b.h=1-b.h;b.last=b.pt=tick;b.t=Math.max(b.t,75);sfx('manette')}
    else{b.t--;const s=b.t/60,ev=s>5?60:s>2.5?30:s>1?15:7;if(b.t>0&&b.t%ev===0)sfx('click');
     if(b.t<=0){const m=c.m&&MOVES[c.m];if(c.gone||c.vanish||c.y<-10&&c.m!=='lancio'&&c.y<-260||m&&(m.sala||c.m==='sbattuto'))b.t=1;else regBoom(c,o)}}}}}
 REG.hp=[p1.hp,p2.hp]}
function regBoom(c,o){const b=REG.b,f=o.x>=c.x?1:-1;b.w=150;b.t=0;b.last=tick;const y=GROUND+c.y-300;sfx('esplosione');sfx('fuoco');shake=Math.max(shake,34);flash=Math.max(flash,.5);boomDraw(c.x,300-c.y);gush([c.x,y],26,9,-f*3);
 for(const q of[c,o]){q.block=false;q.crouch=false;q.bstun=0;q.hstop=0}
 if(Math.abs(o.x-c.x)<210&&!o.ko&&o.y>-120&&o.hp>1){o.hp=Math.max(1,o.hp-8);o.flash=7;o.vx=f*9;start(o,'hurt');o.hsT=22;o.rx={tick,hi:false,zone:1,hv:true,mag:1.1,side:1,blk:false}}
 c.hp=Math.max(0,c.hp-30);c.flash=7;c.rx={tick,hi:true,zone:1,hv:true,mag:1.35,side:1,blk:false};
 if(c.hp<=0)endRound(o,c);else{c.vy=-17;c.vx=-f*5;c.y=Math.min(c.y,-2);c.wb=0;c.jug=3;start(c,'lancio')}
 // la prossima va a chi ha più vita (a pari vita a chi non è appena saltato in aria)
 b.h=c.hp>o.hp?(c===p1?0:1):(o===p1?0:1)}
// ---------- grafica ----------
const _r1=new THREE.Vector3(),_r2=new THREE.Vector3(),_r3=new THREE.Vector3(),_r4=new THREE.Vector3(),_rm=new THREE.Matrix4(),_rq=new THREE.Quaternion();
function regBanner(id){const e=document.getElementById('regola'),v=document.getElementById('vamp');if(v)v.hidden=id!=='vampiro';if(!e)return;clearTimeout(regBanner.t);e.hidden=true;if(!id||id==='normale'||window.__noTit)return;e.firstChild.textContent=regNome(id);e.lastChild.textContent={vampiro:'ogni colpo ti ridà vita',bomba:'colpisci per passarla',teste:'mira in alto'}[id]||'';void e.offsetWidth;e.hidden=false;regBanner.t=setTimeout(()=>e.hidden=true,3000)}
function vampDrops(v,a,n){const c=REG.d,N=Math.min(70,16+n*3.4|0);for(let i=0;i<N&&c.length<220;i++)c.push({v,a,u:-Math.random()*.35,s:.026+Math.random()*.014,r:1.6+Math.random()*3.2,k:(Math.random()-.5)*170,j:60+Math.random()*150,z:(Math.random()-.5)*110,o:[(Math.random()-.5)*60,(Math.random()-.5)*130]})}
function boomDraw(x,y){if(typeof fire3Init!=='function')return;fire3Init();for(let i=0;i<70;i++){const a=Math.random()*6.283,e=(Math.random()-.25)*1.7,s=3+Math.random()*13;flame3(x,y,20,Math.cos(a)*Math.cos(e)*s,Math.sin(e)*s+2,Math.sin(a)*Math.cos(e)*s,24+Math.random()*26,26+Math.random()*30,90+Math.random()*90,{dr:.88,bu:.14,tu:.5})}
 for(let i=0;i<46;i++){const a=Math.random()*6.283,s=6+Math.random()*16;flame3(x,y,20,Math.cos(a)*s,Math.random()*15+1,Math.sin(a)*s*.7,50+Math.random()*40,4,5,{em:1,dr:.97,bu:0})}for(let i=0;i<20;i++)smoke3(x+(Math.random()-.5)*120,y+(Math.random()-.5)*120,(Math.random()-.5)*80,60,240+Math.random()*120,110+Math.random()*60)}
function bombMake(){const G=new THREE.Group(),M=(c,r,m,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m||0},o)),red=M(0x9c1c16,.62),tape=M(0x15161a,.5,.1),box=M(0x23262b,.45,.35),cap=M(0xc9b48c,.8);
 const st=new THREE.CylinderGeometry(9.5,9.5,78,18),cp=new THREE.CylinderGeometry(8.6,8.6,80,18);for(let i=0;i<5;i++){const x=(i-2)*19.4,z=i%2?3:0;for(const[g,m]of[[st,red],[cp,cap]]){const q=new THREE.Mesh(g,m);q.position.set(x,0,z);G.add(q)}}
 for(const y of[-22,22]){const q=new THREE.Mesh(new THREE.BoxGeometry(100,10,27),tape);q.position.set(0,y,1.5);G.add(q)}
 const b=new THREE.Mesh(new THREE.BoxGeometry(58,34,14),box);b.position.set(0,2,19);G.add(b);const cv=document.createElement('canvas');cv.width=128;cv.height=64;const tx=new THREE.CanvasTexture(cv),sc=new THREE.Mesh(new THREE.PlaneGeometry(46,23),new THREE.MeshBasicMaterial({map:tx,toneMapped:false}));sc.position.set(0,3,26.2);G.add(sc);
 const w=(a,c)=>{const cu=new THREE.CatmullRomCurve3(a.map(p=>new THREE.Vector3(...p)));return new THREE.Mesh(new THREE.TubeGeometry(cu,20,1.5,7),M(c,.5))};G.add(w([[-28,10,20],[-44,26,22],[-40,42,8],[-39,40,0]],0xd9b21c),w([[28,8,20],[46,20,24],[38,46,10],[39,40,0]],0x1f5fc4),w([[10,18,20],[4,36,22],[-2,48,8],[0,40,0]],0xc22a20));
 const led=new THREE.Mesh(new THREE.SphereGeometry(3.2,12,8),new THREE.MeshBasicMaterial({color:0xff2a14,toneMapped:false}));led.position.set(22,14,27);G.add(led);
 const gt=canvasTex(64,64,q=>{const g=q.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(255,90,60,1)');g.addColorStop(1,'rgba(255,20,0,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}),gl=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false,fog:false}));gl.position.set(0,4,34);G.add(gl);
 G.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial)o.castShadow=true});
 const c2=document.createElement('canvas');c2.width=c2.height=192;const t2=new THREE.CanvasTexture(c2),nu=new THREE.Sprite(new THREE.SpriteMaterial({map:t2,transparent:true,depthWrite:false,depthTest:false,toneMapped:false,fog:false}));nu.renderOrder=20;scene.add(G,nu);return{G,cv,tx,led,gl,c2,t2,nu,k:''}}
function bombSpot(c,p,q){const B=c.rig.B;if(!B.hips||!(B.neck||B.head))return false;B.hips.getWorldPosition(_r1);(B.neck||B.head).getWorldPosition(_r2);const up=_r3.copy(_r2).sub(_r1).normalize(),ry=c.rig.G.rotation.y;_r4.set(Math.sin(ry),0,Math.cos(ry));_r4.addScaledVector(up,-_r4.dot(up)).normalize();p.copy(_r1).lerp(_r2,.47).addScaledVector(_r4,43);const x=new THREE.Vector3().crossVectors(up,_r4);q.setFromRotationMatrix(_rm.makeBasis(x,up,_r4));return true}
const _bp=new THREE.Vector3(),_bq=new THREE.Quaternion(),_bp2=new THREE.Vector3(),_bq2=new THREE.Quaternion();
// chiamata a ogni disegno, a pose fatte
function regDraw(){{const v=REG.vg||(REG.vg=document.getElementById('vamp')),h=REG.cur!=='vampiro'||!(state==='fight'||state==='intro'||state==='raggix'||state==='roundEnd');if(v&&v.hidden!==h)v.hidden=h}const b=REG.b;let K=REG.K;if(b&&b.t>0&&(state==='fight'||state==='raggix')&&p1.rig.B&&p2.rig.B){if(!K)K=REG.K=bombMake();const c=b.h?p2:p1;if(bombSpot(c,_bp,_bq)&&!c.gone&&!c.vanish){const u=Math.min(1,(tick-b.pt)/13);
   if(b.from>=0&&u<1&&bombSpot(b.from?p2:p1,_bp2,_bq2)){const e=u*u*(3-2*u);_bp.lerpVectors(_bp2,_bp,e);_bp.y+=Math.sin(u*Math.PI)*90;_bp.z+=Math.sin(u*Math.PI)*70;_bq2.slerp(_bq,e).multiply(_rq.setFromAxisAngle(_r1.set(0,0,1),Math.sin(u*Math.PI)*.0+u*Math.PI*2));_bq.copy(_bq2)}
   const s=Math.ceil(b.t/60),fast=b.t<150,on=b.t%(fast?14:60)<(fast?7:14),sc=(b.from<0?.4+.6*u:1)*.92;K.G.visible=K.nu.visible=true;K.G.position.copy(_bp);K.G.quaternion.copy(_bq);K.G.scale.setScalar(sc);K.led.material.color.setHex(on?0xff3018:0x3a0a06);K.gl.material.opacity=on?.85:.12;K.gl.scale.setScalar(on?150:90);
   const t=(b.t/60).toFixed(1),k=t+on;if(K.k!==k){K.k=k;const g=K.cv.getContext('2d');g.fillStyle='#120302';g.fillRect(0,0,128,64);g.font='700 52px "Courier New",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ff3b1e';g.fillText(t.padStart(4,'0'),64,35);K.tx.needsUpdate=true}
   if(K.s!==s){K.s=s;const g=K.c2.getContext('2d');g.clearRect(0,0,192,192);g.font='150px Impact,"Arial Narrow",sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=20;g.strokeStyle='#150404';g.strokeText(s,96,102);g.fillStyle=s<=3?'#ff3a1c':'#ffd24c';g.fillText(s,96,102);K.t2.needsUpdate=true}
   const hb=c.rig.B.head||c.rig.B.neck;hb.getWorldPosition(_r1);const fr=1-(b.t%60)/60,pu=1+(s<=3?.35:.12)*Math.pow(1-fr,3);K.nu.position.set(_r1.x,_r1.y+(REG.cur==='teste'?230:128),_r1.z+30);K.nu.scale.setScalar(96*pu)}else K.G.visible=K.nu.visible=false}
 else if(K)K.G.visible=K.nu.visible=false;
 // sangue che va da chi è colpito a chi colpisce
 let P=REG.P;if(REG.d.length&&!P){const N=660,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aS',new THREE.BufferAttribute(new Float32Array(N),1).setUsage(THREE.DynamicDrawUsage));
  P=REG.P=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{uS:{value:540/Math.tan(rad(13))}},transparent:true,depthWrite:false,vertexShader:'attribute float aS;uniform float uS;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=aS*uS/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;vec3 n=vec3(p.x,-p.y,sqrt(1.-r));float l=max(0.,dot(n,normalize(vec3(-.4,.7,.6))));gl_FragColor=vec4(vec3(.42,.0,.015)*(.45+.8*l)+vec3(1.,.55,.5)*pow(l,22.)*.9,smoothstep(1.,.8,r));}'}));P.frustumCulled=false;P.renderOrder=10;scene.add(P)}
 if(P){const po=P.geometry.attributes.position.array,S=P.geometry.attributes.aS.array;let n=0;const nw=REG.dt!==tick;REG.dt=tick;for(const d of REG.d){if(nw)d.u+=d.s;if(d.u<=0||d.u>=1||!d.v.rig.B||!d.a.rig.B)continue;for(let h=0;h<3;h++){const du=Math.max(0,d.u-h*.022),e=du*du*(3-2*du),A=(d.v.rig.B.spine||d.v.rig.B.hips).getWorldPosition(_r1),Z=(d.a.rig.B.spine||d.a.rig.B.hips).getWorldPosition(_r2),q=1-e,w=Math.sin(du*Math.PI);po[n*3]=A.x*q+Z.x*e+d.o[0]*q;po[n*3+1]=A.y*q+Z.y*e+d.o[1]*q+w*(d.j+d.k*.4);po[n*3+2]=A.z*q+Z.z*e+w*d.z+40*w;S[n++]=d.r*2*Math.min(1,(1-d.u)*5)*Math.min(1,d.u*7)*(1-h*.27)}}
  if(nw)REG.d=REG.d.filter(d=>d.u<1);P.visible=n>0;P.geometry.setDrawRange(0,n);P.geometry.attributes.position.needsUpdate=P.geometry.attributes.aS.needsUpdate=true}}
const regSig=()=>REG.cur+(REG.ht[0]+50>tick?REG.heal[0]+'a'+((tick-REG.ht[0])>>2):'')+(REG.ht[1]+50>tick?REG.heal[1]+'b'+((tick-REG.ht[1])>>2):'');
// sotto il cronometro il nome della modalità; accanto alla barra la vita rubata
function regHud(g){if(REG.cur==='normale')return;g.textAlign='center';g.font='700 15px Impact,"Arial Narrow",sans-serif';g.lineWidth=4;g.lineJoin='round';g.strokeStyle='rgba(10,3,3,.9)';const n=regNome(REG.cur).toUpperCase();g.strokeText(n,W/2,94);g.fillStyle='#ffb45a';g.fillText(n,W/2,94);
 if(REG.cur==='vampiro')for(let i=0;i<2;i++){const a=tick-REG.ht[i];if(a<0||a>50)continue;g.globalAlpha=Math.min(1,(50-a)/16);g.font='700 30px Impact,"Arial Narrow",sans-serif';g.lineWidth=6;g.strokeText('+'+REG.heal[i],i?760:520,52-a*.0);g.fillStyle='#ff4a5a';g.fillText('+'+REG.heal[i],i?760:520,52);g.globalAlpha=1}}
// ---------- schermata di scelta ----------
const REGICO={normale:'<path d="M25 54V36c0-13 8-20 20-20s19 8 19 19c0 7-3 11-7 15v4z"/><path d="M25 45c-9-1-10-15 0-15 5 0 8 4 13 4M42 34h9"/><path d="M26 54h30v12H26z"/>',vampiro:'<path d="M14 26c8 8 44 8 52 0-2 14-8 20-26 20S16 40 14 26z"/><path d="M27 42l4 18 6-15M53 42l-4 18-6-15"/><path d="M49 66c0 3-4 3-4 0 0-2 2-5 2-5s2 3 2 5z"/>',bomba:'<circle cx="37" cy="47" r="19"/><path d="M48 31l6-7M54 24c4-6 10-4 11 1M66 18l4-4M68 26h6M60 12l1-5"/><path d="M27 42c2-5 5-7 9-8"/>',teste:'<path d="M40 8c17 0 24 11 22 24-2 12-10 20-22 20S20 44 18 32C16 19 23 8 40 8z"/><path d="M31 28h2M47 28h2M33 40c4 3 10 3 14 0M34 52v6l-10 6v8M46 52v6l10 6v8M34 72h12"/>',casuale:'<path d="M18 26 40 14l22 12v26L40 66 18 52z M18 26l22 12 22-12M40 38v28"/><path d="M40 25h.1M27 42h.1M31 52h.1M50 41h.1M54 50h.1M50 53h.1" stroke-width="6"/>'};
function fillReg(){const a=document.getElementById('mosel');a.textContent='';REGOLE.forEach((r,i)=>{const b=document.createElement('button');b.className='card';b.dataset.i=i;b.innerHTML='<div class="por"><svg viewBox="0 0 80 80" aria-hidden="true">'+REGICO[r.id]+'</svg></div>';const s=document.createElement('span');s.className='nm';s.textContent=r.nome;b.append(s);b.onclick=()=>{SEL.cur[3]=i;selConfirm()};b.onmouseenter=()=>{if(SEL.cur[3]!==i){SEL.cur[3]=i;drawSel()}};a.append(b)})}
