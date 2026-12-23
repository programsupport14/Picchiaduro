// offline.js: registra il service worker (sw.js) e, una volta aperto il menu, salva in sottofondo tutto il gioco (lottatori, mosse finali, suoni).
// In basso, nel menu, nella scelta e nei caricamenti, una riga dice sempre a che punto è: quanti MB mancano e, alla fine, che si può giocare senza internet.
(function(){const ok='serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1');
 let el=null,tx=null,bar=null,full=false,last='';
 const show=()=>{if(!el)return;let v=true;try{v=HOME.open||selOpen()||!!loading}catch(x){}el.hidden=!v};
 const line=(t,k,cls)=>{if(!el){const w=document.getElementById('wrap');if(!w)return;el=document.createElement('div');el.id='offl';el.setAttribute('role','status');el.innerHTML='<i></i><span></span>';w.append(el);tx=el.lastChild;bar=el.firstChild;setInterval(show,300)}
  if(t!==last){tx.textContent=t;last=t}bar.style.width=(k==null?0:Math.round(k*100))+'%';el.className=cls||'';show()};
 if(!ok||(window.__test&&!window.__offl))return;
 const mb=k=>Math.round(k/1024),fatto=()=>{full=true;line('✓ Gioco scaricato tutto: ora funziona anche senza internet',1,'ok')};
 const via=()=>{if(full)line('✓ Sei senza internet: il gioco è tutto qui, gioca pure (solo la partita online non va)',1,'ok');else line('Sei senza internet e il gioco non è ancora scaricato del tutto: alcuni lottatori o arene potrebbero mancare',null,'no')};
 let asked=false,ult=null;
 navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.t!=='prog'&&d.t!=='fine'||!d.tot)return;ult=d;if(d.done>=d.tot){fatto();if(!navigator.onLine)via();return}if(!navigator.onLine){via();return}
  if(d.t==='fine')line('Mancano ancora '+Math.max(1,mb(d.totKB-d.kb))+' MB per giocare senza internet: riapri il gioco quando sei in rete',d.kb/d.totKB,'no');
  else line('Scarico il gioco per giocare senza internet: '+mb(d.kb)+' di '+mb(d.totKB)+' MB',d.kb/d.totKB)});
 // mentre si carica un incontro il salvataggio in sottofondo si ferma: tutta la rete va ai file che servono adesso
 window.offPause=on=>{const w=navigator.serviceWorker.controller;if(w)w.postMessage({t:'pausa',on:on?1:0})};
 const go=async()=>{if(asked)return;asked=true;try{const r=await navigator.serviceWorker.ready;if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});const w=r.active;if(w)w.postMessage({t:'tutto'})}catch(x){}};
 navigator.serviceWorker.register('sw.js').then(()=>{(window.requestIdleCallback||(f=>setTimeout(f,3000)))(()=>setTimeout(go,1500),{timeout:6000})}).catch(()=>{});
 addEventListener('offline',via);addEventListener('online',()=>{if(full)fatto();else{asked=false;go()}});
 if(!navigator.onLine)setTimeout(()=>{if(!full&&!ult)via()},4000);
})();
