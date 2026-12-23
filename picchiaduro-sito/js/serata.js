// ---------- Chi vince resta: serata tra amici ----------
// Si gioca uno contro uno: chi vince resta, chi perde passa il controller al prossimo in coda.
// Le statistiche si raccolgono solo nelle partite della serata (mai online), leggendo il gioco senza cambiarlo.
const PARTY={open:false,pending:false,live:null,view:'setup',cur:0,pad:{},msg:'',dev:[null,null]};
let SERATA=null;
const PKEY='cafuddra_serata';
const P_OGG=new Set(['lanterna','pescespada','cassetta','estintore','sbatti','biliardo','freccetta','spinta']);
const P_SPEC=new Set(['special','spartan','spazzata','flykick','montanteV','scivolata','teletrasporto','muro']);
function serataLoad(){try{const s=JSON.parse(localStorage.getItem(PKEY)||'null');if(s&&s.players&&Array.isArray(s.order))SERATA=s}catch(e){}}
function serataSave(){try{if(SERATA)localStorage.setItem(PKEY,JSON.stringify(SERATA));else localStorage.removeItem(PKEY)}catch(e){}}
function serataNew(names){SERATA={start:Date.now(),players:{},order:names.slice(),slots:null,matches:[],last:null};for(const n of names)SERATA.players[n]=pNew();serataSave()}
function pNew(){return{pg:0,v:0,s:0,serie:0,serieMax:0,rv:0,rp:0,perf:0,clutch:0,rimonte:0,tw:0,dmg:0,dmgT:0,hits:0,hitsT:0,parate:0,bloccati:0,cmb:0,ogg:0,spec:0,acc:0,accS:0,pieta:0,graziato:0,tempo:0,moves:{},figh:{},vs:{},accK:{},arene:{}}}
function mNew(){return{dmg:0,dmgT:0,hits:0,hitsT:0,parate:0,bloccati:0,cmb:0,ogg:0,spec:0,rv:0,perf:0,clutch:0,tw:0,moves:{}}}
const pslot=c=>typeof p1!=='undefined'&&c===p1?0:typeof p2!=='undefined'&&c===p2?1:-1;
function pLive(){const l=PARTY.live;return l&&!l.done&&!net&&!demo?l:null}
// ---- agganci chiamati dal gioco ----
function partyReset(){// la partita parte (o ricomincia da capo): statistiche azzerate
 if(((PARTY.pending&&SERATA&&SERATA.slots)||(PARTY.live&&!PARTY.live.done))&&!net){const nm=PARTY.pending?SERATA.slots.slice():PARTY.live.names;PARTY.pending=false;PARTY.live={names:nm,ids:MATCH&&MATCH.ids?MATCH.ids.slice():[null,null],arena:typeof curArena!=='undefined'?curArena:'',t0:tick,sc:[0,0],down:[0,0],m:[mNew(),mNew()],cmbBy:-1,cmbT:0,cmbN:0,done:false}}else if(PARTY.live)PARTY.live=null}
function partyHit(a,t,d,real){const L=pLive();if(!L)return;const sa=pslot(a),st=pslot(t);if(sa<0||st<0||sa===st)return;const A=L.m[sa],T=L.m[st];
 if(real){T.parate++;A.bloccati++;return}if(d<=0)return;A.dmg+=d;A.hits++;T.dmgT+=d;T.hitsT++;
 if(L.cmbBy===sa&&tick-L.cmbT<=80)L.cmbN++;else L.cmbN=1;L.cmbBy=sa;L.cmbT=tick;A.cmb=Math.max(A.cmb,L.cmbN)}
function partyMove(c,id){const L=pLive();if(!L)return;const s=pslot(c);if(s<0)return;const M=L.m[s];M.moves[id]=(M.moves[id]||0)+1;if(P_OGG.has(id))M.ogg++;if(P_SPEC.has(id))M.spec++}
function partyRound(w,l){const L=pLive();if(!L)return;const s=pslot(w);if(s<0)return;const M=L.m[s];M.rv++;if(w.hp>=100)M.perf++;if(w.hp<=15)M.clutch++;if(clock<=0)M.tw++;
 L.sc[s]++;for(let i=0;i<2;i++)L.down[i]=Math.max(L.down[i],L.sc[1-i]-L.sc[i]);if(L.sc[s]>=3)partyEnd(s)}
