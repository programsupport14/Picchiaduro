// storia.js: la modalità Storia. Ogni lottatore ha (se Lorenzo l'ha scritta) una storia in storie/<nome>.txt:
// una serie di incontri contro la CPU, con piccole scene parlate (sottotitoli) prima e dopo ogni incontro e un finale.
// Solo partite contro la CPU sullo stesso dispositivo: l'online non passa mai da qui.
const STORY={on:false,id:null,cos:null,data:null,i:0,lines:null,li:0,ch:0,phase:'',sig:'',g:{},wait:0,prev:0,left:0};
const GESTI=['indica','pensa','rilassato','arrabbiato','esulta','balla','telefono','sfida','colpito','a terra','ride','saluta'];
const normS=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
function storyFind(name){const n=normS(name);if(!n)return null;return ROSTER0.find(e=>e&&e.id&&(normS(e.id)===n||normS(e.nome)===n))||ROSTER0.find(e=>e&&e.id&&normS(e.nome).startsWith(n))||null}
function storyArena(name){const n=normS(name);return(ARENE.find(a=>normS(a.id)===n||normS(a.nome)===n)||{}).id||null}
// ---- lettura del file di testo ----
function storyParse(txt,pid){const S={titolo:'',inc:[],finale:[],err:[]};let cur=null,sec=null;const L=String(txt||'').replace(/\r/g,'').split('\n');
 L.forEach((raw,ln)=>{const s=raw.trim();if(!s||s[0]==='#')return;const m=s.match(/^(titolo|incontro|arena)\s*:\s*(.*)$/i)||s.match(/^(prima|dopo|finale|se perdi)\s*:?\s*()$/i);
  if(m){const k=m[1].toLowerCase(),v=m[2].trim();
   if(k==='titolo'){S.titolo=v;return}
   if(k==='incontro'){const e=storyFind(v);if(!e){S.err.push('riga '+(ln+1)+': lottatore «'+v+'» non trovato');cur=null;sec=null;return}cur={id:e.id,arena:null,prima:[],dopo:[],perdi:[]};S.inc.push(cur);sec=cur.prima;return}
   if(k==='arena'){const a=storyArena(v);if(!a)S.err.push('riga '+(ln+1)+': arena «'+v+'» non trovata');else if(cur)cur.arena=a;else S.arena=a;return}
   if(k==='prima'){sec=cur?cur.prima:null;return}if(k==='dopo'){sec=cur?cur.dopo:null;return}if(k==='se perdi'){sec=cur?cur.perdi:null;return}if(k==='finale'){sec=S.finale;return}}
  if(!sec){S.err.push('riga '+(ln+1)+': battuta fuori da PRIMA/DOPO/FINALE');return}
  const b=s.match(/^([^:()]{1,30}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/);
  if(!b){sec.push({who:0,t:s});return}
  const nm=b[1].trim(),g=(b[2]||'').trim().toLowerCase(),t=b[3].trim();
  if(/^narratore$/i.test(nm)){sec.push({who:0,t});return}
  sec.push({nm,g:GESTI.includes(g)?g:'',t})});
 S.inc.forEach((c,i)=>{if(!c.arena)c.arena=S.arena||ARENE[(i+1)%ARENE.length].id});return S}
// storia di riserva per chi non ne ha ancora una: quattro avversari in ordine alfabetico dopo di lui
function storyDefault(pid){const L=ROSTER.filter(e=>e&&e.id&&!e.bloccato&&e.id!==pid),me=rosterEntry(pid),i0=Math.max(0,L.findIndex(e=>e.nome.localeCompare(me.nome)>0)),S={titolo:'',inc:[],finale:[],err:[],vuota:1};
 for(let k=0;k<Math.min(4,L.length);k++){const e=L[(i0+k)%L.length];S.inc.push({id:e.id,arena:ARENE[(k+1)%ARENE.length].id,prima:[{who:0,t:'Incontro '+(k+1)+' di '+Math.min(4,L.length)+': '+me.nome+' contro '+e.nome+'.'}],dopo:[],perdi:[]})}
 S.finale=[{who:0,t:me.nome+' li ha battuti tutti. (La storia vera di '+me.nome+' non è ancora stata scritta.)'}];return S}
async function storyLoad(pid){let el=[];try{el=await getJSON('storie/elenco.json')}catch(e){}const me=rosterEntry(pid);const f=(el||[]).find(n=>{const b=normS(n.replace(/\.txt$/i,''));return b===normS(pid)||b===normS(me&&me.nome)});
 if(!f)return storyDefault(pid);try{const r=await fetch('storie/'+encodeURIComponent(f),{cache:'no-cache'});if(!r.ok)throw 0;const S=storyParse(await r.text(),pid);if(!S.inc.length){S.err.push('nessun INCONTRO valido');const D=storyDefault(pid);D.err=S.err;return D}return S}catch(e){return storyDefault(pid)}}
// ---- avvio dal menu: si sceglie solo il proprio lottatore ----
function storyMenu(){if(net)return;mode='cpu';STORY.pickMode=true;closeHome();openSel()}
function storySave(){try{const o=JSON.parse(localStorage.getItem('storia')||'{}');o[STORY.id]={i:STORY.i,fine:STORY.fine?1:(o[STORY.id]||{}).fine||0};localStorage.setItem('storia',JSON.stringify(o))}catch(e){}}
function storyProg(id){try{return(JSON.parse(localStorage.getItem('storia')||'{}'))[id]||null}catch(e){return null}}
async function storyStart(pid,cos){STORY.pickMode=false;closeSel();STORY.on=true;STORY.id=pid;STORY.cos=cos||null;STORY.fine=0;STORY.data=await storyLoad(pid);const p=storyProg(pid);STORY.i=p&&!p.fine&&p.i<STORY.data.inc.length?p.i:0;
 if(STORY.data.err.length)console.warn('Storia di '+pid+':\n'+STORY.data.err.join('\n'));storyMatch(true)}
function storyMatch(first){const S=STORY.data,c=S.inc[STORY.i],ids=[STORY.id,c.id],t0=performance.now();COSTUME=[STORY.cos,null];mode='cpu';storySave();showVS(ids);
 startMatch(ids,c.arena).then(()=>new Promise(r=>setTimeout(r,window.__test?0:Math.max(0,2400-(performance.now()-t0))))).then(()=>{SEL.vs=false;$('vs').hidden=true;reset();
  const L=[];if(STORY.i===0&&S.titolo)L.push({tit:1,t:S.titolo,sub:'La storia di '+rosterEntry(STORY.id).nome});L.push(...c.prima);if(L.length)storyScene(L,'prima')}).catch(e=>{console.warn(e);storyQuit()})}
function storyQuit(){STORY.on=false;STORY.lines=null;if(state==='scena')state='over';openHome()}
// ---- la scena: i due lottatori fermi uno davanti all'altro, la camera su chi parla, il testo che scorre ----
function storyScene(lines,phase){STORY.lines=lines;STORY.li=-1;STORY.phase=phase;STORY.g={};STORY.prev=0xffff;state='scena';say('',0);if(typeof titClear==='function')titClear();
 p1.x=770;p2.x=1030;p1.f=1;p2.f=-1;for(const c of[p1,p2]){c.vx=0;c.vy=0;c.y=0;c.m=null;c.fpose=null;c.fclip=null;c.dance=null;if(c.rig)pose3D(c)}storyNext()}
function storyWho(l){if(l.who===0||l.tit||!l.nm)return null;const n=normS(l.nm),e1=rosterEntry(MATCH.ids[0]),e2=rosterEntry(MATCH.ids[1]);if(n===normS(e1.nome)||n===normS(e1.id))return p1;if(n===normS(e2.nome)||n===normS(e2.id))return p2;
 if(normS(e1.nome).startsWith(n))return p1;if(normS(e2.nome).startsWith(n))return p2;return null}
function storyNext(){STORY.li++;STORY.ch=0;const l=STORY.lines[STORY.li];if(!l){storySceneEnd();return}const c=storyWho(l);l.c=c;
 if(c){if(l.g!==undefined)storyGesture(c,l.g);const f=c.f,hy=c.rig._hy||(c.rig._hy=Math.max(380,Math.min(520,headW(c).y)));if(l.g==='a terra')CUT(c.x+f*60,150,1.45,{yaw:f*.3,pitch:.12,fov:28,dol:.0005});else CUT(c.x-f*40,hy-70,1.85,{yaw:f*.42,pitch:.03,fov:28,dol:.0006})}
 else{const mid=(p1.x+p2.x)/2;l.tit?CUT(mid,300,1.05,{fov:30,dol:.0008}):CUT(mid,330,1.25,{yaw:.12,fov:28,dol:.0005})}}
function storyGesture(c,g){const t0=tick;c.fpose=null;c.fclip=null;c.dance=null;if(c.m==='win')c.m=null;STORY.g[c===p1?0:1]={g,t0}}
// pose a mano (stessi campi delle mosse finali): n/f = mano vicina/lontana [avanti, giù] rispetto alla spalla
const GPOSE={indica:{h:560,t:2,hd:6,tw:20,n:[430,-60],f:[60,250]},pensa:{h:556,t:8,hd:16,tw:10,n:[120,-120],f:[150,150],az:1},rilassato:{h:556,t:2,hd:4,tw:10,n:[40,270],f:[30,270]},
 arrabbiato:{h:540,t:16,hd:18,tw:30,n:[300,-40],f:[250,-30]},saluta:{h:556,t:0,hd:2,tw:10,n:[180,-330],f:[30,270]},ride:{h:552,t:-10,hd:-22,tw:10,n:[180,120],f:[120,150]}};
function storyPoseStep(){for(const i of[0,1]){const c=i?p2:p1,G=STORY.g[i];if(!G||!G.g)continue;const a=tick-G.t0,g=G.g;
 if(GPOSE[g]){const P0=GPOSE[g];c.fpose=P(Object.assign({nl:[-300,0,0],fl:[260,0,0]},P0));if(g==='ride'){c.fpose.t+=Math.sin(a*.5)*5;c.fpose.hd+=Math.sin(a*.5)*6}if(g==='saluta')c.fpose.n=[180+Math.sin(a*.25)*90,-330];continue}
 if(g==='esulta'){if(c.m!=='win'){c.fpose=null;start(c,'win')}continue}
 if(g==='balla'){if(!c.dance)c.dance={c:c.danceId||'ballo1',t0:tick};continue}
 if(g==='telefono'&&MOCAP&&MOCAP.phone){c.fclip={c:'phone',f:20+(a*.6)%140,b:9};continue}
 if(g==='sfida'&&MOCAP&&MOCAP.spartan){if(a<56)c.fclip={c:'spartan',f:Math.min(33,a*.6),b:8};else c.fclip=null;continue}
 if(g==='colpito'&&MOCAP&&MOCAP.colpito){if(a<60)c.fclip={c:'colpito',f:Math.min(39,a*.7),b:6};else c.fclip=null;continue}
 if(g==='a terra'&&MOCAP&&MOCAP.morto){c.fclip={c:'morto',f:Math.min(71,a*.6),b:8};continue}}}
function storySceneEnd(){const ph=STORY.phase;STORY.lines=null;for(const c of[p1,p2]){c.fpose=null;c.fclip=null;c.dance=null}cam.shot=null;
 if(ph==='prima'){p1.x=650;p2.x=1150;state='intro';introT=85;say('ROUND 1',48);return}
 if(ph==='dopo'){STORY.i++;storySave();if(STORY.i<STORY.data.inc.length){storyMatch();return}const F=STORY.data.finale;if(F.length){storyScene(F.concat([{fine:1,t:'FINE'}]),'finale');return}storyFinish();return}
 if(ph==='finale'){storyFinish();return}
 if(ph==='perso'){storyQuit()}}
function storyFinish(){STORY.fine=1;STORY.i=0;storySave();storyQuit()}
// fine incontro (chiamata 3,5 s dopo la vittoria o la sconfitta, al posto del ritorno al menu)
function storyAfter(){if(typeof titClear==='function')titClear();const won=winnerC===p1,c=STORY.data.inc[STORY.i];reset();
 if(won){if(c.dopo.length)storyScene(c.dopo.slice(),'dopo');else{STORY.phase='dopo';storySceneEnd()}}
 else{storyScene(c.perdi.concat([{perso:1,t:'Hai perso contro '+rosterEntry(c.id).nome+'.'}]),'perso');if(!STORY.g[1])storyGesture(p2,'esulta')}}
// input: Pugno (J / Invio / tocco) avanza, Pugno forte (K) salta la scena; dopo una sconfitta Pugno = riprova, Pugno forte = esci
function storyStep(B){if(!STORY.lines)return;const b=B[0]|0,pr=STORY.prev,ed=x=>(b&x)&&!(pr&x);STORY.prev=b;storyPoseStep();const l=STORY.lines[STORY.li];if(!l)return;
 const full=l.t.length;if(STORY.ch<full)STORY.ch=Math.min(full,STORY.ch+(l.tit?1:1.6));
 const ok=ed(BITS.jab)||ed(BITS.special),skip=ed(BITS.cross)||ed(BITS.kick);
 if(l.perso){if(ok){STORY.lines=null;cam.shot=null;reset();state='intro';return}if(skip){STORY.lines=null;storyQuit()}return}
 if(skip&&STORY.phase!=='finale'){storySceneEnd();return}
 if(ok){if(STORY.ch<full)STORY.ch=full;else storyNext()}}
function storySig(){const l=STORY.lines&&STORY.lines[STORY.li];return l?'S'+STORY.li+'|'+Math.floor(STORY.ch)+'|'+((tick>>4)&1):'S'}
// disegno nel livello del HUD: bande nere, nome di chi parla e la battuta che compare lettera per lettera
function storyDraw(g){const l=STORY.lines&&STORY.lines[STORY.li];g.fillStyle='#000';g.fillRect(0,0,W,70);g.fillRect(0,H-150,W,150);if(!l)return;const txt=l.t.slice(0,Math.floor(STORY.ch)),done=STORY.ch>=l.t.length;
 if(l.tit||l.fine){g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,70,W,H-220);g.textAlign='center';g.fillStyle='#ffd24c';g.font='700 '+(l.fine?84:58)+'px Georgia,"Times New Roman",serif';g.fillText(txt,W/2,H/2-10);if(l.sub){g.font='italic 500 28px Georgia,serif';g.fillStyle='#f3e9dc';g.fillText(l.sub,W/2,H/2+40)}}
 else{const c=l.c,nm=c?rosterEntry(MATCH.ids[c===p1?0:1]).nome:'';g.textAlign='left';let y=H-112;if(nm){g.font='700 26px system-ui,sans-serif';g.fillStyle=c===p1?'#ffd24c':'#ff8a6a';g.fillText(nm.toUpperCase(),110,y);y+=38}else y+=12;
  g.font=(nm?'500 ':'italic 500 ')+'27px Georgia,"Times New Roman",serif';g.fillStyle='#fff7df';const words=txt.split(' ');let line='';for(const w of words){const t2=line?line+' '+w:w;if(g.measureText(t2).width>W-220&&line){g.fillText(line,110,y);y+=34;line=w}else line=t2}if(line)g.fillText(line,110,y)}
 g.textAlign='right';g.font='600 17px system-ui,sans-serif';g.fillStyle='rgba(255,247,223,.75)';
 const hint=l.perso?'Pugno: riprova · Pugno forte: esci':l.tit||!done?'Pugno: avanti':'Pugno: avanti · Pugno forte: salta';g.fillText(hint+(done&&(tick>>4)&1?'  ▶':'   '),W-60,H-24)}
// tocco o clic sullo schermo durante una scena = Pugno
addEventListener('pointerdown',e=>{if(state!=='scena'||!STORY.lines||selOpen()||(typeof PAUSE!=='undefined'&&PAUSE.open))return;if(e.target&&e.target.closest&&e.target.closest('.tocca,button,#home,#pause'))return;latch|=BITS.jab},{passive:true});
