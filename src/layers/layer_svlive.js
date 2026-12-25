// ===== v287 橫向對戰背景＝當下大世界的真實景色（接在 layer_props3 後）=====
// 大世界開戰（真 3D 開著）時，從主角位置、鏡頭朝向的方向，以低角度（1.6 m、略往下看）把 W3 場景算繪一張（隱藏主角／寶可夢／NPC／名牌），
// 當作橫向對戰舞台背景，取代固定的 Blender 生態區圖（同一個地點、時間、天氣都一致；夜晚不再額外套濾鏡）。失敗或非大世界就維持原本的生態區圖。
const SVL={on:1,url:null,t:0};
function svlShot(Y){try{if(!SVL.on||!window.W3||!W3.on||!W3.R||!W3.sc||!W3.cam)return null;const x=OW.px,z=OW.py,yaw=Y!=null?Y:svlYaw(OW.px,OW.py,O3.yaw||0),fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const g=o3G(x,z),cx=x-fx*1.2,cz=z-fz*1.2,cg=Math.max(o3G(cx,cz),g);
  const cam=new THREE.PerspectiveCamera(46,1.6,.3,2600);cam.position.set(cx,cg+2.3,cz);const tg=o3G(x+fx*13,z+fz*13);cam.lookAt(x+fx*13,Math.max(Math.min(tg,g+3),g-1.4)+.6,z+fz*13);cam.updateMatrixWorld();
  const hid=[];W3.sc.children.forEach(o=>{if(!o.visible)return;let sk=0;o.traverse(q=>{if(q.isSkinnedMesh)sk=1});if(sk){o.visible=false;hid.push(o)}});
  W3.sc.traverse(o=>{if(o.isSprite&&o.visible&&o.material&&o.material.depthTest===false){o.visible=false;hid.push(o)}});
  const U=W3.U||{},sv=[];['uPl','uCm','uDw','uDk','uDf'].forEach(k=>{if(U[k])sv.push([k,U[k].value&&U[k].value.clone?U[k].value.clone():U[k].value])});try{if(U.uPl)U.uPl.value.set(x+fx*14,z+fz*14);if(U.uCm)U.uCm.value.set(cx,cz);if(U.uDw)U.uDw.value=3.2;if(U.uDk)U.uDk.value=-.05;if(U.uDf)U.uDf.value=1}catch(e){}
  SVL.shoot=1;DWS.value=1;if(DWT.value){DWT.value.set(x+fx*12,z+fz*12);DWC.value.set(cx,cz);DWW.value=3}const R=W3.R,cv=R.domElement,ow=cv.width,oh=cv.height,sz=new THREE.Vector2();R.getSize(sz);const pr=R.getPixelRatio();
  R.setPixelRatio(1);R.setSize(1024,640,false);W3.sky&&W3.sky.position.copy(cam.position);R.render(W3.sc,cam);const url=cv.toDataURL("image/jpeg",.86);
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
const DWS={value:0},DWT={value:null},DWC={value:null},DWW={value:2.4};
function dwPatch(m){if(!m||!m.isMaterial||m.userData.dw)return;m.userData.dw=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh,r){if(o)o.call(this,sh,r);const U=W3.U;U.uDw=U.uDw||{value:1.3};if(!DWT.value){DWT.value=new THREE.Vector2();DWC.value=new THREE.Vector2()}sh.uniforms.uDS=DWS;sh.uniforms.uDwT=DWT;sh.uniforms.uDwC=DWC;sh.uniforms.uDwW=DWW;
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vDwP;varying float vDwR;").replace("#include <begin_vertex>",`#include <begin_vertex>
  #ifdef USE_INSTANCING
  vDwP=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vDwR=length(instanceMatrix[0].xyz);
  #else
  vDwP=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;vDwR=1.;
  #endif`);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vDwP;varying float vDwR;uniform float uDS,uDwW;uniform vec2 uDwT,uDwC;").replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
  if(uDS>.5){vec2 ab=uDwT-uDwC;float L=dot(ab,ab);float k=L>0.?dot(vDwP.xz-uDwC,ab)/L:0.;vec2 cp=uDwC+ab*clamp(k,0.,1.);if(k>-.05&&k<1.&&length(vDwP.xz-cp)<uDwW+min(vDwR,6.)*.55)discard;}`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|dw";m.needsUpdate=true}
setInterval(()=>{try{if(typeof P3!="undefined"&&P3.mt)for(const k in P3.mt)dwPatch(P3.mt[k]);if(typeof RK3!="undefined"&&RK3.mat)dwPatch(RK3.mat)}catch(e){}},2000);
(function dwL(){try{if(SVL.shoot){}else if(typeof SXR!="undefined"&&SXR.on&&DWT.value&&W3.cam){const c=SXR.cc,t=c&&c.t;DWS.value=1;const P=W3.cam.position;DWC.value.set(P.x,P.z);if(t)DWT.value.set(t.x,t.z);else DWT.value.set(OW.px,OW.py);DWW.value=2.2}else DWS.value=0}catch(e){}requestAnimationFrame(dwL)})();
// 實景背景時，雙方腳下加柔和接地陰影（原本的生態區圖自帶台座）
{const st=document.createElement("style");st.textContent=`.svS:has(.b3d[style*="data:image"]) .spr::after{content:"";position:absolute;left:14%;right:14%;bottom:-4%;height:15%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(8,12,6,.62) 0%,rgba(8,12,6,.34) 45%,rgba(10,14,8,0) 72%);pointer-events:none}`;document.head.appendChild(st)}
// ===== v297 夜晚 3D 道具（灌木、斷柱、樹樁…）不再變成純黑剪影：依夜晚程度加一點冷色自發光當月光環境光 =====
{const _l=w3Light;w3Light=function(){const r=_l.apply(this,arguments);try{if(typeof P3!="undefined"&&P3.mt){const nt=Math.min(1,Math.max(0,(OW.dk||0)/.55));for(const k in P3.mt){const m=P3.mt[k];if(m&&m.emissive){if(m.userData.e0===undefined)m.userData.e0=m.emissive.getHex();if(m.userData.e0)continue;m.emissive.setRGB(.05*nt,.065*nt,.1*nt)}}
 if(typeof RK3!="undefined"&&RK3.mat&&RK3.mat.emissive)RK3.mat.emissive.setRGB(.035*nt,.045*nt,.07*nt)}}catch(e){}return r}}
// 夜晚開戰時，3D 寶可夢也跟著實景降亮偏冷
{const st=document.createElement("style");st.textContent="body.svNt #sv3cv,body.svNt .svS .spr .im>img{filter:brightness(.72) saturate(.82) contrast(1.05)!important}";document.head.appendChild(st)}
{const _s=start;start=function(){const r=_s.apply(this,arguments);try{document.body.classList.toggle("svNt",!!(B&&B.svL&&(OW.dk||0)>.3))}catch(e){}return r}}
