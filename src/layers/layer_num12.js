// ===== v189 主角 num12：正式抓骨 3D 模型＋動作系統（規範 v3.1 Phase 1 / 3.11）=====
// 模型 chars/num12.glb：使用者 output/num12.fbx（AI 生成、156 萬面）→ src/tools/rig/：焊接 UV 接縫 → 減面 6 萬面 →
// Mixamo 相容 41 骨（關節對齊三視圖格線）→ 熱擴散蒙皮 → 重定向 mixamo/ 的 28 個動作（對地修正、根位移去除）＋自製 7 個
// （JumpStart/JumpAir/FallLoop/Land/LandHeavy/Ride/Victory）。chars/num12.json：每個動作的長度與實測步速（stride_speed，公尺/秒）。
// 存檔新欄位：G.ow.pc（未設定或 1 = 主角 num12；0 = 回到舊的 8 位角色模型）。
// v243：角色共用的邊緣光／補光強度（劇情演出時由 layer_director 調高，做出電影打光）
const N12OL={value:.0075},N12OLK={value:1};
// v320：臉部五官貼花（由 picture3d 設定圖正面的臉切出，chars/num12_face.webp），以綁定姿勢座標正面投影到臉上
const N12CH={v:-.13};
const N12F={uFace:{value:null},uFR:{value:null},uFOn:{value:0},use:0};// v318：主角描邊粗細依鏡頭距離（近拍變細）
const CRIM={uRimK:{value:.12},uKeyK:{value:0},uCamK:{value:0},uRimC:{value:[.85,.9,1]}};
const N12={B:"chars/",R:null,p:null,fail:0,v:0,lp:null,yaw:null,lean:0,ph:0,w:{i:1,w:0,r:0},top:null,jy:0,jv:0,js:0,air:0,idleT:0,fid:0,lt:0,ld:0};
function n12On(){try{return G.ow&&G.ow.pc!==0}catch(e){return false}}
// 一次性動作與各自的淡入／淡出時間（規範 3.11-八：不同動作不同過渡）
const N12ONE={JumpStart:[.03,.06],Land:[.04,.16],LandHeavy:[.04,.25],Throw:[.08,.2],Victory:[.2,.3],Hit:[.05,.2],Wave:[.2,.25],Nod:[.2,.25],Shrug:[.2,.3],LookAround:[.35,.4],Dodge:[.05,.15],Roll:[.06,.2],Cast:[.12,.25],Punch:[.05,.15],Kick:[.06,.18],TurnL:[.12,.15],TurnR:[.12,.15]};
function n12Load(){if(N12.p)return N12.p;
 return N12.p=Promise.all([fetch(N12.B+"num12.json").then(r=>r.json()),new Promise((ok,no)=>new THREE.GLTFLoader().load(N12.B+"num12.glb",ok,undefined,no))]).then(([M,gl])=>{
  const g=new THREE.Group(),lean=new THREE.Group(),sc=gl.scene;g.add(lean);lean.add(sc);let mesh=null;
  sc.traverse(n=>{if(n.isSkinnedMesh){mesh=n;n.frustumCulled=false;n.castShadow=true}});
  const bb=new THREE.Box3().setFromObject(sc),h=bb.max.y-bb.min.y||1.9;sc.scale.setScalar(1/h);sc.position.y=-bb.min.y/h;
  if(mesh){const o=mesh.material,grad=(window.H3&&H3.grad)||null;
   // 動漫風：卡通分層光（保留底色貼圖與法線貼圖）＋邊緣光＋夜晚降亮
   const U={uTint:{value:new THREE.Color(1,1,1)}};
   const m=new THREE.MeshToonMaterial({map:o.map,normalMap:o.normalMap,gradientMap:grad});if(m.map){m.map.anisotropy=8}if(o.normalScale)m.normalScale.copy(o.normalScale);
   const SWU={uSway:{value:new THREE.Vector3()},uSwT:{value:0},uWind:{value:1}};U.SW=SWU;
   m.onBeforeCompile=s=>{if(!N12F.uFR.value){N12F.uFR.value=new THREE.Vector4(-.1127,.1172,1.6078,1.782);new THREE.TextureLoader().load(N12.B+"num12_face.webp",t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=8;N12F.uFace.value=t;N12F.uFOn.value=N12F.use?1:0})}Object.assign(s.uniforms,U,SWU,CRIM,N12F);n12SwayVS(s);s.vertexShader="varying vec3 vBP;varying vec3 vBN;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvBP=position;vBN=normal;");s.fragmentShader="uniform vec3 uTint;uniform float uRimK,uKeyK,uCamK;uniform vec3 uRimC;uniform sampler2D uFace;uniform vec4 uFR;uniform float uFOn;varying vec3 vBP;varying vec3 vBN;\n"+s.fragmentShader
    .replace("#include <map_fragment>","#include <map_fragment>\nif(uFOn>.5){vec2 fu=vec2((vBP.x-uFR.x)/(uFR.y-uFR.x),(vBP.y-uFR.z)/(uFR.w-uFR.z));if(fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.&&vBN.z>.12&&vBP.z<.139&&vBP.z>.02){vec4 fd=texture2D(uFace,fu);float bl=dot(diffuseColor.rgb,vec3(.3,.59,.11));float top=smoothstep(.58,.64,fu.y);fd.a*=mix(1.,smoothstep(.1,.2,bl),top);diffuseColor.rgb=mix(diffuseColor.rgb,fd.rgb,fd.a*smoothstep(.12,.35,vBN.z));}}\nfloat nSk=0.;{vec3 c=diffuseColor.rgb;float sk=step(.42,c.r)*step(c.b+.06,c.r)*step(c.g,c.r+.02)*smoothstep(.03,.12,c.r-c.b);nSk=sk;diffuseColor.rgb=mix(c,c*vec3(.94,.86,.82),sk*.85);}\ndiffuseColor.rgb*=uTint;")
    .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\nfloat rim=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.5);totalEmissiveRadiance+=diffuseColor.rgb*(.05+uKeyK)+uRimC*rim*uRimK*(1.-nSk*.7);{float ck=clamp((dot(normal,normalize(vec3(-.35,.5,.8)))+.25)/1.25,0.,1.);ck=mix(ck,smoothstep(.3,.62,ck),.6);totalEmissiveRadiance+=diffuseColor.rgb*uCamK*ck;}").replace("#include <output_fragment>","outgoingLight=mix(outgoingLight,outgoingLight*.86/(1.+outgoingLight*.3),nSk);\n#include <output_fragment>")};
   m.customProgramCacheKey=()=>"n12m";m.userData.U=U;mesh.material=m;
   // 賽璐珞描邊（反向外殼，跟著骨架動）
   const om=new THREE.MeshBasicMaterial({color:0x161423,side:THREE.BackSide});
   om.onBeforeCompile=s=>{Object.assign(s.uniforms,SWU,{uOL:N12OL});s.vertexShader="uniform float uOL;\n"+s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*uOL;");n12SwayVS(s)};om.customProgramCacheKey=()=>"n12o";
   const ol=new THREE.SkinnedMesh(mesh.geometry,om);ol.bind(mesh.skeleton,mesh.bindMatrix);ol.frustumCulled=false;mesh.parent.add(ol);ol.position.copy(mesh.position);ol.quaternion.copy(mesh.quaternion);ol.scale.copy(mesh.scale)}
  try{if(mesh)n12SwayAttr(mesh)}catch(e){console.warn('sway',e)}
  const mx=new THREE.AnimationMixer(sc),act={},dur={};
  for(const c of gl.animations){const a=mx.clipAction(c);dur[c.name]=c.duration;
   if(N12ONE[c.name]||c.name=="JumpStart"){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}
   a.enabled=true;a.setEffectiveWeight(0);a.play();act[c.name]=a}
  for(const k of["Walk","Run","Sprint"])if(act[k])act[k].timeScale=0;// 走跑由相位驅動（腳步同步）
  // 頭部追蹤用骨頭
  const bone={};sc.traverse(n=>{if(n.isBone)bone[n.name.replace("mixamorig","").replace(":","")]=n});
  // 模型 1 單位高 → 世界尺度：stride_speed(公尺/秒) × (身高世界單位 / 模型公尺高)
  let restF=.045;try{sc.updateMatrixWorld(true);const fp=bone.LeftFoot.getWorldPosition(new THREE.Vector3());restF=fp.y}catch(e){}
  return{g,lean,mx,act,dur,mesh,M,h,bone,restF}})}
