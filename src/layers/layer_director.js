// ===== v237 G4 劇情導演系統：電影運鏡、正反打自動分鏡、景深＋調色、說話者頭部表演 =====
// 1) 鏡頭：彈簧阻尼跟隨（取代線性插值）、手持微晃、對話近景自動緩推（push-in）、可寫運鏡 move:{dolly,crane,pan,tilt,dur}
// 2) 自動分鏡：同一個雙人鏡頭講到第 2 句起，改用「過肩正反打」（聽者肩後拍說話者），每 5 句回到雙人全景
// 3) 景深（只在劇情演出中）：場景先畫到離屏緩衝（含深度），再用 16 點黃金角取樣依「離焦距離」模糊；同一道後製加 ACES 色調、微暖調、暗角、細顆粒
// 4) 表演：說話者在字幕打字期間頭部微點、微側（等效口型節奏）；主角在演出中看向說話者
const DIR={on:1,dof:1,v:{x:0,y:0,z:0},vt:{x:0,y:0,z:0},cc:null,n:0,pair:"",side:1,typ:0,spk:null};
// ---------- 1) 鏡頭 ----------
const dirEase=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
sxCamStep=function(dt){if(!SXR.ct||!SXR.cc)return;const c=SXR.ct,s=sxShot(c),el=performance.now()/1000-(SXR.orb0||0),p=s.p.clone(),t=s.t.clone();
 // 寫在劇本裡的運鏡
 if(c.move){const m=c.move,u=dirEase(Math.min(1,el/(m.dur||4))),v=p.clone().sub(t);if(m.pan)v.applyAxisAngle(new THREE.Vector3(0,1,0),m.pan*u);if(m.dolly)v.multiplyScalar(Math.max(.25,1+m.dolly*u));p.copy(t).add(v);if(m.crane)p.y+=m.crane*u;if(m.tilt)t.y+=m.tilt*u}
 // 對話鏡頭自動緩推（近景推得多、雙人推得少）
 else if(!c.orb&&(c.shot=="close"||c.shot=="over"||c.shot=="two")){const k=c.shot=="close"?.12:c.shot=="over"?.08:.06,u=dirEase(Math.min(1,el/7)),v=p.clone().sub(t);v.multiplyScalar(1-k*u);p.copy(t).add(v)}
 // 手持微晃（環繞鏡頭不晃）
 if(!c.orb&&!SXR.skip){const T=performance.now()/1000,L=p.distanceTo(t),a=Math.min(.05,.012*L);p.x+=(Math.sin(T*.73)+Math.sin(T*1.31+1.7)*.5)*a;p.y+=(Math.sin(T*.57+.4)+Math.sin(T*1.09+2.2)*.4)*a*.7;p.z+=(Math.sin(T*.61+2.9)+Math.sin(T*1.43)*.5)*a;t.x+=Math.sin(T*.47+1.1)*a*.35;t.y+=Math.sin(T*.39+.3)*a*.3}
 // 彈簧阻尼（臨界阻尼）：起步柔、到位不晃
 if(DIR.cc!==SXR.cc){DIR.cc=SXR.cc;DIR.v={x:0,y:0,z:0};DIR.vt={x:0,y:0,z:0}}
 const w=(c.sp?c.sp*1.7:4.4),d=Math.min(dt,.05),spr=(cur,tg,vel)=>{for(const ax of["x","y","z"]){const f=w*w*(tg[ax]-cur[ax])-2*w*vel[ax];vel[ax]+=f*d;cur[ax]+=vel[ax]*d}};
 spr(SXR.cc.p,p,DIR.v);spr(SXR.cc.t,t,DIR.vt)};