function partyEnd(s){const L=PARTY.live;L.done=true;L.win=s;const S=SERATA,n=L.names,W=n[s],Lo=n[1-s],dur=tick-L.t0;if(!S)return;
 const add=(P,M,won)=>{P.pg++;P.tempo+=dur;for(const k of['dmg','dmgT','hits','hitsT','parate','bloccati','ogg','spec','perf','clutch','tw'])P[k]+=M[k];P.rv+=M.rv;P.cmb=Math.max(P.cmb,M.cmb);for(const k in M.moves)P.moves[k]=(P.moves[k]||0)+M.moves[k];if(won){P.v++;P.serie++;P.serieMax=Math.max(P.serieMax,P.serie)}else{P.s++;P.serie=0}};
 for(const nm of n)if(!S.players[nm])S.players[nm]=pNew();
 const PW=S.players[W],PL=S.players[Lo];add(PW,L.m[s],1);add(PL,L.m[1-s],0);PW.rp+=L.m[1-s].rv;PL.rp+=L.m[s].rv;
 const rim=L.down[s]>=2;if(rim)PW.rimonte++;
 (PW.vs[Lo]=PW.vs[Lo]||{v:0,s:0}).v++;(PL.vs[W]=PL.vs[W]||{v:0,s:0}).s++;
 [[PW,L.ids[s],1],[PL,L.ids[1-s],0]].forEach(([P,id,w])=>{if(!id)return;const f=P.figh[id]=P.figh[id]||{pg:0,v:0};f.pg++;if(w)f.v++});
 for(const P of[PW,PL])P.arene[L.arena]=(P.arene[L.arena]||0)+1;
 const rec={w:W,l:Lo,sc:[L.sc[s],L.sc[1-s]],fw:L.ids[s],fl:L.ids[1-s],arena:L.arena,dur,fat:null,pieta:false,rim,t:Date.now()};S.matches.push(rec);
 S.last={W,Lo,s,names:n.slice(),ids:L.ids.slice(),sc:L.sc.slice(),m:L.m,rim,dur,serie:PW.serie,fat:null,pieta:false,arena:L.arena};
 // chi perde va in fondo alla coda, il prossimo prende il suo posto
 S.order.push(Lo);S.slots[1-s]=S.order.shift();serataSave()}
