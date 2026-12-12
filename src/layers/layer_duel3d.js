// ===== 魔王對決 3D 化（PokéBorne 風）：three.js 即時場景 =====
// Blender 烘焙的哥德教堂競技場（duel3d/arena_<th>.glb＋光照貼圖）＋ Pokémon 3D 模型（assets-main / Pokemon-3D-api）
// 遊戲邏輯沿用 layer_duel.js（世界座標 x 右、y 前、z 上；three.js 對應 (x, z, -y)），這裡只負責畫面、鏡頭、特效與操作方向。
const D3B=location.pathname.replace(/[^/]*$/,"")+"duel3d/",D3CDN="https://cdn.jsdelivr.net/npm/three@0.147.0/",
 D3MU=["https://cdn.jsdelivr.net/gh/Pokemon-3D-api/assets@main/models/opt/","https://raw.githubusercontent.com/Pokemon-3D-api/assets/main/models/opt/"];
let D3=null;const D3L={p:null,ok:0,bad:0};
function d3Lib(){if(D3L.p)return D3L.p;const fs=["build/three.min.js","examples/js/loaders/GLTFLoader.js","examples/js/loaders/DRACOLoader.js","examples/js/utils/SkeletonUtils.js","examples/js/shaders/CopyShader.js","examples/js/shaders/LuminosityHighPassShader.js","examples/js/postprocessing/Pass.js","examples/js/postprocessing/EffectComposer.js","examples/js/postprocessing/RenderPass.js","examples/js/postprocessing/ShaderPass.js","examples/js/postprocessing/MaskPass.js","examples/js/postprocessing/UnrealBloomPass.js"];
 D3L.p=fs.reduce((pr,f)=>pr.then(()=>new Promise((res,rej)=>{if(f.includes("three.min")&&window.THREE)return res();const s=document.createElement("script");s.src=D3CDN+f;s.onload=res;s.onerror=rej;document.head.appendChild(s)})),Promise.resolve()).then(()=>{D3L.ok=1},e=>{D3L.bad=1;throw e});return D3L.p}