// ---------- 2) 自動分鏡（正反打） ----------
{const _c=sxCam;sxCam=function(c,cut){if(!DIR.auto){DIR.n=0;DIR.pair=""}return _c.apply(this,arguments)}}
{const _s=sxSay;sxSay=function(st){try{if(DIR.on&&!SXR.skip&&st&&!st.cam&&!st.close&&st.to&&st.say&&st.say!=st.to&&SXR.ct&&(SXR.ct.shot=="two"||SXR.ct._auto)){
   const a=sxPos(st.to),b=sxPos(st.say);const dd=Math.hypot(a.x-b.x,a.z-b.z);const key=[st.say,st.to].sort().join("|");
   if(dd>.6&&dd<7){if(key!=DIR.pair){DIR.pair=key;DIR.n=0}DIR.n++;
    if(DIR.n>=2&&DIR.n%5!=0){DIR.auto=1;try{sxCam({shot:"over",a:st.to,b:st.say,side:DIR.side,_auto:1,sp:3},1)}finally{DIR.auto=0}}
    else if(DIR.n>=5&&DIR.n%5==0){DIR.auto=1;try{sxCam({shot:"two",a:st.say,b:st.to,_auto:1},1)}finally{DIR.auto=0}}}}}catch(e){}
  // 打字期間（說話者頭部表演用）
  try{const L=sxTx(st.t||"").length;DIR.spk=st.say;DIR.typ=performance.now()+L*28+200}catch(e){}
  return _s.apply(this,arguments)}}
// ---------- 4) 表演 ----------
{const _a=sxActStep;sxActStep=function(dt){_a.apply(this,arguments);if(!SXR.on)return;const T=performance.now()/1000,talk=performance.now()<DIR.typ;
 for(const k in SXR.act){const A=SXR.act[k];if(!A.I||!A.I.bone||!A.I.bone.Head)continue;const hb=A.I.bone.Head,ph=(k.length*1.7)%6;
  if(talk&&k==DIR.spk){hb.rotateX(Math.sin(T*9.5+ph)*.035+Math.sin(T*4.1)*.02);hb.rotateZ(Math.sin(T*2.3+ph)*.03)}
  else{hb.rotateX(Math.sin(T*.9+ph)*.012);hb.rotateZ(Math.sin(T*.6+ph)*.015)}}}}
{if(typeof n12Step=="function"){const _n=n12Step;n12Step=function(){const r=_n.apply(this,arguments);try{if(SXR.on&&typeof N12!="undefined"&&N12.R&&N12.R.bone&&N12.R.bone.Head){const hb=N12.R.bone.Head,T=performance.now()/1000;
  if(DIR.spk&&DIR.spk!="pc"&&SXR.act[DIR.spk]){const A=SXR.act[DIR.spk];let a=Math.atan2(A.x-OW.px,A.y-OW.py)-(N12.yaw||0);a=Math.atan2(Math.sin(a),Math.cos(a));a=Math.max(-.7,Math.min(.7,a));DIR.hy=(DIR.hy||0)+(a-(DIR.hy||0))*.12;hb.rotateY(DIR.hy)}
  if(performance.now()<DIR.typ&&DIR.spk=="pc"){hb.rotateX(Math.sin(T*9.5)*.035+Math.sin(T*4.1)*.02);hb.rotateZ(Math.sin(T*2.3)*.03)}}}catch(e){}return r}}}
// ---------- 3) 景深＋調色（只在演出中） ----------
const DOF_FS=`#include <packing>
uniform sampler2D tC;uniform sampler2D tD;uniform vec2 uRes;uniform float uN,uF,uFoc,uRng,uMax,uExp,uT,uVig;varying vec2 vUv;
float dist(vec2 uv){return -perspectiveDepthToViewZ(texture2D(tD,uv).x,uN,uF);}
float coc(float z){float a=abs(z-uFoc);float k=z<uFoc?1.6:1.;return clamp((a-uRng)*k/(uFoc*.85+3.),0.,1.)*uMax;}
vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=uExp/.6;c=I*c;c=RRT(c);c=O*c;return clamp(c,0.,1.);}
vec3 toS(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
void main(){float z=dist(vUv),r=coc(z);vec3 acc=texture2D(tC,vUv).rgb;float w=1.;
 if(r>.5){for(int i=0;i<16;i++){float fi=float(i)+.5;float rr=sqrt(fi/16.)*r;float an=fi*2.39996;vec2 o=vec2(cos(an),sin(an))*rr/uRes;vec2 uv=vUv+o;float sc=coc(dist(uv));float ww=smoothstep(rr-1.5,rr,sc+.5);acc+=texture2D(tC,uv).rgb*ww;w+=ww;}}
 vec3 c=aces(acc/w);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.07);c=(c-.5)*1.05+.5;c*=vec3(1.025,1.,.97);
 vec2 q=vUv-.5;c*=1.-uVig*smoothstep(.25,.85,length(q*vec2(1.15,1.)));c=clamp(c,0.,1.);c=toS(c);
 c+=(fract(sin(dot(vUv*uRes+uT,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`;
