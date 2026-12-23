// fiamme.js: fuoco della RAGE. La sagoma vera del lottatore (disegnata a parte, piccola) scalda una griglia; a ogni tick il calore sale, si torce nel vento e si raffredda.
// Il risultato nasce quindi dal corpo, segue ogni movimento e lascia la scia. Solo grafica: niente entra nella logica della partita.
const FUO={ok:null,s:[null,null],W:900,H:1040,w:288,h:336};
const FUOV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function fuoInit(){if(FUO.ok!==null)return FUO.ok;try{FUO.nt=noiseTex();FUO.white=new THREE.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false,side:THREE.DoubleSide});FUO.cam=new THREE.OrthographicCamera(-FUO.W/2,FUO.W/2,FUO.H/2,-FUO.H/2,10,3000);FUO.cam.layers.set(6);
 FUO.sc=new THREE.Scene();FUO.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 FUO.sim=new THREE.ShaderMaterial({uniforms:{tA:{value:null},tM:{value:null},tN:{value:FUO.nt},uD:{value:new THREE.Vector2()},uO:{value:new THREE.Vector2()},uT:{value:0},uE:{value:1},uV:{value:0}},vertexShader:FUOV,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending,fragmentShader:`uniform sampler2D tA,tM,tN;uniform vec2 uD,uO;uniform float uT,uE,uV;varying vec2 vUv;
 void main(){vec2 w=vUv*vec2(${FUO.W.toFixed(1)},${FUO.H.toFixed(1)})+uO;float t=uT;
  vec2 n1=texture2D(tN,w*.0011+vec2(.013*sin(t*.03),-t*.0075)).rg;float a1=texture2D(tN,w*.0026+vec2(t*.0011,-t*.0135)).r,a2=texture2D(tN,w*.0026+vec2(.37-t*.0009,.61-t*.0135)).r,b=texture2D(tN,w*.0072+vec2(-t*.002,-t*.026)).r;
  // vento: vortici larghi più increspature strette, salita più rapida dove è più caldo
  vec2 v=vec2((a1-a2)*21.+(b-.5)*9.-uV,8.5+n1.x*9.);
  vec2 p=vUv+uD-v/vec2(${FUO.W.toFixed(1)},${FUO.H.toFixed(1)});vec2 e=vec2(1.3/${FUO.w.toFixed(1)},1.3/${FUO.h.toFixed(1)});
  float h=texture2D(tA,p).r*.6+(texture2D(tA,p+vec2(e.x,0.)).r+texture2D(tA,p-vec2(e.x,0.)).r+texture2D(tA,p+vec2(0.,e.y)).r+texture2D(tA,p-vec2(0.,e.y)).r)*.1;
  if(p.x<.01||p.x>.99||p.y<.005||p.y>.99)h=0.;
  h=h*.985-(.014+.062*b*b+.02*a1);
  float m=texture2D(tM,vUv).r,q=smoothstep(.34,.72,a2*.55+b*.55);float s=m*uE*(.42+.58*q);
  gl_FragColor=vec4(max(max(h,0.),s),m,0.,1.);}`});
 const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,FS=f=>`uniform sampler2D tA,tN;uniform vec2 uO;uniform float uT,uE;varying vec2 vUv;
 void main(){vec2 w=vUv*vec2(${FUO.W.toFixed(1)},${FUO.H.toFixed(1)})+uO;float n=texture2D(tN,w*.006+vec2(uT*.002,-uT*.03)).r,n2=texture2D(tN,w*.0145+vec2(-uT*.003,-uT*.047)).r;
  vec2 d=vec2(n-.5,n2-.5)*vec2(.022,.03);vec4 c=texture2D(tA,vUv+d*(1.-.6*texture2D(tA,vUv).g));float h=c.r,m=texture2D(tA,vUv).g;
  h=h-(1.-h)*(.2*n+.24*n2)*1.05;h=clamp(h,0.,1.);${f?'h*=smoothstep(.42,.7,n*.6+n2*.5)*(1.-smoothstep(.05,.6,m))*.85;':''}
  float a=smoothstep(.03,.34,h);
  vec3 col=mix(vec3(.55,.03,.0),vec3(1.,.2,.015),smoothstep(.06,.3,h));col=mix(col,vec3(1.,.5,.07),smoothstep(.26,.52,h));col=mix(col,vec3(1.,.83,.36),smoothstep(.56,.84,h));col=mix(col,vec3(1.,.95,.76),smoothstep(.84,1.,h));
  col*=${f?'.7':'.72+.42*h'};float ed=smoothstep(0.,.06,vUv.x)*smoothstep(1.,.94,vUv.x)*smoothstep(1.,.8,vUv.y)*smoothstep(-6.,46.,w.y);a*=ed*min(1.,uE*1.2);
  gl_FragColor=vec4(col*a,a*${f?'.35':'.72'});
  #include <colorspace_fragment>
 }`;
 FUO.mk=f=>new THREE.ShaderMaterial({uniforms:{tA:{value:null},tN:{value:FUO.nt},uO:{value:new THREE.Vector2()},uT:{value:0},uE:{value:1}},vertexShader:VS,fragmentShader:FS(f),transparent:true,depthWrite:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,premultipliedAlpha:true});
 FUO.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),FUO.sim);FUO.q.frustumCulled=false;FUO.sc.add(FUO.q);FUO.ok=true}catch(e){console.warn('fiamme',e);FUO.ok=false}return FUO.ok}
