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
  const U=Q.U,foc=SXR.cc.p.distanceTo(SXR.cc.t),sh=SXR.ct&&SXR.ct.shot;U.uN.value=cam.near;U.uF.value=cam.far;U.uFoc.value=foc;U.uRng.value=sh=="close"||sh=="over"?.6+foc*.12:1.2+foc*.25;U.uMax.value=(sh=="close"||sh=="over"?10:sh=="two"?7:3.5)*Math.min(1.5,sz.y/900);
  U.uExp.value=R.toneMappingExposure||1;U.uT.value=(performance.now()%10000)/10;
  R.setRenderTarget(Q.rt);_r(scene,cam);R.setRenderTarget(null);const ar=R.autoClear;R.autoClear=true;_r(Q.sc,Q.cam);R.autoClear=ar}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.R)dofPatch(W3.R)}catch(e){}return _w.apply(this,arguments)}}
// ---------- 5) 對話文字逐字淡入（字出現時由透明、微上移、微模糊到清晰） ----------
{const st=document.createElement("style");st.textContent="@keyframes sxCh{0%{opacity:0;transform:translateY(.25em);filter:blur(2px)}100%{opacity:1;transform:none;filter:none}}#sxTx .ch{display:inline-block;animation:sxCh .2s ease-out both;white-space:pre}";document.head.appendChild(st);
 let busy=0;const fix=tx=>{if(busy)return;const s=tx.textContent;if(tx.children.length||!s)return;const n=Math.min(7,s.length);busy=1;try{tx.textContent="";tx.appendChild(document.createTextNode(s.slice(0,s.length-n)));for(let k=0;k<n;k++){const sp=document.createElement("span");sp.className="ch";sp.textContent=s[s.length-n+k];sp.style.animationDelay=(-(n-1-k)*28)+"ms";tx.appendChild(sp)}}finally{busy=0}};
 const hook=()=>{const tx=document.getElementById("sxTx");if(!tx||tx._dir){if(!tx)setTimeout(hook,800);return}tx._dir=1;new MutationObserver(()=>fix(tx)).observe(tx,{childList:true,characterData:true,subtree:true})};hook()}