function dofInit(R){if(DIR.q)return true;try{const sz=R.getDrawingBufferSize(new THREE.Vector2());const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{samples:R.capabilities.isWebGL2?4:0,type:THREE.HalfFloatType});
 rt.depthTexture=new THREE.DepthTexture(sz.x,sz.y);rt.depthTexture.type=THREE.UnsignedIntType;
 const U={tC:{value:rt.texture},tD:{value:rt.depthTexture},uRes:{value:new THREE.Vector2(sz.x,sz.y)},uN:{value:.1},uF:{value:1000},uFoc:{value:5},uRng:{value:1},uMax:{value:9},uExp:{value:1},uT:{value:0},uVig:{value:.32}};
 const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:DOF_FS,depthTest:false,depthWrite:false});
 const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);DIR.q={rt,U,sc,cam,m,w:sz.x,h:sz.y};return true}catch(e){DIR.dof=0;console.error("dof",e);return false}}
function dofPatch(R){if(R._dir)return;R._dir=1;DIR.q=null;const _r=R.render.bind(R);
 R.render=function(scene,cam){const use=DIR.on&&DIR.dof&&scene===W3.sc&&typeof SXR!="undefined"&&SXR.on&&SXR.cc&&!(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2)&&R.getRenderTarget()===null;
  if(!use||!dofInit(R))return _r(scene,cam);const Q=DIR.q,sz=R.getDrawingBufferSize(new THREE.Vector2());if(sz.x!=Q.w||sz.y!=Q.h){Q.rt.setSize(sz.x,sz.y);Q.U.uRes.value.set(sz.x,sz.y);Q.w=sz.x;Q.h=sz.y}
  const U=Q.U,foc=SXR.cc.p.distanceTo(SXR.cc.t),sh=SXR.ct&&SXR.ct.shot;U.uN.value=cam.near;U.uF.value=cam.far;U.uFoc.value=foc;U.uRng.value=sh=="close"||sh=="over"?.6+foc*.12:1.2+foc*.25;U.uMax.value=(sh=="close"||sh=="over"?6.5:sh=="two"?4.5:2.2)*Math.min(1.5,sz.y/900);
  U.uExp.value=R.toneMappingExposure||1;U.uT.value=(performance.now()%10000)/10;
  R.setRenderTarget(Q.rt);_r(scene,cam);R.setRenderTarget(null);const ar=R.autoClear;R.autoClear=true;_r(Q.sc,Q.cam);R.autoClear=ar}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.R)dofPatch(W3.R)}catch(e){}return _w.apply(this,arguments)}}
// ---------- 5) 對話文字逐字淡入（字出現時由透明、微上移、微模糊到清晰） ----------
{const st=document.createElement("style");st.textContent="@keyframes sxCh{0%{opacity:0;transform:translateY(.25em);filter:blur(2px)}100%{opacity:1;transform:none;filter:none}}#sxTx .ch{display:inline-block;animation:sxCh .2s ease-out both;white-space:pre}";document.head.appendChild(st);
 let busy=0;const fix=tx=>{if(busy)return;const s=tx.textContent;if(tx.children.length||!s)return;const n=Math.min(7,s.length);busy=1;try{tx.textContent="";tx.appendChild(document.createTextNode(s.slice(0,s.length-n)));for(let k=0;k<n;k++){const sp=document.createElement("span");sp.className="ch";sp.textContent=s[s.length-n+k];sp.style.animationDelay=(-(n-1-k)*28)+"ms";tx.appendChild(sp)}}finally{busy=0}};
 const hook=()=>{const tx=document.getElementById("sxTx");if(!tx||tx._dir){if(!tx)setTimeout(hook,800);return}tx._dir=1;new MutationObserver(()=>fix(tx)).observe(tx,{childList:true,characterData:true,subtree:true})};hook()}