// 有 3D 模型的編號（由 src/tools/m3 產生的 M3IDS / M3SH）
const d3HasM=id=>typeof M3IDS!="undefined"&&M3IDS.has(+id),d3HasS=id=>typeof M3SH!="undefined"&&M3SH.has(+id);
// ---------- 材質工具 ----------
function d3Tex(u,srgb,rep){const t=new THREE.TextureLoader().load(u);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}t.anisotropy=4;return t}
function d3GlowTex(){if(D3L.glow)return D3L.glow;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.6)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128);return D3L.glow=new THREE.CanvasTexture(c)}
// 粒子圖集：0 圓點 1 星芒 2 煙 3 碎片
function d3Atlas(){if(D3L.atl)return D3L.atl;const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");
 const cell=(i,f)=>{x.save();x.translate((i%2)*128+64,Math.floor(i/2)*128+64);f();x.restore()};
 cell(0,()=>{const g=x.createRadialGradient(0,0,0,0,0,60);g.addColorStop(0,"#fff");g.addColorStop(.3,"rgba(255,255,255,.8)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(-64,-64,128,128)});
 cell(1,()=>{x.fillStyle="#fff";for(let k=0;k<2;k++){x.rotate(Math.PI/4*k);x.beginPath();x.moveTo(0,-62);x.quadraticCurveTo(4,-4,62,0);x.quadraticCurveTo(4,4,0,62);x.quadraticCurveTo(-4,4,-62,0);x.quadraticCurveTo(-4,-4,0,-62);x.globalAlpha=k?.6:1;x.fill()}const g=x.createRadialGradient(0,0,0,0,0,24);g.addColorStop(0,"#fff");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(-30,-30,60,60)});
 cell(2,()=>{for(let k=0;k<14;k++){const a=k*2.4,r=12+k*2.5,g=x.createRadialGradient(Math.cos(a)*r*.6,Math.sin(a)*r*.6,0,Math.cos(a)*r*.6,Math.sin(a)*r*.6,30);g.addColorStop(0,"rgba(255,255,255,.22)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(-64,-64,128,128)}});
 cell(3,()=>{x.fillStyle="#fff";x.beginPath();x.moveTo(0,-58);x.lineTo(20,8);x.lineTo(0,54);x.lineTo(-16,4);x.closePath();x.fill()});
 return D3L.atl=new THREE.CanvasTexture(c)}
// 色違調色（沒有色違模型時，依像素圖學到的配色對應把貼圖改色；m3/shp.json）
let D3SHP=null;function d3ShpLoad(){if(D3SHP)return D3SHP;D3SHP=fetch(location.pathname.replace(/[^/]*$/,"")+"m3/shp.json").then(r=>r.json()).catch(()=>({}));return D3SHP}
function d3Lab(r,g,b){const f=v=>(v/=255)>.04045?Math.pow((v+.055)/1.055,2.4):v/12.92;r=f(r);g=f(g);b=f(b);let X=(r*.4124+g*.3576+b*.1805)/.9505,Y=r*.2126+g*.7152+b*.0722,Z=(r*.0193+g*.1192+b*.9505)/1.089;const h=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;X=h(X);Y=h(Y);Z=h(Z);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
function d3Rgb(L,a,b){let y=(L+16)/116,x=y+a/500,z=y-b/200;const h=t=>t>.2069?t*t*t:(t-16/116)/7.787;x=h(x)*.9505;y=h(y);z=h(z)*1.089;let R=x*3.2406-y*1.5372-z*.4986,G=-x*.9689+y*1.8758+z*.0415,B=x*.0557-y*.204+z*1.057;const f=v=>Math.max(0,Math.min(255,(v>.0031308?1.055*Math.pow(Math.max(v,0),1/2.4)-.055:12.92*v)*255));return[f(R),f(G),f(B)]}
function d3Recolor(img,P){const w=Math.min(512,img.width),h=Math.round(img.height*w/img.width),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.drawImage(img,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data,cache=new Map();
 for(let i=0;i<d.length;i+=4){const key=(d[i]>>2)<<12|(d[i+1]>>2)<<6|(d[i+2]>>2);let o=cache.get(key);if(!o){const L=d3Lab(d[i],d[i+1],d[i+2]);let ws=[],mn=1e9;for(const p of P){const e=(.35*(L[0]-p[0]))**2+(L[1]-p[1])**2+(L[2]-p[2])**2;ws.push(e);if(e<mn)mn=e}let S=0,o2=[0,0,0];ws=ws.map(e=>{const v=Math.exp(-(e-mn)/162);S+=v;return v});
   P.forEach((p,j)=>{const w2=ws[j]/S,cn=Math.hypot(p[1],p[2]),cs=Math.hypot(p[4],p[5]),kab=Math.min(1.3,(cs+6)/(cn+6)),kL=(p[3]+12)/(p[0]+12);o2[0]+=w2*(p[3]+(L[0]-p[0])*kL);o2[1]+=w2*(p[4]+(L[1]-p[1])*kab);o2[2]+=w2*(p[5]+(L[2]-p[2])*kab)});o=d3Rgb(Math.max(0,Math.min(100,o2[0])),o2[1],o2[2]);cache.set(key,o)}
  d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}x.putImageData(D,0,0);return c}
// 給 WebGL 用的圖（必須同源或 CORS）：3D 渲染圖 → 像素圖 dataURL → 官方圖（crossOrigin）
function d3Img(id,s,fm,src){const im=new Image();im.crossOrigin="anonymous";const L=[src,!fm&&typeof m3u=="function"&&m3u(id,s),typeof pxURL=="function"&&pxURL(id,0,s),spr(id,fm||0,s)].filter(Boolean);let i=0;im.onerror=()=>{if(++i<L.length)im.src=L[i]};im.src=L[0];return im}
// ---------- 模型載入 ----------
const D3MC={};
function d3Model(id,shiny){const sh=shiny&&d3HasS(id),k=id+(sh?"s":"");if(D3MC[k])return D3MC[k];
 const L=new THREE.GLTFLoader(),dr=new THREE.DRACOLoader();dr.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.6/");L.setDRACOLoader(dr);
 const fn=(typeof M3GEN!="undefined"&&M3GEN[id])||id,tryU=i=>new Promise((res,rej)=>L.load(D3MU[i]+(sh?"shiny/":"regular/")+fn+".glb",res,null,rej)).catch(e=>{if(i+1<D3MU.length)return tryU(i+1);throw e});
 return D3MC[k]=tryU(0).then(async g=>{if(shiny&&!sh){const sp=await d3ShpLoad(),P=sp[id];if(P)g.scene.traverse(o=>{if(o.isMesh){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map&&m.map.image&&!m.map.userData.sh){try{const cv=d3Recolor(m.map.image,P),t=new THREE.CanvasTexture(cv);t.encoding=m.map.encoding;t.flipY=m.map.flipY;t.wrapS=m.map.wrapS;t.wrapT=m.map.wrapT;t.userData.sh=1;m.map=t;m.needsUpdate=true}catch(e){}}})}})}return g})}
// 動畫片段分類
const D3CL={idle:/battlewait|defaultwait|wait01_loop|idle|idol|stand|aidle/i,run:/run|walk/i,atk:/attack01|attack|fight_b|tackle|bite|punch/i,ratk:/rangeattack|special|shoot|beam/i,dmg:/damage|hurt|fight_d/i,down:/down01_start|down|ko|faint|dead|die/i};
function d3Clips(an){const r={};for(const k in D3CL){r[k]=an.find(c=>D3CL[k].test(c.name)&&!/end|start/.test(c.name)&&k!="down")||an.find(c=>D3CL[k].test(c.name))}return r}
// 建立角色（3D 模型或 2D 立牌）
function d3Actor(m,h,isB){const A={m,h,isB,root:new THREE.Group(),ready:0,mats:[],yaw:isB?Math.PI:0,cur:null,fl:0,hov:[9,13].some(t=>ty(m.id).includes(t))||(m.id==92||m.id==93)};D3.scene.add(A.root);
 const bill=()=>{const im=d3Img(m.id,m.s,m.fm,isB&&DU.boss.img&&(DU.boss.img.includes("_c.")?DU.boss.img:DU.boss.img.replace(/\.webp$/,"_c.webp")));const tex=new THREE.Texture(im);tex.encoding=THREE.sRGBEncoding;const mt=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.04,side:THREE.DoubleSide,depthWrite:false,fog:true}),g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);A.spr=new THREE.Mesh(g,mt);A.spr.renderOrder=3;if(isB&&DU.boss.img){mt.alphaTest=.3;mt.depthWrite=true}
  const up=()=>{tex.needsUpdate=true;const r=(im.naturalWidth||1)/(im.naturalHeight||1);A.spr.scale.set(h*r*1.1,h*1.1,1)};if(im.complete&&im.naturalWidth)up();else im.addEventListener("load",up);A.root.add(A.spr);A.mats=[mt];A.ready=1;A.bill=1};
 const want=!(isB&&DU.boss.img)&&!(m.fm)&&d3HasM(m.id);
 if(!want){bill();return A}
 d3Model(m.id,!!m.s).then(g=>{if(!D3||D3.A[isB?1:0]!==A)return;const o=(THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true));
  o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.isMeshStandardMaterial){c.envMapIntensity=.6;c.roughness=Math.max(.45,c.roughness)}if(c.transparent&&c.alphaTest==0)c.alphaTest=.3;A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(o);A.root.add(A.body);A.H=d3Fit(A,o,g.animations,h);A.ready=1}).catch(e=>{if(D3&&D3.A[isB?1:0]===A)bill()});
 return A}
// 套姿勢＋依「蒙皮後」的實際頂點算包圍盒，縮放到高度 h、腳踩地面、置中
function d3BBox(o){o.updateMatrixWorld(true);const b=new THREE.Box3(),v=new THREE.Vector3();o.traverse(n=>{if(!n.isMesh)return;const P=n.geometry.attributes.position;if(!P)return;const st=Math.max(1,Math.floor(P.count/1500));if(n.isSkinnedMesh){n.skeleton.update();for(let i=0;i<P.count;i+=st){v.fromBufferAttribute(P,i);n.boneTransform(i,v);v.applyMatrix4(n.matrixWorld);b.expandByPoint(v)}}else{for(let i=0;i<P.count;i+=st){v.fromBufferAttribute(P,i).applyMatrix4(n.matrixWorld);b.expandByPoint(v)}}});return b}
function d3Fit(A,q,an,h,tall){if(an&&an.length){A.mix=new THREE.AnimationMixer(q);A.cl=d3Clips(an);d3Base(A,an,q);if(A.mix)A.mix.update(.01)}else d3Upright(q);
 let b=d3BBox(q),sz=b.getSize(new THREE.Vector3());const s=h/Math.max(.01,tall?Math.max(sz.x,sz.y,sz.z):(sz.y>Math.max(sz.x,sz.z)*.8?sz.y:Math.max(sz.y,Math.max(sz.x,sz.z)*.62)));q.scale.multiplyScalar(s);b=d3BBox(q);q.position.y-=b.min.y;q.position.x-=(b.min.x+b.max.x)/2;q.position.z-=(b.min.z+b.max.z)/2;return b.max.y-b.min.y}
// 沒有可辨識待機動作的模型：凍結在第一段動畫的 30% 當基本姿勢（和 Blender 渲染圖一致，避免綁定姿勢倒地／T 字）
function d3Base(A,an,o){if(A.cl.idle){d3Play(A,"idle");return}d3Upright(o);A.cl={};A.mix=null;A.frozen=1}
// 檔案裡的姿勢 vs 綁定姿勢：選比較「站著」的那個（有些模型存的是招式中途的姿勢、有些綁定姿勢是躺的）
function d3Upright(o){const sk=[];o.traverse(n=>{if(n.isSkinnedMesh&&!sk.includes(n.skeleton))sk.push(n.skeleton)});if(!sk.length)return;const bones=[...new Set(sk.flatMap(k=>k.bones))],save=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
 const up=()=>{const z=d3BBox(o).getSize(new THREE.Vector3());return z.y/Math.max(.001,Math.max(z.x,z.z))};const a=up();sk.forEach(k=>k.pose());const b=up();if(a>=b*1.05)bones.forEach((bn,i)=>{bn.position.copy(save[i][0]);bn.quaternion.copy(save[i][1]);bn.scale.copy(save[i][2])});o.updateMatrixWorld(true)}
function d3Play(A,k,once){if(!A.mix||!A.cl)return 0;const c=A.cl[k]||(k=="ratk"?A.cl.atk:null);if(!c)return 0;const ac=A.mix.clipAction(c);if(A.cur===ac&&!once)return 1;ac.reset();ac.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat);ac.clampWhenFinished=!!once;ac.timeScale=once?1.35:1;if(A.cur)A.cur.crossFadeTo(ac,.15,false);ac.play();A.cur=ac;A.curK=k;A.once=once?c.duration/1.35:0;return 1}
// ---------- 場景 ----------
function d3Init(){const th=DU.boss.th||"dungeon",root=DU.root,cv=document.createElement("canvas");cv.id="du3";root.insertBefore(cv,root.firstChild);
 let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(e){cv.remove();return}
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(2,devicePixelRatio||1));
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(52,1,.1,120);
 D3={th,R,scene,cam,cv,A:[],fx:[],t:0,meta:null,ok:0,cp:new THREE.Vector3(0,4,-8),ct:new THREE.Vector3(0,1.5,0),decal:null,lit:[]};
 const pal={dungeon:{fog:0x0b1020,d:.028,hemi:[0x6d86c8,0x3a2a1a],sun:0xffd2a0,rim:0x7aa0ff,exp:.92},crimson:{fog:0x1a0507,d:.019,hemi:[0x8a3a3a,0x200808],sun:0xff6a50,rim:0xff5a7a,exp:1.0},cosmic:{fog:0x0c0820,d:.026,hemi:[0x8a7aff,0x20103a],sun:0xc8b0ff,rim:0x6af0ff,exp:1.1}}[th]||{};D3.pal=pal;
 scene.fog=new THREE.FogExp2(pal.fog,pal.d);scene.background=new THREE.Color(pal.fog);R.toneMappingExposure=pal.exp;
 scene.add(new THREE.HemisphereLight(pal.hemi[0],pal.hemi[1],.5));
 const sun=new THREE.DirectionalLight(pal.sun,1.15);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc2=sun.shadow.camera;sc2.left=-12;sc2.right=12;sc2.top=12;sc2.bottom=-12;sc2.near=1;sc2.far=60;sun.shadow.bias=-.0008;sun.shadow.normalBias=.02;scene.add(sun);scene.add(sun.target);D3.sun=sun;
 const rim=new THREE.DirectionalLight(pal.rim,.75);scene.add(rim);D3.rim=rim;
 // 影子承接面（只顯示影子）
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.ShadowMaterial({opacity:.5}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;sh.receiveShadow=true;scene.add(sh);
 // 地面警示貼花（俯視 canvas，22×22 單位）
 const dc=document.createElement("canvas");dc.width=dc.height=1024;const dt=new THREE.CanvasTexture(dc);const dm=new THREE.Mesh(new THREE.PlaneGeometry(22,22),new THREE.MeshBasicMaterial({map:dt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));dm.rotation.x=-Math.PI/2;dm.position.y=.04;dm.renderOrder=2;scene.add(dm);D3.decal={c:dc,x:dc.getContext("2d"),t:dt,m:dm,dirty:1};
 // 粒子
 d3Parts();
 // 後製：bloom（手機上降解析度）
 try{const cp=new THREE.EffectComposer(R);cp.addPass(new THREE.RenderPass(scene,cam));const bl=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),.45,.5,.88);cp.addPass(bl);D3.comp=cp;D3.bloom=bl}catch(e){}
 // 場景載入
 const L=new THREE.GLTFLoader();fetch(D3B+"arena_"+th+".json").then(r=>r.json()).then(meta=>{D3.meta=meta;const s=new THREE.Vector3(meta.sun[0],meta.sun[2],-meta.sun[1]).normalize();sun.position.copy(s.clone().multiplyScalar(-30));sun.target.position.set(0,0,0);rim.position.set(-s.x*-10,8,-s.z*-10);
  L.load(D3B+"arena_"+th+".glb",g=>{if(!D3||D3.th!=th)return;const tA=d3Tex(D3B+"arch_"+th+".webp",1),tF=d3Tex(D3B+"floor_"+th+".webp",1,1),tN=d3Tex(D3B+"floorn_"+th+".webp",0,1),tL=d3Tex(D3B+"lm_"+th+".webp",1);[tA,tL].forEach(t=>t.flipY=false);tF.flipY=tN.flipY=false;
   g.scene.traverse(o=>{if(!o.isMesh)return;const n=o.name.toLowerCase();if(n.includes("floor")){if(o.geometry.attributes.uv2==null&&o.geometry.attributes.uv1)o.geometry.setAttribute("uv2",o.geometry.attributes.uv1);
     o.material=new THREE.MeshPhongMaterial({map:tF,normalMap:tN,normalScale:new THREE.Vector2(.9,.9),lightMap:tL,lightMapIntensity:2.4,shininess:22,specular:0x222222,color:0xffffff});o.receiveShadow=false;
     // uv（tile）在 TEXCOORD_0，光照圖在 TEXCOORD_1
     tF.repeat.set(1,1)}
    else if(n.includes("glass")){o.material=d3Glass(th)}
    else{o.material=new THREE.MeshBasicMaterial({map:tA,color:new THREE.Color(1.05,1.05,1.05)})}});
   scene.add(g.scene);d3Props(meta);D3.ok=1},null,()=>{D3.fail=1})}).catch(()=>{D3.fail=1});
 D3.A=[d3Actor(DU.me,2.6,0),null];D3.A[1]=d3Actor(DU.boss,DU.boss.size*.95,1);d3Size()}