function partyFat(k,kind){const L=PARTY.live;if(!L||!L.done||!SERATA||!SERATA.last||SERATA.last.fat||SERATA.last.pieta)return;const S=SERATA,W=S.players[S.last.W],Lo=S.players[S.last.Lo];kind=kind||'heart';W.acc++;W.accK[kind]=(W.accK[kind]||0)+1;Lo.accS++;S.last.fat=kind;const r=S.matches[S.matches.length-1];if(r)r.fat=kind;serataSave()}
function partySpare(){const L=PARTY.live;if(!L||!L.done||!SERATA||!SERATA.last||SERATA.last.fat||SERATA.last.pieta)return;const S=SERATA;S.players[S.last.W].pieta++;S.players[S.last.Lo].graziato++;S.last.pieta=true;const r=S.matches[S.matches.length-1];if(r)r.pieta=true;serataSave()}
function partyAfter(){const L=PARTY.live;if(!L||!L.done)return false;PARTY.live=null;if(typeof titClear==='function')titClear();say('',0);partyOpen('result');return true}
// ---- nomi e testi ----
const fN=id=>{const e=id&&typeof rosterEntry==='function'&&rosterEntry(id);return e&&e.nome||id||'?'};
const fatN=k=>{if(!k)return'';if(k==='heart')return'Il cuore strappato';const I=typeof FAT_INFO!=='undefined'&&FAT_INFO[k];return I?I[0]:k};
const movN=id=>{const M=typeof MOVES!=='undefined'&&MOVES[id];const n=M&&M.name||id;return n.split(' (')[0]};
const durN=t=>{const s=Math.round(t/60),m=Math.floor(s/60);return m?m+' min '+(s%60)+' s':s+' s'};
const pct=(a,b)=>b?Math.round(a*100/b)+'%':'—';
const topK=o=>{let b=null,v=0;for(const k in o)if(o[k]>v){v=o[k];b=k}return b};
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function pRank(){const P=SERATA.players;return Object.keys(P).sort((a,b)=>P[b].v-P[a].v||(P[b].v/Math.max(1,P[b].pg))-(P[a].v/Math.max(1,P[a].pg))||P[b].serieMax-P[a].serieMax||P[b].dmg-P[a].dmg||P[a].s-P[b].s)}
function nemesi(P){let b=null,v=0;for(const k in P.vs)if(P.vs[k].s>v){v=P.vs[k].s;b=k}return b?b+' ('+v+')':'—'}
function vittima(P){let b=null,v=0;for(const k in P.vs)if(P.vs[k].v>v){v=P.vs[k].v;b=k}return b?b+' ('+v+')':'—'}
function favF(P){let b=null,v=0;for(const k in P.figh)if(P.figh[k].pg>v){v=P.figh[k].pg;b=k}return b}
// premi della serata: chi è più bravo (o più disastroso) in ogni cosa
function premi(){const P=SERATA.players,N=Object.keys(P).filter(n=>P[n].pg>0),out=[];
 const best=(f,min)=>{let b=[],v=-Infinity;for(const n of N){const x=f(P[n],n);if(x==null)continue;if(x>v+1e-9){v=x;b=[n]}else if(Math.abs(x-v)<=1e-9)b.push(n)}return b.length&&b.length<N.length&&v>(min==null?0:min)?[b.join(', '),v]:b.length===N.length&&N.length===1&&v>(min==null?0:min)?[b[0],v]:null};// a pari merito escono tutti; se sono pari tutti il premio non ha senso
 const A=(ic,t,d,r,fmt)=>{if(r)out.push({ic,t,d,n:r[0],v:fmt?fmt(r[1]):r[1]})};
 A('👑','Re della serata','più incontri vinti',best(p=>p.v+p.v/Math.max(1,p.pg)*.01),v=>Math.floor(v)+' vittorie');
 A('🔥','Inarrestabile','serie di vittorie più lunga',best(p=>p.serieMax),v=>v+' di fila');
 A('🩸','Il Macellaio','più Accoppalo fatti',best(p=>p.acc),v=>v+' Accoppalo');
 A('💀','Carne da Accoppalo','più Accoppalo subiti',best(p=>p.accS),v=>v+' subiti');
 A('🥊','Sacco da boxe','più danni presi',best(p=>p.dmgT),v=>v+' danni');
 A('💥','Martello','più danni fatti',best(p=>p.dmg),v=>v+' danni');
 A('🧱','Il Muro','più colpi parati',best(p=>p.parate),v=>v+' parate');
 A('⚡','Combo più lunga','più colpi di fila senza essere toccato',best(p=>p.cmb,1),v=>v+' colpi');
 A('🎯','Il Cecchino','colpi andati a segno (almeno 20 tentati)',best(p=>p.hits+p.bloccati>=20?p.hits/(p.hits+p.bloccati):null),v=>Math.round(v*100)+'%');
 A('🧯','Il Bidello','più oggetti dell\'arena usati',best(p=>p.ogg),v=>v+' oggetti');
 A('🌀','Lo Spettacolare','più mosse speciali',best(p=>p.spec),v=>v+' speciali');
 A('💓','Cardiopalma','round vinti con 15 di vita o meno',best(p=>p.clutch),v=>v+' round');
 A('🔄','La Rimonta','incontri vinti da sotto di due round',best(p=>p.rimonte),v=>v+' rimonte');
 A('💯','Perfetto','round vinti senza subire danni',best(p=>p.perf),v=>v+' round');
 A('😇','Il Santo','avversari graziati (niente Accoppalo)',best(p=>p.pieta),v=>v+' graziati');
 A('🐢','Il Turista','meno danni per incontro (almeno 2 incontri)',best(p=>p.pg>=2?-p.dmg/p.pg:null,-Infinity),v=>Math.round(-v)+' danni a incontro');
 return out}
