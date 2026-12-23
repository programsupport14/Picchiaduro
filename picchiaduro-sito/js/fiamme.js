// fiamme.js: fuoco della RAGE. È una piccola simulazione di fluido attorno al lottatore: la sua sagoma vera (disegnata a parte) scalda l'aria, l'aria calda sale,
// si avvita in vortici, trascina il fuoco e si raffredda. Le fiamme nascono quindi dal corpo, seguono ogni movimento e lasciano la scia; dal fuoco escono anche il bagliore e la luce.
// Solo grafica: niente entra nella logica della partita.
const FUO={ok:null,s:[null,null],W:900,H:1040,w:384,h:444,vw:128,vh:148,gw:48,gh:56,it:14};
// sul telefono griglia più piccola e meno passaggi: stessa fiamma, metà lavoro
if(typeof TOUCHDEV!=='undefined'&&TOUCHDEV)Object.assign(FUO,{w:280,h:324,vw:104,vh:120,it:9});
const FUOV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
function fuoInit(){if(FUO.ok!==null)return FUO.ok;try{if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))throw new Error('trame a virgola mobile non disponibili');const V2=(a,b)=>`vec2(${a.toFixed(1)},${b.toFixed(1)})`,SZ=V2(FUO.W,FUO.H),CE=V2(FUO.W/FUO.vw,FUO.H/FUO.vh),VT=`(1./${V2(FUO.vw,FUO.vh)})`,TT=`(1./${V2(FUO.w,FUO.h)})`;
 FUO.nt=noiseTex();FUO.white=new THREE.MeshBasicMaterial({color:0xffffff,fog:false,toneMapped:false,side:THREE.DoubleSide});FUO.cam=new THREE.OrthographicCamera(-FUO.W/2,FUO.W/2,FUO.H/2,-FUO.H/2,10,3000);FUO.cam.layers.set(6);
 FUO.sc=new THREE.Scene();FUO.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);const mk=(u,fs)=>new THREE.ShaderMaterial({uniforms:Object.fromEntries(Object.entries(u).map(([k,v])=>[k,{value:v}])),vertexShader:FUOV,fragmentShader:'varying vec2 vUv;'+fs,depthTest:false,depthWrite:false,toneMapped:false,blending:THREE.NoBlending});const v2=()=>new THREE.Vector2();
 FUO.M={
 // rotazione dell'aria (serve a tenere vivi i vortici)
 curl:mk({tV:null},`uniform sampler2D tV;void main(){vec2 e=${VT};gl_FragColor=vec4(.5*(texture2D(tV,vUv+vec2(e.x,0.)).y-texture2D(tV,vUv-vec2(e.x,0.)).y-texture2D(tV,vUv+vec2(0.,e.y)).x+texture2D(tV,vUv-vec2(0.,e.y)).x),0.,0.,1.);}`),
 // l'aria trasporta sé stessa; spinta verso l'alto dal calore, vortici, turbolenza, trascinamento del corpo che si muove
 vel:mk({tV:null,tA:null,tC:null,tN:FUO.nt,uD:v2(),uO:v2(),uB:v2(),uT:0},`uniform sampler2D tV,tA,tC,tN;uniform vec2 uD,uO,uB;uniform float uT;
  void main(){vec2 q=vUv+uD,e=${VT};vec2 v0=texture2D(tV,q).xy;vec2 v=texture2D(tV,q-v0/${SZ}).xy*.982;vec4 a=texture2D(tA,q);float T=a.r,m=a.g;vec2 w=vUv*${SZ}+uO;
   float c=texture2D(tC,q).r;vec2 n=vec2(abs(texture2D(tC,q+vec2(e.x,0.)).r)-abs(texture2D(tC,q-vec2(e.x,0.)).r),abs(texture2D(tC,q+vec2(0.,e.y)).r)-abs(texture2D(tC,q-vec2(0.,e.y)).r));n/=length(n)+.02;v+=vec2(n.y,-n.x)*c*.34;
   float n1=texture2D(tN,w*.0031+vec2(uT*.0017,-uT*.0095)).r-.5,n2=texture2D(tN,w*.0078+vec2(.3-uT*.0023,-uT*.017)).r-.5;
   v.y+=T*(1.02+.5*n2);v.x+=(n1*2.1+n2*1.5)*min(1.,T*1.6);v=mix(v,uB+vec2(0.,1.2),m*.16);
   float b=smoothstep(0.,.04,vUv.x)*smoothstep(1.,.96,vUv.x);v.x*=b;if(w.y<4.)v.y=max(v.y,0.);v=clamp(v,-34.,34.);gl_FragColor=vec4(v,0.,1.);}`),
 div:mk({tV:null},`uniform sampler2D tV;void main(){vec2 e=${VT};gl_FragColor=vec4(.5*(texture2D(tV,vUv+vec2(e.x,0.)).x-texture2D(tV,vUv-vec2(e.x,0.)).x+texture2D(tV,vUv+vec2(0.,e.y)).y-texture2D(tV,vUv-vec2(0.,e.y)).y),0.,0.,1.);}`),
 prs:mk({tP:null,tD:null},`uniform sampler2D tP,tD;void main(){vec2 e=${VT};gl_FragColor=vec4((texture2D(tP,vUv+vec2(e.x,0.)).r+texture2D(tP,vUv-vec2(e.x,0.)).r+texture2D(tP,vUv+vec2(0.,e.y)).r+texture2D(tP,vUv-vec2(0.,e.y)).r-texture2D(tD,vUv).r)*.25,0.,0.,1.);}`),
 grd:mk({tV:null,tP:null},`uniform sampler2D tV,tP;void main(){vec2 e=${VT};gl_FragColor=vec4(texture2D(tV,vUv).xy-.5*vec2(texture2D(tP,vUv+vec2(e.x,0.)).r-texture2D(tP,vUv-vec2(e.x,0.)).r,texture2D(tP,vUv+vec2(0.,e.y)).r-texture2D(tP,vUv-vec2(0.,e.y)).r),0.,1.);}`),
 // calore: r = temperatura, g = sagoma, b = fumo. Il fuoco si accende sul bordo del corpo e in poche zone che si spostano, poi è l'aria a portarlo
 sim:mk({tA:null,tV:null,tM:null,tN:FUO.nt,uD:v2(),uO:v2(),uT:0,uE:1},`uniform sampler2D tA,tV,tM,tN;uniform vec2 uD,uO;uniform float uT,uE;
  void main(){vec2 w=vUv*${SZ}+uO,q=vUv+uD,e=${TT};vec2 v=texture2D(tV,vUv).xy;
   float a1=texture2D(tN,w*.0125+vec2(uT*.004,-uT*.031)).r,a2=texture2D(tN,w*.0125+vec2(.43-uT*.003,.17-uT*.031)).r,b=texture2D(tN,w*.0062+vec2(0.,-uT*.019)).r;
   vec2 d=vec2(a1-a2,(b-.5)*.8)*5.2;vec2 p=q-(v+d)/${SZ};
   // passo all'indietro di metà e poi intero: il fuoco resta nitido
   vec2 vm=texture2D(tV,mix(vUv,p-uD,.5)).xy;p=q-(vm+d)/${SZ};vec4 c=texture2D(tA,p);
   if(p.x<.006||p.x>.994||p.y<.004||p.y>.994)c=vec4(0.);
   float T=c.r;T-=.0105+.03*T*T*b+.026*a2*a2+.012*(1.-T)+(1.-min(uE,1.))*.012;T=max(T,0.);
   float m=texture2D(tM,vUv).r;float mn=min(min(texture2D(tM,vUv+vec2(e.x*4.5,0.)).r,texture2D(tM,vUv-vec2(e.x*4.5,0.)).r),min(texture2D(tM,vUv+vec2(0.,e.y*4.5)).r,texture2D(tM,vUv-vec2(0.,e.y*4.5)).r));
   float k1=texture2D(tN,w*.0045+vec2(uT*.0031,-uT*.0062)).r,k2=texture2D(tN,w*.011+vec2(-uT*.0043,-uT*.0121)).r,k=k1*.6+k2*.4;
   float s=m*(1.-mn)*smoothstep(.3,.56,k)+m*smoothstep(.6,.74,k)*.75;s*=uE;
   T=max(T,s*(.8+.35*k2));float sm=c.b*.972+max(0.,.1*(c.r-T))*.9;gl_FragColor=vec4(min(T,1.15),m,min(sm,1.),1.);}`),
 blur:mk({t:null,d:v2()},`uniform sampler2D t;uniform vec2 d;void main(){float s=texture2D(t,vUv).r*.2;s+=(texture2D(t,vUv+d).r+texture2D(t,vUv-d).r)*.17;s+=(texture2D(t,vUv+d*2.).r+texture2D(t,vUv-d*2.).r)*.12;s+=(texture2D(t,vUv+d*3.).r+texture2D(t,vUv-d*3.).r)*.07;s+=(texture2D(t,vUv+d*4.).r+texture2D(t,vUv-d*4.).r)*.04;gl_FragColor=vec4(s,0.,0.,1.);}`)};
 const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,FS=f=>`uniform sampler2D tA,tN;uniform vec2 uO;uniform float uT;varying vec2 vUv;
 void main(){vec2 w=vUv*${SZ}+uO;float n=texture2D(tN,w*.0105+vec2(uT*.002,-uT*.05)).r,n2=texture2D(tN,w*.027+vec2(-uT*.004,-uT*.085)).r;vec2 e=${TT};
  vec2 d=vec2(n-.5,(n2-.5)*1.6)*e*7.;vec4 c=texture2D(tA,vUv+d);float h=c.r;
  // fili di fuoco: dove la temperatura cambia in fretta la fiamma è più chiara e netta, dentro è più trasparente
  float gx=texture2D(tA,vUv+d+vec2(e.x*2.,0.)).r-texture2D(tA,vUv+d-vec2(e.x*2.,0.)).r,gy=texture2D(tA,vUv+d+vec2(0.,e.y*2.)).r-texture2D(tA,vUv+d-vec2(0.,e.y*2.)).r;float ed=clamp(length(vec2(gx,gy))*2.1,0.,1.);
  h=h-(1.-h)*(.17*n+.2*n2);h=clamp(h+ed*h*.35,0.,1.);
  float a=smoothstep(.02,.3,h);vec3 col=mix(vec3(.24,.01,.0),vec3(.8,.075,.003),smoothstep(.04,.26,h));col=mix(col,vec3(1.,.17,.008),smoothstep(.22,.55,h));col=mix(col,vec3(1.,.36,.035),smoothstep(.52,.82,h));col=mix(col,vec3(1.,.66,.2),smoothstep(.82,1.08,h));
  col*=.6+.42*h+.4*ed*h;a*=mix(.78,1.,ed);${f?'float ig=smoothstep(.1,.7,c.g);a*=mix(.62,.5*ed*ed*smoothstep(.4,.66,n),ig);col=mix(col,vec3(1.,.26,.02)*(.5+.6*h),ig);':''}
  float bd=smoothstep(0.,.05,vUv.x)*smoothstep(1.,.95,vUv.x)*smoothstep(1.,.84,vUv.y)*smoothstep(-4.,30.,w.y);a*=bd;
  float sm=${f?'0.':'c.b*(1.-a)*.4*bd'};gl_FragColor=vec4(col*a+vec3(.035,.028,.026)*sm,a*${f?'.42':'.6'}+sm);
  #include <colorspace_fragment>
 }`;
 FUO.mk=f=>new THREE.ShaderMaterial({uniforms:{tA:{value:null},tN:{value:FUO.nt},uO:{value:v2()},uT:{value:0}},vertexShader:VS,fragmentShader:FS(f),transparent:true,depthWrite:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,premultipliedAlpha:true});
 // bagliore: lo stesso fuoco molto sfocato, sommato alla scena (aura attorno al corpo e aria accesa)
 FUO.mg=k=>new THREE.ShaderMaterial({uniforms:{tG:{value:null},uK:{value:k},uY:{value:0}},vertexShader:VS,fragmentShader:`uniform sampler2D tG;uniform float uK,uY;varying vec2 vUv;void main(){float g=texture2D(tG,vUv).r;vec2 p=vUv*2.-1.;float b=smoothstep(1.,.55,abs(p.x))*smoothstep(1.,.6,abs(p.y))*smoothstep(-10.,150.,uY+vUv.y*${FUO.H.toFixed(1)}); g=(1.-exp(-g*4.6))*b;gl_FragColor=vec4(mix(vec3(1.,.1,.01),vec3(1.,.46,.12),smoothstep(.2,.95,g))*g*uK,g*min(uK,1.)*.5);
  #include <colorspace_fragment>
 }`,transparent:true,depthWrite:false,toneMapped:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,premultipliedAlpha:true});
 FUO.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),FUO.M.sim);FUO.q.frustumCulled=false;FUO.sc.add(FUO.q);FUO.ok=true}catch(e){console.warn('fiamme',e);FUO.ok=false}return FUO.ok}