// ---- 權重（每幀以目標值平滑逼近，避免瞬間跳變）----
function n12W(R,name,w){const a=R.act[name];if(a)a.setEffectiveWeight(Math.max(0,Math.min(1,w)))}
function n12One(name,sp){const R=N12.R;if(!R||!R.act[name])return;const a=R.act[name];a.reset();a.timeScale=sp||1;a.setEffectiveWeight(0);a.play();
 const f=N12ONE[name]||[.12,.2];N12.top={n:name,w:0,fi:f[0],fo:f[1],t:0,d:R.dur[name]/(sp||1)}}
// ---- 跳躍：蹲伏預備 → 起跳 → 滯空 → 依落下速度輕／重落地 ----
function n12Jump(){if(!n12On()||!N12.R||S!="world")return;const rd=G.ow&&G.ow.m;if(rd||N12.air||N12.js||(window.EX&&EX.gl))return;
 N12.js=1;n12One("JumpStart",1.15);setTimeout(()=>{if(!N12.js)return;N12.js=0;N12.air=1;N12.jv=5.4;N12.top=null},150)}
addEventListener("keydown",e=>{if(S!="world"||e.repeat)return;if(e.key==" "||e.code=="Space"){if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;n12Jump();e.preventDefault()}});
function n12Btn(){if(document.getElementById("n12J"))return;const b=document.createElement("div");b.id="n12J";b.textContent="跳";document.body.appendChild(b);
 const st=document.createElement("style");st.textContent="#n12J{position:fixed;width:54px;height:54px;border-radius:50%;display:none;align-items:center;justify-content:center;font:700 17px 'Noto Serif TC',serif;color:#fff6dc;background:radial-gradient(circle at 35% 30%,rgba(120,150,230,.75),rgba(28,34,70,.85));border:2px solid rgba(255,230,170,.75);box-shadow:0 3px 10px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.35);z-index:31;touch-action:none;user-select:none}#n12J:active{transform:scale(.92)}";document.head.appendChild(st);
 b.addEventListener("pointerdown",e=>{e.stopPropagation();e.preventDefault();n12Jump()})}
