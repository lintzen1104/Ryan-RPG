// ===== v191 CharacterRegistry／NPCRegistry（規範 v3.1 5.4、5.7、Phase 1）=====
// chars/registry.json：所有已抓骨角色（id、名稱、模型、三視圖、骨架、抓骨來源與驗證狀態、是否主角／NPC）。
// 新增角色只要把 GLB＋json 放進 chars/ 並在 registry.json 加一筆，不必改程式。只有 rig=="pass" 的才會被載入。
const CR={list:null,p:null,C:{}};
function crReg(){if(CR.p)return CR.p;return CR.p=fetch("chars/registry.json").then(r=>r.json()).then(j=>{CR.list=j.chars||[];return CR.list}).catch(()=>CR.list=[])}
function crGet(id){return(CR.list||[]).find(c=>c.id==id)}
// 共用：卡通材質（保留底色＋法線貼圖）＋邊緣光＋描邊。回傳材質的 uTint 供夜晚降亮
function crToon(mesh,ow){const o=mesh.material,grad=(window.H3&&H3.grad)||null,U={uTint:{value:new THREE.Color(1,1,1)}};
 const m=new THREE.MeshToonMaterial({map:o.map,normalMap:o.normalMap,gradientMap:grad});if(m.map)m.map.anisotropy=8;if(m.normalMap)m.normalMap.anisotropy=4;if(o.normalScale)m.normalScale.copy(o.normalScale);if(m.map)m.map.anisotropy=8;
 const SWU={uSway:{value:new THREE.Vector3()},uSwT:{value:Math.random()*10},uWind:{value:1}};U.SW=SWU;try{n12SwayAttr(mesh)}catch(e){}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,SWU,CRIM);if(mesh.geometry.attributes.aSway)n12SwayVS(s);s.fragmentShader="uniform vec3 uTint;uniform float uRimK,uKeyK,uCamK;uniform vec3 uRimC;\n"+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\nfloat nSk=0.;{vec3 c=diffuseColor.rgb;nSk=step(.42,c.r)*step(c.b+.06,c.r)*step(c.g,c.r+.02)*smoothstep(.03,.12,c.r-c.b);diffuseColor.rgb=mix(c,c*vec3(.94,.86,.82),nSk*.85);}\ndiffuseColor.rgb*=uTint;")
  .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nfloat rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.5);totalEmissiveRadiance+=diffuseColor.rgb*(.05+uKeyK)+uRimC*rim*uRimK*(1.-nSk*.7);{float ck=clamp((dot(normal,normalize(vec3(-.35,.5,.8)))+.25)/1.25,0.,1.);ck=mix(ck,smoothstep(.3,.62,ck),.6);totalEmissiveRadiance+=diffuseColor.rgb*uCamK*ck;}").replace("#include <output_fragment>","outgoingLight=mix(outgoingLight*.97/(1.+outgoingLight*.14),outgoingLight*.86/(1.+outgoingLight*.3),nSk);\n#include <output_fragment>")};
 m.customProgramCacheKey=()=>"crm";m.userData.U=U;mesh.material=m;
 const om=new THREE.MeshBasicMaterial({color:0x161423,side:THREE.BackSide});om.onBeforeCompile=s=>{Object.assign(s.uniforms,SWU,{uOLk:N12OLK});s.vertexShader="uniform float uOLk;\n"+s.vertexShader.replace("#include <begin_vertex>","float olD=clamp(-(modelViewMatrix*vec4(position,1.)).z/3.2,.22,1.);vec3 transformed=position+normal*("+(ow||.0075).toFixed(4)+"*uOLk*olD);");if(mesh.geometry.attributes.aSway)n12SwayVS(s)};om.customProgramCacheKey=()=>"crod"+(ow||.0075);
 const ol=new THREE.SkinnedMesh(mesh.geometry,om);ol.bind(mesh.skeleton,mesh.bindMatrix);ol.frustumCulled=false;mesh.parent.add(ol);ol.position.copy(mesh.position);ol.quaternion.copy(mesh.quaternion);ol.scale.copy(mesh.scale);return U}
