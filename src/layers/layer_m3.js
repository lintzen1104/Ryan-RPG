// ===== Blender 3D 渲染的寶可夢圖（m3/<id>.webp 正面、<id>b 背面、s 前綴＝色違）：取代官方圖與像素圖 =====
// 資料：layer_m3data.js 的 M3IDS（有渲染圖）／M3SH（有色違 3D 模型）。沒有的寶可夢沿用原本的官方圖／像素圖。
const M3B=location.pathname.replace(/[^/]*$/,"")+"m3/";
function m3u(id,s,back){id=+id;return(typeof M3IDS!="undefined"&&M3IDS.has(id))?M3B+(s?"s":"")+id+(back?"b":"")+".webp":null}
// 大世界／競技場／魔王對決用的 Image 快取
{const _o=owIm;owIm=function(id,s,fm){fm=fm||0;const u=!fm&&m3u(id,s);if(!u)return _o.apply(this,arguments);const k="m3_"+id+"_"+(s?1:0);if(!OWIM[k]){const im=new Image();im.onerror=()=>{im.onerror=()=>ie(im,id,0,s);ie(im,id,0,s)};im.src=u;OWIM[k]=im}return OWIM[k]}}
// 橫向對戰：3D 渲染圖（正面／背面），失敗再退回 Showdown 動圖 → 像素圖
function svM3Fail(e,id,back,s){e.onerror=null;e.classList.remove("m3");e.classList.add("gif","px");e.parentNode&&e.parentNode.parentNode&&e.parentNode.parentNode.classList.add("pxm");e.onerror=()=>svGifFail(e,id,back,s);e.src=SDG+(back?"back/":"")+(s?"shiny/":"")+id+".gif"}
{const _s=svSprite;svSprite=function(m,cls,pos,fx,back){const u=!m.fm&&m3u(m.id,m.s,back);if(!u)return _s.apply(this,arguments);
  return`<div class="spr ${cls} m3s" style="${pos}"><div class=im><img class=m3 src="${u}" onerror="svM3Fail(this,${m.id},${back?1:0},${m.s?1:0})">${fx&&fx.mv?`<div class=fxw>${mfx(fx)}</div>`:""}</div></div>`}}
{const st=document.createElement("style");st.textContent=`
.svS .spr.m3s .im img.m3{image-rendering:auto!important;object-fit:contain;object-position:50% 100%;transform-origin:50% 100%;animation:m3Br 2.6s ease-in-out infinite;filter:drop-shadow(0 6px 6px rgba(0,0,0,.35))}
.svS .spr.m3s.me .im img.m3{animation-duration:3.1s}
@keyframes m3Br{50%{transform:scale(1.012,1.035)}}
img.m3card{image-rendering:auto}`;document.head.appendChild(st)}
// ===== 箱子裡的「🧊 3D」：360° 檢視寶可夢 3D 模型（拖曳旋轉、雙指／滾輪縮放、播放動作） =====
function m3View(u){const m=G.mons[u];if(!m)return;const ov=document.createElement("div");ov.id="m3V";ov.innerHTML=`<canvas></canvas><div class=hd><b>${nm(m)}</b>　Lv${m.L}${m.s?" ✨":""}<br><small>${ty(m.id).map(t=>TCN[t]).join(" · ")}</small></div><div class=an></div><button class=x>✕</button><div class=ld>載入 3D 模型中…</div>`;document.body.appendChild(ov);
 const close=()=>{V.run=0;try{V.R&&V.R.dispose();V.R&&V.R.forceContextLoss()}catch(e){}ov.remove()};ov.querySelector(".x").onclick=close;const V={run:1,yaw:.5,pit:.18,dist:4.2};
 d3Lib().then(()=>d3Model(m.id,!!m.s)).then(g=>{if(!V.run)return;const cv=ov.querySelector("canvas"),R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});V.R=R;R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.05,100);sc.add(new THREE.HemisphereLight(0xdfe8ff,0x40302a,1.2));const key=new THREE.DirectionalLight(0xfff0dd,2.2);key.position.set(3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);sc.add(key);const rim=new THREE.DirectionalLight(0x9ab8ff,1.6);rim.position.set(-4,3,-4);sc.add(rim);
  const o=(THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true));o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false}});const Af={};V.h=d3Fit(Af,o,g.animations,1.6,1);sc.add(o);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1.6,48),new THREE.ShadowMaterial({opacity:.35}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
  const ring=new THREE.Mesh(new THREE.RingGeometry(1.0,1.04,64),new THREE.MeshBasicMaterial({color:TC[ty(m.id)[0]]||"#fff",transparent:true,opacity:.6}));ring.rotation.x=-Math.PI/2;ring.position.y=.005;sc.add(ring);
  let mix=Af.mix,cur=Af.cur||null;if(mix&&Af.cl){const cl=Af.cl,an=ov.querySelector(".an"),names={idle:"待機",run:"奔跑",atk:"攻擊",ratk:"遠程",dmg:"受傷",down:"倒下"};const play=c=>{const a=mix.clipAction(c);if(cur&&cur!==a)cur.fadeOut(.2);a.reset().fadeIn(.2).play();cur=a};
   Object.keys(names).forEach(k=>{if(cl[k]){const b=document.createElement("button");b.textContent=names[k];b.onclick=()=>play(cl[k]);an.appendChild(b)}})}
  ov.querySelector(".ld").remove();let last=performance.now();const P={};
  cv.addEventListener("pointerdown",e=>{P[e.pointerId]=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener("pointermove",e=>{const q=P[e.pointerId];if(!q)return;const ks=Object.keys(P);if(ks.length==1){V.yaw-=(e.clientX-q[0])*.01;V.pit=Math.max(-.2,Math.min(1.1,V.pit+(e.clientY-q[1])*.006))}else if(ks.length==2){const o2=P[ks.find(k=>k!=e.pointerId)],d0=Math.hypot(q[0]-o2[0],q[1]-o2[1]),d1=Math.hypot(e.clientX-o2[0],e.clientY-o2[1]);V.dist=Math.max(1.4,Math.min(7,V.dist*d0/Math.max(1,d1)))}P[e.pointerId]=[e.clientX,e.clientY]});
  const up=e=>{delete P[e.pointerId]};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);cv.addEventListener("wheel",e=>{V.dist=Math.max(1.4,Math.min(7,V.dist*(1+e.deltaY*.001)));e.preventDefault()},{passive:false});
  const loop=now=>{if(!V.run)return;const dt=Math.min(.05,(now-last)/1000);last=now;const w=cv.clientWidth,h=cv.clientHeight;if(V.w!=w||V.h2!=h){V.w=w;V.h2=h;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
   if(!Object.keys(P).length)V.yaw+=dt*.25;const ty2=V.h*.5;cam.position.set(Math.sin(V.yaw)*Math.cos(V.pit)*V.dist,ty2+Math.sin(V.pit)*V.dist,Math.cos(V.yaw)*Math.cos(V.pit)*V.dist);cam.lookAt(0,ty2,0);if(mix)mix.update(dt);R.render(sc,cam);requestAnimationFrame(loop)};requestAnimationFrame(loop)})
 .catch(e=>{console.error("m3View",e&&e.stack||e);const l=ov.querySelector(".ld");if(l)l.textContent="這隻寶可夢的 3D 模型載入失敗（需要網路）"})}
{const st=document.createElement("style");st.textContent=`
#m3V{position:fixed;inset:0;z-index:9200;background:radial-gradient(ellipse at 50% 60%,#3a4466,#101424 70%);color:#fff;touch-action:none}
#m3V canvas{position:absolute;inset:0;width:100%;height:100%}
#m3V .hd{position:absolute;left:16px;top:max(14px,env(safe-area-inset-top));font-size:18px;text-shadow:0 2px 4px #000}#m3V .hd small{opacity:.8;font-size:12px}
#m3V .x{position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));margin:0;padding:8px 14px;border-radius:10px;background:#0008;color:#fff;border:1px solid #fff5}
#m3V .an{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 10px}
#m3V .an button{margin:0;padding:8px 14px;border-radius:20px;background:rgba(20,24,40,.8);color:#fff;border:1px solid rgba(255,255,255,.35)}
#m3V .ld{position:absolute;left:0;right:0;top:48%;text-align:center;opacity:.85}`;document.head.appendChild(st)}
{const _b=box;box=function(){const h=_b.apply(this,arguments);try{return h.replace(/(<button[^>]*skOpen\((\d+),'iv'\)[^>]*>[^<]*<\/button>)/g,(a,b,u)=>{const m=G.mons[u];return m&&typeof d3HasM=="function"&&d3HasM(m.id)&&!m.fm?b+`<button class=alt onclick="m3View(${u})">🧊 3D</button>`:b})}catch(e){return h}}}
// ===== 神域巨像：改用去背主圖 col/<k>_c.webp（使用者第二批設定圖；輪迴神鳥沿用羽化版） =====
try{CZ.forEach(z=>{z.img=CZ_BASE+z.k+"_c.webp";const f=FM[z.fm-1];if(f&&f.cz==z.k)f.img=z.img})}catch(e){}
{const st=document.createElement("style");st.textContent=`
.czIntro .czart{-webkit-mask-image:none!important;mask-image:none!important;background-size:contain!important;background-position:center bottom!important;filter:drop-shadow(0 0 24px var(--czc,#a8f)) drop-shadow(0 10px 18px rgba(0,0,0,.6))}
.svS.cz .spr:not(.me) img{-webkit-mask-image:none!important;mask-image:none!important;object-fit:contain!important}`;document.head.appendChild(st)}