function d3Size(){if(!D3)return;const w=D3.cv.clientWidth||innerWidth,h=D3.cv.clientHeight||innerHeight;if(D3.w==w&&D3.h==h)return;D3.w=w;D3.h=h;D3.R.setSize(w,h,false);D3.cam.aspect=w/h;D3.cam.fov=h>w?64:48;D3.cam.updateProjectionMatrix();if(D3.comp){D3.comp.setSize(w,h);D3.comp.setPixelRatio(Math.min(1.5,devicePixelRatio||1))}}
// 彩繪玻璃：用世界座標算 Voronoi 色塊＋鉛條（不依賴烘焙貼圖）
function d3Glass(th){const P={dungeon:["#d8301a","#f0a020","#2050d0","#2a8a40","#f0d890","#8a2a9a"],crimson:["#c00a0a","#700010","#f04a1a","#4a0418","#e88a50","#300008"],cosmic:["#5a20e0","#2070ff","#c050ff","#20e0f0","#f0d8ff","#3a10a0"]}[th]||[];
 return new THREE.ShaderMaterial({uniforms:{p:{value:P.map(c=>new THREE.Color(c))},t:{value:0}},fog:false,vertexShader:"varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:"uniform vec3 p[6];uniform float t;varying vec3 vW;vec2 h2(vec2 q){return fract(sin(vec2(dot(q,vec2(127.1,311.7)),dot(q,vec2(269.5,183.3))))*43758.5);}void main(){vec2 q=vec2(vW.x+vW.z,vW.y)*1.6;vec2 i=floor(q),f=fract(q);float d1=9.,d2=9.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=h2(i+g);float d=length(g+o-f);if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}float e=smoothstep(.0,.08,d2-d1);int k=int(mod(floor(h2(id).x*6.),6.));vec3 c=p[0];for(int j=0;j<6;j++)if(j==k)c=p[j];float gl=.85+.15*sin(t*.6+id.x*3.+id.y*2.);gl_FragColor=vec4(c*e*gl*1.7+vec3(.02),1.);}"})}
// 光柱、燭火、玫瑰窗光暈、灰塵
function d3Props(meta){const sc=D3.scene,gl=d3GlowTex(),cc=new THREE.Color(...meta.candle),s=new THREE.Vector3(meta.sun[0],meta.sun[2],-meta.sun[1]).normalize();
 // 光柱：每扇窗沿著陽光方向拉出一個半透明體（加法混合、往地面漸淡）
 const shaftMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{c:{value:new THREE.Color(...meta.sunColor)},t:{value:0},k:{value:D3.th=="crimson"?.045:.05}},
  vertexShader:"varying vec2 vU;varying vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
  fragmentShader:"uniform vec3 c;uniform float t,k;varying vec2 vU;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);float l=smoothstep(0.,.12,vU.y)*mix(1.,.35,vU.y);float dust=.75+.5*n(vec2(vW.x*1.3+vW.z*.7,vW.y*1.6-t*.4));gl_FragColor=vec4(c*e*l*k*dust,1.);}"});D3.shaft=shaftMat;
 for(const w of meta.windows){if(w.side>0&&D3.th!="cosmic")continue;const top=new THREE.Vector3(w.x,w.z1-1.2,-w.y),bot=new THREE.Vector3(w.x,w.z0,-w.y),len=(w.z1-1.2)/Math.max(.2,-s.y)+.5,dir=s.clone().multiplyScalar(len);
  const g=new THREE.BufferGeometry(),hw=w.w*.5,P=[],U=[],I=[];const corners=[[top,-hw],[top,hw],[bot,hw],[bot,-hw]];
  // 截面四角（窗戶矩形）→ 沿陽光方向延伸
  const q=[[w.x,w.z1-1.2,-w.y-hw],[w.x,w.z1-1.2,-w.y+hw],[w.x,w.z0,-w.y+hw],[w.x,w.z0,-w.y-hw]];
  for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],base=P.length/3;P.push(...a,...b,a[0]+dir.x,a[1]+dir.y,a[2]+dir.z,b[0]+dir.x,b[1]+dir.y,b[2]+dir.z);U.push(0,0,1,0,0,1,1,1);I.push(base,base+1,base+2,base+1,base+3,base+2)}
  g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);const m=new THREE.Mesh(g,shaftMat);m.renderOrder=3;sc.add(m)}
 // 燭火：發光精靈＋小火焰
 const fm=new THREE.SpriteMaterial({map:gl,color:cc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),fm2=new THREE.SpriteMaterial({map:gl,color:new THREE.Color(1,.95,.8),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});
 D3.flames=[];meta.flames.forEach((f,i)=>{const a=new THREE.Sprite(fm);a.position.set(f[0],f[2]+.05,-f[1]);a.scale.setScalar(.9);sc.add(a);const b=new THREE.Sprite(fm2);b.position.copy(a.position);b.scale.set(.12,.26,1);sc.add(b);D3.flames.push([a,b,Math.random()*9])});
 // 幾盞會閃爍的燭光（實際照到角色）
 [[0,2.5,-14],[-6.9,2.6,-8*0],[6.9,2.6,0]].forEach(p=>{const l=new THREE.PointLight(cc,.9,9,2);l.position.set(...p);sc.add(l);D3.lit.push(l)});
 if(meta.rose){const r=new THREE.Sprite(new THREE.SpriteMaterial({map:gl,color:D3.th=="crimson"?0xff3030:D3.th=="cosmic"?0x9a6aff:0xffb060,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.28,fog:false}));r.position.set(0,meta.rose.z,-meta.rose.y+1.2);r.scale.setScalar(meta.rose.r*2.6);sc.add(r)}
 // 地城道具（木箱、木桶、骨頭、斷柱）沿著側廊與入口擺放
 try{if(typeof atProps=="function"){const K=Object.assign({},AT_KIT[D3.th=="cosmic"?3:D3.th=="crimson"?4:1]),P=atProps(K),mt=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.85}),R=(a,b)=>a+Math.random()*(b-a),spots={crate:[],barrel:[],bones:[],broken:[],candles:[]};
  for(let i=0;i<34;i++){const side=i%2?1:-1,y=R(-15,10),x=side*R(9.0,9.9),k=["crate","barrel","bones","broken","candles"][i%5];spots[k].push([x,y,R(.7,1.1),R(0,6.28)])}
  for(let i=0;i<8;i++)spots[i%2?"crate":"barrel"].push([R(-7,7),R(-15.6,-14.4),R(.8,1.1),R(0,6.28)]);
  for(const k in spots){const L=spots[k],im=new THREE.InstancedMesh(P[k],mt,L.length);L.forEach((q,i)=>im.setMatrixAt(i,atM(q[0],0,-q[1],0,q[3],0,q[2])));im.castShadow=true;im.receiveShadow=true;sc.add(im);
   if(k=="candles")L.forEach(q=>{const a=new THREE.Sprite(fm);a.position.set(q[0],.95*q[2],-q[1]);a.scale.setScalar(1.3);sc.add(a);D3.flames.push([a,new THREE.Sprite(fm2),Math.random()*9])})}}}catch(e){console.error(e)}
 // 漂浮灰塵（光柱裡閃爍）
 const n=260,g=new THREE.BufferGeometry(),P=new Float32Array(n*3);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*20;P[i*3+1]=Math.random()*9;P[i*3+2]=(Math.random()-.5)*30}g.setAttribute("position",new THREE.BufferAttribute(P,3));
 D3.dust=new THREE.Points(g,new THREE.PointsMaterial({size:.06,map:gl,color:D3.th=="cosmic"?0xc8b0ff:0xffe0b0,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));sc.add(D3.dust)}
// ---------- 粒子系統（ShaderMaterial：顏色、大小、透明度、圖集形狀） ----------
const D3PN=1400;
function d3Parts(){const g=new THREE.BufferGeometry(),P=new Float32Array(D3PN*3),C=new Float32Array(D3PN*3),S=new Float32Array(D3PN),A=new Float32Array(D3PN),K=new Float32Array(D3PN);
 g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setAttribute("sz",new THREE.BufferAttribute(S,1));g.setAttribute("al",new THREE.BufferAttribute(A,1));g.setAttribute("sh",new THREE.BufferAttribute(K,1));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{tx:{value:d3Atlas()},ph:{value:600}},
  vertexShader:"attribute float sz,al,sh;attribute vec3 color;varying vec3 vC;varying float vA,vS;uniform float ph;void main(){vC=color;vA=al;vS=sh;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*ph/(-mv.z);gl_Position=projectionMatrix*mv;}",
  fragmentShader:"uniform sampler2D tx;varying vec3 vC;varying float vA,vS;void main(){vec2 uv=gl_PointCoord*.5;uv.y=.5-uv.y;uv+=vec2(mod(vS,2.)*.5,floor(vS/2.)*.5);uv.y=1.-uv.y;vec4 c=texture2D(tx,uv);gl_FragColor=vec4(vC*c.rgb*vA,c.a*vA);}"});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;D3.scene.add(pts);D3.P={g,m,P,C,S,A,K,list:[]}}