// 載入一次（快取），之後每個實例用 SkeletonUtils.clone
function crLoad(id){if(CR.C[id])return CR.C[id];
 return CR.C[id]=crReg().then(()=>{const c=crGet(id);if(!c||c.rig!="pass")throw "norig:"+id;
  return Promise.all([fetch(c.meta).then(r=>r.json()),new Promise((ok,no)=>new THREE.GLTFLoader().load(c.model,ok,undefined,no))]).then(([M,gl])=>{
   const sc=gl.scene;let mesh=null;sc.traverse(n=>{if(n.isSkinnedMesh){mesh=n;n.frustumCulled=false}});
   const bb=new THREE.Box3().setFromObject(sc),h=bb.max.y-bb.min.y||1.9;sc.scale.setScalar(1/h);sc.position.y=-bb.min.y/h;
   const U=mesh?crToon(mesh):null;const clip={};for(const a of gl.animations)clip[a.name]=a;return{c,sc,clip,M,h,U}})})}
function crInst(R){const g=new THREE.Group(),sc=THREE.SkeletonUtils.clone(R.sc);g.add(sc);sc.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});
 const mx=new THREE.AnimationMixer(sc),act={};for(const k in R.clip)act[k]=mx.clipAction(R.clip[k]);
 const bone={};sc.traverse(n=>{if(n.isBone)bone[n.name.replace("mixamorig","").replace(":","")]=n});return{g,mx,act,bone,R,cur:null}}
function crPlay(I,name,fade,once){const a=I.act[name];if(!a||I.cur===name)return;const p=I.act[I.cur];a.reset();a.enabled=true;a.setEffectiveWeight(1);
 if(once){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}a.play();if(p)p.crossFadeTo(a,fade==null?.3:fade,false);I.cur=name}
// ---------- NPC：訓練家 NPC 用 npcboy／npcgirl 正式模型（取代舊的角色重建模型）----------
// 行為：待機（每人隨機起始時間，不同步）、玩家 6 格內轉身看玩家（頭先轉、身體慢）、第一次走近揮手、2.5 格內說話動作。
const NPCR={m:new Map(),lt:0};
function np3Step(dt){if(!window.W3||!W3.sc)return;const now=performance.now();let n=0;crReg();
 const ids=(CR.list||[]).filter(c=>c.npc&&c.rig=="pass").map(c=>c.id);
 for(const[e,N]of NP3.m){if(now-N.seen>1200||Math.hypot(e.x-OW.px,e.y-OW.py)>36){if(N.I)W3.sc.remove(N.I.g);NP3.m.delete(e);continue}
  if(!N.I&&!N.ld&&ids.length&&n<10){N.ld=1;const h=Math.abs((e.id|0)*2654435761>>>0),id=ids[h%ids.length];N.yaw=(h%628)/100;
   crLoad(id).then(R=>{if(!NP3.m.has(e))return;const I=crInst(R);N.I=I;I.g.scale.setScalar(1.7);W3.sc.add(I.g);crPlay(I,"Idle",0);const a=I.act.Idle;a.time=Math.random()*a.getClip().duration;a.timeScale=.9+Math.random()*.2}).catch(()=>{N.bad=1})}
  const I=N.I;if(!I)continue;n++;
  const gy=o3G(e.x,e.y),d=Math.hypot(OW.px-e.x,OW.py-e.y);I.g.position.set(e.x,gy,e.y);
  const look=d<6,want=look?Math.atan2(OW.px-e.x,OW.py-e.y):N.yaw;let dd=want-(N.cy==null?want:N.cy);dd=Math.atan2(Math.sin(dd),Math.cos(dd));
  N.cy=(N.cy==null?want:N.cy)+dd*Math.min(1,dt*(look?2.2:1.2));I.g.rotation.y=N.cy;
  // 動作狀態
  if(d<5&&!N.waved){N.waved=1;crPlay(I,"Wave",.25,true);N.wt=now}
  else if(I.cur=="Wave"&&now-N.wt>1800)crPlay(I,d<2.5?"Talk":"Idle",.35);
  else if(I.cur!="Wave"){const st=d<2.5?"Talk":"Idle";if(st!=I.cur)crPlay(I,st,.4)}
  if(d>9)N.waved=0;
  I.mx.update(dt);
  // 頭先轉向玩家（剩下的角度由頭補，限制 ±50°）
  const hb=I.bone.Head;if(hb&&look){let a=Math.atan2(OW.px-e.x,OW.py-e.y)-N.cy;a=Math.atan2(Math.sin(a),Math.cos(a));a=Math.max(-.85,Math.min(.85,a));N.hy=(N.hy||0)+(a-(N.hy||0))*Math.min(1,dt*6)}else N.hy=(N.hy||0)*Math.max(0,1-dt*4);
  if(hb&&Math.abs(N.hy||0)>.002)hb.rotateY(N.hy);
  try{const nn=W3.U.uNight.value,kc=1-nn*.45;if(I.R.U){I.R.U.uTint.value.setRGB(kc,kc,kc*(1+nn*.2));I.R.U.SW.uSwT.value+=dt*.5}}catch(e){}}}
