// kit.js: mosse personali. Ogni lottatore può avere la sua versione di un colpo: stessi tasti, altra tecnica.
// Una mossa personale si chiama "colpo@lottatore" (es. kick@giacca); KIT dice chi ha cosa. La logica (tempi, danni, riquadri) sta in MOVES come per le altre,
// il gesto è una clip di motion capture (strumenti/mocap/fai_lorenzo.py, Carnegie Mellon) e "fr" dice quale fotogramma si vede a ogni tick.
const KITF={"girato@giacca":{"c":"L_volante","fr":[2.5,3.18,3.86,4.55,5.25,5.95,6.65,7.36,8.08,8.8,9.53,10.26,11.0,11.75,12.5,13.27,14.05,14.83,15.61,16.4,17.18,17.96,18.73,19.5,20.26,21.01,21.77,22.52,23.26,24.01,24.76,25.5,26.25,27.0,27.76,28.54,29.32,30.08,30.82,31.5,32.15,32.8,33.44,34.06,34.68,35.29,35.89,36.47,37.04,37.59,38.13,38.66,39.16,39.65,40.12,40.57,41.0],"adv":[0.0,9.7,10.5,11.8,12.6,13.4,12.4,11.3,10.2,9.2,9.2,8.5,7.2,5.7,5.4,5.8,6.8,8.4,9.0,9.3,9.0,8.1,7.0,6.1,5.2,4.1,2.3,1.9,1.8,2.1,3.0,4.4,5.8,7.2,8.5,9.1,10.4,11.6,10.8,10.6,9.8,8.4,7.1,6.5,6.4,5.7,4.9,4.5,4.3,4.0,3.8,3.2,3.1,2.9,2.7,2.2,2.1]},"teletrasporto@giacca":{"c":"L_gomito","fr":[0.0,0.0,0.0,0.01,0.02,0.02,0.04,0.05,0.06,0.08,0.1,0.12,0.15,0.17,0.2,0.23,0.26,0.3,0.34,0.38,0.42,0.47,0.52,0.57,0.62,0.68,0.74,0.8,0.86,0.93,1.0,1.17,1.53,2.03,2.66,3.38,4.17,4.99,5.82,6.62,7.37,8.04,8.59,9.0,9.28,9.5,9.72,10.0,10.39,10.91,11.52,12.21,12.97,13.78,14.62,15.47,16.33,17.16,17.95,18.7,19.37,19.95,20.43,20.78,21.0,21.14,21.27,21.39,21.51,21.62,21.71,21.8,21.87,21.92,21.97,21.99,22.0],"adv":[0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0]}};// fine
const KIT={giacca:{girato:1,teletrasporto:1}};
const mBase=m=>m?m.split('@')[0]:m;
const kitId=c=>typeof MATCH!=='undefined'&&MATCH&&MATCH.ids?MATCH.ids[c===p2?1:0]:null;
const kitHas=(c,id)=>{const k=kitId(c);return!!(k&&KIT[k]&&KIT[k][id])};
function kitMove(c,id){const k=kitId(c);return k&&KIT[k]&&KIT[k][id]&&MOVES[id+'@'+k]?id+'@'+k:id}
{const L=(n)=>[[n,POSE.guard,.3]];// la posa a mano serve solo se manca il motion capture
 Object.assign(MOVES,{
 'girato@giacca':{name:'Girato volante (doppio calcio)',keys:L(56),hit:{from:32,to:35,pt:'fA',dmg:18,kb:21,heavy:1,hs:30,bs:12,box:[40,225,230,470]}},
 'teletrasporto@giacca':{name:'Passo del fulmine',keys:L(76),hit:{from:43,to:46,pt:'nE',dmg:7,kb:8,hs:14,bs:8,box:[30,200,280,480]},tele:[17,33],saetta:1}});
 STC.girato=22;MOVES['girato@giacca'].gap=235;// resta a distanza di gamba finché il piede non arriva
 for(const m in KITF){if(!MOVES[m])continue;if(KITF[m].adv.some(v=>v))MOVES[m].adv=KITF[m].adv;MOVECLIP[m]={c:KITF[m].c,fr:KITF[m].fr,vola:m.startsWith('girato')?[11,40]:null}}
 PWM['teletrasporto@giacca']=.9;
 Object.assign(COL,{'girato@giacca':['testa'],'teletrasporto@giacca':['testa']})}
// ---------- Passo del fulmine: Lorenzo sparisce e ricompare in una saetta (solo grafica) ----------
const KFX={l:[]};
function kitSaetta(x){KFX.l.push({x,t:tick});flash=Math.max(flash,.22);shake=Math.max(shake,9);sfx('tuono1');for(let i=0;i<22;i++){const a=Math.random()*6.28,v=3+Math.random()*9;fx.push({x:x+(Math.random()-.5)*60,y:GROUND-20-Math.random()*380,z:(Math.random()-.5)*60,vz:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:14+Math.random()*14,c:i%3?'#a8c8ff':'#ffffff',r:1.5+Math.random()*2.6,g:.25,glow:1})}dust(x,7)}
function kitDraw(){if(!KFX.l.length&&!KFX.on)return;KFX.l=KFX.l.filter(b=>tick-b.t<12&&tick>=b.t);const b=KFX.l[KFX.l.length-1];if(!b||state==='fatality'){if(KFX.on&&PROPS.bolt){for(const q of PROPS.bolt.segs)q[0].visible=q[1].visible=false;PROPS.boltL.intensity=0}KFX.on=0;return}
 if(!PROPS.bolt&&typeof propsInit==='function')propsInit();if(!PROPS.bolt)return;KFX.on=1;const u=(tick-b.t)/12;PROPS.bolt.core.opacity=Math.max(0,1-u*u);PROPS.bolt.glow.opacity=.55*(1-u);boltDraw(new THREE.Vector3(b.x+40,1250,-60),new THREE.Vector3(b.x,4,0),b.t+(tick>>1)*7);PROPS.boltL.position.set(b.x,360,160);PROPS.boltL.intensity=5*(1-u)}
