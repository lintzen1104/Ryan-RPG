// ===== v287 橫向對戰背景＝當下大世界的真實景色（接在 layer_props3 後）=====
// 大世界開戰（真 3D 開著）時，從主角位置、鏡頭朝向的方向，以低角度（1.6 m、略往下看）把 W3 場景算繪一張（隱藏主角／寶可夢／NPC／名牌），
// 當作橫向對戰舞台背景，取代固定的 Blender 生態區圖（同一個地點、時間、天氣都一致；夜晚不再額外套濾鏡）。失敗或非大世界就維持原本的生態區圖。
const SVL={on:1,url:null,t:0};
function svlShot(Y){try{if(!SVL.on||!window.W3||!W3.on||!W3.R||!W3.sc||!W3.cam)return null;const x=OW.px,z=OW.py,yaw=Y!=null?Y:svlYaw(OW.px,OW.py,O3.yaw||0),fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const g=o3G(x,z),cx=x-fx*1.2,cz=z-fz*1.2,cg=Math.max(o3G(cx,cz),g);
  const cam=new THREE.PerspectiveCamera(46,1.6,.3,2600);cam.position.set(cx,cg+2.3,cz);const tg=o3G(x+fx*13,z+fz*13);cam.lookAt(x+fx*13,Math.max(Math.min(tg,g+3),g-1.4)+.6,z+fz*13);cam.updateMatrixWorld();
  const hid=[];W3.sc.children.forEach(o=>{if(!o.visible)return;let sk=0;o.traverse(q=>{if(q.isSkinnedMesh)sk=1});if(sk){o.visible=false;hid.push(o)}});
  W3.sc.traverse(o=>{if(o.isSprite&&o.visible&&o.material&&o.material.depthTest===false){o.visible=false;hid.push(o)}});
  try{if(typeof SXR!="undefined"&&SXR.act)for(const k in SXR.act){const A=SXR.act[k];const g=A&&(A.g||A.root);if(g&&g.visible){g.visible=false;hid.push(g)}}}catch(e){}// 劇情演員（含影化看板、光暈）也不入鏡
  const U=W3.U||{},sv=[];['uPl','uCm','uDw','uDk','uDf'].forEach(k=>{if(U[k])sv.push([k,U[k].value&&U[k].value.clone?U[k].value.clone():U[k].value])});try{if(U.uPl)U.uPl.value.set(x+fx*14,z+fz*14);if(U.uCm)U.uCm.value.set(cx,cz);if(U.uDw)U.uDw.value=3.2;if(U.uDk)U.uDk.value=-.05;if(U.uDf)U.uDf.value=1}catch(e){}
  SVL.shoot=1;DWS.value=1;if(DWT.value){DWT.value.set(x+fx*12,z+fz*12);DWC.value.set(cx,cz);DWW.value=3;DWK.value=1}const R=W3.R,cv=R.domElement,ow=cv.width,oh=cv.height,sz=new THREE.Vector2();R.getSize(sz);const pr=R.getPixelRatio();
  R.setPixelRatio(1);R.setSize(1024,640,false);W3.sky&&W3.sky.position.copy(cam.position);const oD=typeof DIR!="undefined"?[DIR.dof,DIR.bloom]:null;if(oD){DIR.dof=0;DIR.bloom=0}try{R.render(W3.sc,cam)}finally{if(oD){DIR.dof=oD[0];DIR.bloom=oD[1]}}const url=cv.toDataURL("image/jpeg",.86);
  R.setPixelRatio(pr);R.setSize(sz.x,sz.y,false);SVL.shoot=0;hid.forEach(o=>o.visible=true);sv.forEach(([k,v])=>{if(U[k].value&&U[k].value.copy)U[k].value.copy(v);else U[k].value=v});W3.sky&&W3.cam&&W3.sky.position.copy(W3.cam.position);
  return url}catch(e){console.warn("svl",e);return null}}