// ---- interfaccia ----
function partyOpen(view){if(net)return;if(typeof HOME!=='undefined'&&HOME.open)closeHome();if(SEL.open)closeSel();if(!SERATA)serataLoad();PARTY.view=view||(SERATA?'next':'setup');PARTY.open=true;PARTY.cur=0;PARTY.msg='';PARTY.pad={x:1,c:1,s:1,dir:1};$('party').hidden=false;partyDraw()}
function partyHide(){PARTY.open=false;$('party').hidden=true}
function partyClose(){partyHide();openHome()}
function partyBack(){const v=PARTY.view;sfx('ui_no');if(v==='stats'||v==='end'||(v==='setup'&&SERATA))partyGo(SERATA?'next':'setup');else partyClose()}
function partyGo(v){PARTY.view=v;PARTY.cur=0;PARTY.msg='';partyDraw();$('party').scrollTop=0;const b=$('pbody');if(b)b.scrollTop=0}
function pBtn(t,fn,cls){return{t,fn,cls}}
function partyDraw(){const box=$('pbody'),bt=$('pbtns');box.innerHTML='';bt.innerHTML='';const S=SERATA,v=PARTY.view;let B=[];const h=s=>{const d=document.createElement('div');d.style.display='contents';d.innerHTML=s;box.append(d);return d};
 $('psub').textContent=v==='stats'?'Classifica e statistiche':v==='end'?'Fine serata':v==='setup'?'Giocatori':'Prossimo incontro';
 if(v==='setup'){const names=S?Object.keys(S.players):(PARTY.names||(PARTY.names=[]));
  h('<p class="prule">Uno contro uno. <b>Chi vince resta</b>, chi perde passa il controller al prossimo in coda. Servono due comandi: due controller, oppure tastiera e un controller.</p>');
  const ul=h('<div class="plist"></div>').firstChild;
  names.forEach((n,i)=>{const r=document.createElement('div');r.className='prow';const inSlot=S&&S.slots&&S.slots.includes(n);r.innerHTML=`<span>${i+1}. ${esc(n)}${inSlot?' <i>in campo</i>':''}</span>`;if(!inSlot){const x=document.createElement('button');x.className='px';x.textContent='✕';x.title='Togli';x.onclick=()=>{if(S){delete S.players[n];S.order=S.order.filter(o=>o!==n);serataSave()}else names.splice(i,1);sfx('ui_no');partyDraw()};r.append(x)}ul.append(r)});
  const f=h('<div class="padd"><input id="pname" maxlength="16" placeholder="Nome del giocatore" autocomplete="off"><button id="paddb" class="pbn">Aggiungi</button></div>');
  const add=()=>{const i=$('pname'),n=i.value.trim().replace(/\s+/g,' ');if(!n){i.focus();return}const all=S?Object.keys(S.players):names;if(all.some(o=>o.toLowerCase()===n.toLowerCase())){PARTY.msg='C\'è già un giocatore con questo nome.';partyDraw();$('pname').focus();return}if(S){S.players[n]=pNew();S.order.push(n);serataSave()}else names.push(n);sfx('ui_ok');PARTY.msg='';partyDraw();$('pname').focus()};
  f.querySelector('#paddb').onclick=add;f.querySelector('#pname').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add()}if(e.key==='Escape'){e.target.blur()}};
  if(S)B.push(pBtn('Torna alla serata',()=>partyGo('next'),'main'));else B.push(pBtn('Inizia la serata',()=>{if(names.length<2){PARTY.msg='Servono almeno due giocatori.';partyDraw();return}serataNew(names);PARTY.names=[];partyGo('next')},'main'));
  B.push(pBtn('Menu principale',()=>partyClose()))}
 else if(v==='next'||v==='result'){if(!S.slots){const o=S.order;S.slots=[o.shift(),o.shift()];serataSave()}
  const L=S.last;if(v==='result'&&L){const m=L.m,a=L.s,b=1-L.s,row=(t,x,y)=>`<tr><td>${x}</td><th>${t}</th><td>${y}</td></tr>`;
   h(`<div class="pres"><div class="pwin">${esc(L.W)} vince ${L.sc[a]}–${L.sc[b]}</div><div class="pwin2">${L.serie>1?'🔥 '+L.serie+' vittorie di fila':'prima vittoria di fila'}${L.rim?' · 🔄 rimonta da 0–2':''} · ${L.fat?'🩸 Accoppalo: '+esc(fatN(L.fat)):L.pieta?'😇 ha graziato '+esc(L.Lo):''}</div>
   <table class="pcmp"><tr><td class="pn">${esc(L.W)}<small>${esc(fN(L.ids[a]))}</small></td><th></th><td class="pn">${esc(L.Lo)}<small>${esc(fN(L.ids[b]))}</small></td></tr>${row('Danni fatti',m[a].dmg,m[b].dmg)}${row('Colpi a segno',m[a].hits,m[b].hits)}${row('Colpi parati',m[a].parate,m[b].parate)}${row('Combo più lunga',m[a].cmb,m[b].cmb)}${row('Mosse speciali',m[a].spec,m[b].spec)}${row('Oggetti usati',m[a].ogg,m[b].ogg)}${row('Round perfetti',m[a].perf,m[b].perf)}</table><div class="pdur">Durata ${durN(L.dur)}</div></div>`)}
  const P=S.players,c0=S.slots[0],c1=S.slots[1],champ=L?L.W:null,card=n=>{const p=P[n]||pNew(),f=favF(p);return`<div class="pcard${n===champ?' champ':''}"><b>${esc(n)}</b><span>${n===champ?'👑 campione · '+p.serie+' di fila':p.pg?p.v+' V · '+p.s+' S':'primo incontro'}</span>${f?`<small>ultimo: ${esc(fN(f))}</small>`:''}</div>`};
  h(`<div class="pvs">${card(c0)}<div class="pvst">VS</div>${card(c1)}</div><p class="pside">Giocatore 1: <b>${esc(c0)}</b> · Giocatore 2: <b>${esc(c1)}</b></p>`);
  h(`<p class="pq">In coda: ${S.order.length?S.order.map(esc).join(' → '):'nessuno'}</p>`);
  const R=pRank().filter(n=>P[n].pg);if(R.length)h('<table class="pmini">'+R.slice(0,4).map((n,i)=>`<tr><td>${i+1}</td><th>${esc(n)}</th><td>${P[n].v} V</td><td>${P[n].s} S</td><td>🩸 ${P[n].acc}</td></tr>`).join('')+'</table>');
  B.push(pBtn('Combatti!',()=>partyFight(),'main'),pBtn('Classifica e statistiche',()=>partyGo('stats')),pBtn('Giocatori',()=>partyGo('setup')),pBtn('Fine serata',()=>partyGo('end')),pBtn('Menu principale',()=>partyClose()))}
 else if(v==='stats'){const P=S.players,R=pRank();
  h(`<p class="pq">${S.matches.length} incontri · ${S.matches.filter(m=>m.fat).length} Accoppalo · iniziata alle ${new Date(S.start).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}</p>`);
  h('<table class="ptab"><tr><th>#</th><th>Giocatore</th><th>Inc.</th><th>V</th><th>S</th><th>% V</th><th>Serie max</th><th>Round</th><th>Accoppalo</th><th>Danni</th></tr>'+R.map((n,i)=>{const p=P[n];return`<tr><td>${i+1}</td><th>${esc(n)}</th><td>${p.pg}</td><td>${p.v}</td><td>${p.s}</td><td>${pct(p.v,p.pg)}</td><td>${p.serieMax}</td><td>${p.rv}–${p.rp}</td><td>${p.acc}/${p.accS}</td><td>${p.dmg}</td></tr>`}).join('')+'</table>');
  const g=h('<div class="pgrid"></div>').firstChild;
  R.forEach(n=>{const p=P[n],f=favF(p),fk=topK(p.accK),mv=topK(p.moves),ar=topK(p.arene),it=(k,x)=>`<li><span>${k}</span><b>${x}</b></li>`,d=document.createElement('div');d.className='pst';
   d.innerHTML=`<h3>${esc(n)}</h3><ul>${it('Incontri',p.pg+' ('+p.v+' V, '+p.s+' S)')}${it('Serie attuale / record',p.serie+' / '+p.serieMax)}${it('Round vinti / persi',p.rv+' / '+p.rp)}${it('Danni fatti / presi',p.dmg+' / '+p.dmgT)}${it('Media danni a incontro',p.pg?Math.round(p.dmg/p.pg):0)}${it('Colpi a segno',p.hits)}${it('Precisione',pct(p.hits,p.hits+p.bloccati))}${it('Colpi parati',p.parate)}${it('Combo più lunga',p.cmb)}${it('Mosse speciali',p.spec)}${it('Oggetti dell\'arena',p.ogg)}${it('Accoppalo fatti / subiti',p.acc+' / '+p.accS)}${it('Accoppalo preferito',fk?esc(fatN(fk)):'—')}${it('Graziati / graziato',p.pieta+' / '+p.graziato)}${it('Round perfetti',p.perf)}${it('Round al cardiopalma',p.clutch)}${it('Rimonte',p.rimonte)}${it('Round vinti ai punti',p.tw)}${it('Lottatore preferito',f?esc(fN(f))+' ('+p.figh[f].v+'/'+p.figh[f].pg+')':'—')}${it('Mossa preferita',mv?esc(movN(mv)):'—')}${it('Arena più giocata',ar?esc((typeof ARENE!=='undefined'&&(ARENE.find(a=>a.id===ar)||{}).nome)||ar):'—')}${it('Vittima preferita',esc(vittima(p)))}${it('Bestia nera',esc(nemesi(p)))}${it('Tempo in campo',durN(p.tempo))}</ul>`;g.append(d)});
  if(R.length>2){h('<h3 class="ph3">Testa a testa</h3><table class="ptab ph2h"><tr><th></th>'+R.map(n=>`<th>${esc(n)}</th>`).join('')+'</tr>'+R.map(a=>'<tr><th>'+esc(a)+'</th>'+R.map(b=>{if(a===b)return'<td>—</td>';const x=P[a].vs[b];return`<td>${x?x.v+'–'+x.s:''}</td>`}).join('')+'</tr>').join('')+'</table>')}
  if(S.matches.length)h('<h3 class="ph3">Ultimi incontri</h3><table class="ptab"><tr><th>Vincitore</th><th></th><th>Perdente</th><th>Arena</th><th>Finale</th></tr>'+S.matches.slice(-12).reverse().map(m=>`<tr><th>${esc(m.w)} <small>${esc(fN(m.fw))}</small></th><td>${m.sc[0]}–${m.sc[1]}</td><td>${esc(m.l)} <small>${esc(fN(m.fl))}</small></td><td>${esc((typeof ARENE!=='undefined'&&(ARENE.find(a=>a.id===m.arena)||{}).nome)||m.arena)}</td><td>${m.fat?'🩸 '+esc(fatN(m.fat)):m.pieta?'😇 graziato':''}</td></tr>`).join('')+'</table>');
  B.push(pBtn('Indietro',()=>partyGo('next'),'main'))}
 else if(v==='end'){const P=S.players,R=pRank().filter(n=>P[n].pg);
  if(!R.length)h('<p class="prule">Nessun incontro giocato stasera.</p>');
  else{const pod=[R[1],R[0],R[2]];h('<div class="ppod">'+pod.map((n,i)=>n?`<div class="pp p${[2,1,3][i]}"><b>${esc(n)}</b><span>${P[n].v} V · ${P[n].s} S</span><div class="pbar">${[2,1,3][i]}</div></div>`:'<div class="pp"></div>').join('')+'</div>');
   h('<div class="paw">'+premi().map(a=>`<div class="pa"><span class="pic">${a.ic}</span><div><b>${a.t}</b><small>${a.d}</small></div><div class="pav"><b>${esc(a.n)}</b><small>${a.v}</small></div></div>`).join('')+'</div>')}
  B.push(pBtn('Condividi immagine',()=>partyShare(),'main'),pBtn('Copia testo',()=>partyCopy()),pBtn('Torna alla serata',()=>partyGo('next')),pBtn('Nuova serata',()=>{if(PARTY.sure!==1){PARTY.sure=1;PARTY.msg='Premi di nuovo «Nuova serata» per cancellare le statistiche di stasera.';partyDraw();return}PARTY.sure=0;PARTY.names=SERATA?Object.keys(SERATA.players):[];SERATA=null;serataSave();partyGo('setup')}),pBtn('Menu principale',()=>partyClose()))}
 if(PARTY.view!=='end')PARTY.sure=0;
 $('pmsg').textContent=PARTY.msg||'';
 PARTY.btns=B;B.forEach((b,i)=>{const e=document.createElement('button');e.className='pbn'+(b.cls==='main'?' main':'')+(i===PARTY.cur?' on':'');e.textContent=b.t;e.onmouseenter=()=>{PARTY.cur=i;partyMark()};e.onclick=()=>{PARTY.cur=i;sfx('ui_ok');b.fn()};bt.append(e)})}