setInterval(()=>{try{n12Btn();const b=document.getElementById("n12J"),wc=document.getElementById("wc"),a=document.getElementById("actW");
 const on=n12On()&&S=="world"&&wc&&!(G.ow&&G.ow.m)&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv");b.style.display=on?"flex":"none";
 if(on){if(a&&a.getBoundingClientRect().width){const r=a.getBoundingClientRect();b.style.left=Math.round(r.left+r.width/2-27)+"px";b.style.top=Math.round(r.top-64)+"px"}else{const r=wc.getBoundingClientRect();b.style.left=(r.left+18)+"px";b.style.top=Math.round(r.top+r.height*.62)+"px"}b.style.right="auto"}}catch(e){}},250);
// ---- 每幀 ----
function n12Step(tm){if(!window.W3||!W3.sc||!W3.on)return;const me=W3O.hero;
 if(N12.fail||W3O.q||(typeof akOn=="function"&&akOn())){if(N12.R)N12.R.g.visible=false;return false}
 if(!N12.R){if(!N12.ld){N12.ld=1;n12Load().then(R=>{N12.R=R;W3.sc.add(R.g)}).catch(e=>{console.warn("n12",e);N12.fail=1})}if(me)me.visible=false;if(W3O.pup)W3O.pup.g.visible=false;return}
 const R=N12.R;if(!me||!W3O.heroOk){R.g.visible=false;return true}
 if(R.g.parent!==W3.sc)W3.sc.add(R.g);
 me.visible=false;if(W3O.pup)W3O.pup.g.visible=false;if(window.H3&&H3.R)H3.R.g.visible=false;R.g.visible=true;
 const t=tm/1000,dt=Math.min(.05,Math.max(0,t-(N12.lt||t)));N12.lt=t;
 const px=OW.px,py=OW.py,rd=G.ow.m||0,gl=window.EX&&EX.gl,tt=owT(Math.floor(px),Math.floor(py)),H=1.75*(rd?.92:1);
 // 攀爬：山地格且坡夠陡才算（原神：只有陡壁才攀爬）；量面向方向的坡度
 let climb=false,slope=0,gx=0,gy=0,along=1;if(tt!=3&&tt!=4&&!rd&&!gl&&!N12.air&&!N12.swim){gx=(o3G(px+.3,py)-o3G(px-.3,py))/.6;gy=(o3G(px,py+.3)-o3G(px,py-.3))/.6;slope=Math.hypot(gx,gy);climb=slope>(N12.cl?1.15:1.35);
  if(N12.lp0){const mx=px-N12.lp0[0],my=py-N12.lp0[1];if(Math.hypot(mx,my)>1e-4)along=Math.sign(mx*gx+my*gy)||1}}
 N12.lp0=[px,py];N12.cl=climb;N12.slope=slope;
 {let up=0;if(!climb&&!rd&&!gl&&OW.moving){const fl=Math.hypot(O3.fx||0,O3.fy||1)||1,ux=(O3.fx||0)/fl,uy=(O3.fy||1)/fl,sl=(o3G(px+ux*.3,py+uy*.3)-o3G(px-ux*.3,py-uy*.3))/.6;up=Math.max(-.06,Math.min(.14,sl*.12))}N12.upT=up}
 // 實際移動速度（世界單位/秒，平滑）
 if(N12.lp&&dt>0){const d=Math.hypot(px-N12.lp[0],py-N12.lp[1]);if(d<3){N12.vx=(N12.vx||0)+((px-N12.lp[0])/dt-(N12.vx||0))*Math.min(1,dt*10);N12.vz=(N12.vz||0)+((py-N12.lp[1])/dt-(N12.vz||0))*Math.min(1,dt*10)}const vv=d>3?0:d/dt;N12.v+=(vv-N12.v)*Math.min(1,dt*10)}N12.lp=[px,py];
 const v=OW.moving||N12.v>.15?N12.v:N12.v*Math.max(0,1-dt*8);
 // 跳躍物理（只影響模型高度，邏輯位置不變）
 if(N12.air){N12.jv-=15*dt;N12.jy+=N12.jv*dt;if(N12.jy<=0){const hv=-N12.jv;N12.jy=0;N12.air=0;N12.jv=0;n12One(hv>7.5?"LandHeavy":"Land",hv>7.5?1.15:1.25)}}
 let seat=null;try{if(typeof mfbStep=="function")seat=mfbStep()}catch(e){}
 const swim=!rd&&N12.swim;let y=rd?(seat!=null?seat:me.position.y)-.44*H+.05:swim?O3WL-H*.62+Math.sin(tm/1000*2.2)*.03:o3G(px,py)+(O3.gl||0)+(O3.clb||0);
 R.g.position.set(px,y+N12.jy,py);R.g.scale.setScalar(H);
 // 朝向（平滑）＋轉彎時朝內側傾斜（規範 3.11-一）
 const fx=O3.fx||0,fy=O3.fy||1,down=climb&&along<0,want=climb?Math.atan2(gx,gy):Math.atan2(fx,fy),y0=N12.yaw==null?want:N12.yaw;let dy=want-y0;dy=Math.atan2(Math.sin(dy),Math.cos(dy));
 const turn=dy*Math.min(1,dt*(v>.2?10:6));N12.yaw=y0+turn;R.g.rotation.set(0,N12.yaw,0);
 const yr=dt>0?turn/dt:0;N12.yr=yr;const _l0=0,leanT=Math.max(-.2,Math.min(.2,-yr*Math.min(v,5)*.022));N12.lean+=(leanT-N12.lean)*Math.min(1,dt*6);R.lean.rotation.z=N12.lean;
 // 跑快時微微前傾；攀爬時身體貼向坡面（與坡面平行，最多傾 45°）
 const pitT=climb?Math.max(0,Math.min(.72,Math.PI/2-Math.atan(slope))):(Math.min(.1,v*.016)+(N12.upT||0))*(N12.air?0:1);N12.pit=(N12.pit||0)+(pitT-(N12.pit||0))*Math.min(1,dt*8);R.lean.rotation.x=N12.pit;
 // ---- 狀態 ----
 const k=H/R.h,vw=(R.M.clips.Walk.stride_speed||1.69)*k,vr=(R.M.clips.Run.stride_speed||4.34)*k,vs=((R.M.clips.Sprint||{}).stride_speed||5.2)*k;
 const th=performance.now()-(typeof TH!="undefined"?TH.t:-1e9);
 if(th>=0&&th<120&&(!N12.top||N12.top.n!="Throw"))n12One("Throw",2.3);
 let base="loco";if(rd)base="Ride";else if(swim)base="Swim";else if(gl)base="FallLoop";else if(climb)base=v>.08?"ClimbUp":"ClimbIdle";else if(N12.air)base=N12.jv>0?"JumpAir":"FallLoop";
 // 待機小動作：站著不動一段時間隨機播放（規範 3.11-四）
 if(base=="loco"&&v<.1&&!N12.top){N12.idleT+=dt;if(N12.idleT>9+(N12.fid%3)*3){N12.idleT=0;N12.fid++;n12One(["LookAround","Shrug","Nod"][N12.fid%3],1)}}else if(v>.1)N12.idleT=0;
 if(N12.top&&v>.6&&/LookAround|Shrug|Nod|Wave|Victory/.test(N12.top.n))N12.top.t=Math.max(N12.top.t,N12.top.d-N12.top.fo);// 開始移動就收掉
 // 走／跑速度混合（Locomotion Blend）：權重依速度，播放相位依步速推進 → 腳不滑
 let wi=1,ww=0,wr=0,wsp=0;
 if(base=="loco"){if(v<.08){wi=1}else if(v<vw){const a=Math.min(1,v/(vw*.55));wi=1-a;ww=a}else if(v<vr){const a=(v-vw)/(vr-vw);ww=1-a;wr=a;wi=0}else{const a=Math.min(1,(v-vr)/Math.max(.3,vs-vr));wr=1-a;wsp=a;wi=0}}
 else wi=0;
 const sm=Math.min(1,dt*(base=="loco"?9:7));const W=N12.w;W.i+=(wi-W.i)*sm;W.w+=(ww-W.w)*sm;W.r+=(wr-W.r)*sm;W.s=(W.s||0)+(wsp-(W.s||0))*sm;
 for(const b of["Ride","FallLoop","ClimbUp","ClimbIdle","JumpAir","Swim"]){W[b]=(W[b]||0)+(((base==b)?1:0)-(W[b]||0))*Math.min(1,dt*(b=="JumpAir"?14:8))}
 const cyc=(W.w*(v/vw)/R.dur.Walk+W.r*(v/vr)/R.dur.Run+W.s*(v/vs)/((R.dur.Sprint)||.53))/Math.max(.001,W.w+W.r+W.s);
 if(W.w+W.r+W.s>.01)N12.ph=(N12.ph+dt*Math.max(.35,Math.min(1.8,cyc*(R.dur.Walk)))/R.dur.Walk)%1;
 R.act.Walk.time=N12.ph*R.dur.Walk;R.act.Run.time=N12.ph*R.dur.Run;if(R.act.Sprint)R.act.Sprint.time=N12.ph*R.dur.Sprint;
 // 攀爬：手腳交替的循環依爬升距離推進（下坡時倒放＝往下爬）
 if(R.act.ClimbUp){if(climb&&v>.08)N12.cph=((N12.cph||0)+(down?-1:1)*dt*Math.min(1.6,v/.42)+1)%1;R.act.ClimbUp.timeScale=0;R.act.ClimbUp.time=(N12.cph||0)*R.dur.ClimbUp}
 // 一次性動作疊在最上層
 let tw=0;const T=N12.top;
 if(T){T.t+=dt;const fin=T.t>=T.d;T.w=fin?Math.max(0,T.w-dt/T.fo):Math.min(1,T.w+dt/T.fi);if(!fin&&T.t>T.d-T.fo)T.w=Math.min(T.w,Math.max(0,(T.d-T.t)/T.fo));tw=T.w;n12W(R,T.n,T.w);if(fin&&T.w<=0){N12.top=null}}
 for(const n in R.act){if(T&&n==T.n)continue;if(!/^(Idle|Walk|Run|Sprint|Ride|FallLoop|ClimbUp|ClimbIdle|JumpAir|Swim)$/.test(n))R.act[n].setEffectiveWeight(0)}
 const kk=1-tw;n12W(R,"Idle",W.i*kk);n12W(R,"Walk",W.w*kk);n12W(R,"Run",W.r*kk);n12W(R,"Sprint",W.s*kk);n12W(R,"Ride",W.Ride*kk);n12W(R,"FallLoop",W.FallLoop*kk);n12W(R,"ClimbUp",W.ClimbUp*kk);n12W(R,"ClimbIdle",W.ClimbIdle*kk);n12W(R,"JumpAir",W.JumpAir*kk);n12W(R,"Swim",(W.Swim||0)*kk);if(R.act.Swim)R.act.Swim.timeScale=.35+Math.min(1.3,v*.55);
 R.mx.update(dt);
 try{const wv=N12.lp?[(N12.vx||0),(N12.vz||0)]:[0,0];n12SwayStep(R,Math.max(1e-3,dt),wv[0],wv[1],N12.air?N12.jv:0)}catch(e){}
 // 腳部 IK（規範 3.11-一）：依兩腳下方的實際地面高度，骨盆降到較低那腳、另一腳以兩段骨 IK 收腿，避免懸空／穿地
 try{if(base=="loco"&&!N12.top&&!N12.air)n12FootIK(R,dt);else N12.ikp=(N12.ikp||0)*Math.max(0,1-dt*8)}catch(e){}
 // 視線：站著時頭微微轉向鏡頭方向附近的玩家感興趣方向（規範 3.11-五，限制角度）
 try{const hb=R.bone.Head;if(hb&&base=="loco"&&v<.3&&!T){const cy=Math.atan2(-Math.sin(O3.yaw||0),-Math.cos(O3.yaw||0));let a=cy-N12.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));a=Math.max(-.5,Math.min(.5,a));N12.hy=(N12.hy||0)+(a*.6-(N12.hy||0))*Math.min(1,dt*3)}else N12.hy=(N12.hy||0)*Math.max(0,1-dt*5);if(hb&&Math.abs(N12.hy)>.002)hb.rotateY(N12.hy);if(hb&&!N12.air&&!N12.clb&&!N12.swim)hb.rotateX(N12CH.v)}catch(e){}// v321：微微抬下巴（待機動作頭偏低，臉被瀏海蓋住）
 try{const n=W3.U.uNight.value,kc=1-n*.45;const U=R.mesh&&R.mesh.material.userData.U;if(U)U.uTint.value.setRGB(kc,kc,kc*(1+n*.2))}catch(e){}
 return true}
{const _s=h3Step;h3Step=function(tm){
 if(n12On()&&!N12.fail){try{if(window.H3&&H3.R&&H3.R.g.parent)H3.R.g.parent.remove(H3.R.g);n12Step(tm)}catch(e){console.error("n12",e)}
  // NPC 3D（原本在舊主角流程裡）照常更新
  try{if(typeof h3Meta=="function")h3Meta();if(typeof np3Step=="function"){np3Step(Math.min(.05,(tm-(NP3.lt||tm))/1000));NP3.lt=tm}}catch(e){}
  return}
 if(N12.R)N12.R.g.visible=false;if(window.H3&&H3.R&&!H3.R.g.parent&&W3.sc)W3.sc.add(H3.R.g);return _s.apply(this,arguments)}}