// 新增粒子（世界座標：x 右、y 前、z 上）
function d3Emit(x,y,z,col,o){const L=D3&&D3.P;if(!L||L.list.length>=D3PN)return;o=o||{};const c=new THREE.Color(col);const sp=o.sp||4,a=Math.random()*6.283,u=Math.random()*2-1,r=Math.sqrt(1-u*u);
 L.list.push({x,y,z,vx:(o.vx||0)+Math.cos(a)*r*sp*(o.fx||1),vy:(o.vy||0)+Math.sin(a)*r*sp*(o.fx||1),vz:(o.vz||0)+u*sp*(o.fz||1)+(o.up||0),g:o.g==null?4:o.g,l:0,L:o.L||(.35+Math.random()*.45),s:o.s||(.25+Math.random()*.35),c,k:o.k||0,dr:o.dr||1.8,grow:o.grow||0})}
function d3PartStep(dt){const L=D3.P;let n=0;for(const q of L.list){q.l+=dt;q.vz-=q.g*dt;const d=Math.exp(-q.dr*dt);q.vx*=d;q.vy*=d;q.vz*=d;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;if(q.z<.03){q.z=.03;q.vz*=-.3}}
 L.list=L.list.filter(q=>q.l<q.L);for(const q of L.list){const k=q.l/q.L;L.P[n*3]=q.x;L.P[n*3+1]=q.z;L.P[n*3+2]=-q.y;L.C[n*3]=q.c.r;L.C[n*3+1]=q.c.g;L.C[n*3+2]=q.c.b;L.S[n]=q.s*(1+q.grow*k);L.A[n]=k<.1?k*10:1-(k-.1)/.9;L.K[n]=q.k;n++}
 for(let i=n;i<Math.min(D3PN,n+40);i++)L.A[i]=0;L.g.setDrawRange(0,n);["position","color","sz","al","sh"].forEach(a=>L.g.attributes[a].needsUpdate=true)}
// ---------- 屬性特效風格 ----------
// TC 色＋第二色、粒子形狀與行為
function d3Sty(t){return({1:{c2:"#ffd27a",k:0,up:3,g:-2},2:{c2:"#bff4ff",k:0,g:6},3:{c2:"#c8ff8a",k:3,g:1},4:{c2:"#fffbd0",k:1,g:0,bolt:1},5:{c2:"#eaffff",k:3,g:2},6:{c2:"#ffd0a0",k:1,g:5},7:{c2:"#e0a0ff",k:2,up:1,g:-.5},8:{c2:"#e8c890",k:3,g:8},9:{c2:"#f0faff",k:2,g:-.4},10:{c2:"#ffc0ff",k:1,g:0,ring:1},11:{c2:"#e8ff9a",k:0,g:3},12:{c2:"#d8c8a0",k:3,g:9},13:{c2:"#b08aff",k:2,up:.8,g:-.6},14:{c2:"#c8b0ff",k:1,up:1.5,g:-1},15:{c2:"#8a7aa0",k:2,g:-.5},16:{c2:"#f0f4ff",k:1,g:5},17:{c2:"#ffe0f4",k:1,g:-.8}})[t]||{c2:"#ffffff",k:0,g:4}}
// 3D 特效物件：斬擊弧、衝擊環、光柱、雷電、光束
function d3Slash(x,y,z,a,r,col,flip,big){const segs=24,g=new THREE.BufferGeometry(),P=[],U=[],I=[],span=2.4,w=big?.75:.5;
 for(let i=0;i<=segs;i++){const t=i/segs,an=-span/2+t*span,ri=r*(1-w*.5),ro=r*(1+w*.5*(1-Math.abs(t-.5)*1.2));P.push(Math.cos(an)*ri,0,Math.sin(an)*ri,Math.cos(an)*ro,0,Math.sin(an)*ro);U.push(t,0,t,1);if(i<segs){const b=i*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}
 g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(col)},k:{value:0}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform vec3 c;uniform float k;varying vec2 vU;void main(){float head=1.-k*1.4;float t=vU.x;float vis=smoothstep(head-.55,head,1.-t)*(1.-smoothstep(head,head+.05,1.-t));float edge=pow(vU.y,2.2);float core=smoothstep(.75,1.,vU.y);vec3 col=mix(c,vec3(1.),core*.9);gl_FragColor=vec4(col*vis*(edge*1.6+core)*1.6*(1.-k*.6),1.);}"});
 const o=new THREE.Mesh(g,m);o.position.set(x,z,-y);o.rotation.set(flip?.5:-.5,a,0,"YXZ");o.renderOrder=6;D3.scene.add(o);D3.fx.push({o,m,l:0,L:big?.32:.24,k:"slash"})}
function d3Ring(x,y,r0,r1,col,L,h){const m=new THREE.MeshBasicMaterial({map:d3RingTex(),color:new THREE.Color(col),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);o.rotation.x=-Math.PI/2;o.position.set(x,h||.06,-y);o.renderOrder=4;D3.scene.add(o);D3.fx.push({o,m,l:0,L:L||.45,k:"ring",r0,r1})}
function d3RingTex(){if(D3L.ring)return D3L.ring;const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d"),g=x.createRadialGradient(128,128,70,128,128,128);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.7,"rgba(255,255,255,.25)");g.addColorStop(.9,"rgba(255,255,255,1)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,256,256);return D3L.ring=new THREE.CanvasTexture(c)}
function d3Pillar(x,y,r,col,L){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(col)},k:{value:0}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 c;uniform float k;varying vec2 vU;void main(){float a=(1.-vU.y)*(1.-k);float s=.6+.4*sin(vU.x*40.+k*20.);gl_FragColor=vec4(mix(c,vec3(1.),.35)*a*s*1.4,1.);}"});
 const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r*1.15,7,24,1,true),m);o.position.set(x,3.5,-y);o.renderOrder=6;D3.scene.add(o);D3.fx.push({o,m,l:0,L:L||.5,k:"pillar"})}