// ===== v238 G4 第二批：轉場、開場定場鏡頭、自動手勢 =====
// 1) 轉場：場景開場的黑幕改成「光圈展開」（中心先亮、邊緣後亮）；同一場景內鏡頭跳到 30 m 外的地點 → 自動黑場切換（沒寫 cut 的也強制切，不讓鏡頭飛越地形）
// 2) 定場鏡頭：每個場景第一個鏡頭從較高、較遠處緩緩降下推近（3.8 秒）
// 3) 手勢：說話沒指定動作時依台詞自動挑（驚嘆→強調手勢、疑問→偶爾聳肩、應答→點頭）
DIR.est=0;
const dirIris=(f,d)=>{const t0=performance.now(),D=d*1000;f.style.transition="none";f.style.opacity=1;const tk=()=>{const u=Math.min(1,(performance.now()-t0)/D),e=1-Math.pow(1-u,3),r=e*125;const m=`radial-gradient(circle at 50% 52%,transparent ${r-28}%,#000 ${r}%)`;f.style.webkitMaskImage=m;f.style.maskImage=m;if(u<1)requestAnimationFrame(tk);else{f.style.opacity=0;f.style.webkitMaskImage=f.style.maskImage=""}};tk()};
{const _f=sxFade;sxFade=function(v,d){const f=document.getElementById("sxFade");try{if(f&&!SXR.skip&&v==0&&+getComputedStyle(f).opacity>.9&&f.style.background!="rgb(255, 255, 255)"){const dd=Math.max(.7,(d==null?.6:d)*1.6);dirIris(f,dd);return sxSleep(dd*1000*.7)}if(f)f.style.transitionTimingFunction="cubic-bezier(.45,0,.2,1)"}catch(e){}return _f.apply(this,arguments)}}
const dirDip=(d)=>{const f=document.getElementById("sxFade");if(!f||SXR.skip||+getComputedStyle(f).opacity>.5)return;f.style.webkitMaskImage=f.style.maskImage="";f.style.transition="none";f.style.opacity=1;void f.offsetWidth;f.style.transition=`opacity ${d||.5}s cubic-bezier(.3,0,.2,1)`;f.style.opacity=0};
{const _s=sxScene;sxScene=function(){DIR.est=1;return _s.apply(this,arguments)}}
{const _c=sxCam;sxCam=function(c,cut){const had=SXR.cc,t0=had?had.t.clone():null;let far=0;
  try{if(t0&&c&&!SXR.skip){const s=sxShot0(Object.assign({},c),0);far=s.t.distanceTo(t0)>30}}catch(e){}
  const r=_c.call(this,c,cut||far);
  try{if(far)dirDip(.55);const C=SXR.ct;
   if(DIR.est&&!SXR.skip&&C&&!C.move&&C.shot!="close"&&C.shot!="over"&&(!had||cut||far)){const s=sxShot(C),v=s.p.clone().sub(s.t);C._est=performance.now()/1000;SXR.cc.p.copy(s.t).add(v.multiplyScalar(1.4));SXR.cc.p.y+=3.5;DIR.cc=null}
   DIR.est=0}catch(e){}return r}}
{const _st=sxCamStep;sxCamStep=function(dt){const C=SXR.ct;if(C&&C._est){const u=dirEase(Math.min(1,(performance.now()/1000-C._est)/3.8));if(u>=1)C._est=0;else{const _sh=sxShot;sxShot=function(c){const s=_sh(c);const v=s.p.clone().sub(s.t);s.p.copy(s.t).add(v.multiplyScalar(1+.4*(1-u)));s.p.y+=3.5*(1-u);return s};try{return _st.call(this,dt)}finally{sxShot=_sh}}}return _st.call(this,dt)}}
// ---------- 手勢 ----------
{const _s=sxSay;sxSay=function(st){let pick=null;try{const w=st&&st.say,A=w&&w!="pc"&&SXR.act[w];if(A&&A.I&&!st.anim&&!SXR.skip&&A.I.cur=="Idle"){const t=sxTx(st.t||""),has=n=>A.I.R&&A.I.R.clip&&A.I.R.clip[n];
   if(/^(嗯|好|是的|是啊|對|沒錯|知道了|明白)/.test(t)&&has("Nod")&&Math.random()<.7)pick="Nod";
   else if(/[！!]/.test(t)&&has("Talk2")&&Math.random()<.5)pick="Talk2";
   else if(/[？?]…?$/.test(t)&&has("Shrug")&&Math.random()<.18)pick="Shrug";
   if(pick)st=Object.assign({},st,{anim:pick})}}catch(e){}
  const p=_s.call(this,st);if(pick=="Talk2")p.then(()=>{try{const A=SXR.act[st.say];if(A&&A.I&&A.I.cur=="Talk2")crPlay(A.I,"Idle",.4)}catch(e){}});return p}}