// 角色頁：主角 num12 ⇄ 舊角色模型切換
setInterval(()=>{try{const ov=document.getElementById("heroOv");if(!ov||document.getElementById("n12Tg"))return;const b=document.createElement("button");b.id="n12Tg";
 const lb=()=>b.textContent=n12On()?"🧍 目前：主角 num12（點此改用舊角色模型）":"🧍 目前：舊角色模型（點此改回主角 num12）";lb();
 b.style.cssText="display:block;margin:8px auto;padding:8px 14px;border-radius:10px;border:1px solid #e8d49a;background:linear-gradient(#2a3358,#1a2040);color:#fff3d6;font:600 13px 'Noto Serif TC',serif;position:relative;z-index:5";
 b.onclick=()=>{G.ow.pc=n12On()?0:1;lb();try{save()}catch(e){}};ov.insertBefore(b,ov.firstChild)}catch(e){}},400);
// 開遊戲就預先下載 num12（不等進大世界）
{const pre=setInterval(()=>{try{if(window.THREE&&THREE.GLTFLoader&&n12On()){clearInterval(pre);n12Load().catch(()=>{})}}catch(e){}},500)}

let _q1=null,_q2=null;
function n12RotW(b,from,to){if(!_q1){_q1=new THREE.Quaternion();_q2=new THREE.Quaternion()}if(from.lengthSq()<1e-10||to.lengthSq()<1e-10)return;_q1.setFromUnitVectors(from.clone().normalize(),to.clone().normalize());
 b.getWorldQuaternion(_q2);const pq=new THREE.Quaternion();b.parent.getWorldQuaternion(pq);b.quaternion.copy(pq.invert().multiply(_q1).multiply(_q2));b.updateMatrixWorld(true)}