function d3Bolt(x,y,col,h){const P=[];let px=x+(Math.random()-.5),py=y+(Math.random()-.5),pz=h||9;P.push(px,pz,-py);while(pz>0){pz-=.5+Math.random()*.7;px+=(Math.random()-.5)*.9;py+=(Math.random()-.5)*.9;P.push(px,Math.max(0,pz),-py)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
 const m=new THREE.LineBasicMaterial({color:new THREE.Color(col).lerp(new THREE.Color(1,1,1),.6),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});const o=new THREE.Line(g,m);o.renderOrder=7;D3.scene.add(o);D3.fx.push({o,m,l:0,L:.22,k:"bolt"});
 const gm=new THREE.Sprite(new THREE.SpriteMaterial({map:d3GlowTex(),color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gm.position.set(px,.5,-py);gm.scale.setScalar(3);D3.scene.add(gm);D3.fx.push({o:gm,m:gm.material,l:0,L:.3,k:"glow",s0:3})}
function d3Glow(x,y,z,s,col,L){const gm=new THREE.Sprite(new THREE.SpriteMaterial({map:d3GlowTex(),color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));gm.position.set(x,z,-y);gm.scale.setScalar(s);gm.renderOrder=6;D3.scene.add(gm);D3.fx.push({o:gm,m:gm.material,l:0,L:L||.35,k:"glow",s0:s})}
function d3Beam(x,y,a,len,w,col){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{c:{value:new THREE.Color(col)},k:{value:0}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"uniform vec3 c;uniform float k;varying vec2 vU;void main(){float d=abs(vU.y-.5)*2.;float core=smoothstep(.35,0.,d);float glow=smoothstep(1.,0.,d);float fl=.8+.2*sin(vU.x*60.-k*80.);gl_FragColor=vec4((c*glow*.9+vec3(1.)*core)*fl*(1.-k)*1.6,1.);}"});
 const o=new THREE.Group(),g=new THREE.PlaneGeometry(len,w);g.translate(len/2,0,0);const v=new THREE.Mesh(g,m),hz=new THREE.Mesh(g,m);hz.rotation.x=Math.PI/2;o.add(v,hz);o.position.set(x,1.1,-y);o.rotation.y=a;o.renderOrder=6;D3.scene.add(o);D3.fx.push({o,m,l:0,L:.42,k:"beam"})}
// 遊戲邏輯產生的 DU.fx / DU.pt 轉成 3D 特效（每一筆只轉一次）
function d3Sync(){const B2=DU.boss;for(const f of DU.fx){if(f._3)continue;f._3=1;const c=f.c||"#fff";
  if(f.k=="slash"){const big=f.r>1.6,cx=f.x-Math.cos(f.a)*1.2,cy=f.y-Math.sin(f.a)*1.2;d3Slash(cx,cy,1.15+(Math.random()-.5)*.3,f.a,1.3+f.r*.55,c,f.f,big);d3Glow(f.x,f.y,1.2,big?3:2,c,.2);for(let i=0;i<(big?14:7);i++)d3Emit(f.x+Math.cos(f.a)*f.r,f.y+Math.sin(f.a)*f.r,1.2,i%2?"#ffffff":c,{sp:6,k:1,s:.22,g:3})}
  else if(f.k=="ring"){d3Ring(f.x,f.y,f.r0,f.r1,c,f.L)}
  else if(f.k=="burst"){const st=d3Sty(f.t!=null?f.t:TC.indexOf(c)),R2=f.r||2;d3Ring(f.x,f.y,R2*.3,R2*1.25,c,.5);d3Ring(f.x,f.y,R2*.1,R2*.8,"#ffffff",.3);d3Glow(f.x,f.y,1,R2*3.2,c,.4);if(R2>2.6)d3Pillar(f.x,f.y,R2*.45,c,.55);
   for(let i=0;i<Math.min(70,18+R2*9);i++)d3Emit(f.x+(Math.random()-.5)*R2,f.y+(Math.random()-.5)*R2,.4,i%3?c:st.c2,{sp:3+R2*1.6,up:st.up||2,g:st.g==null?4:st.g,k:i%4?st.k:2,s:.25+Math.random()*.45,L:.5+Math.random()*.6});
   if(st.bolt){for(let i=0;i<3;i++)d3Bolt(f.x+(Math.random()-.5)*R2,f.y+(Math.random()-.5)*R2,c)}}
  else if(f.k=="beam"){d3Beam(f.x,f.y,f.a,f.len,f.w*1.1,c);for(let i=0;i<40;i++){const t=Math.random()*f.len;d3Emit(f.x+Math.cos(f.a)*t,f.y+Math.sin(f.a)*t,1,i%2?c:"#fff",{sp:3,up:2,k:1})}}}
 // 舊系統的小方塊粒子 → 3D 粒子
 for(const q of DU.pt){if(q._3)continue;q._3=1;d3Emit(q.x,q.y,q.z||1,q.c,{vx:q.vx,vy:q.vy,vz:q.vz,sp:.6,k:1,s:.18+Math.random()*.2,L:q.L,g:6})}}
// ---------- 地面警示（俯視 canvas） ----------
function d3Decal(t){const D=D3.decal,c=D.x,K=1024/22,P=(x,y)=>[512+x*K,512-y*K];c.clearRect(0,0,1024,1024);if(!DU.tg.length&&!D.dirty)return;D.dirty=DU.tg.length?1:0;
 for(const g of DU.tg){if(g.l<0)continue;const k=Math.min(1,g.l/g.L),fl=k>.78?(Math.sin(t*38)>0?1:.55):1;c.save();
  const col=g.mine?"120,220,255":g.mv&&g.mv.ult?"255,60,200":"255,40,30";const shape=kk=>{c.beginPath();if(g.k=="circle"){const[x,y]=P(g.x,g.y);c.arc(x,y,g.r*kk*K,0,6.283)}else if(g.k=="ring"){const[x,y]=P(g.x,g.y);c.arc(x,y,(g.r0+(g.r-g.r0)*kk)*K,0,6.283);c.moveTo(x+g.r0*K,y);c.arc(x,y,g.r0*K,0,6.283,true)}
   else if(g.k=="nova"){const[x,y]=P(0,0),[sx,sy]=P(g.sx,g.sy);c.arc(x,y,g.r*kk*K,0,6.283);c.moveTo(sx+g.sr*K,sy);c.arc(sx,sy,g.sr*K,0,6.283,true)}
   else if(g.k=="line"){const cs=Math.cos(g.a),sn=Math.sin(g.a),L=g.len*kk,h=g.w/2;[[g.x-sn*h,g.y+cs*h],[g.x+cs*L-sn*h,g.y+sn*L+cs*h],[g.x+cs*L+sn*h,g.y+sn*L-cs*h],[g.x+sn*h,g.y-cs*h]].forEach((q,i)=>{const[x,y]=P(q[0],q[1]);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath()}
   else if(g.k=="cone"){const[x,y]=P(g.x,g.y);c.moveTo(x,y);for(let i=0;i<=20;i++){const a=g.a-g.w+i/20*g.w*2,[px,py]=P(g.x+Math.cos(a)*g.r*kk,g.y+Math.sin(a)*g.r*kk);c.lineTo(px,py)}c.closePath()}};
  if(g.mine){c.fillStyle=`rgba(${col},.35)`;shape(k);c.fill("evenodd");c.restore();continue}
  // 外框發光＋底色＋往外擴張的填色＋斜紋
  c.shadowColor=`rgba(${col},1)`;c.shadowBlur=18;c.lineWidth=5;c.strokeStyle=`rgba(${col},${.95*fl})`;shape(1);c.stroke();c.shadowBlur=0;
  c.fillStyle=`rgba(${col},${.13*fl})`;shape(1);c.fill("evenodd");c.fillStyle=`rgba(${col},${.42*fl})`;shape(k);c.fill("evenodd");
  c.save();shape(1);c.clip("evenodd");c.strokeStyle=`rgba(${col},${.18*fl})`;c.lineWidth=7;const off=(t*60)%40;for(let i=-1100;i<1100;i+=40){c.beginPath();c.moveTo(i+off,0);c.lineTo(i+off+1024,1024);c.stroke()}c.restore();
  c.lineWidth=3;c.strokeStyle=`rgba(255,240,230,${.7*fl})`;shape(k);c.stroke();c.restore()}
 D.t.needsUpdate=true}
// ---------- 角色更新 ----------
function d3ActorStep(A,o,dt,t,isB,face){if(!A||!A.ready)return;const st=isB?DU.b:DU.p,R=A.root;R.position.set(o.x,0,-o.y);
 // 面向：鎖定對手（玩家衝刺時面向衝刺方向）
 let tx=isB?DU.p.x-o.x:DU.b.x-o.x,ty2=isB?DU.p.y-o.y:DU.b.y-o.y;if(!isB&&st.dash>0&&(st.vx||st.vy)){tx=st.vx;ty2=st.vy}const want=Math.atan2(tx,ty2);let d=want-A.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));A.yaw+=d*Math.min(1,dt*(isB?6:12));R.rotation.y=A.yaw+Math.PI*0;
 // 3D 模型朝 +Z；世界 y 前 = three -Z → 轉 180°
 R.rotation.y=Math.PI-A.yaw;
 const B=A.body||A.spr;if(!B)return;const hov=A.hov?.35+Math.sin(t*2.2)*.12:0;let lunge=0,sq=1,tilt=0;
 if(st.atkT>0){lunge=Math.sin(Math.min(1,st.atkT/.2)*Math.PI)*.55;sq=1+st.atkT*.5}
 if(!isB&&st.hurt>0){tilt=-st.hurt*1.2}if(isB&&st.flash>0){tilt=-st.flash*1.4}
 if(isB&&DU.b.stag>0){tilt=Math.sin(t*9)*.08}
 const mv=!isB&&st.mv&&st.dash<=0,br=1+Math.sin(t*(isB?2.2:3.2))*.018;
 if(A.body){A.body.position.set(0,hov+(mv?Math.abs(Math.sin(t*9))*.12:0),lunge);A.body.scale.set(1/Math.sqrt(sq),br*sq,1/Math.sqrt(sq));A.body.rotation.x=tilt+(mv?.08:0);
  if(A.mix){let k="idle";if(st.atkT>0&&!A.once)k=st.atkT>.25?"ratk":"atk";else if(mv)k="run";if(A.once>0){A.once-=dt}else if(k=="atk"||k=="ratk"){if(!d3Play(A,k,1))d3Play(A,"idle")}else if(!d3Play(A,k))d3Play(A,"idle");
   if((isB?DU.b.flash:st.hurt)>.12&&A.curK!="dmg"&&A.cl&&A.cl.dmg&&!(A.once>0))d3Play(A,"dmg",1);A.mix.update(dt*(DU.hs>0?.08:1))}}
 else{A.spr.position.y=hov+lunge*.2;const c=D3.cam.position;A.spr.rotation.set(0,Math.atan2(c.x-R.position.x,c.z-R.position.z)-R.rotation.y,tilt*.15)}
 // 受擊閃白
 const fl=Math.max(0,isB?DU.b.flash*6:st.flash*6);if(Math.abs(fl-A.fl)>.01){A.fl=fl;for(const m of A.mats){if(m.emissive){m.emissive.setRGB(fl,fl,fl*.9)}else if(m.color){m.color.setScalar(1+fl*1.5)}}}
 // 玩家無敵時半透明（衝刺）
 const ghost=!isB&&st.dash>0;if(A.gh!=ghost){A.gh=ghost;for(const m of A.mats){m.transparent=ghost||m.userData.tr;if(m.userData.tr==null)m.userData.tr=m.transparent&&!ghost;m.opacity=ghost?.45:1}}
 // 衝刺殘影（PixelFX 的 SHADOW DASH AFTERIMAGE）
 if(ghost&&Math.random()<.7){const c2=TC[ty(DU.me.id)[0]]||"#8af";for(let i=0;i<3;i++)d3Emit(o.x+(Math.random()-.5)*.8,o.y+(Math.random()-.5)*.8,.3+Math.random()*2,c2,{sp:.4,g:-.5,k:2,s:.9,L:.45})}
 if(isB&&DU.b.ph==2&&Math.random()<.35)d3Emit(o.x+(Math.random()-.5)*2,o.y+(Math.random()-.5)*2,.2,DU.boss.col||"#f44",{sp:.4,up:2.5,g:-1.2,k:2,s:1.1,L:.9})}
// ---------- 鏡頭：鎖定魔王的第三人稱 ----------
function d3Cam(dt,t){const p=DU.p,b=DU.b,cam=D3.cam;let dx=p.x-b.x,dy=p.y-b.y,L=Math.hypot(dx,dy);if(L<.6){dx=D3.bx||0;dy=D3.by||-1;L=1}D3.bx=dx/L;D3.by=dy/L;
 const port=D3.h>D3.w,dist=port?8.2:6.6,hh=port?6.2:3.8,side=port?1.9:1.6,cx=p.x+dx/L*dist+dy/L*side,cy=p.y+dy/L*dist-dx/L*side;let X=Math.max(-9.6,Math.min(9.6,cx)),Y=Math.max(-15.6,Math.min(15.6,cy));
 const tp=new THREE.Vector3(X,hh,-Y),tt=new THREE.Vector3(p.x+(b.x-p.x)*.42,1.5+(DU.boss.size||4)*.12,-(p.y+(b.y-p.y)*.42)),k=1-Math.exp(-dt*(DU.dark>0?3:5.5));
 D3.cp.lerp(tp,k);D3.ct.lerp(tt,k);cam.position.copy(D3.cp);if(DU.shake>0){const s=DU.shake*.35;cam.position.x+=(Math.random()-.5)*s;cam.position.y+=(Math.random()-.5)*s;cam.position.z+=(Math.random()-.5)*s}
 // 終極技時鏡頭拉近
 if(DU.dark>0){const z=Math.min(1,DU.dark)*.25;cam.position.lerp(D3.ct,z)}cam.lookAt(D3.ct);
 D3.fwd=[-dx/L,-dy/L]}
// 搖桿方向轉成鏡頭相對（上＝朝魔王）
{const _in=duIn;duIn=function(){const r=_in.apply(this,arguments);if(!D3||!D3.ok||!D3.fwd)return r;const[ix,iy]=r,[fx,fy]=D3.fwd;return[ix*fy+iy*fx,-ix*fx+iy*fy]}}
// ---------- 每格 ----------
function d3Frame(real){d3Size();const dt=Math.min(.05,real),t=performance.now()/1000;D3.t+=dt;
 d3Sync();d3Cam(dt,t);
 d3ActorStep(D3.A[0],DU.p,dt,t,0);d3ActorStep(D3.A[1],DU.b,dt,t,1);
 for(const f of D3.fx){f.l+=dt;const k=Math.min(1,f.l/f.L);if(f.k=="slash"||f.k=="beam"||f.k=="pillar")f.m.uniforms.k.value=k;else if(f.k=="ring"){const r=f.r0+(f.r1-f.r0)*(1-Math.pow(1-k,2.2));f.o.scale.set(r,r,1);f.m.opacity=1-k}else if(f.k=="glow"){f.m.opacity=1-k;f.o.scale.setScalar(f.s0*(1+k*.6))}else if(f.k=="bolt")f.m.opacity=k<.5?1:(Math.random()<.5?0:1-k);
  if(f.l>=f.L){D3.scene.remove(f.o);f.o.traverse&&f.o.traverse(n=>{if(n.geometry)n.geometry.dispose()});f.m.dispose&&f.m.dispose()}}D3.fx=D3.fx.filter(f=>f.l<f.L);
 // 投射物：發光球＋拖尾
 for(const j of DU.pj){if(!j._3){j._3=new THREE.Sprite(new THREE.SpriteMaterial({map:d3GlowTex(),color:j.c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));j._3.scale.setScalar(j.r*4);D3.scene.add(j._3);D3.pjs=D3.pjs||[];D3.pjs.push(j)}j._3.position.set(j.x,1.1,-j.y);d3Emit(j.x,j.y,1.1,Math.random()<.5?"#fff":j.c,{sp:.6,g:0,k:Math.random()<.5?1:0,s:j.r*1.4,L:.3})}
 if(D3.pjs){D3.pjs=D3.pjs.filter(j=>{if(!DU.pj.includes(j)){D3.scene.remove(j._3);j._3.material.dispose();return false}return true})}
 d3PartStep(dt);d3Decal(t);
 if(D3.flames)for(const[a,b,s]of D3.flames){const f=.85+.15*Math.sin(t*13+s)+.08*Math.sin(t*29+s*2);a.scale.setScalar(.9*f);b.scale.set(.12*f,.26*f,1)}
 D3.lit.forEach((l,i)=>l.intensity=.8+.18*Math.sin(t*11+i*3));if(D3.shaft)D3.shaft.uniforms.t.value=t;
 if(D3.dust){const P=D3.dust.geometry.attributes.position;for(let i=0;i<P.count;i++){let y=P.getY(i)+dt*.08;if(y>9)y=0;P.setY(i,y);P.setX(i,P.getX(i)+Math.sin(t*.5+i)*dt*.05)}P.needsUpdate=true}
 // 終極技：暗場
 const dk=Math.min(.6,Math.max(0,DU.dark||0)*.5);D3.R.toneMappingExposure=(D3.pal.exp||1)*(1-dk);
 if(D3.bloom)D3.bloom.strength=.45+(DU.dark>0?.6:0)+(DU.hs>0?.4:0);
 if(D3.comp)D3.comp.render();else D3.R.render(D3.scene,D3.cam)}
// 世界座標 → 2D 畫布座標（裝置像素）
function d3Scr(x,y,z,dpr){const v=new THREE.Vector3(x,z,-y).project(D3.cam);return[(v.x*.5+.5)*D3.w*dpr,(-v.y*.5+.5)*D3.h*dpr,v.z]}
// ---------- 覆寫 duDraw：3D 準備好就用 3D，否則用原本的 2D ----------
{const _dr=duDraw;duDraw=function(real){if(!D3&&DU&&DU.root&&D3L.ok&&!DU._3t){DU._3t=1;try{d3Init()}catch(e){console.error(e);D3=null}}
  if(!D3||!D3.ok){if(D3&&D3.fail){d3Kill()}return _dr.apply(this,arguments)}
  try{d3Frame(real)}catch(e){console.error(e);d3Kill();return _dr.apply(this,arguments)}
  const c=DU.cv.getContext("2d"),dpr=Math.min(2,devicePixelRatio||1),w=DU.cv.clientWidth,h=DU.cv.clientHeight;if(DU.cv.width!=Math.round(w*dpr)||DU.cv.height!=Math.round(h*dpr)){DU.cv.width=Math.round(w*dpr);DU.cv.height=Math.round(h*dpr)}c.clearRect(0,0,DU.cv.width,DU.cv.height);
  const V={w:DU.cv.width,h:DU.cv.height,dpr,s:1};
  if(DU.flashR>0){c.fillStyle=`rgba(255,30,30,${DU.flashR*.5})`;c.fillRect(0,0,V.w,V.h)}
  // 暗角＋傷害數字（投影到螢幕）
  const vg=c.createRadialGradient(V.w/2,V.h/2,Math.min(V.w,V.h)*.35,V.w/2,V.h/2,Math.max(V.w,V.h)*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");c.fillStyle=vg;c.fillRect(0,0,V.w,V.h);
  c.textAlign="center";for(const q of DU.tx){const[x,y,z]=d3Scr(q.x,q.y,(q.z||1.5)+q.l*1.4,dpr);if(z>1)continue;const pop=q.l<.12?1.5-q.l*4:1,sz=(q.big?34:24)*dpr*pop;c.font=`italic 900 ${sz}px "Cinzel","Times New Roman",serif`;c.globalAlpha=1-Math.max(0,q.l-.6)/.3;c.lineWidth=5*dpr;c.strokeStyle="rgba(0,0,0,.85)";c.strokeText(q.t,x,y);const g=c.createLinearGradient(0,y-sz,0,y);g.addColorStop(0,"#fff");g.addColorStop(1,q.c);c.fillStyle=g;c.fillText(q.t,x,y)}c.globalAlpha=1;
  d3Hud(c,V,performance.now()/1000)}}
function d3Kill(){if(!D3)return;try{D3.R.dispose()}catch(e){}if(D3.cv)D3.cv.remove();D3=null}
// 進場時預先載入 three.js
{const _s=duelStart;duelStart=function(){d3Kill();d3Lib().catch(()=>{});return _s.apply(this,arguments)}}
{const _g=go;go=function(s){if(s!="duel")d3Kill();return _g.apply(this,arguments)}}
// ---------- PokéBorne 風 HUD ----------
{const lk=document.createElement("link");lk.rel="stylesheet";lk.href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&display=swap";document.head.appendChild(lk);
 const st=document.createElement("style");st.textContent=`
#du3{position:absolute;inset:0;width:100%;height:100%;display:block}
#duRoot #duCv{background:transparent}
#duRoot .duBtns{width:236px;height:236px}
#duRoot .duBtns button{border-radius:14px!important;border:1px solid rgba(220,200,150,.55)!important;background:linear-gradient(160deg,rgba(40,38,46,.82),rgba(12,12,18,.9))!important;box-shadow:0 0 0 1px rgba(0,0,0,.6),0 6px 16px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)!important;color:#efe6cf!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;overflow:hidden;font:600 9px "Cinzel",serif!important;letter-spacing:1px;text-shadow:none!important}
#duRoot .duBtns button svg{width:46%;height:46%;stroke:#efe6cf;fill:none;stroke-width:1.6;filter:drop-shadow(0 0 3px rgba(255,220,150,.35))}
#duRoot .duBtns button .cd{position:absolute;inset:0;background:conic-gradient(rgba(0,0,0,.72) calc(var(--cd,0)*360deg),transparent 0);pointer-events:none}
#duRoot .duBtns button .cs{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 16px "Cinzel",serif;color:#fff;text-shadow:0 0 6px #000}
#duRoot .duBtns button .lb{position:relative;z-index:1;opacity:.85;font-size:8.5px}
#duRoot .bA{width:88px!important;height:88px!important;border-color:rgba(255,190,120,.8)!important;background:radial-gradient(circle at 50% 40%,rgba(120,40,24,.9),rgba(20,8,8,.95))!important}
#duRoot .bA svg{width:52%!important;height:52%!important}
#duRoot .bD{right:98px!important;width:62px!important;height:62px!important}#duRoot .bP{bottom:98px!important;width:62px!important;height:62px!important}
#duRoot .b1{right:92px!important;bottom:72px!important;width:58px!important;height:58px!important}#duRoot .b2{right:72px!important;bottom:140px!important;width:58px!important;height:58px!important}
#duRoot .bU{right:162px!important;bottom:100px!important;width:56px!important;height:56px!important;border-color:rgba(255,215,120,.9)!important}
#duRoot .bU.rdy{animation:duUr 1s infinite;background:radial-gradient(circle,rgba(255,200,90,.55),rgba(40,20,0,.9))!important}
@keyframes duUr{50%{box-shadow:0 0 22px rgba(255,210,110,.9),0 0 0 1px #000}}
#duRoot .duBtns button:active{transform:scale(.9)!important;border-color:#fff!important}
#duRoot .duX{font-family:"Cinzel",serif!important;letter-spacing:1px;background:rgba(10,10,14,.6)!important;border-color:rgba(220,200,150,.4)!important}
.duOv{background:radial-gradient(ellipse at 50% 40%,rgba(30,24,20,.72),rgba(3,3,6,.94))!important;font-family:"Cinzel","Noto Serif TC",serif!important}
.duT{font-family:"Cinzel",serif;letter-spacing:6px;color:#efe0b8}
.duOrb{border:1px solid rgba(220,190,130,.7)!important;background:linear-gradient(170deg,rgba(40,34,30,.95),rgba(14,12,14,.96))!important;border-radius:4px!important;box-shadow:0 10px 30px #000,inset 0 0 30px rgba(255,200,120,.06)!important;position:relative}
.duOrb:before{content:"";position:absolute;inset:4px;border:1px solid rgba(220,190,130,.25);pointer-events:none}
.duRes{background:radial-gradient(ellipse,rgba(30,22,16,.86),rgba(2,2,4,.97))!important;font-family:"Cinzel","Noto Serif TC",serif!important}
.duRes h2{font-family:"Cinzel",serif;font-weight:900;color:#f0e2b6;letter-spacing:10px!important}
.duRes button{font-family:"Cinzel",serif;background:linear-gradient(#2a2420,#120e0c)!important;border:1px solid rgba(220,190,130,.6)!important;border-radius:4px!important}`;document.head.appendChild(st)}
const D3IC={bA:['<path d="M5 19L17 7M14 4l6 0 0 6M8 13l3 3M4 20l2-2"/>',"ATTACK"],bP:['<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',"BLOCK"],bD:['<path d="M4 12h9M9 7l5 5-5 5M14 7l5 5-5 5"/>',"DODGE"],b1:['<path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',"SKILL"],b2:['<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',"SKILL"],bU:['<path d="M12 2l2.6 6.4L21 9l-5 4.4L17.5 21 12 17.3 6.5 21 8 13.4 3 9l6.4-.6z"/>',"ULT"]};
{const _b=duBuild;duBuild=function(){const r=_b.apply(this,arguments);try{for(const k in D3IC){const el=DU.root.querySelector("."+k);if(el)el.innerHTML=`<svg viewBox="0 0 24 24">${D3IC[k][0]}</svg><span class=lb>${D3IC[k][1]}</span><i class=cd></i><b class=cs></b>`}}catch(e){}return r}}
function d3Frame2(c,x,y,w,h,d){c.save();c.strokeStyle="rgba(220,195,140,.75)";c.lineWidth=1*d;c.strokeRect(x+.5,y+.5,w,h);c.restore()}
function d3Hud(c,V,t){const B2=DU.boss,b=DU.b,p=DU.p,d=V.dpr,W=V.w,H=V.h;c.save();
 // 魔王名＋血條（上方置中，細長、端飾）
 const land=W>H,top0=(land?12:40)*d,bw=land?Math.min(W*.44,520*d):Math.min(W*.8,560*d),bx=land?W*.47-bw/2:(W-bw)/2,by=land?H-30*d:top0+86*d;
 c.textAlign="center";c.fillStyle="#efe3c0";c.shadowColor="rgba(0,0,0,.9)";c.shadowBlur=6*d;c.font=`700 ${14*d}px "Cinzel","Noto Serif TC",serif`;c.letterSpacing=(4*d)+"px";c.fillText(String(B2.n).toUpperCase(),bx+bw/2,by-9*d);c.letterSpacing="0px";
 c.font=`500 ${9*d}px "Cinzel",serif`;c.fillStyle="rgba(230,210,170,.75)";c.fillText(`LV ${B2.L}　${B2.ty.map(x=>TCN[x]).join(" · ")}${B2.tier?"　"+B2.tier:""}${b.ph==2?"　— ENRAGED —":""}`,bx+bw/2,by+(land?20:22)*d);c.shadowBlur=0;
 const k=Math.max(0,B2.hp/B2.max);DU.hpS=DU.hpS==null?k:(DU.hpS>k?DU.hpS-(DU.hpS-k)*.035:k);
 c.fillStyle="rgba(0,0,0,.7)";c.fillRect(bx-2*d,by-2*d,bw+4*d,8*d);c.fillStyle="rgba(255,235,200,.55)";c.fillRect(bx,by,bw*DU.hpS,4*d);
 const g=c.createLinearGradient(0,by,0,by+4*d);g.addColorStop(0,b.ph==2?"#ff4a3a":"#c8202a");g.addColorStop(1,"#5a0a10");c.fillStyle=g;c.fillRect(bx,by,bw*k,4*d);
 if(b.stag>0){c.fillStyle=`rgba(140,240,255,${.4+.3*Math.sin(t*20)})`;c.fillRect(bx,by,bw*k,4*d)}
 d3Frame2(c,bx-2*d,by-2*d,bw+4*d,8*d,d);
 // 端飾（菱形）
 c.fillStyle="#d8c08a";for(const sx of[bx-8*d,bx+bw+8*d]){c.beginPath();c.moveTo(sx,by-4*d);c.lineTo(sx+4*d,by+2*d);c.lineTo(sx,by+8*d);c.lineTo(sx-4*d,by+2*d);c.closePath();c.fill()}
 // 破防值
 const pz=Math.min(1,b.poise/(B2.max*.16));c.fillStyle="rgba(0,0,0,.6)";c.fillRect(bx+bw*.25,by+9*d,bw*.5,2*d);c.fillStyle=`rgba(255,210,110,${.6+.4*pz})`;c.fillRect(bx+bw*.25,by+9*d,bw*.5*pz,2*d);
 // 玩家（左上）：頭像＋HP＋終極＋復活
 const px=(land?28:14)*d,py=top0;
 const im=owIm(DU.me.id,DU.me.s?1:0,DU.me.fm||0),R0=22*d,cx=px+R0,cy=py+R0;
 c.save();c.beginPath();c.arc(cx,cy,R0,0,6.283);c.fillStyle="rgba(10,10,14,.85)";c.fill();c.clip();if(im&&im.complete&&im.naturalWidth)c.drawImage(im,cx-R0*1.1,cy-R0*1.05,R0*2.2,R0*2.2);c.restore();
 c.strokeStyle="#d8c08a";c.lineWidth=1.5*d;c.beginPath();c.arc(cx,cy,R0,0,6.283);c.stroke();
 const hx=cx+R0+8*d,hw=Math.min(190*d,W*.42),hp=p.hp/p.max;c.textAlign="left";c.font=`700 ${11*d}px "Cinzel","Noto Serif TC",serif`;c.fillStyle="#efe3c0";c.shadowColor="#000";c.shadowBlur=4*d;c.fillText(`${nm(DU.me)}  LV ${DU.me.L}`,hx,cy-8*d);c.shadowBlur=0;
 c.fillStyle="rgba(0,0,0,.7)";c.fillRect(hx,cy-3*d,hw,6*d);DU.phS=DU.phS==null?hp:(DU.phS>hp?DU.phS-(DU.phS-hp)*.04:hp);c.fillStyle="rgba(255,220,200,.5)";c.fillRect(hx,cy-3*d,hw*DU.phS,6*d);
 const g2=c.createLinearGradient(0,cy-3*d,0,cy+3*d);g2.addColorStop(0,hp>.3?"#e8d8a8":"#ff5a4a");g2.addColorStop(1,hp>.3?"#8a6a3a":"#7a1010");c.fillStyle=g2;c.fillRect(hx,cy-3*d,hw*hp,6*d);d3Frame2(c,hx,cy-3*d,hw,6*d,d);
 c.fillStyle="rgba(0,0,0,.7)";c.fillRect(hx,cy+6*d,hw*.7,3*d);c.fillStyle=p.ult>=100?`hsl(${40+20*Math.sin(t*6)},100%,65%)`:"#c8a24a";c.fillRect(hx,cy+6*d,hw*.7*p.ult/100,3*d);
 const mx=(DU.z?1:2)+(duHas("rev")?1:0);for(let i=0;i<mx;i++){const ix=hx+hw*.7+10*d+i*12*d,iy=cy+8*d;c.fillStyle=i<p.rev?"#ff6a8a":"rgba(255,255,255,.18)";c.beginPath();c.moveTo(ix,iy+4*d);c.bezierCurveTo(ix-6*d,iy-1*d,ix-3*d,iy-6*d,ix,iy-2.5*d);c.bezierCurveTo(ix+3*d,iy-6*d,ix+6*d,iy-1*d,ix,iy+4*d);c.fill()}
 if(DU.orbs.length){c.font=`${12*d}px serif`;DU.orbs.forEach((o,i)=>{const e=DU_ORB.find(x=>x[3]==o);if(e)c.fillText(e[0],hx+i*16*d,cy+24*d)})}
 // 技能冷卻
 [["b1",p.s1,5],["b2",p.s2,9]].forEach(([kk,cdv,m2])=>{const el=DU.root.querySelector("."+kk);if(!el)return;const f=cdv>0?cdv/(m2*(duHas("cd")?.75:1)):0;el.style.setProperty("--cd",f.toFixed(3));const cs=el.querySelector(".cs");if(cs)cs.textContent=f>0?Math.ceil(cdv):""});
 {const el=DU.root.querySelector(".bD");if(el)el.style.setProperty("--cd",p.dcd>0?(p.dcd/.75).toFixed(2):0);const e2=DU.root.querySelector(".bP");if(e2)e2.style.setProperty("--cd",p.pcd>0?(p.pcd/.8).toFixed(2):0);const u=DU.root.querySelector(".bU");if(u){u.classList.toggle("rdy",p.ult>=100);u.style.setProperty("--cd",(1-p.ult/100).toFixed(3))}}
 // 彈出字（PERFECT DODGE / PARRY 等）：細襯線＋橫向光線
 DU.pops.forEach((q,i)=>{const a=q.l<.1?q.l/.1:Math.max(0,1-(q.l-.65)/.45),sc=q.l<.1?1.35-q.l*3.5:1,y=H*.36-i*34*d;c.globalAlpha=a;const sz=(q.big?30:20)*d*sc;c.font=`700 ${sz}px "Cinzel","Noto Serif TC",serif`;c.textAlign="center";
  const lw=Math.min(W*.8,c.measureText(q.t).width+120*d),lg=c.createLinearGradient(W/2-lw/2,0,W/2+lw/2,0);lg.addColorStop(0,"rgba(0,0,0,0)");lg.addColorStop(.5,"rgba(0,0,0,.55)");lg.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=lg;c.fillRect(W/2-lw/2,y-sz*.95,lw,sz*1.3);
  c.strokeStyle=q.c;c.lineWidth=1*d;c.beginPath();c.moveTo(W/2-lw/2,y+sz*.38);c.lineTo(W/2+lw/2,y+sz*.38);c.stroke();c.shadowColor=q.c;c.shadowBlur=14*d;c.fillStyle="#fff";c.fillText(q.t,W/2,y);c.shadowBlur=0;c.fillStyle=q.c;c.globalAlpha=a*.55;c.fillText(q.t,W/2,y)});c.globalAlpha=1;
 // 招式名（中上，金邊橫幅）
 const sp=DU.splash;if(sp){const k2=sp.l,a=k2<.12?k2/.12:Math.max(0,1-(k2-.9)/.4),sl=k2<.15?(1-k2/.15)*60*d:0,sz=(sp.big?30:21)*d,y=H*(V.w>V.h?.3:.24);c.globalAlpha=a;c.font=`700 ${sz}px "Cinzel","Noto Serif TC",serif`;c.textAlign="center";const tw=c.measureText(sp.t).width+90*d;
  const lg=c.createLinearGradient(W/2-tw/2,0,W/2+tw/2,0);lg.addColorStop(0,"rgba(0,0,0,0)");lg.addColorStop(.2,"rgba(8,6,6,.7)");lg.addColorStop(.8,"rgba(8,6,6,.7)");lg.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=lg;c.fillRect(W/2-tw/2+sl,y-sz,tw,sz*1.45);
  c.fillStyle=sp.c;c.fillRect(W/2-tw/2+sl,y-sz,tw,1*d);c.fillRect(W/2-tw/2+sl,y+sz*.45,tw,1*d);c.shadowColor=sp.c;c.shadowBlur=18*d;c.fillStyle="#fff6e0";c.fillText(sp.t,W/2+sl,y+sz*.1);c.shadowBlur=0;c.globalAlpha=1}
 // 搖桿
 const j=DU.joy;if(j){const rc=DU.cv.getBoundingClientRect(),ox=(j.ox-rc.left)*d,oy=(j.oy-rc.top)*d;c.strokeStyle="rgba(230,210,170,.35)";c.lineWidth=1.5*d;c.beginPath();c.arc(ox,oy,55*d,0,6.283);c.stroke();c.fillStyle="rgba(230,210,170,.28)";c.beginPath();c.arc(ox+j.x*55*d,oy+j.y*55*d,20*d,0,6.283);c.fill()}
 // 讀取中
 c.restore()}
// ---------- 第一次進入魔王對決：操作教學（暫停，翻頁） ----------
{const st=document.createElement("style");st.textContent=`
.duTu{position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse,rgba(20,16,14,.8),rgba(2,2,4,.95));font-family:"Cinzel","Noto Serif TC",serif;color:#efe6cf}
.duTu .pg{width:min(88vw,400px);padding:22px 20px 16px;border:1px solid rgba(220,190,130,.6);background:linear-gradient(170deg,rgba(36,30,26,.96),rgba(12,10,12,.97));position:relative;text-align:center;animation:duIn .35s}
.duTu .pg:before{content:"";position:absolute;inset:5px;border:1px solid rgba(220,190,130,.22);pointer-events:none}
.duTu h3{background:none!important;border:none!important;box-shadow:none!important;padding:0!important;margin:0 0 4px;font-size:13px;letter-spacing:5px;color:#c8a86a}.duTu h2{margin:0 0 12px;font-size:22px;letter-spacing:3px}
.duTu svg{width:120px;height:90px;margin:4px auto 8px;display:block;stroke:#efe0b8;fill:none;stroke-width:1.6}
.duTu p{font:14px/1.7 "Noto Serif TC",serif;margin:0 0 12px;text-align:left;color:#e8dfc8}.duTu p b{color:#ffd88a}
.duTu .dots{display:flex;gap:6px;justify-content:center;margin:8px 0}.duTu .dots i{width:6px;height:6px;transform:rotate(45deg);background:#5a4a30}.duTu .dots i.on{background:#e8c070}
.duTu button{font:700 13px "Cinzel","Noto Serif TC",serif;letter-spacing:2px;padding:9px 22px;margin:0 4px;background:linear-gradient(#2a2420,#120e0c);color:#efe6cf;border:1px solid rgba(220,190,130,.6);border-radius:3px}`;document.head.appendChild(st)}
const DU_TU=[["移動與鎖定","LOCK ON",'<circle cx="60" cy="45" r="26"/><circle cx="60" cy="45" r="10"/><path d="M60 8v10M60 72v10M22 45h10M88 45h10"/>',"在<b>畫面左半邊按住拖曳</b>移動（電腦：WASD）。鏡頭會自動<b>鎖定魔王</b>，往上推＝朝魔王前進，左右＝繞著牠走。"],
 ["攻擊與技能","ATTACK · SKILL",'<path d="M20 75L80 15M68 12h14v14M40 55l10 10"/><circle cx="96" cy="58" r="10"/>',"<b>攻</b>：三段連擊，靠近是斬擊、遠距離放出能量彈。<b>技1</b> 扇形連射、<b>技2</b> 在魔王腳下引爆。按鈕上的圓形陰影是冷卻時間。"],
 ["看懂紅色範圍","TELEGRAPH",'<ellipse cx="60" cy="58" rx="44" ry="18"/><ellipse cx="60" cy="58" rx="26" ry="10"/><path d="M60 20v22M54 36l6 6 6-6"/>',"魔王出招前，地上會出現<b>紅色範圍</b>：填滿的瞬間就會命中，快點離開。<b>粉紅色</b>是大招，傷害非常高；「全場」大招要找到中間的安全圈。"],
 ["閃避","DODGE",'<path d="M14 45h40M40 28l18 17-18 17M64 28l18 17-18 17"/>',"<b>閃</b>：衝刺並短暫無敵。在攻擊命中前一瞬間閃開會觸發 <b>PERFECT DODGE</b>：時間變慢，接下來 3 次攻擊必定暴擊。"],
 ["格擋","PARRY",'<path d="M60 12l30 12v20c0 20-14 32-30 38-16-6-30-18-30-38V24z"/><path d="M48 46l9 9 16-18"/>',"<b>擋</b>：極短的格擋窗口。抓準命中時機按下會 <b>PARRY</b>，反擊並讓魔王<b>硬直</b>，此時受到的傷害 ×1.5。連續打出傷害會累積破防條（血條下方的金色細條），滿了會 <b>BREAK</b>。"],
 ["終極技與復活","ULTIMATE",'<path d="M60 8l9 22 24 2-18 15 6 24-21-13-21 13 6-24-18-15 24-2z"/>',"造成傷害會累積金色終極條，滿了按 <b>極</b> 發動連續大爆發。左上的 ♥ 是復活次數，倒下時會自動復活。祝你好運，獵人。"]];
function duTutor(done){const ov=document.createElement("div");ov.className="duTu";let i=0;const R=()=>{const p=DU_TU[i];ov.innerHTML=`<div class=pg><h3>${p[1]}</h3><h2>${p[0]}</h2><svg viewBox="0 0 120 90">${p[2]}</svg><p>${p[3]}</p><div class=dots>${DU_TU.map((_,k)=>`<i class="${k==i?"on":""}"></i>`).join("")}</div><div>${i?`<button data-b=-1>上一頁</button>`:`<button data-b=0>跳過</button>`}<button data-b=1>${i==DU_TU.length-1?"開始戰鬥":"下一頁"}</button></div></div>`;
  ov.querySelectorAll("button").forEach(b=>b.onclick=e=>{e.stopPropagation();const v=+b.dataset.b;if(v==0||(v==1&&i==DU_TU.length-1)){ov.remove();G.tu=G.tu||{};G.tu.duel=1;try{save()}catch(x){}done();return}i+=v;R()})};R();DU.root.appendChild(ov)}
{const _o=duOrbPick;duOrbPick=function(done){if(!(G.tu&&G.tu.duel)&&DU&&DU.root){return duTutor(()=>_o.call(this,done))}return _o.apply(this,arguments)}}
