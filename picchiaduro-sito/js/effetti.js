// effetti.js: grafica delle mosse che vale in tutte le arene (oggetti delle arene, colpo contro il muro).
// ---------- grafica delle mosse nuove: vale in tutte le arene ----------
const _rA=new THREE.Vector3(),_rB=new THREE.Vector3(),_rD=new THREE.Vector3(),_rU=new THREE.Vector3(0,1,0);
function extraDraw(){if(!p1||!p2)return;if(typeof salaDraw==='function')salaDraw();if(typeof metroDraw==='function')metroDraw();if(typeof mercDraw==='function')mercDraw();if(typeof passDraw==='function')passDraw();}
// colpo contro il muro: polvere e schegge
function wallHit(c){const x=c.x<900?95:AW-95;dust(x,6);for(let i=0;i<16;i++){const a=Math.random()*6.28,v=3+Math.random()*7;fx.push({x,y:GROUND-200-Math.random()*200+c.y,z:(Math.random()-.5)*40,vz:0,vx:(c.x<900?1:-1)*Math.abs(Math.cos(a))*v,vy:Math.sin(a)*v-3,l:30+Math.random()*20,c:'#6b625d',r:2+Math.random()*3,g:.45,chunk:1})}}
