// ===== v247 導演第二層：特效驅動的鏡頭反應 =====
// 劇情的 {fx:...} 步驟原本只有畫面閃白／脈動，鏡頭不動。這裡讓鏡頭「跟著事件反應」：
//  flash／crack／impact → 鏡頭衝擊（FOV 先拉開再回彈＋短暫手震＋往後退一點）
//  light（光柱）       → 鏡頭目光被光吸過去：目標點往光柱偏、仰角抬起，3.8 秒後回到原構圖
//  pulse（心跳脈動）   → 緩慢推近（跟心跳同步的兩下微推）
// 全部只改「鏡頭這一幀的取景」，不改劇本資料、不碰存檔。跳過劇情（SXR.skip）時完全不作用。
const DR2={punch:0,pw:1,look:null,push:0,fov0:0};
function dr2Ease(u){return u<0?0:u>1?1:u*u*(3-2*u)}
{const _s=sxStep;sxStep=async function(st,opt){try{if(st&&st.fx&&!SXR.skip&&SXR.on){const now=performance.now()/1000;
  if(st.fx=="flash"||st.fx=="crack"||st.fx=="impact"){DR2.punch=now;DR2.pw=st.fx=="crack"?1.5:st.fx=="impact"?1.15:.8;DIR.kick=now;DIR.kr=1}
  else if(st.fx=="light"){const p=sxAt(st.at);if(p&&isFinite(p.x)){const y=o3G(p.x,p.y);DR2.look={x:p.x,y:y,z:p.y,t0:now}}}
  else if(st.fx=="pulse"){DR2.push=now;DR2.pn=st.n||2}}}catch(e){}return _s.apply(this,arguments)}}
{const _st=sxCamStep;sxCamStep=function(dt){if(!SXR.ct||!SXR.cc||SXR.skip)return _st.call(this,dt);const now=performance.now()/1000;let mod=null;
  // 光柱：目光被吸過去
  const L=DR2.look;if(L){const u=now-L.t0;if(u>4.6)DR2.look=null;else{const w=u<1.2?dr2Ease(u/1.2):u<3.4?1:1-dr2Ease((u-3.4)/1.2);
    mod=(s)=>{const d=Math.hypot(L.x-s.t.x,L.z-s.t.z);if(d>90)return;const k=.42*w;s.t.x+=(L.x-s.t.x)*k;s.t.z+=(L.z-s.t.z)*k;s.t.y+=(Math.max(L.y,s.t.y)-s.t.y)*k+6*w;
      const v=s.p.clone().sub(s.t);v.y=0;const len=v.length()||1;s.p.y+=1.2*w;s.p.x+=v.x/len*1.5*w;s.p.z+=v.z/len*1.5*w}}}
  // 心跳：兩下微推
  if(DR2.push){const u=now-DR2.push,n=DR2.pn||2,T=.72*n+1.2;if(u>T)DR2.push=0;else{const beat=Math.max(0,Math.sin(Math.min(u,.72*n)/.72*Math.PI))**6*.04;const slow=.1*dr2Ease(Math.min(1,u/(T-.4)))*(1-dr2Ease(Math.max(0,(u-T+.6)/.6)));
    const m0=mod;mod=(s)=>{m0&&m0(s);const v=s.p.clone().sub(s.t);s.p.copy(s.t).add(v.multiplyScalar(1-beat-slow))}}}
  // 衝擊：往後退
  if(DR2.punch){const u=now-DR2.punch;if(u<1.1){const f=u<.12?u/.12:Math.max(0,1-(u-.12)/.98);const m0=mod;mod=(s)=>{m0&&m0(s);const v=s.p.clone().sub(s.t);s.p.copy(s.t).add(v.multiplyScalar(1+.1*DR2.pw*f*f))}}}
  if(!mod)return _st.call(this,dt);const _sh=sxShot;sxShot=function(c){const s=_sh(c);try{mod(s)}catch(e){}return s};try{return _st.call(this,dt)}finally{sxShot=_sh}}}
// FOV 衝擊：獨立於鏡頭位置，每幀在劇情鏡頭更新之後套用
function dr2Fov(){requestAnimationFrame(dr2Fov);try{if(!window.W3||!W3.cam)return;const C=W3.cam,now=performance.now()/1000;
  const on=DR2.punch&&now-DR2.punch<1.2;if(on){if(!DR2.fov0)DR2.fov0=C.fov;const u=now-DR2.punch;const f=u<.08?u/.08:Math.exp(-(u-.08)*4.2)*Math.cos((u-.08)*9);C.fov=DR2.fov0+7*DR2.pw*f;C.updateProjectionMatrix()}
  else if(DR2.fov0){C.fov=DR2.fov0;DR2.fov0=0;DR2.punch=0;C.updateProjectionMatrix()}}catch(e){}}