function n12FootIK(R,dt){const B=R.bone;if(!B.LeftUpLeg||!B.LeftFoot)return;R.g.updateMatrixWorld(true);
 const root=R.g.position.y,L={};
 for(const sd of["Left","Right"]){const a=B[sd+"Foot"].getWorldPosition(new THREE.Vector3());L[sd]={a,dg:o3G(a.x,a.z)-o3G(OW.px,OW.py),h:a.y-root}}
 const rest=(R.restF||.045)*R.g.scale.y;
 // 骨盆下降量（只往下，平滑）
 const want=Math.min(0,L.Left.dg,L.Right.dg);N12.ikp=(N12.ikp||0)+(want-(N12.ikp||0))*Math.min(1,dt*10);
 R.g.position.y+=N12.ikp;R.g.updateMatrixWorld(true);
 for(const sd of["Left","Right"]){const up=B[sd+"UpLeg"],kn=B[sd+"Leg"],ft=B[sd+"Foot"];
  const hip=up.getWorldPosition(new THREE.Vector3()),knee=kn.getWorldPosition(new THREE.Vector3()),ank=ft.getWorldPosition(new THREE.Vector3());
  // 腳越接近地面越受 IK 影響（擺動中的腳不拉）
  const lift=L[sd].h-rest,w=Math.max(0,Math.min(1,1-lift/.18));const dy=(L[sd].dg-N12.ikp)*w;if(Math.abs(dy)<.004)continue;
  const tgt=ank.clone();tgt.y+=dy;const a=hip.distanceTo(knee),b=knee.distanceTo(ank);let d=hip.distanceTo(tgt);d=Math.max(Math.abs(a-b)+1e-3,Math.min(a+b-1e-3,d));
  const dir=tgt.clone().sub(hip).normalize(),along=(a*a-b*b+d*d)/(2*d),hh=Math.sqrt(Math.max(0,a*a-along*along));
  const pole=knee.clone().sub(hip);pole.sub(dir.clone().multiplyScalar(pole.dot(dir)));if(pole.lengthSq()<1e-8)pole.set(0,0,1).applyQuaternion(R.g.quaternion);pole.normalize();
  const nk=hip.clone().add(dir.clone().multiplyScalar(along)).add(pole.multiplyScalar(hh)),na=hip.clone().add(dir.clone().multiplyScalar(d));
  n12RotW(up,knee.clone().sub(hip),nk.clone().sub(hip));
  const k2=kn.getWorldPosition(new THREE.Vector3()),a2=ft.getWorldPosition(new THREE.Vector3());n12RotW(kn,a2.clone().sub(k2),na.clone().sub(k2))}}