function partyMark(){document.querySelectorAll('#pbtns .pbn').forEach((b,i)=>b.classList.toggle('on',i===PARTY.cur))}
function partyFight(){const S=SERATA;if(!S||!S.slots)return;const ps=typeof pads==='function'?pads():[];if(!ps.length&&!window.__test){PARTY.msg='Collega almeno un controller: il giocatore 1 può usare la tastiera, il giocatore 2 il controller.';partyDraw();return}
 PARTY.pending=true;partyHide();openSel();const pre=(n,pl)=>{const p=S.players[n],f=p&&favF(p);const i=f?ROSTER.findIndex(e=>e&&e.id===f):-1;if(i>=0)SEL.cur[pl]=i};pre(S.slots[0],0);PARTY.pre1=()=>pre(S.slots[1],1);drawSel()}
// selezione: i nomi dei giocatori nel titolo, il lottatore dell'ultima volta già evidenziato, i comandi assegnati a chi ha scelto
const _drawSel=drawSel;drawSel=function(){_drawSel.apply(this,arguments);if(PARTY.pending&&SERATA&&SERATA.slots){const st=SEL.step,t=$('seltitle');if(t)t.textContent=st===3?'Scegli la modalità':st===2?"Scegli l'arena":(st===0?'Giocatore 1 · '+SERATA.slots[0]:'Giocatore 2 · '+SERATA.slots[1])+': scegli il lottatore'}};
const _selConfirm=selConfirm;selConfirm=function(pk){if(!PARTY.pending)return _selConfirm.apply(this,arguments);const st=SEL.step;if(st===0)PARTY.dev=[pk==null?null:pk,null];
 if(st===1){mode='2p'}
 const r=_selConfirm.apply(this,arguments);
 if(st===0&&SEL.step===1&&PARTY.pre1){PARTY.pre1();drawSel()}
 if(st===1&&SEL.step===2){const ix=(typeof pads==='function'?pads():[]).map(q=>q.index);let a=PARTY.dev[0],b=pk==null?null:pk;if(b==null||b===a){const o=ix.find(i=>i!==a);if(o!=null)b=o;else if(a!=null){b=a;a=null}}PADS=[a,b];mode='2p';
  toast('Giocatore 1 ('+SERATA.slots[0]+'): '+(a==null?'tastiera':'controller '+(a+1))+' · Giocatore 2 ('+SERATA.slots[1]+'): controller '+(b==null?'?':b+1),4500)}
 return r};