// ===== v243 G4 第三批：演出打光、強調推鏡、空氣浮塵 =====
// 1) 打光：演出中角色邊緣光強度 .12→.32、臉部補光 +.06（共用 CRIM 均勻變數，主角與所有角色模型都套用），
//    邊緣光顏色依時段：白天暖白、黃昏金橘、夜晚冷藍；離開演出 0.8 秒回到平常
// 2) 強調推鏡：台詞含「！」或 roar 風格 → 鏡頭 0.35 秒快速前推 7%（roar 再加輕微震動）後緩回
// 3) 浮塵：演出中鏡頭焦點附近 140 顆緩慢飄動的光塵（受光時發亮，夜晚變成微弱螢光）
DIR.kick=0;
{const _s=sxSay;sxSay=function(st){try{if(st&&!SXR.skip){const t=sxTx(st.t||"");if(/[！!]/.test(t)||st.style=="roar"){DIR.kick=performance.now()/1000;DIR.kr=st.style=="roar"?1:0}}}catch(e){}return _s.apply(this,arguments)}}
{const _st=sxCamStep;sxCamStep=function(dt){const k0=DIR.kick;if(k0){const u=performance.now()/1000-k0;if(u>1.6)DIR.kick=0;else{const f=u<.35?Math.sin(u/.35*Math.PI/2):Math.max(0,1-(u-.35)/1.25);const amt=.07*f;const _sh=sxShot;sxShot=function(c){const s=_sh(c);const v=s.p.clone().sub(s.t);s.p.copy(s.t).add(v.multiplyScalar(1-amt));if(DIR.kr&&u<.5){const a=.05*(1-u/.5);s.p.x+=(Math.random()-.5)*a;s.p.y+=(Math.random()-.5)*a}return s};try{return _st.call(this,dt)}finally{sxShot=_sh}}}return _st.call(this,dt)}}
function dirLightStep(dt){if(typeof CRIM=="undefined")return;const on=typeof SXR!="undefined"&&SXR.on?1:0;DIR.lk=(DIR.lk||0)+(on-(DIR.lk||0))*Math.min(1,dt*(on?2.5:1.3));const k=DIR.lk;
 CRIM.uRimK.value=.12+.2*k;CRIM.uKeyK.value=.06*k;
 const dk=typeof OW!="undefined"?(OW.dk||0):0;let c=[1,.93,.82];if(dk>.35)c=[.62,.76,1];else if(dk>.12)c=[1,.72,.45];
 const C=CRIM.uRimC.value;for(let i=0;i<3;i++)C[i]+=(((1-k)*[.85,.9,1][i]+k*c[i])-C[i])*Math.min(1,dt*3)}