// ---- 次要動態（等效彈簧）：布料／頭髮頂點依蒙皮權重自動判定，著色器內加阻尼彈簧位移 ----
function n12SwayVS(s){s.vertexShader="attribute float aSway;uniform vec3 uSway;uniform float uSwT,uWind;\n"+s.vertexShader.replace("#include <skinning_vertex>",
 "#include <skinning_vertex>\nfloat sw=aSway*aSway;transformed+=uSway*sw+vec3(sin(uSwT*1.9+transformed.y*5.+transformed.x*3.)*.018,0.,cos(uSwT*1.4+transformed.y*4.)*.014)*sw*uWind;")}
function n12SwayAttr(mesh){const g=mesh.geometry,P=g.attributes.position,bones=mesh.skeleton.bones,inv=mesh.skeleton.boneInverses;
 const bp=n=>{const i=bones.findIndex(b=>b.name.replace(/mixamorig:?/,"")==n);if(i<0)return null;const m=inv[i].clone().invert();return new THREE.Vector3().setFromMatrixPosition(m)};
 g.computeBoundingBox();const y0=g.boundingBox.min.y,h=g.boundingBox.max.y-y0,sc=h/1.9;
 const seg=[],add=(a,b)=>{const A=bp(a),B=bp(b);if(A&&B)seg.push([A,B])};
 for(const sd of["Left","Right"]){add(sd+"UpLeg",sd+"Leg");add(sd+"Leg",sd+"Foot");add(sd+"Arm",sd+"ForeArm");add(sd+"ForeArm",sd+"Hand")}
 const legN=4;add("Hips","Spine2");add("Spine2","Neck");
 const hip=bp("Hips"),neck=bp("Neck"),hipY=hip?hip.y:y0+.5*h,neckY=neck?neck.y:y0+.83*h;
 const a=new Float32Array(P.count),v=new THREE.Vector3(),t=new THREE.Vector3(),ab=new THREE.Vector3();
 const sd=(p,A,B)=>{ab.subVectors(B,A);const k=Math.max(0,Math.min(1,t.subVectors(p,A).dot(ab)/ab.lengthSq()));return p.distanceTo(t.copy(A).addScaledVector(ab,k))};
 const sm=(x,e0,e1)=>{const q=Math.max(0,Math.min(1,(x-e0)/(e1-e0)));return q*q*(3-2*q)};
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);let d=1e9;for(const[A,B]of seg)d=Math.min(d,sd(v,A,B));
  let c=0;
  if(v.y<hipY+.05*sc)c=sm(d,.06*sc,.15*sc)*Math.max(.25,Math.min(1,(hipY-v.y)/(.35*h)+.3));            // 裙擺／披風下段
  else if(v.y<neckY)c=sm(d,.1*sc,.2*sc)*.55*Math.min(1,(neckY-v.y)/(.25*h));                             // 背後長髮／披風上段
  a[i]=c}
 g.setAttribute("aSway",new THREE.BufferAttribute(a,1));mesh.userData.swayH=h}