function fuoMake(){const T=THREE.HalfFloatType,o={type:T,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false},rt=()=>new THREE.WebGLRenderTarget(FUO.w,FUO.h,o),geo=new THREE.PlaneGeometry(FUO.W,FUO.H),B=new THREE.Mesh(geo,FUO.mk(0)),F=new THREE.Mesh(geo,FUO.mk(1));for(const m of[B,F]){m.frustumCulled=false;m.visible=false;m.castShadow=false;scene.add(m)}B.renderOrder=2;F.renderOrder=9;
 return{a:rt(),b:rt(),m:new THREE.WebGLRenderTarget(FUO.w,FUO.h,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),B,F,c:new THREE.Vector3(),c0:null,t:-1,e:0,vx:0}}
const _fo=new THREE.Vector3(),_fk=new THREE.Color();
// e = forza della fiamma (0 = spenta: il fuoco rimasto continua a salire e si spegne da solo)
function fuoRun(c,i,e,vis){if(!FUO.ok&&(e<=0||!fuoInit()))return;let S=FUO.s[i];if(!S){if(e<=0)return;S=FUO.s[i]=fuoMake()}if(e<=0&&S.e<=0){S.B.visible=S.F.visible=false;S.c0=null;return}
 const R=c.rig,dt=S.t<0?1:Math.max(0,Math.min(3,tick-S.t));if(e>0)S.life=70;else if(dt>0&&(S.life-=dt)<=0){S.e=0;S.B.visible=S.F.visible=false;S.c0=null;return}S.e=1;
 if(R.B&&R.B.hips){R.B.hips.getWorldPosition(_fo);S.c.set(_fo.x,_fo.y+165,_fo.z)}
 if(dt>0||!S.c0){S.t=tick;if(!S.c0)S.c0=S.c.clone();const dx=S.c.x-S.c0.x,dy=S.c.y-S.c0.y;S.vx+=(Math.max(-26,Math.min(26,dx))*.0-S.vx)*.2;
  const rd=renderer,o0=rd.getRenderTarget(),a0=rd.getClearAlpha(),ac0=rd.autoClear,bg=scene.background,ov=scene.overrideMaterial,sh=rd.shadowMap.autoUpdate;rd.getClearColor(_fk);rd.setClearColor(0,0);rd.autoClear=true;rd.shadowMap.autoUpdate=false;
  // sagoma
  const L=[];if(e>0&&vis)R.G.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.aura){o.layers.enable(6);L.push(o)}});scene.background=null;scene.overrideMaterial=FUO.white;FUO.cam.position.set(S.c.x,S.c.y,S.c.z+1200);FUO.cam.quaternion.identity();FUO.cam.updateMatrixWorld(true);rd.setRenderTarget(S.m);rd.clear();if(L.length)rd.render(scene,FUO.cam);for(const o of L)o.layers.disable(6);scene.overrideMaterial=ov;scene.background=bg;
  // il calore avanza di dt tick; il riquadro segue il lottatore, il fuoco già nato resta dov'era
  const U=FUO.sim.uniforms;U.tM.value=S.m.texture;U.uE.value=e;U.uO.value.set(S.c.x-FUO.W/2,S.c.y-FUO.H/2);for(let k=0;k<Math.max(1,dt);k++){U.tA.value=S.a.texture;U.uT.value=tick-dt+k+1;U.uD.value.set(k?0:dx/FUO.W,k?0:dy/FUO.H);rd.setRenderTarget(S.b);rd.render(FUO.sc,FUO.oc);const q=S.a;S.a=S.b;S.b=q}
  S.c0.copy(S.c);rd.setRenderTarget(o0);rd.setClearColor(_fk,a0);rd.autoClear=ac0;rd.shadowMap.autoUpdate=sh}
 // due veli: uno dietro al corpo (il fuoco) e uno davanti (lingue sottili che lo lambiscono), scalati perché coincidano con la sagoma vista dalla telecamera
 for(const[m,dz]of[[S.B,-46],[S.F,72]]){_fo.copy(S.c0).sub(cam3.position);const D=Math.max(200,cam3.position.z-S.c0.z),k=(D-dz)/D;m.position.copy(cam3.position).addScaledVector(_fo,k);m.scale.setScalar(k);m.quaternion.identity();m.visible=true;const u=m.material.uniforms;u.tA.value=S.a.texture;u.uO.value.set(S.c0.x-FUO.W/2,S.c0.y-FUO.H/2);u.uT.value=tick;u.uE.value=1}}