function dirDust(dt){if(!window.W3||!W3.sc||!window.THREE)return;const on=typeof SXR!="undefined"&&SXR.on&&SXR.cc&&SXR.ct&&SXR.ct.shot!="sky"&&SXR.cc.p.distanceTo(SXR.cc.t)<22;if(!DIR.du){if(!on)return;const n=140,P=new Float32Array(n*3),S=new Float32Array(n);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*14;P[i*3+1]=Math.random()*5;P[i*3+2]=(Math.random()-.5)*14;S[i]=Math.random()}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("aS",new THREE.BufferAttribute(S,1));
  const m=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0},uC:{value:new THREE.Color(1,.92,.75)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
   vertexShader:"attribute float aS;uniform float uT;varying float vA;void main(){vec3 p=position;p.y+=mod(uT*.12*(0.5+aS)+aS*5.,5.);p.x+=sin(uT*.4+aS*20.)*.4;p.z+=cos(uT*.33+aS*13.)*.4;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(5.,(0.6+aS*1.2)*(70./-mv.z));vA=.35+.65*sin(uT*1.3+aS*40.)*.5+.3;}",
   fragmentShader:"uniform float uA;uniform vec3 uC;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float d=dot(q,q);if(d>.25)discard;gl_FragColor=vec4(uC*(1.-d*4.)*vA*uA,1.);}"});
  const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=5;W3.sc.add(pt);DIR.du=pt}
 const pt=DIR.du,U=pt.material.uniforms;U.uT.value+=dt;U.uA.value+=((on?.4:0)-U.uA.value)*Math.min(1,dt*2);pt.visible=U.uA.value>.01;if(on){const t=SXR.cc.t;pt.position.set(t.x,t.y-1.2,t.z)}
 const dk=typeof OW!="undefined"?(OW.dk||0):0;U.uC.value.setRGB(dk>.35?.55:1,dk>.35?.85:.9,dk>.35?.75:.72)}
{let lt=0;const loop=()=>{const t=performance.now()/1000,dt=Math.min(.05,t-(lt||t));lt=t;try{dirLightStep(dt);dirDust(dt)}catch(e){}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
// ===== v244 全時泛光（Bloom）＋統一色調：大世界平時也走後製（畫質最高級才開，手機自動降級時關閉）=====
// 流程：場景→半浮點離屏緩衝（含深度）→ 1/4 解析度亮部擷取（柔膝門檻）→ 水平／垂直 9 點高斯模糊 → 合成：
//       景深（只在演出中）＋泛光＋ACES 色調＋微暖＋暗角（平時較淡）＋細顆粒（只在演出中）→ sRGB
const DOF_FS2=DOF_FS.replace("uniform float uN,uF,uFoc,uRng,uMax,uExp,uT,uVig;","uniform float uN,uF,uFoc,uRng,uMax,uExp,uT,uVig,uBl,uGr;uniform sampler2D tB;")
 .replace("vec3 c=aces(acc/w);","vec3 c=clamp(acc/w,0.,1.)+min(max(texture2D(tB,vUv).rgb,vec3(0.)),vec3(4.))*uBl;c=c/(1.+max(c-1.,0.)*.5);")
 .replace("*.018;gl_FragColor","*.018*uGr;gl_FragColor");
const BL_VS="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const BL_BRIGHT="uniform sampler2D tC;uniform vec2 uTx;uniform float uExp,uTh;varying vec2 vUv;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*uTx;c+=min(max(texture2D(tC,vUv+o).rgb,vec3(0.)),vec3(32.));}c*=.25*uExp;float l=max(c.r,max(c.g,c.b));float k=clamp((l-uTh)/(l+.0001),0.,1.);k=k*k*(3.-2.*k);gl_FragColor=vec4(c*k,1.);}";
const BL_BLUR="uniform sampler2D tC;uniform vec2 uD;varying vec2 vUv;void main(){float w[5];w[0]=.227;w[1]=.195;w[2]=.122;w[3]=.054;w[4]=.016;vec3 c=texture2D(tC,vUv).rgb*w[0];for(int i=1;i<5;i++){c+=texture2D(tC,vUv+uD*float(i)).rgb*w[i];c+=texture2D(tC,vUv-uD*float(i)).rgb*w[i];}gl_FragColor=vec4(c,1.);}";
function dofInit(R){if(DIR.q)return true;try{const sz=R.getDrawingBufferSize(new THREE.Vector2());const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{samples:R.capabilities.isWebGL2?4:0,type:THREE.HalfFloatType});
 rt.depthTexture=new THREE.DepthTexture(sz.x,sz.y);rt.depthTexture.type=THREE.UnsignedIntType;
 const bw=Math.max(1,sz.x>>2),bh=Math.max(1,sz.y>>2),mk=()=>new THREE.WebGLRenderTarget(bw,bh,{type:THREE.HalfFloatType,depthBuffer:false});const rA=mk(),rB=mk();
 const U={tC:{value:rt.texture},tD:{value:rt.depthTexture},tB:{value:rA.texture},uRes:{value:new THREE.Vector2(sz.x,sz.y)},uN:{value:.1},uF:{value:1000},uFoc:{value:5},uRng:{value:1},uMax:{value:9},uExp:{value:1},uT:{value:0},uVig:{value:.32},uBl:{value:0},uGr:{value:1}};
 const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:BL_VS,fragmentShader:DOF_FS2,depthTest:false,depthWrite:false});
 const mB=new THREE.ShaderMaterial({uniforms:{tC:{value:rt.texture},uTx:{value:new THREE.Vector2(1/sz.x,1/sz.y)},uExp:{value:1},uTh:{value:1.05}},vertexShader:BL_VS,fragmentShader:BL_BRIGHT,depthTest:false,depthWrite:false});
 const mH=new THREE.ShaderMaterial({uniforms:{tC:{value:rA.texture},uD:{value:new THREE.Vector2(1.6/bw,0)}},vertexShader:BL_VS,fragmentShader:BL_BLUR,depthTest:false,depthWrite:false});
 const mV=new THREE.ShaderMaterial({uniforms:{tC:{value:rB.texture},uD:{value:new THREE.Vector2(0,1.6/bh)}},vertexShader:BL_VS,fragmentShader:BL_BLUR,depthTest:false,depthWrite:false});
 const sc=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q);
 DIR.q={rt,U,sc,cam,m,q,mB,mH,mV,rA,rB,w:sz.x,h:sz.y};return true}catch(e){DIR.dof=0;DIR.bloom=0;console.error("dof",e);return false}}