function n12SwayStep(R,dt,vx,vz,vy){const U=R.mesh&&R.mesh.material.userData.U;if(!U||!U.SW)return;const S=N12.sw||(N12.sw={x:new THREE.Vector3(),v:new THREE.Vector3()});
 // 世界速度轉到模型本地（模型朝 +z）
 const c=Math.cos(-N12.yaw||0),sn=Math.sin(-N12.yaw||0),lx=vx*c+vz*sn,lz=-vx*sn+vz*c,h=(R.mesh.userData.swayH||1.9);
 const tgt=new THREE.Vector3(-lx*.02,-vy*.025+Math.min(.04,Math.hypot(lx,lz)*.01),-lz*.06).multiplyScalar(h/1.9);
 tgt.x+=-(N12.yr||0)*.02*h;if(tgt.length()>.17*h)tgt.setLength(.17*h);
 const k=55,cdmp=7.5;const acc=tgt.clone().sub(S.x).multiplyScalar(k).sub(S.v.clone().multiplyScalar(cdmp));S.v.addScaledVector(acc,dt);S.x.addScaledVector(S.v,dt);
 U.SW.uSway.value.copy(S.x);U.SW.uSwT.value+=dt;U.SW.uWind.value=1+Math.min(1.5,Math.hypot(lx,lz)*.2)}