function fuoMake(){const o={type:THREE.HalfFloatType,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false},rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,o),geo=new THREE.PlaneGeometry(FUO.W,FUO.H),{w,h,vw,vh,gw,gh}=FUO,m=(M,r)=>{const q=new THREE.Mesh(geo,M);q.frustumCulled=false;q.visible=false;q.castShadow=false;q.renderOrder=r;scene.add(q);return q};
 return{a:rt(w,h),b:rt(w,h),v:rt(vw,vh),v2:rt(vw,vh),p:rt(vw,vh),p2:rt(vw,vh),cu:rt(vw,vh),dv:rt(vw,vh),g1:rt(gw,gh),g2:rt(gw,gh),m:new THREE.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter}),B:m(FUO.mk(0),2),F:m(FUO.mk(1),9),G:m(FUO.mg(.6),1.9),G2:m(FUO.mg(.07),10),c:new THREE.Vector3(),c0:null,t:-1,e:0,li:null}}
const _fo=new THREE.Vector3(),_fk=new THREE.Color();
function fuoOff(S){S.e=0;S.B.visible=S.F.visible=S.G.visible=S.G2.visible=false;S.c0=null;if(S.li)S.li.intensity=0}
// e = forza della fiamma (0 = spenta: il fuoco rimasto continua a salire e si spegne da solo)
function fuoRun(c,i,e,vis){if(!FUO.ok&&(e<=0||!fuoInit()))return;let S=FUO.s[i];if(!S){if(e<=0)return;S=FUO.s[i]=fuoMake();S.li=new LProxy(0xff7a2a,0,1100,0);scene.add(S.li)}if(e<=0&&S.e<=0){if(S.B.visible)fuoOff(S);return}
 const R=c.rig,rd=renderer;let dt=S.t<0?1:Math.max(0,Math.min(3,tick-S.t));if(e>0)S.life=80;else if(dt>0&&(S.life-=dt)<=0){fuoOff(S);return}S.e=1;
 if(R.B&&R.B.hips){R.B.hips.getWorldPosition(_fo);S.c.set(_fo.x,_fo.y+165,_fo.z)}
 if(dt>0||!S.c0){const nuovo=!S.c0||Math.abs(S.c.x-S.c0.x)>260;S.t=tick;if(nuovo)S.c0=S.c.clone();const dx=S.c.x-S.c0.x,dy=S.c.y-S.c0.y,M=FUO.M;
  const o0=rd.getRenderTarget(),a0=rd.getClearAlpha(),ac0=rd.autoClear,bg=scene.background,ov=scene.overrideMaterial,sh=rd.shadowMap.autoUpdate;rd.getClearColor(_fk);rd.setClearColor(0,0);rd.autoClear=true;rd.shadowMap.autoUpdate=false;
  if(nuovo)for(const k of['a','b','v','v2','p','p2'])for(const t of[S[k]]){rd.setRenderTarget(t);rd.clear()}
  // sagoma
  const L=[];if(e>0&&vis)R.G.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.aura){o.layers.enable(6);L.push(o)}});scene.background=null;scene.overrideMaterial=FUO.white;FUO.cam.position.set(S.c.x,S.c.y,S.c.z+1200);FUO.cam.quaternion.identity();FUO.cam.updateMatrixWorld(true);rd.setRenderTarget(S.m);rd.clear();if(L.length)rd.render(scene,FUO.cam);for(const o of L)o.layers.disable(6);scene.overrideMaterial=ov;scene.background=bg;
  const go=(m,u,dst)=>{for(const k in u)m.uniforms[k].value=u[k];FUO.q.material=m;rd.setRenderTarget(dst);rd.render(FUO.sc,FUO.oc)},sw=(a,b)=>{const q=S[a];S[a]=S[b];S[b]=q};
  // l'aria e il fuoco avanzano di dt tick; il riquadro segue il lottatore, il fuoco già nato resta dov'era
  for(const m of[M.vel,M.sim])m.uniforms.uO.value.set(S.c.x-FUO.W/2,S.c.y-FUO.H/2);M.vel.uniforms.uB.value.set(Math.max(-18,Math.min(18,dx/dt)),Math.max(-14,Math.min(14,dy/dt)));
  for(let k=0;k<Math.max(1,dt);k++){const T=tick-dt+k+1;for(const m of[M.vel,M.sim])m.uniforms.uD.value.set(k?0:dx/FUO.W,k?0:dy/FUO.H);
   go(M.curl,{tV:S.v.texture},S.cu);go(M.vel,{tV:S.v.texture,tA:S.a.texture,tC:S.cu.texture,uT:T},S.v2);sw('v','v2');go(M.div,{tV:S.v.texture},S.dv);for(let j=0;j<FUO.it;j++){go(M.prs,{tP:S.p.texture,tD:S.dv.texture},S.p2);sw('p','p2')}go(M.grd,{tV:S.v.texture,tP:S.p.texture},S.v2);sw('v','v2');
   go(M.sim,{tA:S.a.texture,tV:S.v.texture,tM:S.m.texture,uT:T,uE:e},S.b);sw('a','b')}
  M.blur.uniforms.d.value.set(1.1/FUO.gw,0);go(M.blur,{t:S.a.texture},S.g1);M.blur.uniforms.d.value.set(0,1.1/FUO.gh);go(M.blur,{t:S.g1.texture},S.g2);M.blur.uniforms.d.value.set(2.6/FUO.gw,0);go(M.blur,{t:S.g2.texture},S.g1);M.blur.uniforms.d.value.set(0,2.6/FUO.gh);go(M.blur,{t:S.g1.texture},S.g2);
  S.c0.copy(S.c);rd.setRenderTarget(o0);rd.setClearColor(_fk,a0);rd.autoClear=ac0;rd.shadowMap.autoUpdate=sh}
 // luce viva del fuoco su corpo, pavimento e avversario
 const fl=.8+.13*Math.sin(tick*.47)+.1*Math.sin(tick*.83+1.3)+.07*Math.sin(tick*1.61);S.li.position.set(S.c0.x-c.f*40,S.c0.y+40,S.c0.z+150);S.li.intensity=1.7*fl*Math.min(1,e);
 // veli: bagliore e fuoco dietro al corpo, lingue che lo lambiscono e bagliore davanti; scalati perché coincidano con la sagoma vista dalla telecamera
 for(const[m,dz]of[[S.G,-70],[S.B,-46],[S.F,72],[S.G2,90]]){_fo.copy(S.c0).sub(cam3.position);const D=Math.max(200,cam3.position.z-S.c0.z),k=(D-dz)/D;m.position.copy(cam3.position).addScaledVector(_fo,k);m.scale.setScalar(k);m.quaternion.identity();m.visible=true;const u=m.material.uniforms;if(u.tG){u.tG.value=S.g2.texture;u.uY.value=S.c0.y-FUO.H/2}else{u.tA.value=S.a.texture;u.uO.value.set(S.c0.x-FUO.W/2,S.c0.y-FUO.H/2);u.uT.value=tick}}}
// prepara tutto mentre si carica l'incontro, così la prima RAGE non fa uno scatto
function fuoWarm(){if(!fuoInit()||FUO.s[0])return;for(let i=0;i<2;i++){const S=FUO.s[i]=fuoMake();S.li=new LProxy(0xff7a2a,0,1100,0);scene.add(S.li)}const o0=renderer.getRenderTarget(),S=FUO.s[0];for(const k in FUO.M){FUO.q.material=FUO.M[k];renderer.setRenderTarget(S.g1);renderer.render(FUO.sc,FUO.oc)}
 for(const m of[S.B,S.F,S.G,S.G2])m.visible=true;try{const L=[S.B,S.F,S.G,S.G2],T=new THREE.Scene();if(renderer.compileAsync){for(const m of L){const g=new THREE.Mesh(m.geometry,m.material);T.add(g)}renderer.compileAsync(T,cam3,scene).catch(()=>{})}else renderer.compile(scene,cam3)}catch(e){}for(const m of[S.B,S.F,S.G,S.G2])m.visible=false;renderer.setRenderTarget(o0)}