// 挑一個前方 3–16 m 沒有房子、沒有陡升地形的方向（優先目前鏡頭方向）
function svlYaw(x,z,y0){const N=OWN,g0=o3G(x,z),rc={R:Object.assign(new THREE.Raycaster(),{camera:W3.cam}),objs:[W3.bld,W3.lm3,typeof TW!='undefined'&&TW.g].concat(typeof VG!='undefined'&&VG.L?VG.L.filter(q=>Math.hypot(q.v.x-x,q.v.y-z)<45).map(q=>q.g):[]).filter(Boolean)};let best=y0,bs=1e9;for(const d of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,Math.PI]){const y=y0+d,fx=-Math.sin(y),fz=-Math.cos(y);let sc=Math.abs(d)*1.2;
  const bx=(typeof TW!='undefined'&&TW.box)?TW.box.filter(b=>b[0]<x+20&&b[2]>x-20&&b[1]<z+20&&b[3]>z-20):[];const inB=(px,pz)=>bx.some(b=>px>b[0]&&px<b[2]&&pz>b[1]&&pz<b[3]);
  for(let r=2;r<=16;r+=1.5){const px=x+fx*r,pz=z+fz*r,t=OW.T[(pz|0)*N+(px|0)];if(t==11||t==13||t==15||t==19||t==12||t==14||t==16)sc+=r<9?6:3;for(const q of [-.42,0,.42]){if(inB(px-fz*r*q,pz+fx*r*q))sc+=r<9?4:2}const dh=o3G(px,pz)-g0;if(dh>1.6)sc+=r<8?4:1.2;if(dh>4)sc+=2;if(t==3&&r<6)sc+=1.5}
  try{if(rc.objs.length){for(const q of [-.45,-.22,0,.22,.45]){const a=y+q;rc.R.set(new THREE.Vector3(x-fx*1.2,g0+2.3,z-fz*1.2),new THREE.Vector3(-Math.sin(a),-.07,-Math.cos(a)).normalize());rc.R.far=16;const h=rc.R.intersectObjects(rc.objs,true)[0];if(h)sc+=(16-h.distance)*(q?.55:.8)}}}catch(e){}
  if(sc<bs){bs=sc;best=y}}return best}
{const _s=start;start=function(k,f,meta){const inW=S=="world";let url=null;if(inW&&(k=="wild"||k=="trainer"))url=svlShot();const r=_s.apply(this,arguments);try{if(B){B.svL=url||null;if(url&&S=="battle"){const e=document.querySelector(".svS .b3d");if(e){e.style.backgroundImage=`url(${url})`;e.style.filter="blur(.5px) saturate(.96)";const n=e.nextElementSibling;if(n&&n.classList&&n.classList.contains("b3d")&&/linear-gradient/.test(n.getAttribute("style")||""))n.remove()}}}}catch(e){}return r}}
{const _b=battle;battle=function(){let h=_b.apply(this,arguments);try{if(B&&B.sv&&B.svL&&!B.cz&&h.indexOf("class=b3d")>=0){h=h.replace(/<div class=b3d style="background-image:url\([^)]*\);[^"]*"><\/div>/,`<div class=b3d style="background-image:url(${B.svL});filter:blur(.5px) saturate(.96)"></div>`).replace(/<div class=b3d style="background:linear-gradient\(rgba\(10,20,70[^"]*"><\/div>/,"")}}catch(e){}return h}}
// ===== v288 劇情在星脈鎮的站位：舊座標是舊城鎮（20 格）的位置，新城鎮中心是噴水池 → 演員都擠在池邊、鏡頭背景全是噴水池。改到廣場南緣＋南大街 =====
{if(typeof SXA!="undefined"){const C=()=>OWN/2,F=(x,y)=>sxFree(x,y);
 SXA.plaza=()=>F(C()+.5,C()+9);SXA.pcA=()=>F(C()+1.8,C()+9.8);SXA.tlA=()=>F(C()+3,C()+10.3);SXA.stage=()=>F(C()+.5,C()+8);
 SXA.crowd1=()=>F(C()-2,C()+10.4);SXA.crowd2=()=>F(C()-1,C()+11.6);SXA.beast=()=>F(C()+7.5,C()+5);SXA.gate=()=>F(C()+.5,C()+23);
 SXA.home=()=>F(C()+8,C()+12.5);SXA.plazaE=()=>F(C()+4,C()+8.6);SXA.plazaW=()=>F(C()-3,C()+8.9);SXA.plazaS=()=>F(C()+.5,C()+11.2)}}
// ===== v289 劇情（與對戰背景拍攝）時，3D 道具（斷柱、灌木、仙人掌…）與山體散石在「鏡頭→焦點」連線上整個隱藏（原本只有樹會讓開，斷柱常常擋在演員正前方）=====
const DWS={value:0},DWT={value:null},DWC={value:null},DWW={value:2.4},DWK={value:1};
function dwPatch(m){if(!m||!m.isMaterial||m.userData.dw)return;m.userData.dw=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh,r){if(o)o.call(this,sh,r);const U=W3.U;U.uDw=U.uDw||{value:1.3};if(!DWT.value){DWT.value=new THREE.Vector2();DWC.value=new THREE.Vector2()}sh.uniforms.uDS=DWS;sh.uniforms.uDwT=DWT;sh.uniforms.uDwC=DWC;sh.uniforms.uDwW=DWW;sh.uniforms.uDwK=DWK;
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vDwP;varying float vDwR;").replace("#include <begin_vertex>",`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vDwP=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vDwR=length(instanceMatrix[0].xyz);
  #else
  vDwP=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vDwR=1.;
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vDwP;varying float vDwR;uniform float uDS,uDwW,uDwK;uniform vec2 uDwT,uDwC;").replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
  if(uDS>.5){vec2 ab=uDwT-uDwC;float L=dot(ab,ab);float k=L>0.?dot(vDwP.xz-uDwC,ab)/L:0.;vec2 cp=uDwC+ab*clamp(k,0.,1.);if(k>-.05&&k<uDwK&&length(vDwP.xz-cp)<uDwW+min(vDwR,6.)*.55)discard;}`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|dw";m.needsUpdate=true}
setInterval(()=>{try{if(typeof P3!="undefined"&&P3.mt)for(const k in P3.mt)dwPatch(P3.mt[k]);if(typeof RK3!="undefined"&&RK3.mat)dwPatch(RK3.mat)}catch(e){}},2000);
(function dwL(){try{if(SVL.shoot){}else if(typeof SXR!="undefined"&&SXR.on&&DWT.value&&W3.cam){const c=SXR.cc,t=c&&c.t;DWS.value=1;const P=W3.cam.position;DWC.value.set(P.x,P.z);if(t)DWT.value.set(t.x,t.z);else DWT.value.set(OW.px,OW.py);DWW.value=2.2;DWK.value=1}else if(S=="world"&&DWT.value&&W3.on&&W3.cam){DWS.value=1;const P=W3.cam.position;DWC.value.set(P.x,P.z);DWT.value.set(OW.px,OW.py);DWW.value=.6;DWK.value=.72}else DWS.value=0}catch(e){}requestAnimationFrame(dwL)})();
// 實景背景時，雙方腳下加柔和接地陰影（原本的生態區圖自帶台座）
{const st=document.createElement("style");st.textContent=`.svS:has(.b3d[style*="data:image"]) .spr::after{content:"";position:absolute;left:14%;right:14%;bottom:-4%;height:15%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(8,12,6,.62) 0%,rgba(8,12,6,.34) 45%,rgba(10,14,8,0) 72%);pointer-events:none}`;document.head.appendChild(st)}
// ===== v297 夜晚 3D 道具（灌木、斷柱、樹樁…）不再變成純黑剪影：依夜晚程度加一點冷色自發光當月光環境光 =====
{const _l=w3Light;w3Light=function(){const r=_l.apply(this,arguments);try{if(typeof P3!="undefined"&&P3.mt){const nt=Math.min(1,Math.max(0,(OW.dk||0)/.55));for(const k in P3.mt){const m=P3.mt[k];if(m&&m.emissive){if(m.userData.e0===undefined)m.userData.e0=m.emissive.getHex();if(m.userData.e0)continue;m.emissive.setRGB(.026*nt,.034*nt,.052*nt)}}
 if(typeof RK3!="undefined"&&RK3.mat&&RK3.mat.emissive)RK3.mat.emissive.setRGB(.035*nt,.045*nt,.07*nt)}}catch(e){}return r}}
// 夜晚開戰時，3D 寶可夢也跟著實景降亮偏冷
{const st=document.createElement("style");st.textContent="body.svNt #sv3cv,body.svNt .svS .spr .im>img{filter:brightness(.72) saturate(.82) contrast(1.05)!important}";document.head.appendChild(st)}
{const _s=start;start=function(){const r=_s.apply(this,arguments);try{document.body.classList.toggle("svNt",!!(B&&B.svL&&(OW.dk||0)>.3))}catch(e){}return r}}
// ===== v298 劇情：演員不站進房子裡、鏡頭不鑽進房子／木桶／水井 =====
// 村落與城鎮的房子不是圖塊（只有 TW.box 給鏡頭用），劇情地點若落在房子範圍內，演員會整個站在牆裡；鏡頭也常被放進木桶、燈柱、牆壁裡面。
function svBoxes(x,z,R){return (typeof TW!="undefined"&&TW.box)?TW.box.filter(b=>b[0]<x+R&&b[2]>x-R&&b[1]<z+R&&b[3]>z-R):[]}
function svCircs(){const L=[];try{if(typeof TW!="undefined"&&TW.ok)L.push(...TW.col);if(typeof VG!="undefined"&&VG.ok)L.push(...VG.col);if(typeof DGW!="undefined"&&DGW.col)L.push(...DGW.col)}catch(e){}return L}
function svActOut(){if(typeof SXR=="undefined"||!SXR.act)return;const RUL=(typeof RU!="undefined"?RU:[]).filter(r=>r.x);for(const k in SXR.act){const A=SXR.act[k];if(!A||A.x==null||A.fly)continue;
  for(const r of RUL){const dx=A.x-r.x,dy=A.y-r.y,d=Math.hypot(dx,dy);if(d<7.8&&!A.bb){const u=d>.01?1/d:1;A.x=r.x+dx*u*7.8;A.y=r.y+(d>.01?dy*u:0)*7.8;if(A.g&&A.g.position){A.g.position.x=A.x;A.g.position.z=A.y;A.g.position.y=o3G(A.x,A.y)}}}// 遺跡石門周圍有斷柱與倒下的柱鼓（沒有碰撞），演員站到 7.8 m 外
for(const b of svBoxes(A.x,A.y,6)){const m=.45;if(A.x>b[0]-m&&A.x<b[2]+m&&A.y>b[1]-m&&A.y<b[3]+m){const d=[A.x-(b[0]-m),(b[2]+m)-A.x,A.y-(b[1]-m),(b[3]+m)-A.y],i=d.indexOf(Math.min(...d));
  if(i==0)A.x=b[0]-m;else if(i==1)A.x=b[2]+m;else if(i==2)A.y=b[1]-m;else A.y=b[3]+m;if(A.g&&A.g.position){A.g.position.x=A.x;A.g.position.z=A.y;A.g.position.y=o3G(A.x,A.y)}}}}}
{const _w=w3Frame;w3Frame=function(){try{if(typeof SXR!="undefined"&&SXR.on)svActOut()}catch(e){}return _w.apply(this,arguments)}}
function svCamBad(p){for(const b of svBoxes(p.x,p.z,2))if(p.x>b[0]-.35&&p.x<b[2]+.35&&p.z>b[1]-.35&&p.z<b[3]+.35&&p.y<(b[4]!=null?b[4]:o3G(p.x,p.z)+7))return 1;
 for(const q of SVC.c){const dx=p.x-q[0],dz=p.z-q[1];if(dx*dx+dz*dz<(q[2]+.3)**2&&p.y<o3G(p.x,p.z)+2.6)return 1}return 0}
const SVC={c:[],t:0};
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(!s||!s.p||!s.t)return s;const now=performance.now();if(now-SVC.t>500){SVC.t=now;SVC.c=svCircs().filter(q=>Math.abs(q[0]-s.t.x)<30&&Math.abs(q[1]-s.t.z)<30)}
  if(svCamBad(s.p)){const p0=s.p.clone();let ok=0;for(let i=1;i<=24;i++){const f=1-i/24*.85;const q=s.t.clone().lerp(p0,f);if(!svCamBad(q)){if(q.distanceTo(s.t)>1.3){s.p.copy(q);ok=1}break}}
   if(!ok){for(const up of [2.5,4.5,7]){const q=p0.clone();q.y+=up;if(!svCamBad(q)){s.p.copy(q);ok=1;break}}}}}catch(e){}return s}}
// 鏡頭→焦點之間被城鎮／村落／遺跡／地城入口等建物網格擋住：拉近到擋住處前方（每 150 ms 量一次）
const SVR={t:0,k:"",d:null,R:null};
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(!s||!s.p||!s.t||!window.THREE)return s;const now=performance.now(),key=[s.p.x,s.p.y,s.p.z,s.t.x,s.t.z].map(v=>Math.round(v*2)).join(",");
  if(key!==SVR.k||now-SVR.t>600){SVR.k=key;SVR.t=now;if(!SVR.R){SVR.R=new THREE.Raycaster()}SVR.R.camera=W3.cam;const objs=[typeof TW!="undefined"&&TW.g,W3.lm3,W3.bld,typeof DG!="undefined"&&DG.wg,typeof LMK!="undefined"&&LMK.g].concat(typeof VG!="undefined"&&VG.L?VG.L.filter(q=>Math.abs(q.v.x-s.t.x)<40&&Math.abs(q.v.y-s.t.z)<40).map(q=>q.g):[]).filter(o=>o&&o.visible!==false);
   const dir=s.p.clone().sub(s.t),L=dir.length();dir.normalize();SVR.d=null;if(L>1.5&&objs.length){const o=s.t.clone().addScaledVector(dir,.9);SVR.R.set(o,dir);SVR.R.far=L-.9;const h=SVR.R.intersectObjects(objs,true).find(h=>!(h.object.isSprite||h.object.isPoints||h.object.material&&(h.object.material.blending===THREE.AdditiveBlending||h.object.material.opacity<.5)));if(h)SVR.d=h.distance+.9}}
  if(SVR.d!=null){const dir=s.p.clone().sub(s.t),L=dir.length();const nd=Math.max(1.4,SVR.d-.35);if(nd<L){dir.multiplyScalar(nd/L);s.p.copy(s.t).add(dir);if(SVR.d<1.6)s.p.y+=1.2}}}catch(e){}return s}}
// 夜晚劇情曝光提高（雨夜＋夜色時，人物與場景整片黑，看不清表演）
const SVE={last:null,base:1};
{const _l=w3Light;w3Light=function(){const r=_l.apply(this,arguments);try{if(W3.R){const cur=W3.R.toneMappingExposure,base=(SVE.last!=null&&Math.abs(cur-SVE.last)<1e-6)?SVE.base:cur;SVE.base=base;const nt=Math.min(1,Math.max(0,(OW.dk||0)/.55)),on=typeof SXR!="undefined"&&SXR.on;const cov=(typeof WX!="undefined"&&WX.c&&WX.c.cov)||0;W3.R.toneMappingExposure=base*(on?1+.55*nt+.25*nt*cov:1);SVE.last=W3.R.toneMappingExposure}}catch(e){}return r}}
// ===== v300 山上的樹改成成群分布：45 m 以上的樹依 26 m 尺度的雜訊只留在「林塊」裡（原本每一層岩棚整排種滿，遠看像一階一階的蛋糕）=====
function mtN(x,z){const h=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};const X=Math.floor(x),Z=Math.floor(z),fx=x-X,fz=z-Z,ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz);
 return (h(X,Z)*(1-ux)+h(X+1,Z)*ux)*(1-uz)+(h(X,Z+1)*(1-ux)+h(X+1,Z+1)*ux)*uz}
function mtFilt(){try{if(!W3.PM)return;const M=new THREE.Matrix4(),P=new THREE.Vector3();for(const n in W3.PM){if(!/tree|pine|autumn|sakura|swamp|snow/.test(n))continue;const m=W3.PM[n].m;if(!m||!m.count)continue;let w=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);P.setFromMatrixPosition(M);let keep=1;if(P.y>45){const k=Math.min(1,(P.y-45)/25),nz=.62*mtN(P.x/26,P.z/26)+.38*mtN(P.x/9+7,P.z/9+3),hs=(Math.sin(P.x*12.99+P.z*78.23)*43758.5)%1;keep=nz>.42+.16*k||Math.abs(hs)<.06}
   if(keep){if(w!==i)m.setMatrixAt(w,M);w++}}if(w!==m.count){m.count=w;m.instanceMatrix.needsUpdate=true}}}catch(e){}}
if(typeof flSync=="function"){const _s=flSync;flSync=function(){mtFilt();return _s.apply(this,arguments)}}
// 實景背景緩慢推近（26 秒來回），靜態照片多一點臨場感
{const st=document.createElement("style");st.textContent=`@keyframes svlKB{0%{transform:scale(1.02) translate(0,0)}50%{transform:scale(1.07) translate(-.8%,-.5%)}100%{transform:scale(1.02) translate(0,0)}}.svS .b3d[style*="data:image"]{animation:svlKB 26s ease-in-out infinite;transform-origin:50% 60%;image-rendering:auto}`;document.head.appendChild(st)}
// ===== v303 右上小地圖改用大地圖的水彩底圖（原本是舊的像素圖塊）：大地圖畫過一次（MAPV.cv 存在）之後才換，不另外花時間產生 =====
const MMW={cv:null,src:null};
function mmwGet(){try{if(typeof MAPV=="undefined"||!MAPV.cv||!MAPV.cv._pa)return null;if(MMW.src===MAPV.cv&&MMW.cv)return MMW.cv;const c=document.createElement("canvas");c.width=c.height=OWN;const x=c.getContext("2d");x.imageSmoothingEnabled=true;x.imageSmoothingQuality="high";x.drawImage(MAPV.cv,0,0,OWN,OWN);MMW.cv=c;MMW.src=MAPV.cv;return c}catch(e){return null}}
{const _h=owHud;owHud=function(c){const w=S=="world"?mmwGet():null;if(!w)return _h.apply(this,arguments);const o=OW.mm,oe=OW.E;OW.mm=w;if(MMW.el!==oe.length||MMW.ea!==oe||MMW.ed!==oe._dry){MMW.el=oe.length;MMW.ea=oe;MMW.ed=oe._dry;MMW.ef=oe.filter(e=>{const t=OW.T[(e.y|0)*OWN+(e.x|0)];return t!=3&&t!=4})}OW.E=MMW.ef;let r;try{r=_h.apply(this,arguments)}finally{OW.mm=o;OW.E=oe}return r}}
// 世界重建後仍有約 1 成的訓練家／物件落在海上：移到 14 格內最近的可走陸地（每次載入做一次；位置不存檔）
function svDry(){if(typeof OW=="undefined"||!OW.E||OW.E._dry||!O3.hv)return;OW.E._dry=1;const N=OWN,ok=(x,y)=>{if(x<2||y<2||x>N-3||y>N-3)return 0;const t=OW.T[y*N+x];return t!=3&&t!=4&&t!=7&&!OWB(t)};let n=0;
 for(const e of OW.E){const t=OW.T[(e.y|0)*N+(e.x|0)];if(t!=3&&t!=4)continue;let done=0;for(let r=1;r<=14&&!done;r++)for(let a=0;a<24&&!done;a++){const q=a/24*6.283,X=Math.round(e.x+Math.cos(q)*r),Y=Math.round(e.y+Math.sin(q)*r);if(ok(X,Y)){e.x=X+.5;e.y=Y+.5;done=1;n++}}}
 OW.E._dryN=n}
{const _w=w3Frame;w3Frame=function(){try{svDry()}catch(e){}return _w.apply(this,arguments)}}
// ===== v304 小地圖改成以玩家為中心的局部地圖（原神式：半徑約 75 m、北方朝上、鏡頭方向扇形、附近標記）=====
// 只在水彩底圖可用時取代（蓋在原本整島縮圖上面，原本的其他標記也一起蓋掉，改畫 mapPOI 的附近標記）
const MML={t:0,P:[],R:75};
{const _h=owHud;owHud=function(c){const r=_h.apply(this,arguments);try{if(S!="world"||!window.W3||!W3.on)return r;const w=mmwGet();if(!w)return r;const now=performance.now();if(now-MML.t>2000){MML.t=now;try{MML.P=mapPOI()}catch(e){MML.P=[]}}
  const S0=96,mx=248,my=8,px=OW.px,py=OW.py,R=MML.R,k=S0/(2*R);c.save();
  c.fillStyle="rgba(10,16,34,.85)";c.beginPath();c.roundRect(mx-3,my-3,S0+6,S0+6,10);c.fill();c.beginPath();c.roundRect(mx,my,S0,S0,7);c.clip();
  c.fillStyle="#2a5f86";c.fillRect(mx,my,S0,S0);c.imageSmoothingEnabled=true;c.drawImage(w,px-R,py-R,2*R,2*R,mx,my,S0,S0);
  // 鏡頭視野扇形
  const cx=mx+S0/2,cy=my+S0/2,yw=O3.yaw||0,fa=Math.atan2(-Math.cos(yw),-Math.sin(yw));const g=c.createRadialGradient(cx,cy,2,cx,cy,34);g.addColorStop(0,"rgba(255,255,255,.38)");g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.moveTo(cx,cy);c.arc(cx,cy,34,fa-.55,fa+.55);c.closePath();c.fill();
  // 附近標記
  c.textAlign="center";c.textBaseline="middle";c.font="8px sans-serif";for(const p of MML.P){if(p.x==null)continue;const dx=(p.x-px)*k,dy=(p.y-py)*k;if(Math.abs(dx)>S0/2-4||Math.abs(dy)>S0/2-4)continue;const X=cx+dx,Y=cy+dy;c.fillStyle="rgba(10,16,34,.7)";c.beginPath();c.arc(X,Y,4.6,0,6.283);c.fill();c.fillStyle=p.c||"#fff";c.fillText(p.ic||"•",X,Y+.3)}
  // 劇情／委託目標方向（追蹤點在範圍外時畫在邊緣）
  try{const T=typeof sxTarget=="function"?sxTarget():null;if(T&&T.x!=null){let dx=(T.x-px)*k,dy=(T.y-py)*k;const m=Math.max(Math.abs(dx),Math.abs(dy)),lim=S0/2-5;if(m>lim){dx*=lim/m;dy*=lim/m}c.fillStyle="#ffd25a";c.beginPath();c.arc(cx+dx,cy+dy,3,0,6.283);c.fill()}}catch(e){}
  // 玩家箭頭
  c.translate(cx,cy);c.rotate(fa+Math.PI/2);c.fillStyle="#fff";c.strokeStyle="#1a2a4a";c.lineWidth=1.2;c.beginPath();c.moveTo(0,-5.5);c.lineTo(4,4);c.lineTo(0,2);c.lineTo(-4,4);c.closePath();c.fill();c.stroke();c.restore();
  c.save();c.strokeStyle="rgba(232,205,140,.9)";c.lineWidth=1.4;c.beginPath();c.roundRect(mx,my,S0,S0,7);c.stroke();c.fillStyle="#e8cd8c";c.font="bold 8px serif";c.textAlign="center";c.fillText("N",mx+S0/2,my+7);c.restore()}catch(e){}return r}}
// 小地圖用：目前主線追蹤目標的位置（每秒算一次）
const SXT={t:0,p:null};function sxTarget(){const n=performance.now();if(n-SXT.t<1000)return SXT.p;SXT.t=n;try{const g=typeof sxGoal=="function"?sxGoal():null;SXT.p=g&&g.at?sxAt(g.at):null}catch(e){SXT.p=null}return SXT.p}
// 水彩大地圖底圖約需 1 秒，趁玩家停在靜態畫面（☰ 選單、箱子、商店、圖鑑等頁面）時先產生，小地圖就能提早換成局部水彩地圖
setInterval(()=>{try{if(typeof MAPV=="undefined"||MAPV.cv||MMW.busy||!O3.hv)return;const st=document.querySelector(".mnp")||["box","shop","dex","bag","team","owcos","season","saga","bond"].includes(S);if(!st)return;MMW.busy=1;setTimeout(()=>{try{if(!MAPV.cv)mapBase()}catch(e){}MMW.busy=0},350)}catch(e){}},1500);
// ===== v311 地城裡開戰：背景也用當下地城實景（DG 自己的 renderer／場景，隱藏角色與敵人後拍一張）=====
function svlShotScene(R,sc,cam0){try{const cam=cam0.clone();cam.fov=46;cam.aspect=1.6;cam.updateProjectionMatrix();const hid=[];sc.traverse(o=>{if(o.isSkinnedMesh&&o.visible){o.visible=false;hid.push(o)}else if((o.isSprite)&&o.visible&&o.material&&o.material.depthTest===false){o.visible=false;hid.push(o)}});
 const cv=R.domElement,sz=new THREE.Vector2();R.getSize(sz);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(1024,640,false);R.render(sc,cam);const url=cv.toDataURL("image/jpeg",.86);R.setPixelRatio(pr);R.setSize(sz.x,sz.y,false);hid.forEach(o=>o.visible=true);return url}catch(e){console.warn("svls",e);return null}}
{const _s=start;start=function(k,f,meta){let url=null;try{if(SVL.on&&typeof DG!="undefined"&&DG.on&&DG.R&&DG.sc&&DG.cam&&(k=="wild"||k=="trainer"))url=svlShotScene(DG.R,DG.sc,DG.cam)}catch(e){}const r=_s.apply(this,arguments);
 try{if(url&&B&&!B.svL){B.svL=url;const e=document.querySelector(".svS .b3d");if(e){e.style.backgroundImage=`url(${url})`;e.style.filter="blur(.5px) saturate(.96)";const n=e.nextElementSibling;if(n&&n.classList&&n.classList.contains("b3d")&&/linear-gradient/.test(n.getAttribute("style")||""))n.remove()}document.body.classList.remove("svNt")}}catch(e){}return r}}
// 橫拿／全螢幕對戰（.svw.full 的 z-index 是 80）時，3D 寶可夢畫布（z 45）被整個舞台蓋住 → 雙方寶可夢都看不見。依舞台模式調整畫布層級。
setInterval(()=>{try{if(typeof SV3=="undefined"||!SV3.cv)return;const f=document.querySelector(".svw.full"),z=f?String((+getComputedStyle(f).zIndex||80)+1):"45";if(SV3.cv.style.zIndex!==z)SV3.cv.style.zIndex=z}catch(e){}},200);
// ===== v312 紫晶谷地面（圖塊 9）原本是飽和的塑膠紫：改成帶紫的灰岩苔色（晶簇本身仍是鮮豔的紫晶）=====
{const _t=w3TileCol;w3TileCol=function(x,y){const c=_t.apply(this,arguments);try{if(OW.T[y*OWN+x]==9&&c&&c.length>=3){const t=[132,126,140];for(let i=0;i<3;i++)c[i]=c[i]*.2+t[i]*.8}}catch(e){}return c}}
// 劇情鏡頭不要鑽進演員身體裡（雙人鏡頭兩人站很近時，鏡頭常常卡在某人的肩膀／胸口）
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(!s||!s.p||typeof SXR=="undefined"||!SXR.act)return s;for(let it=0;it<2;it++)for(const k in SXR.act){const A=SXR.act[k],g=A&&A.g;if(!g||!g.visible)continue;const h=A.h||1.7,dx=s.p.x-g.position.x,dz=s.p.z-g.position.z,d=Math.hypot(dx,dz),R=.55+h*.12;
  if(d<R&&s.p.y<g.position.y+h*1.05&&s.p.y>g.position.y-.2){const tdx=s.t.x-g.position.x,tdz=s.t.z-g.position.z;if(Math.hypot(tdx,tdz)<.3)continue;const u=d>.01?1/d:1;s.p.x=g.position.x+(d>.01?dx:R)*u*R;s.p.z=g.position.z+(d>.01?dz:0)*u*R}}}catch(e){}return s}}
// ===== v318 角色模型改用 Draco 壓縮（chars/*.glb 約減半）：所有 GLTFLoader 預設掛上共用的 DRACOLoader（未壓縮的模型照常讀取）=====
const GDP={dr:null};
function gdpDr(){if(!GDP.dr&&THREE.DRACOLoader){GDP.dr=new THREE.DRACOLoader();GDP.dr.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.6/");try{GDP.dr.preload()}catch(e){}}return GDP.dr}
function gltfDracoPatch(){try{if(typeof THREE=="undefined"||!THREE.GLTFLoader||THREE.GLTFLoader._dp)return;const O=THREE.GLTFLoader;
 class P extends O{load(u,ok,pr,no){const go=()=>{try{if(!this.dracoLoader&&gdpDr())this.setDRACOLoader(GDP.dr)}catch(e){}return O.prototype.load.call(this,u,ok,pr,no)};
   if(THREE.DRACOLoader)return go();let n=0;const w=setInterval(()=>{if(THREE.DRACOLoader||++n>150){clearInterval(w);go()}},100)}}
 P._dp=1;THREE.GLTFLoader=P}catch(e){console.warn("gdp",e)}}
{const _d=d3Lib;d3Lib=function(){return _d.apply(this,arguments).then(r=>{gltfDracoPatch();return r})}}
setInterval(gltfDracoPatch,400);
// 盡早套用（num12 等在 d3Lib 完成的第一時間就開始載入）：DRACOLoader.js 一載完就換掉 GLTFLoader
(function(){const hook=s=>{if(s&&s.tagName=="SCRIPT"&&/(DRACOLoader|GLTFLoader|SkeletonUtils)\.js/.test(s.src||""))s.addEventListener("load",gltfDracoPatch)};
 document.querySelectorAll("script").forEach(hook);const ap=Node.prototype.appendChild;Node.prototype.appendChild=function(n){hook(n);return ap.call(this,n)};gltfDracoPatch()})();
// 彩色特效貼圖集（fx2 4096×3136、fx3；解碼後共約 80 MB）改成第一次進入戰鬥類畫面、或遊玩 150 秒後才載入（原本開遊戲就載入，手機上記憶體吃緊、捲動卡頓）
{const t0=performance.now();const iv=setInterval(()=>{try{const fight=["battle","duel","a3","colossus","abyss","ruin","raid"].includes(S)||document.querySelector(".svS");if(fight||performance.now()-t0>150000){for(const o of [typeof VXB2!="undefined"&&VXB2,typeof VXB3S!="undefined"&&VXB3S])if(o&&o.img&&o.src&&!o.img.src)o.img.src=o.src;clearInterval(iv)}}catch(e){}},1000)}
// 描邊粗細：主角依鏡頭距離（1 m 內約 .4 倍、4 m 以上原值），劇情近景時 NPC 也一起變細
(function olL(){try{if(typeof N12OL!="undefined"&&window.W3&&W3.cam){let d=4;if(typeof N12!="undefined"&&N12.R&&N12.R.g)d=W3.cam.position.distanceTo(N12.R.g.position);const k=Math.max(.4,Math.min(1,(d-.6)/3.4));N12OL.value=.0075*k;N12OLK.value=(typeof SXR!="undefined"&&SXR.on)?.7:1}}catch(e){}requestAnimationFrame(olL)})();
// ===== v319 大世界點光源集中管理：原本 9 個洞口點光散在全地圖，每一個像素都要逐一計算 9 盞燈（手機 GPU 很吃力）。
// 改成場景裡固定 2 盞共用點光，每 0.5 秒移到離玩家最近的兩個光源位置（其他光源只記下位置／顏色／亮度；燈數固定，不會觸發整批著色器重新編譯）。
const PLM={L:[],S:[],t:0};
function plmStep(){try{if(!window.W3||!W3.sc||!W3.on||S!="world")return;
 if(PLM.S.length<2){for(let i=PLM.S.length;i<2;i++){const l=new THREE.PointLight(0xffffff,0,8,2);l.userData.plm=1;W3.sc.add(l);PLM.S.push(l)}}
 const rm=[];W3.sc.traverse(o=>{if(o.isPointLight&&!o.userData.plm&&!o.userData.plmKeep)rm.push(o)});
 for(const o of rm){const p=new THREE.Vector3();o.getWorldPosition(p);PLM.L.push({p,o,c:o.color.clone(),d:o.distance||8,dc:o.decay});o.parent.remove(o)}
 PLM.L=PLM.L.filter(e=>!e.o.userData.dead);const px=OW.px,pz=OW.py;const near=PLM.L.map(e=>[e,Math.hypot(e.p.x-px,e.p.z-pz)]).filter(a=>a[1]<45).sort((a,b)=>a[1]-b[1]);
 PLM.S.forEach((l,i)=>{const e=near[i]&&near[i][0];if(e){l.position.copy(e.p);l.color.copy(e.o.color);l.intensity=e.o.intensity;l.distance=e.o.distance||e.d;l.decay=e.o.decay}else l.intensity=0})}catch(e){}}
setInterval(plmStep,500);
// 進大世界的前 25 秒每幀都收編點光（在第一次算繪前就把燈數固定，避免所有材質先用 9 盞燈編譯一次、再用 2 盞重編一次）
{const _w=w3Frame;let t0=0;w3Frame=function(){try{if(!t0)t0=performance.now();if(performance.now()-t0<25000)plmStep()}catch(e){}return _w.apply(this,arguments)}}
// 雙人鏡頭：兩人站得很近時鏡頭至少離中點 2.6 m（原本會貼到 1.1 m，兩個人的身體塞滿畫面）
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(s&&s.p&&s.t&&c&&c.shot=="two"){const d=s.p.clone().sub(s.t),L=d.length();const mn=2.6;if(L>.01&&L<mn){d.multiplyScalar(mn/L);const q=s.t.clone().add(d);if(!svCamBad(q))s.p.copy(q)}}}catch(e){}return s}}