// NP3 由 o3Obj 收集（layer_hero3d）。舊的 H3META 前提改為 registry 已載入
{const _o=o3Obj;o3Obj=function(c,k,a){if(k==5&&a&&!a.rare&&window.W3&&W3.on&&THREE.SkeletonUtils&&CR.list&&CR.list.some(x=>x.npc&&x.rig=="pass")){NP3.m.has(a)?NP3.m.get(a).seen=performance.now():NP3.m.set(a,{seen:performance.now()});return}return _o.apply(this,arguments)}}
setTimeout(()=>{try{crReg()}catch(e){}},1500);
// ---------- v193：野生訓練家減量＋名牌、路人 ----------
// 訓練家原本約 280 個（owEnts 每 3 個實體 2 個）。依 id 固定雜湊只保留約 3 成；ID 不變，已擊敗紀錄 G.ow.d 不受影響。
const NPC_KEEP=.3;
function npcKeep(e){if(e.it||e.ch||e.rare||e.id>=1000)return true;const h=((e.id*2654435761)>>>0)%1000;return h<NPC_KEEP*1000}
setInterval(()=>{try{if(typeof OW!="undefined"&&OW.E&&!OW.E._thin){const k=OW.E.filter(npcKeep);OW.E.splice(0,OW.E.length,...k);OW.E._thin=1}}catch(e){}},400);
// 名牌：canvas 貼圖的 Sprite（深色底、金框、劍標）
function npcTag(txt,col){const c=document.createElement("canvas");c.width=256;c.height=64;const x=c.getContext("2d");
 x.fillStyle="rgba(18,22,40,.78)";x.strokeStyle=col||"#e8c87a";x.lineWidth=3;const r=16;x.beginPath();x.moveTo(r,4);x.arcTo(252,4,252,60,r);x.arcTo(252,60,4,60,r);x.arcTo(4,60,4,4,r);x.arcTo(4,4,252,4,r);x.closePath();x.fill();x.stroke();
 x.font="700 30px 'Noto Serif TC',serif";x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff3d6";x.fillText(txt,128,34);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));sp.renderOrder=999;sp.scale.set(2.3,.58,1);return sp}
{const _n=np3Step;np3Step=function(dt){_n.apply(this,arguments);try{for(const[e,N]of NP3.m){const I=N.I;if(!I)continue;
 if(!N.tag){N.tag=npcTag("⚔ 野生訓練家");W3.sc.add(N.tag)}const d=Math.hypot(OW.px-e.x,OW.py-e.y);N.tag.visible=I.g.parent&&d<16&&!(typeof SXR!="undefined"&&SXR.on);N.tag.position.set(e.x,I.g.position.y+2.25,e.y);N.tag.material.opacity=Math.max(0,Math.min(1,(16-d)/4));try{const dc=W3.cam.position.distanceTo(N.tag.position);if(!N.tag.userData.s0)N.tag.userData.s0=N.tag.scale.clone();N.tag.scale.copy(N.tag.userData.s0).multiplyScalar(Math.max(.08,Math.min(1,dc/14)));if(dc<2.5)N.tag.visible=false}catch(x){}}
 for(const[e,N]of NPCR.gone)if(N.tag){W3.sc.remove(N.tag)}NPCR.gone.clear()}catch(err){}}}
NPCR.gone=new Map();
{const _d=NP3.m.delete.bind(NP3.m);NP3.m.delete=k=>{const N=NP3.m.get(k);if(N)NPCR.gone.set(k,N);return _d(k)}}
// 路人：起始城鎮 4 人＋每個村落 1 人（最多 10），在附近可走的地方散步、停下休息；玩家靠近會停下、轉向、揮手並冒出一句話
const PSB={L:null,lines:["今天天氣真好呢。","聽說北邊的山上有發光的晶石……","最近野生寶可夢好像變多了。","你也是旅行者嗎？路上小心喔。","村子後面的遺跡，晚上會傳出聲音。","我家的寶可夢最喜歡曬太陽了。","商店的傷藥又漲價了……","你看過天空中的浮島嗎？"]};
function psbInit(){if(PSB.L||typeof OW=="undefined"||!OW.T||!CR.list)return;const L=[],c=OWN/2;const ok=(x,y)=>{try{return owFree(x,y)&&owT(Math.floor(x),Math.floor(y))!=7}catch(e){return false}};
 const add=(cx,cy,n,seed)=>{for(let k=0,t=0;k<n&&t<60;t++){const a=owh(seed,t,31)*6.283,r=3+owh(seed,t,37)*7,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(ok(x,y)){L.push({x,y,hx:x,hy:y,id:L.length,yaw:a,st:"idle",t:1+owh(seed,t,41)*3,ok});k++}}};
 add(c+.5,c+.5,4,7);try{(window.VIL||[]).slice(0,6).forEach((v,i)=>{const h=v.h&&v.h[0];if(h)add(h[0]+h[2]/2,h[1]+h[3]+1.5,1,100+i)})}catch(e){}
 PSB.L=L}
function psbStep(dt){psbInit();if(!PSB.L||!window.W3||!W3.sc)return;const ids=(CR.list||[]).filter(c=>c.npc&&c.rig=="pass").map(c=>c.id);if(!ids.length)return;
 for(const P of PSB.L){const d=Math.hypot(OW.px-P.x,OW.py-P.y);
  if(d>40){if(P.I){W3.sc.remove(P.I.g);P.I=null;P.ld=0}if(P.bub){P.bub.remove();P.bub=null}continue}
  if(!P.I){if(!P.ld){P.ld=1;crLoad(ids[(P.id+1)%ids.length]).then(R=>{const I=crInst(R);I.g.scale.setScalar(1.7);P.I=I;W3.sc.add(I.g);crPlay(I,"Idle",0);I.act.Idle.time=Math.random()*3}).catch(()=>{})}continue}
  const I=P.I,R=I.R,k=1.7/R.h,vw=((R.M.clips.Walk||{}).stride_speed||1.6)*k;
  // 狀態機：idle（停留）→ walk（往隨機目標）；玩家 3 格內＝greet
  if(d<3){if(P.st!="greet"){P.st="greet";crPlay(I,"Wave",.25,true);P.gt=performance.now();psbSay(P)}}
  else if(P.st=="greet"&&d>4.5){P.st="idle";P.t=1.5;crPlay(I,"Idle",.35)}
  if(P.st=="greet"){const want=Math.atan2(OW.px-P.x,OW.py-P.y);let dd=want-P.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));P.yaw+=dd*Math.min(1,dt*4);if(I.cur=="Wave"&&performance.now()-P.gt>1800)crPlay(I,"Talk",.35)}
  else if(P.st=="idle"){P.t-=dt;if(P.t<=0){for(let i=0;i<8;i++){const a=Math.random()*6.283,r=1.5+Math.random()*5,x=P.hx+Math.cos(a)*r,y=P.hy+Math.sin(a)*r;if(P.ok(x,y)){P.tx=x;P.ty=y;P.st="walk";crPlay(I,"Walk",.3);break}}if(P.st!="walk")P.t=2}}
  else if(P.st=="walk"){const dx=P.tx-P.x,dy=P.ty-P.y,l=Math.hypot(dx,dy),sp=vw*.85;
   if(l<.15){P.st="idle";P.t=2+Math.random()*4;crPlay(I,"Idle",.35)}else{const nx=P.x+dx/l*sp*dt,ny=P.y+dy/l*sp*dt;if(P.ok(nx,ny)){P.x=nx;P.y=ny}else{P.st="idle";P.t=1;crPlay(I,"Idle",.3)}
    const want=Math.atan2(dx,dy);let dd=want-P.yaw;dd=Math.atan2(Math.sin(dd),Math.cos(dd));P.yaw+=dd*Math.min(1,dt*5);if(I.act.Walk)I.act.Walk.timeScale=(sp/vw)}}
  I.g.position.set(P.x,o3G(P.x,P.y),P.y);I.g.rotation.y=P.yaw;I.mx.update(dt);
  try{const nn=W3.U.uNight.value,kc=1-nn*.45;if(R.U)R.U.uTint.value.setRGB(kc,kc,kc*(1+nn*.2))}catch(e){}
  if(P.bub){const v=new THREE.Vector3(P.x,I.g.position.y+2.1,P.y).project(W3.cam),cv=W3.R.domElement.getBoundingClientRect();
   if(v.z>1||performance.now()-P.bt>4500){P.bub.remove();P.bub=null}else{P.bub.style.left=(cv.left+(v.x*.5+.5)*cv.width)+"px";P.bub.style.top=(cv.top+(-v.y*.5+.5)*cv.height)+"px"}}}}
