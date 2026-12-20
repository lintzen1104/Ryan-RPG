// ===== v218 流暢度與防卡死（規範 19.4 效能測試）=====
// 1) 主迴圈防卡死：base 的 owLoop／duLoop 只要任何一層丟例外，requestAnimationFrame 就不會再排程 → 大世界／魔王對決整個停住。
//    改寫成 try/catch 版本（邏輯與原本相同），錯誤只記一次到 MM.err（🧰 資源與模式狀態看得到）。
// 2) 角色 LOD＋視錐剔除：crInst 產生的 NPC／路人／劇情角色原本 frustumCulled=false、遠近都畫 3 萬面＋描邊外殼。
//    現在每幀依鏡頭距離切換：14 m 內原模型＋描邊；更遠用減面模型 chars/<id>_lo.glb（gltf-transform simplify 22%，
//    只有網格與蒙皮，綁在同一副骨架上，動作完全同步）；畫面外的整個不畫。劇情演出中一律原模型。
// 3) 城鎮／村落建築合併：bld3Build 產生的上千個小方塊（牆、柱、窗、屋頂…）依「材質外觀＋24 格區塊」合併成少數幾個網格（draw call 大減）。
// 4) 著色器預熱：進大世界後找空檔把所有世界事件的材質先編譯（R.compile），避免事件第一次出現時卡一下；
//    事件清除時釋放幾何／材質（原本沒釋放，長時間遊玩會累積 GPU 記憶體）。
// 5) 自動畫質：實機上連續偵測 fps，太低就逐級降低解析度倍率、陰影貼圖、遠處描邊（4 級，記在 localStorage pfq），
//    順暢一段時間再慢慢升回去。自動化測試（navigator.webdriver）時關閉。
const PF={ms:new WeakSet(),L:[],lo:{},err:{},warm:0,olK:1,v:null,q:{on:!navigator.webdriver,lv:0,n:0,t0:0,cool:0,good:0,last:0,sh0:0}};
try{PF.q.lv=Math.max(0,Math.min(3,+(localStorage.getItem("pfq")||0)||0))}catch(e){}
function pfErr(e,w){const m=String(e&&e.message||e);if(PF.err[m])return;PF.err[m]=1;console.error("loop:"+w,e);try{MM.err.unshift({k:S+"/"+w,m,t:Date.now()});MM.err.length=Math.min(MM.err.length,20)}catch(_){}}
// ---------- 1) 主迴圈 ----------
owLoop=function(t){if(S!="world"||!$("wc")){OW.run=0;return}const dt=Math.min(50,t-OW.last);OW.last=t;
 try{owUpd(dt)}catch(e){pfErr(e,"owUpd")}try{if(S=="world")owDraw(t)}catch(e){pfErr(e,"owDraw")}requestAnimationFrame(owLoop)};
if(typeof duLoop=="function")duLoop=function(now){if(!DU||!DU.run||S!="duel")return;let dt=Math.min(.05,(now-DU.last)/1000);DU.last=now;const real=dt;
 try{if(DU.hs>0){DU.hs-=dt;dt*=.05}else if(DU.slow>0){DU.slow-=dt;dt*=.35}
  if(DU.go&&!DU.res&&!document.querySelector("#duRoot .duOv"))duStep(dt,real)}catch(e){pfErr(e,"duStep")}
 try{duDraw(real)}catch(e){pfErr(e,"duDraw")}requestAnimationFrame(duLoop)};
// ---------- 2) 角色 LOD ----------
function pfLo(id){if(!/^npc(boy|girl)$/.test(id||""))return null;if(PF.lo[id])return PF.lo[id];
 return PF.lo[id]=new Promise(ok=>{try{new THREE.GLTFLoader().load("chars/"+id+"_lo.glb",g=>{let m=null;g.scene.traverse(n=>{if(n.isSkinnedMesh&&!m)m=n});ok(m?m.geometry:null)},undefined,()=>ok(null))}catch(e){ok(null)}})}
{const _i=crInst;crInst=function(R){const I=_i.apply(this,arguments);try{const sk=[];I.g.traverse(o=>{if(o.isSkinnedMesh)sk.push(o)});
 const hi=sk.find(o=>o.material&&o.material.side!==THREE.BackSide),ol=sk.filter(o=>o!==hi);if(hi){const E={g:I.g,hi:[hi],ol,lo:null,miss:0};PF.L.push(E);PF.ms.add(hi);for(const o of ol)PF.ms.add(o);
  const p=pfLo(R&&R.c&&R.c.id);if(p)p.then(geo=>{if(!geo||!hi.parent)return;const lo=new THREE.SkinnedMesh(geo,hi.material);lo.bind(hi.skeleton,hi.bindMatrix);lo.frustumCulled=false;lo.castShadow=hi.castShadow;lo.receiveShadow=hi.receiveShadow;
   lo.position.copy(hi.position);lo.quaternion.copy(hi.quaternion);lo.scale.copy(hi.scale);lo.layers.set(1);lo.userData.pfLo=1;hi.parent.add(lo);PF.ms.add(lo);E.lo=lo})}}catch(e){console.error("pf",e)}return I}}