const _selBack=selBack;selBack=function(){if(PARTY.pending&&SEL.step===0&&!SEL.vs){sfx('ui_no');closeSel();PARTY.pending=false;partyOpen('next');return}return _selBack.apply(this,arguments)};
const _fname=fname;fname=function(i){const n=_fname(i);const L=PARTY.live;return L&&L.names&&L.names[i]?L.names[i].toUpperCase()+' · '+n:n};
const _openHome=openHome;openHome=function(){if(PARTY.live&&!PARTY.live.done)PARTY.live=null;PARTY.pending=false;if(PARTY.open)partyHide();return _openHome.apply(this,arguments)};
// comandi: tastiera e controller per muoversi tra i pulsanti
const _menuKey=menuKey;menuKey=function(e){if(!PARTY.open)return _menuKey(e);const k=e.code,n=(PARTY.btns||[]).length;if(!n)return true;
 if(k==='KeyW'||k==='ArrowUp'||k==='KeyA'||k==='ArrowLeft'){e.preventDefault();PARTY.cur=(PARTY.cur-1+n)%n;partyMark();sfx('ui_muovi')}else if(k==='KeyS'||k==='ArrowDown'||k==='KeyD'||k==='ArrowRight'){e.preventDefault();PARTY.cur=(PARTY.cur+1)%n;partyMark();sfx('ui_muovi')}
 else if(k==='KeyJ'||k==='Enter'||k==='Space'){e.preventDefault();const b=PARTY.btns[PARTY.cur];if(b){sfx('ui_ok');b.fn()}}else if(k==='KeyK'||k==='Escape'||k==='Backspace'){e.preventDefault();partyBack()}return true};