function psbSay(P){for(const Q of PSB.L||[])if(Q.bub){Q.bub.remove();Q.bub=null}const b=document.createElement("div");b.className="psbB";b.textContent=PSB.lines[(P.id*3+((performance.now()/9000)|0))%PSB.lines.length];document.body.appendChild(b);P.bub=b;P.bt=performance.now();
 if(!document.getElementById("psbS")){const s=document.createElement("style");s.id="psbS";s.textContent=".psbB{position:fixed;transform:translate(-50%,-100%);max-width:62vw;padding:7px 12px;border-radius:12px;background:rgba(255,250,238,.95);color:#2a2433;font:600 13px 'Noto Serif TC',serif;border:1.5px solid #c9a95e;box-shadow:0 3px 10px rgba(0,0,0,.3);z-index:25;pointer-events:none;animation:psbIn .25s ease-out}.psbB::after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-6px;border:6px solid transparent;border-top-color:rgba(255,250,238,.95);border-bottom:0}@keyframes psbIn{from{opacity:0;transform:translate(-50%,-80%)}}";document.head.appendChild(s)}}
{const _n=np3Step;np3Step=function(dt){_n.apply(this,arguments);try{if(S=="world")psbStep(dt);else if(PSB.L)for(const P of PSB.L)if(P.bub){P.bub.remove();P.bub=null}}catch(e){console.error("psb",e)}}}