// 全部 W3 場景裡的蒙皮角色（寶可夢、坐騎、夥伴、劇情演員）：開啟原生視錐剔除（包圍球放大 2.2 倍以涵蓋動作／站立姿勢），
// 遠處描邊外殼改到圖層 1（鏡頭只看圖層 0）。用圖層而不是 visible，避免和其他程式自己的顯示／隱藏打架。
function pfLay(o,on){const want=on?0:1;if(o.layers.mask!==(1<<want))o.layers.set(want)}
function pfCull(m){if(m.userData.pfC)return;m.userData.pfC=1;const g=m.geometry;if(!g)return;if(!g.userData.pfBS){if(!g.boundingSphere)g.computeBoundingSphere();g.boundingSphere.radius*=2.2;g.userData.pfBS=1}m.frustumCulled=true}
function pfScan(){const pl=typeof N12!="undefined"&&N12.R?N12.R.g:null,known=new Set();for(const E of PF.L)known.add(E.g);
 for(const c of W3.sc.children){if(c===pl||known.has(c)||c===W3.tg||c.isInstancedMesh)continue;if(c.userData.pfN===c.children.length)continue;c.userData.pfN=c.children.length;
  const sk=[];c.traverse(o=>{if(o.isSkinnedMesh&&!PF.ms.has(o))sk.push(o)});if(!sk.length)continue;let has=false;for(const E of PF.L)if(E.g===c)has=true;if(has)continue;
  const ol=sk.filter(o=>o.material&&o.material.side===THREE.BackSide),hi=sk.filter(o=>ol.indexOf(o)<0);PF.L.push({g:c,hi,ol,lo:null,miss:0,gen:1})}}
function pfChars(now){if(!W3.cam)return;const v=PF.v||(PF.v={p:new THREE.Vector3()});const cam=W3.cam,story=typeof SXR!="undefined"&&SXR.on;
 if(!PF.sc||now-PF.sc>1000){PF.sc=now;try{pfScan()}catch(e){}}
 for(let i=PF.L.length-1;i>=0;i--){const E=PF.L[i],g=E.g;let r=g;while(r.parent)r=r.parent;if(r!==W3.sc){if(++E.miss>3600||E.gen)PF.L.splice(i,1);continue}E.miss=0;
  if(E.gen){const sk=[];g.traverse(o=>{if(o.isSkinnedMesh&&!PF.ms.has(o))sk.push(o)});if(sk.length!==E.hi.length+E.ol.length){E.ol=sk.filter(o=>o.material&&o.material.side===THREE.BackSide);E.hi=sk.filter(o=>E.ol.indexOf(o)<0)}}
  for(const m of E.hi)pfCull(m);for(const m of E.ol)pfCull(m);if(E.lo)pfCull(E.lo);
  v.p.setFromMatrixPosition(g.matrixWorld);const d=v.p.distanceTo(cam.position),useLo=!!E.lo&&!story&&d>14;
  for(const m of E.hi)pfLay(m,!useLo);if(E.lo)pfLay(E.lo,useLo);const olOn=!useLo&&(story||d<16*PF.olK);for(const m of E.ol)pfLay(m,olOn)}}
// ---------- 3) 建築合併 ----------
function pfMerge(root,cell){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),G={},tp=new THREE.Vector3();
 root.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.pfm||!o.geometry||!o.geometry.attributes.position||Array.isArray(o.material))return;const m=o.material;
  const sig=[m.type,m.map?m.map.uuid:"",m.color?m.color.getHexString():"",m.emissive?m.emissive.getHexString():"",m.side,m.transparent?1:0,m.opacity,o.castShadow?1:0,o.receiveShadow?1:0].join("|");
  tp.setFromMatrixPosition(o.matrixWorld);const key=sig+"@"+Math.floor(tp.x/cell)+","+Math.floor(tp.z/cell);(G[key]=G[key]||{m,cs:o.castShadow,rs:o.receiveShadow,L:[]}).L.push(o)});
 let n0=0,n1=0;const M=new THREE.Matrix4();
 for(const k in G){const g=G[k];if(g.L.length<2)continue;let tot=0;const parts=[];
  for(const o of g.L){const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();geo.applyMatrix4(M.multiplyMatrices(inv,o.matrixWorld));parts.push(geo);tot+=geo.attributes.position.count}
  const P=new Float32Array(tot*3),Nn=new Float32Array(tot*3),U=new Float32Array(tot*2);let off=0;
  for(const geo of parts){const c=geo.attributes.position.count,a=geo.attributes;P.set(a.position.array.subarray(0,c*3),off*3);if(a.normal)Nn.set(a.normal.array.subarray(0,c*3),off*3);if(a.uv)U.set(a.uv.array.subarray(0,c*2),off*2);off+=c;geo.dispose()}
  const bg=new THREE.BufferGeometry();bg.setAttribute("position",new THREE.BufferAttribute(P,3));bg.setAttribute("normal",new THREE.BufferAttribute(Nn,3));bg.setAttribute("uv",new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();bg.computeBoundingBox();
  const mm=new THREE.Mesh(bg,g.m);mm.castShadow=g.cs;mm.receiveShadow=g.rs;mm.userData.pfm=1;root.add(mm);
  for(const o of g.L){if(o.parent)o.parent.remove(o);o.geometry.dispose()}n0+=g.L.length;n1++}
 return[n0,n1]}
{const _b=bld3Build;bld3Build=function(){const r=_b.apply(this,arguments);try{if(W3.bld&&!W3.bld.userData.pfm){W3.bld.userData.pfm=1;PF.mg=pfMerge(W3.bld,24)}}catch(e){console.error("pfMerge",e)}return r}}
// ---------- 4) 事件材質預熱＋釋放 ----------
if(typeof evClear3=="function")evClear3=function(){const o=WEV.o;if(!o)return;
 for(const m of o.all){if(m.parent)m.parent.remove(m);try{m.traverse(n=>{if(n.geometry&&!n.isSprite)n.geometry.dispose();const ms=n.material?(Array.isArray(n.material)?n.material:[n.material]):[];
  for(const q of ms){if(q.map&&q.map!==EV_GLOW&&q.map.isCanvasTexture)q.map.dispose();q.dispose()}})}catch(_){}}WEV.o=null};
