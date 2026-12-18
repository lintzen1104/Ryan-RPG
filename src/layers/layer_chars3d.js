// ===== v191 CharacterRegistry／NPCRegistry（規範 v3.1 5.4、5.7、Phase 1）=====
// chars/registry.json：所有已抓骨角色（id、名稱、模型、三視圖、骨架、抓骨來源與驗證狀態、是否主角／NPC）。
// 新增角色只要把 GLB＋json 放進 chars/ 並在 registry.json 加一筆，不必改程式。只有 rig=="pass" 的才會被載入。
const CR={list:null,p:null,C:{}};
function crReg(){if(CR.p)return CR.p;return CR.p=fetch("chars/registry.json").then(r=>r.json()).then(j=>{CR.list=j.chars||[];return CR.list}).catch(()=>CR.list=[])}
function crGet(id){return(CR.list||[]).find(c=>c.id==id)}
// 共用：卡通材質（保留底色＋法線貼圖）＋邊緣光＋描邊。回傳材質的 uTint 供夜晚降亮
function crToon(mesh,ow){const o=mesh.material,grad=(window.H3&&H3.grad)||null,U={uTint:{value:new THREE.Color(1,1,1)}};
 const m=new THREE.MeshToonMaterial({map:o.map,normalMap:o.normalMap,gradientMap:grad});if(o.normalScale)m.normalScale.copy(o.normalScale);if(m.map)m.map.anisotropy=8;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.fragmentShader="uniform vec3 uTint;\n"+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb*=uTint;")
  .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nfloat rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.5);totalEmissiveRadiance+=diffuseColor.rgb*.05+vec3(.85,.9,1.)*rim*.12;")};
 m.customProgramCacheKey=()=>"crm";m.userData.U=U;mesh.material=m;
 const om=new THREE.MeshBasicMaterial({color:0x161423,side:THREE.BackSide});om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+(ow||.0075).toFixed(4)+";")};om.customProgramCacheKey=()=>"cro"+(ow||.0075);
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
  try{const nn=W3.U.uNight.value,kc=1-nn*.45;if(I.R.U)I.R.U.uTint.value.setRGB(kc,kc,kc*(1+nn*.2))}catch(e){}}}
// NP3 由 o3Obj 收集（layer_hero3d）。舊的 H3META 前提改為 registry 已載入
{const _o=o3Obj;o3Obj=function(c,k,a){if(k==5&&a&&!a.rare&&window.W3&&W3.on&&THREE.SkeletonUtils&&CR.list&&CR.list.some(x=>x.npc&&x.rig=="pass")){NP3.m.has(a)?NP3.m.get(a).seen=performance.now():NP3.m.set(a,{seen:performance.now()});return}return _o.apply(this,arguments)}}
setTimeout(()=>{try{crReg()}catch(e){}},1500);