DIR.bloom=1;
function dirBloomOk(){if(!DIR.bloom)return false;try{if(G.ow&&G.ow.cam&&G.ow.cam.bl===0)return false}catch(e){}const lv=typeof PF!="undefined"&&PF.q?PF.q.lv||0:0;return lv==0}
function dofPatch(R){if(R._dir2)return;R._dir2=1;R._dir=1;DIR.q=null;const _r=R._rr||(R._rr=R.render.bind(R));
 R.render=function(scene,cam){const cut=DIR.on&&DIR.dof&&typeof SXR!="undefined"&&SXR.on&&SXR.cc&&!(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2);
  const use=scene===W3.sc&&R.getRenderTarget()===null&&(cut||dirBloomOk());
  if(!use||!dofInit(R))return _r(scene,cam);const Q=DIR.q,sz=R.getDrawingBufferSize(new THREE.Vector2());
  if(sz.x!=Q.w||sz.y!=Q.h){Q.rt.setSize(sz.x,sz.y);const bw=Math.max(1,sz.x>>2),bh=Math.max(1,sz.y>>2);Q.rA.setSize(bw,bh);Q.rB.setSize(bw,bh);Q.U.uRes.value.set(sz.x,sz.y);Q.mB.uniforms.uTx.value.set(1/sz.x,1/sz.y);Q.mH.uniforms.uD.value.set(1.6/bw,0);Q.mV.uniforms.uD.value.set(0,1.6/bh);Q.w=sz.x;Q.h=sz.y}
  const U=Q.U,ex=R.toneMappingExposure||1;U.uN.value=cam.near;U.uF.value=cam.far;U.uExp.value=ex;U.uT.value=(performance.now()%10000)/10;
  if(cut){const foc=SXR.cc.p.distanceTo(SXR.cc.t),sh=SXR.ct&&SXR.ct.shot;U.uFoc.value=foc;U.uRng.value=sh=="close"||sh=="over"?.6+foc*.12:1.2+foc*.25;U.uMax.value=(sh=="close"||sh=="over"?6.5:sh=="two"?4.5:2.2)*Math.min(1.5,sz.y/900);U.uVig.value=.32;U.uGr.value=1}
  else{U.uMax.value=0;U.uVig.value=.16;U.uGr.value=0}
  const bl=dirBloomOk();const dk=typeof OW!="undefined"?(OW.dk||0):0;U.uBl.value=bl?(.45+.45*Math.min(1,dk*1.6))*(DIR.blMul??1):0;
  R.setRenderTarget(Q.rt);_r(scene,cam);
  const ar=R.autoClear;R.autoClear=true;
  if(bl){Q.mB.uniforms.uExp.value=1;Q.mB.uniforms.uTh.value=dk>.35?.55:.78;Q.q.material=Q.mB;R.setRenderTarget(Q.rA);_r(Q.sc,Q.cam);Q.q.material=Q.mH;R.setRenderTarget(Q.rB);_r(Q.sc,Q.cam);Q.q.material=Q.mV;R.setRenderTarget(Q.rA);_r(Q.sc,Q.cam)}
  Q.q.material=Q.m;R.setRenderTarget(null);_r(Q.sc,Q.cam);R.autoClear=ar}}