function pfWarm(){if(PF.warm||typeof WEV=="undefined"||typeof EV_T=="undefined"||!W3.R||!W3.cam)return;if(typeof SXR!="undefined"&&SXR.on)return;
 PF.warm=1;const sv={e:WEV.e,o:WEV.o},t0=performance.now();
 try{for(const k of Object.keys(EV_T)){WEV.o=null;WEV.e={k,x:OW.px,y:OW.py,s:-77,id:25,pts:[[OW.px+1,OW.py]],mx:OW.px,my:OW.py};evBuild3();if(WEV.o){for(const m of WEV.o.all)m.visible=true;try{W3.R.compile(W3.sc,W3.cam)}catch(_){}}evClear3()}}catch(e){console.error("pfWarm",e)}
 WEV.e=sv.e;WEV.o=sv.o;PF.warmMs=Math.round(performance.now()-t0)}
// ---------- 5) 自動畫質 ----------
function pfApply(){const Q=PF.q,L=Q.lv;if(!W3.R)return;if(!Q.d0)Q.d0=Math.min(devicePixelRatio||1,W3Q.dpr||1.75);const d0=Q.d0;
 const t=[d0,Math.max(1,d0*.8),Math.min(d0,1),Math.min(d0,1)*.8][L];if(Math.abs(W3.R.getPixelRatio()-t)>.01){W3.R.setPixelRatio(t)}W3Q.dpr=L?t:Q.dq||W3Q.dpr;
 if(W3.sun&&W3.sun.shadow){if(!Q.sh0)Q.sh0=W3.sun.shadow.mapSize.x||1024;const sm=L>=2?Math.min(512,Q.sh0):Q.sh0;if(W3.sun.shadow.mapSize.x!==sm){W3.sun.shadow.mapSize.set(sm,sm);if(W3.sun.shadow.map){W3.sun.shadow.map.dispose();W3.sun.shadow.map=null}}}
 PF.olK=L>=2?.55:1}
function pfGov(now){const Q=PF.q;if(!Q.on)return;if(!Q.dq)Q.dq=W3Q.dpr;
 if(document.hidden||now-Q.last>400||(typeof SXR!="undefined"&&SXR.on)){Q.last=now;Q.t0=now;Q.n=0;return}Q.last=now;Q.n++;
 const el=now-Q.t0;if(el<2500)return;const fps=Q.n*1000/el;Q.t0=now;Q.n=0;PF.fps=Math.round(fps);
 if(fps<(Q.lv>=2?30:38)&&Q.lv<3&&now>Q.cool){Q.lv++;Q.cool=now+4000;Q.good=0;pfApply();try{localStorage.setItem("pfq",Q.lv)}catch(_){}return}
 if(fps>52&&Q.lv>0&&now>Q.cool){if(++Q.good>=4){Q.lv--;Q.good=0;Q.cool=now+15000;pfApply();try{localStorage.setItem("pfq",Q.lv)}catch(_){}}}else Q.good=0}
// ---------- 每幀 ----------
{const _w=w3Frame;w3Frame=function(tm){try{if(W3.ok&&W3.on&&S=="world"){const now=performance.now();
 if(!PF.ap){PF.ap=1;pfApply()}pfChars(now);pfGov(now);if(!PF.warm){PF.wt=PF.wt||now;if(now-PF.wt>4000&&typeof N12!="undefined"&&N12.R)pfWarm()}}}catch(e){pfErr(e,"pf")}return _w.apply(this,arguments)}}