requestAnimationFrame(dr2Fov);
// ===== v248 光束（God rays）：太陽在畫面內或附近時，從天空亮處往太陽方向放射取樣 =====
// 遮罩＝深度 >700 m 的天空像素亮度（山、樹、雲擋住就自然切出一道道光束）。只在泛光後製開著時（最高畫質）。
const GRY={U:{uSunP:{value:null},uGRk:{value:0}},ok:0};
function grPatch(){const Q=DIR.q;if(!Q||!Q.m||Q.m.userData._gr)return;Q.m.userData._gr=1;GRY.U.uSunP.value=new THREE.Vector2(.5,.5);Object.assign(Q.m.uniforms,GRY.U);
 let fs=Q.m.fragmentShader;fs=fs.replace("uniform sampler2D tB;","uniform sampler2D tB;uniform vec2 uSunP;uniform float uGRk;");
 fs=fs.replace("vec2 q=vUv-.5;",`if(uGRk>.001){vec2 dl=(uSunP-vUv)/24.*.9;vec2 uv=vUv;float il=1.,a=0.;
  for(int i=0;i<24;i++){uv+=dl;if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.)break;float z=dist(uv);vec3 s=texture2D(tC,uv).rgb;float sk=smoothstep(600.,900.,z);a+=dot(s,vec3(.3,.5,.2))*sk*il;il*=.94;}
  a/=24.;float fall=1.-smoothstep(.2,1.25,length((vUv-uSunP)*vec2(uRes.x/uRes.y,1.)));c+=vec3(1.,.9,.72)*max(a-.45,0.)*1.3*fall*uGRk;}
 vec2 q=vUv-.5;`);
 if(fs===Q.m.fragmentShader)return;Q.m.fragmentShader=fs;Q.m.needsUpdate=true;GRY.ok=1}
function grStep(){requestAnimationFrame(grStep);try{if(!DIR.q||!window.W3||!W3.cam)return;grPatch();const C=W3.cam;let k=0;
  const su=W3.sky&&W3.sky.material.uniforms;const sd=su&&su.uSun?su.uSun.value:null;const nt=su&&su.uNight?su.uNight.value:0;
  if(sd&&sd.y>-.02&&nt<.5&&!(typeof WX!="undefined"&&WX.c&&WX.c.cov>.7)){const p=C.position.clone().addScaledVector(sd,900);const v=p.project(C);
   const f=new THREE.Vector3(0,0,-1).applyQuaternion(C.quaternion);const ang=f.dot(sd);
   if(v.z<1&&ang>.1){GRY.U.uSunP.value.set(v.x*.5+.5,v.y*.5+.5);k=Math.min(1,(ang-.1)/.5)*(1-nt*2)*Math.min(1,(sd.y+.02)/.15+.35)*(SXR&&SXR.on?1.25:1)}}
  const cur=GRY.U.uGRk.value;GRY.U.uGRk.value=cur+(k*.9*(DIR.grMul??1)-cur)*.06}catch(e){}}
requestAnimationFrame(grStep);
// ===== v250 對戰前「對峙」鏡頭＋淨化環繞鏡頭（全章節自動套用，不改劇本）=====
// battle 步驟前：主角過肩看向對手（硬切＋強調推鏡＋輕震）→ 對手低角度仰拍緩慢環繞，約 2 秒後進入戰鬥。
// unshadow（淨化）步驟後：繞著被淨化的對象慢慢環繞，直到劇本下一個鏡頭接手。
function dr2Foe(){const A=SXR.act||{};let best=null,bd=1e9,pc;try{pc=sxPos("pc")}catch(e){return null}
 for(const k in A){const a=A[k];if(!a||k=="partner"||k=="pc")continue;const isPk=a.pk!=null||a.bb;if(!isPk&&!a.sh)continue;let p;try{p=sxPos(k)}catch(e){continue}
  const d=Math.hypot(p.x-pc.x,p.z-pc.z)-(a.sh?100:0);if(d<bd){bd=d;best=k}}
 if(!best)return null;const p=sxPos(best);if(Math.hypot(p.x-pc.x,p.z-pc.z)>28)return null;return best}