// ===== v245：旁白與章節標題時鏡頭緩慢漂移（沒寫運鏡的地方自動補上，像電影的空鏡） =====
function dirDrift(k){try{if(SXR.skip||!SXR.ct||SXR.ct.move||SXR.ct.orb)return;const C=SXR.ct;const sg=Math.random()<.5?-1:1;
 C.move=k=="title"?{crane:1.6,dolly:.1,tilt:.8,dur:6}:{pan:.16*sg,dolly:-.05,crane:.3,dur:8};SXR.orb0=performance.now()/1000;C._est=0}catch(e){}}
{const _n=sxNarr;sxNarr=function(){dirDrift("narr");return _n.apply(this,arguments)}}
{const _t=sxTitle;sxTitle=function(){dirDrift("title");return _t.apply(this,arguments)}}
// ===== v246 修正：泛光後製的色彩一致性 =====
// 自訂 ShaderMaterial（天空、水面、瀑布、光柱…）沒有色調映射／sRGB 輸出，畫到螢幕時寫的是「顯示值」；
// 走後製時合成步驟會再做一次 ACES＋sRGB → 天空、水面發白變灰。做法：這類材質在離屏階段（uRawRT=1）
// 把輸出反推回「線性 HDR 值」（sRGB→線性、ACES 反函數、除以曝光），合成後就和直接畫到螢幕一樣。
const RAWU={uRawRT:{value:0},uRawExp:{value:1}};
const RAW_FN=`uniform float uRawRT,uRawExp;
vec3 rawDec(vec3 d){d=clamp(d,0.,1.);return mix(d/12.92,pow((d+.055)/1.055,vec3(2.4)),step(.04045,d));}
`;
function rawPatch(m){if(!m||m.userData._raw||!m.isShaderMaterial||m.isRawShaderMaterial)return;const fs=m.fragmentShader||"";if(/encodings_fragment|linearToOutputTexel/.test(fs))return;
 m.userData._raw=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;m.onBeforeCompile=function(s){o&&o.call(this,s);Object.assign(s.uniforms,RAWU);
  const f=s.fragmentShader;const i=f.lastIndexOf("}");if(i<0)return;s.fragmentShader=RAW_FN+f.slice(0,i)+"\nif(uRawRT>.5)gl_FragColor.rgb=rawDec(gl_FragColor.rgb);\n"+f.slice(i)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|raw";m.needsUpdate=true}
function rawScan(){if(!window.W3||!W3.sc)return;W3.sc.traverse(o=>{const ms=o.material;if(!ms)return;if(Array.isArray(ms))ms.forEach(rawPatch);else rawPatch(ms)})}
setInterval(()=>{try{if(DIR.q)rawScan()}catch(e){}},2000);
{const _p=dofPatch;dofPatch=function(R){const first=!R._raw2;_p.apply(this,arguments);if(!first)return;R._raw2=1;const _r=R.render;
 R.render=function(scene,cam){if(scene===W3.sc&&DIR.q&&R.getRenderTarget()===null){try{rawScan()}catch(e){}}
  // 只在畫到離屏緩衝時打開反推：包裝 setRenderTarget
  return _r.apply(this,arguments)};
 const _s=R.setRenderTarget.bind(R);R.setRenderTarget=function(t){const off=!!(DIR.q&&t===DIR.q.rt);
  // three r147 在離屏緩衝也會套 ACES（r153 才改）→ 緩衝內已是「色調映射後的線性值」，合成只做 sRGB，不再套 ACES。
  RAWU.uRawRT.value=off?1:0;RAWU.uRawExp.value=R.toneMappingExposure||1;return _s.apply(this,arguments)}}}