function partyPoll(){const ps=pads();padStatus(ps);const q=padAny(ps);if(!q)return;const b=i=>!!(q.buttons[i]&&q.buttons[i].pressed),ay=q.axes[1]||0,ax=q.axes[0]||0,o=PARTY.pad,n={u:b(12)||b(14)||ay<-.5||ax<-.5,d:b(13)||b(15)||ay>.5||ax>.5,x:b(0),c:b(1),s:b(9)},dir=n.u?-1:n.d?1:0,N=(PARTY.btns||[]).length;
 if(dir&&N){if(!o.dir||--PARTY.rep<=0){PARTY.cur=(PARTY.cur+dir+N)%N;partyMark();sfx('ui_muovi');PARTY.rep=o.dir?7:18}}
 const body=$('pbody');if(body){const ry=q.axes[3]||0;if(Math.abs(ry)>.3)body.scrollTop+=ry*14}
 if((n.x&&!o.x)||(n.s&&!o.s)){const B=PARTY.btns&&PARTY.btns[PARTY.cur];if(B){sfx('ui_ok');B.fn()}}else if(n.c&&!o.c)partyBack();PARTY.pad=Object.assign(n,{dir:!!dir})}
const _selPoll=selPoll;selPoll=function(){if(PARTY.open){partyPoll();return}return _selPoll.apply(this,arguments)};
// ---- condivisione: immagine del podio e testo per il gruppo ----
function partyText(){const S=SERATA,P=S.players,R=pRank().filter(n=>P[n].pg),d=new Date(S.start).toLocaleDateString('it-IT');
 let t='CAFUDDRA! · Chi vince resta · '+d+'\n'+S.matches.length+' incontri, '+S.matches.filter(m=>m.fat).length+' Accoppalo\n\n';
 R.forEach((n,i)=>{const p=P[n];t+=(['🥇','🥈','🥉'][i]||(i+1)+'.')+' '+n+': '+p.v+' V, '+p.s+' S, serie max '+p.serieMax+', '+p.acc+' Accoppalo\n'});
 const A=premi();if(A.length){t+='\nPremi della serata\n';for(const a of A)t+=a.ic+' '+a.t+': '+a.n+' ('+a.v+')\n'}return t}
