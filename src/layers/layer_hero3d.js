// ===== v186 主角真 3D 模型（Blender 重建＋骨架動作），取代立牌／紙偶 =====
// 模型 hero3d/h<i>_<o>.glb：src/tools/hero3d/build.py 由設定圖正／側面輪廓在 Blender 重建（超橢圓截面 visual hull → 減面 → 平滑），
// 13 根骨頭、8 個動作（idle walk run climb glide ride throw jump）。貼圖不在 GLB 裡：遊戲用三張設定圖依「綁定姿勢座標＋法線」投影
// （正面／背面／側面加權混合），所以骨架動起來貼圖也跟著；外加賽璐璐描邊（反向外殼）、邊緣光。
const H3={C:{},A:null,st:"",t0:0},H3B="hero3d/";
let H3META=null;
function h3Meta(){if(H3META)return Promise.resolve(H3META);if(H3.mp)return H3.mp;return H3.mp=fetch(H3B+"meta.json").then(r=>r.json()).then(j=>H3META=j)}
function h3Tex(src){const t=new THREE.TextureLoader().load(src);t.anisotropy=8;return t}
function h3Mat(i,o,M){const pre=o?"w":"",hb=M.b?1:0,U={tF:{value:h3Tex(HB+"h"+i+"_"+pre+"f.webp")},tS:{value:h3Tex(HB+"h"+i+"_"+pre+"s.webp")},tB:{value:hb?h3Tex(HB+"h"+i+"_"+pre+"b.webp"):null},
  uF:{value:new THREE.Vector2(M.f[0],M.f[1])},uS:{value:new THREE.Vector2(M.s[0],M.s[1])},uB:{value:new THREE.Vector2(...(M.b||M.f))},uDS:{value:M.ds||.62},uHB:{value:hb},uTint:{value:new THREE.Color(1,1,1)}};
 if(!H3.grad){const d=new Uint8Array([95,95,95,255,170,170,170,255,232,232,232,255,255,255,255,255]);H3.grad=new THREE.DataTexture(d,4,1);H3.grad.minFilter=H3.grad.magFilter=THREE.NearestFilter;H3.grad.needsUpdate=true}
 const m=new THREE.MeshToonMaterial({gradientMap:H3.grad});m.userData.U=U;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader="varying vec3 vBP;varying vec3 vBN;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvBP=position;vBN=normal;");
  s.fragmentShader="varying vec3 vBP;varying vec3 vBN;uniform sampler2D tF,tS,tB;uniform vec2 uF,uS,uB;uniform float uDS,uHB;uniform vec3 uTint;\n"+s.fragmentShader
   .replace("#include <map_fragment>",`vec3 bn=normalize(vBN);float vy=clamp(vBP.y,.001,.999);
    vec4 cf=texture2D(tF,vec2((vBP.x+uF.x)/uF.y,vy));vec4 cs=texture2D(tS,vec2((uS.x-vBP.z/uDS)/uS.y,vy));
    vec4 cb=uHB>.5?texture2D(tB,vec2((uB.x-vBP.x)/uB.y,vy)):vec4(0.);
    float wf=pow(max(bn.z,0.),1.6)*cf.a,wb=pow(max(-bn.z,0.),1.6)*cb.a,ws=pow(abs(bn.x),1.6)*cs.a*.9;
    if(bn.z<-.2&&uHB<.5)ws+=.6*cs.a;
    float wt=wf+wb+ws;vec3 hc=wt>.02?(cf.rgb*wf+cb.rgb*wb+cs.rgb*ws)/wt:(cf.a>.3?cf.rgb:cs.a>.3?cs.rgb:cb.rgb);
    hc=pow(hc,vec3(2.2))*uTint;diffuseColor.rgb*=hc;`)
   .replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
    float rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);totalEmissiveRadiance+=hc*.07+vec3(1.,.93,.86)*rim*.1;`)};
 m.customProgramCacheKey=()=>"h3m";return m}
function h3Outline(mesh){const om=new THREE.MeshBasicMaterial({color:0x1b1522,side:THREE.BackSide});
 om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*.0048;")};om.customProgramCacheKey=()=>"h3o";
 const o=new THREE.SkinnedMesh(mesh.geometry,om);o.bind(mesh.skeleton,mesh.bindMatrix);o.frustumCulled=false;o.castShadow=false;mesh.parent.add(o);
 o.position.copy(mesh.position);o.quaternion.copy(mesh.quaternion);o.scale.copy(mesh.scale);return o}
// 載入一位角色（i 角色、o 服裝）→ Promise<{g 群組, mx 混合器, act{名:動作}, mesh}>
function h3Load(i,o){const k=i+"_"+o;if(H3.C[k])return H3.C[k];
 return H3.C[k]=h3Meta().then(MT=>{const M=MT[k]||MT[i+"_0"];if(!M)throw "nometa";const kk=MT[k]?k:i+"_0";
  return new Promise((ok,no)=>new THREE.GLTFLoader().load(H3B+"h"+kk+".glb",gl=>{const g=new THREE.Group(),sc=gl.scene;g.add(sc);let mesh=null;
   sc.traverse(n=>{if(n.isSkinnedMesh){mesh=n;n.material=h3Mat(i,MT[k]?o:0,M);n.castShadow=true;n.frustumCulled=false}});
   if(mesh)h3Outline(mesh);const mx=new THREE.AnimationMixer(sc),act={};
   for(const c of gl.animations){const a=mx.clipAction(c);if(/throw|jump/.test(c.name)){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}act[c.name]=a}
   ok({g,mx,act,mesh,k})},undefined,no))})}
// 切換動作（交叉淡入）
function h3Play(R,name,fade,speed){const a=R.act[name];if(!a)return;if(R.cur===name){if(speed)a.timeScale=speed;return}
 const p=R.act[R.cur];a.reset();a.timeScale=speed||1;a.enabled=true;a.setEffectiveWeight(1);a.play();if(p)p.crossFadeTo(a,fade==null?.18:fade,false);R.cur=name}
// ---------- 大世界：真 3D 主角取代立牌／紙偶 ----------
function h3Hide(){if(H3.R)H3.R.g.visible=false}
function h3Step(tm){if(!window.W3||!W3.sc||!W3.on)return;const me=W3O.hero,i=G.ow.hr;if(H3.fail||!(i>=0)||W3O.q||(typeof akOn=="function"&&akOn())){h3Hide();return}
 const o=heroSw(i)?1:0,key=i+"_"+o;
 if(H3.key!==key){H3.key=key;h3Load(i,o).then(R=>{if(H3.key!==key)return;if(H3.R&&H3.R!==R)W3.sc.remove(H3.R.g);H3.R=R;W3.sc.add(R.g);R.cur=null;h3Play(R,"idle",0)}).catch(e=>{console.warn("h3",e);H3.fail=1})}
 const R=H3.R;if(!R||R.k&&R.k.split("_")[0]!=String(i)){if(me&&W3O.heroOk)me.visible=true;return}
 if(!me||!W3O.heroOk){R.g.visible=false;return}
 me.visible=false;if(W3O.pup)W3O.pup.g.visible=false;R.g.visible=true;
 const t=tm/1000,dt=Math.min(.05,t-(H3.lt||t));H3.lt=t;const px=OW.px,py=OW.py,rd=G.ow.m||0,mv=OW.moving&&!rd,run=typeof CAM!="undefined"&&CAM.run,gl=typeof EX!="undefined"&&EX.gl,
  tt=owT(Math.floor(px),Math.floor(py)),climb=tt==7&&!rd&&!gl,H=1.75*(rd?.92:1);
 let y=rd?me.position.y-.44*H+.05:o3G(px,py)+(O3.gl||0)+(O3.clb||0);
 R.g.position.set(px,y,py);R.g.scale.setScalar(H);
 // 朝向：移動方向（平滑）
 const fx=O3.fx||0,fy=O3.fy||1,want=Math.atan2(fx,fy);let d=want-(H3.yaw==null?want:H3.yaw);d=Math.atan2(Math.sin(d),Math.cos(d));H3.yaw=(H3.yaw==null?want:H3.yaw)+d*Math.min(1,dt*(mv?12:6));R.g.rotation.set(0,H3.yaw,0);
 // 動作
 const th=(performance.now()-(typeof TH!="undefined"?TH.t:-1e9));let st="idle",sp=1;
 if(th>=0&&th<700)st="throw";else if(rd)st="ride";else if(gl)st="glide";else if(climb){st="climb";sp=mv?1:0}else if(mv){st=run?"run":"walk";sp=run?1.05:1.1}
 if(st!=R.cur){h3Play(R,st,st=="throw"?.08:.2,sp);if(st=="throw")R.act.throw.reset().play()}else{const a=R.act[st];if(a)a.timeScale=sp}
 R.mx.update(dt);
 const n=W3.U.uNight.value,k=1-n*.45;if(R.mesh){const U=R.mesh.material.userData.U;if(U)U.uTint.value.setRGB(k,k,k*(1+n*.2))}}
{const _s=w3ObjStep;w3ObjStep=function(tm){const r=_s.apply(this,arguments);try{h3Step(tm)}catch(e){console.error("h3",e)}return r}}
// ---------- 鏡頭：360° 自由視角（不再被自動轉回背後拉走）＋右側視角搖桿 ----------
const H3C={jx:0,jy:0,man:0};
{const _p=o3Pre;o3Pre=function(dt){const y0=O3.yaw;const r=_p.apply(this,arguments);try{if(S=="world"&&!(typeof VS!="undefined"&&VS.cin)&&!(typeof CAM!="undefined"&&CAM.lk)&&!O3.cm){O3.yaw=y0;
  const s=dt/1000;if(H3C.jx||H3C.jy){O3.yaw-=H3C.jx*s*2.6;O3.pit=Math.max(.06,Math.min(1.2,O3.pit+H3C.jy*s*1.3));H3C.man=performance.now();if(typeof CAM!="undefined")CAM.man=H3C.man}
  else if(OW.j&&OW.moving&&performance.now()-Math.max(H3C.man,(typeof CAM!="undefined"&&CAM.man)||0)>3000&&(typeof camOn!="function"||camOn("auto"))){const want=Math.atan2(-(O3.fx||0),-(O3.fy||1));let d=want-O3.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2.2)O3.yaw+=Math.sign(d)*Math.min(Math.abs(d),s*.32*Math.abs(Math.sin(d)))}}}catch(e){}return r}}
function h3Stick(){if(document.getElementById("h3Stk"))return;const d=document.createElement("div");d.id="h3Stk";d.innerHTML='<div class="kn"></div><span>視角</span>';document.body.appendChild(d);
 const st=document.createElement("style");st.textContent='#h3Stk{position:fixed;right:14px;width:92px;height:92px;border-radius:50%;border:2px solid rgba(255,236,190,.55);background:radial-gradient(circle,rgba(20,26,44,.18),rgba(20,26,44,.42));z-index:30;touch-action:none;display:none;box-shadow:0 0 14px rgba(0,0,0,.35) inset}#h3Stk .kn{position:absolute;left:28px;top:28px;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8e6,#d9b977);box-shadow:0 2px 6px rgba(0,0,0,.5)}#h3Stk span{position:absolute;left:0;right:0;bottom:-17px;text-align:center;font:600 11px "Noto Serif TC",serif;color:#f3e3bd;text-shadow:0 1px 2px #000}';document.head.appendChild(st);
 let id=null;const kn=d.querySelector(".kn"),mvv=e=>{const r=d.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let x=(e.clientX-cx)/40,y=(e.clientY-cy)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}H3C.jx=Math.abs(x)<.12?0:x;H3C.jy=Math.abs(y)<.12?0:y;kn.style.transform=`translate(${x*34}px,${y*34}px)`};
 d.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();id=e.pointerId;d.setPointerCapture(id);mvv(e)});d.addEventListener("pointermove",e=>{if(e.pointerId===id){e.stopPropagation();mvv(e)}});
 const up=e=>{if(e.pointerId!==id)return;id=null;H3C.jx=H3C.jy=0;kn.style.transform=""};d.addEventListener("pointerup",up);d.addEventListener("pointercancel",up)}
setInterval(()=>{try{h3Stick();const d=document.getElementById("h3Stk"),wc=document.getElementById("wc");const on=S=="world"&&wc&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv");d.style.display=on?"block":"none";
 if(on){const r=wc.getBoundingClientRect();d.style.top=Math.round(r.top+r.height*.555-46)+"px"}}catch(e){}},250);

// 原神式近距：角色在畫面下方中央、佔畫面約三成高
setInterval(()=>{try{if(S=="world"&&G.ow&&!G.ow.cam186&&H3.R){G.ow.cam186=1;O3.pit=.2;O3.dist=3.7}}catch(e){}},700);
// ---------- 訓練家 NPC 也用 3D 角色模型（其他 7 位角色，待機動作、近距離會轉頭看玩家）----------
const NP3={m:new Map(),f:0};
{const _o=o3Obj;o3Obj=function(c,k,a){if(k==5&&a&&!a.rare&&window.W3&&W3.on&&H3META&&THREE.SkeletonUtils&&!H3.fail){NP3.m.has(a)?NP3.m.get(a).seen=performance.now():NP3.m.set(a,{seen:performance.now()});return}return _o.apply(this,arguments)}}
function np3Step(dt){const now=performance.now();let n=0;
 for(const[e,N]of NP3.m){if(now-N.seen>1200||Math.hypot(e.x-OW.px,e.y-OW.py)>36){if(N.g)W3.sc.remove(N.g);NP3.m.delete(e);continue}
  if(!N.g&&!N.ld&&n<8){N.ld=1;const L=HERO.map((h,i)=>i).filter(i=>i!==G.ow.hr),h=Math.abs((e.id|0)*2654435761>>>0),hi=L[h%L.length];N.yaw=(h%628)/100;
   h3Load(hi,0).then(R=>{if(!NP3.m.has(e))return;const g=THREE.SkeletonUtils.clone(R.g);g.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false}});const mx=new THREE.AnimationMixer(g.children[0]||g);
    const c=R.act.idle&&R.act.idle.getClip();if(c){const a=mx.clipAction(c);a.time=Math.random()*c.duration;a.play()}N.g=g;N.mx=mx;g.scale.setScalar(1.7);W3.sc.add(g)}).catch(()=>{})}
  if(N.g){n++;const gy=o3G(e.x,e.y),d=Math.hypot(OW.px-e.x,OW.py-e.y);N.g.position.set(e.x,gy,e.y);const want=d<6?Math.atan2(OW.px-e.x,OW.py-e.y):N.yaw;let dd=want-(N.cy==null?want:N.cy);dd=Math.atan2(Math.sin(dd),Math.cos(dd));N.cy=(N.cy==null?want:N.cy)+dd*Math.min(1,dt*4);N.g.rotation.y=N.cy;N.mx.update(dt)}}}
{const _s=h3Step;h3Step=function(tm){const r=_s.apply(this,arguments);try{np3Step(Math.min(.05,(tm-(NP3.lt||tm))/1000));NP3.lt=tm}catch(e){}return r}}
