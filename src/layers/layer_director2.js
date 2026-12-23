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