function partyCopy(){const t=partyText();const ok=()=>{PARTY.msg='Testo copiato: incollalo sul gruppo.';partyDraw()},ko=()=>{PARTY.msg='Non riesco a copiare da qui.';partyDraw()};try{navigator.clipboard.writeText(t).then(ok,ko)}catch(e){ko()}}
function partyCanvas(){const S=SERATA,P=S.players,R=pRank().filter(n=>P[n].pg),A=premi(),W=1080,H=Math.max(1350,760+A.length*74),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
 const gr=x.createRadialGradient(W/2,H*1.05,50,W/2,H*.6,H);gr.addColorStop(0,'#a02408');gr.addColorStop(.4,'#3a0a05');gr.addColorStop(.8,'#070404');x.fillStyle=gr;x.fillRect(0,0,W,H);
 x.textAlign='center';x.fillStyle='#ffd27a';x.font='bold 96px Impact,"Arial Narrow",sans-serif';x.fillText('CAFUDDRA!',W/2,120);x.fillStyle='#f3e6d6';x.font='600 38px system-ui,sans-serif';x.fillText('Chi vince resta · '+new Date(S.start).toLocaleDateString('it-IT'),W/2,178);
 x.fillStyle='#c9a98a';x.font='500 30px system-ui,sans-serif';x.fillText(S.matches.length+' incontri · '+S.matches.filter(m=>m.fat).length+' Accoppalo',W/2,224);
 const col=[['#c0c0c8',2,250],['#ffcc3a',1,330],['#c8803e',3,190]],pod=[R[1],R[0],R[2]];pod.forEach((n,i)=>{if(!n)return;const [cl,pos,h]=col[i],cx=W/2+(i-1)*300,by=690;x.fillStyle=cl;x.fillRect(cx-130,by-h,260,h);x.fillStyle='#1a0703';x.font='bold 90px Impact,sans-serif';x.fillText(pos,cx,by-h/2+32);x.fillStyle='#fff';x.font='bold 44px Impact,"Arial Narrow",sans-serif';x.fillText(n.length>12?n.slice(0,11)+'…':n,cx,by-h-58);x.fillStyle='#e8cdb0';x.font='500 28px system-ui,sans-serif';x.fillText(P[n].v+' V · '+P[n].s+' S',cx,by-h-20)});
 let y=780;x.textAlign='left';A.forEach(a=>{x.fillStyle='rgba(20,8,6,.7)';x.fillRect(70,y-48,W-140,64);x.font='38px system-ui,sans-serif';x.fillStyle='#fff';x.fillText(a.ic,90,y-2);x.font='bold 32px system-ui,sans-serif';x.fillStyle='#ffe2b8';x.fillText(a.t,150,y-4);x.textAlign='right';x.fillStyle='#fff';x.font='bold 28px system-ui,sans-serif';x.fillText(a.n.length>30?a.n.slice(0,29)+'…':a.n,W-90,y-16);x.font='500 22px system-ui,sans-serif';x.fillStyle='#c9a98a';x.fillText(a.v,W-90,y+10);x.textAlign='left';y+=74});return c}
function partyShare(){const c=partyCanvas();c.toBlob(bl=>{if(!bl){PARTY.msg='Non riesco a creare l\'immagine.';partyDraw();return}const f=new File([bl],'serata-cafuddra.png',{type:'image/png'});
 if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Serata Cafuddra',text:partyText()}).catch(()=>{});return}
 const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='serata-cafuddra.png';document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);PARTY.msg='Immagine scaricata: mandala sul gruppo.';partyDraw()},'image/png')}
serataLoad();