function dr2YawFrom(k,from){const a=sxPos(k),b=sxPos(from);return Math.atan2(b.x-a.x,b.z-a.z)}
{const _s=sxStep;sxStep=async function(st,opt){
  if(st&&st.battle&&!(opt&&opt.replay)&&!SXR.skip&&SXR.on&&!DR2.noShow){try{const k=dr2Foe();if(k){const A=SXR.act[k],h=Math.max(.6,A.h||1.6);
    await _s.call(this,{cam:{shot:"over",a:"pc",b:k},cut:1},opt);DIR.kick=performance.now()/1000;DIR.kr=1;await sxSleep(950);
    if(!SXR.skip){const y=dr2YawFrom(k,"pc");await _s.call(this,{cam:{at:k,dist:h*1.7+2.4,h:Math.max(.35,h*.3),th:h*.62,yaw:y+.55,orb:-.3},cut:1},opt);await sxSleep(1150)}}}catch(e){}}
  const r=await _s.apply(this,arguments);
  if(st&&st.unshadow&&!SXR.skip&&SXR.on){try{const k=st.unshadow,A=SXR.act[k];if(A){const h=Math.max(.6,A.h||1.6);sxCam({at:k,dist:h*2+2.6,h:h*.45+.5,th:h*.55,yaw:dr2YawFrom(k,"pc"),orb:.2})}}catch(e){}}
  return r}}
// ===== v255 場景定場空拍＋地名字幕（全章節／委託自動套用，不改劇本）=====
// 對話量較多的場景（≥7 句），在第一個鏡頭之前先插一個 3.4 秒的高空定場：離主角色 30–40 m、高 14–20 m、緩慢環繞，
// 左上淡入「地區・村落」字幕（金線＋襯線字），然後黑場切進劇本原本的第一個鏡頭（原本的降落推近定場照常接上）。
const DR3={sid:null,first:0,cnt:0};
function dr3Loc(x,y){let reg="",vil="";try{const r=WP.reg[(y|0)*OWN+(x|0)];if(WPR[r])reg=WPR[r][0]}catch(e){}
 try{let bd=26;for(const v of VIL){const d=Math.hypot(v.x-x,v.y-y);if(d<bd&&v.n){bd=d;vil=v.n}}}catch(e){}
 if(!vil&&Math.hypot(x-OWN/2,y-OWN/2)<34)vil="起始之鎮";return[reg,vil]}
function dr3Cap(a,b){let el=document.getElementById("dr3Loc");if(!el){el=document.createElement("div");el.id="dr3Loc";document.body.appendChild(el);
  const st=document.createElement("style");st.textContent="#dr3Loc{position:fixed;left:6vw;top:13vh;z-index:9500;pointer-events:none;color:#f6edd6;font-family:'Noto Serif TC',serif;opacity:0;transition:opacity 1.1s ease;text-shadow:0 2px 10px rgba(0,0,0,.6)}#dr3Loc .a{font-size:13px;letter-spacing:6px;color:#e8c87a}#dr3Loc .b{font-size:26px;letter-spacing:8px;margin-top:4px}#dr3Loc .l{height:1px;width:0;background:linear-gradient(90deg,#e8c87a,transparent);margin-top:8px;transition:width 1.6s ease}#dr3Loc.on{opacity:1}#dr3Loc.on .l{width:180px}";document.head.appendChild(st)}
 el.innerHTML=`<div class="a">${a||""}</div><div class="b">${b||a||""}</div><div class="l"></div>`;requestAnimationFrame(()=>el.classList.add("on"));setTimeout(()=>el.classList.remove("on"),3000)}
{const _sc=sxScene;sxScene=function(id){try{DR3.sid=id;DR3.first=1;const L=SXS[id]||[];DR3.cnt=L.filter(s=>s&&s.say).length}catch(e){}return _sc.apply(this,arguments)}}
{const _s=sxStep;sxStep=async function(st,opt){
  if(st&&st.cam&&DR3.first&&SXR.on&&!SXR.skip&&!DR2.noEst){DR3.first=0;
   if(DR3.cnt>=7&&!st.cam.move&&st.cam.shot!="sky"){try{const c=st.cam,k=c.at||c.who||c.a||"pc";const p=sxPos(k);const L=dr3Loc(p.x,p.z);
     const yaw=(typeof O3!="undefined"?(O3.yaw||0):0)+.9+((DR3.sid||"").length%3)*.7;
     await _s.call(this,{cam:{at:k,dist:32+((DR3.sid||"x").charCodeAt(0)%9),h:15+((DR3.sid||"x").length%6),th:1.4,yaw,orb:.07},cut:1},opt);
     if(L[0]||L[1])dr3Cap(L[1]?L[0]:"",L[1]||L[0]);await sxSleep(3400);
     if(!SXR.skip&&typeof dirDip=="function")try{dirDip(.6)}catch(e){}
     return _s.call(this,Object.assign({},st,{cut:1}),opt)}catch(e){}}}
  return _s.apply(this,arguments)}}
