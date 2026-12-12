// ===== v175 大世界鏡頭（原神手感 B1）：平滑跟隨延遲、移動時自動轉到背後、鎖定目標、衝刺＋體力條 =====
// 不改地圖繪製：只包裝 o3Cam（跟隨點平滑）與 o3Pre（自動轉向、鎖定、衝刺）。設定不進存檔（G.ow.cam 只存開關）。
const CAM={fx:null,fy:null,lt:0,man:0,my:null,lk:null,st:100,ex:0,run:0,rk:0,idle:0,dash:0};
function camOn(k){const o=(G.ow&&G.ow.cam)||{};return o[k]!==0}
const camWrap=a=>{a%=6.2832;if(a>Math.PI)a-=6.2832;if(a<-Math.PI)a+=6.2832;return a};
// 跟隨點平滑：鏡頭看的點慢一點追上角色（停下時約 0.25 秒對齊）
{const _c=o3Cam;o3Cam=function(){const px=OW.px,py=OW.py;try{const now=performance.now(),dt=Math.min(.1,(now-(CAM.lt||now))/1000);CAM.lt=now;
  if(CAM.fx==null||Math.hypot(CAM.fx-px,CAM.fy-py)>6){CAM.fx=px;CAM.fy=py}else{const k=1-Math.exp(-dt*(CAM.run?11:7.5));CAM.fx+=(px-CAM.fx)*k;CAM.fy+=(py-CAM.fy)*k}
  if(camOn("sm")){OW.px=CAM.fx;OW.py=CAM.fy}}catch(e){}
 try{return _c.apply(this,arguments)}finally{OW.px=px;OW.py=py}}}
// 每幀：偵測手動轉鏡頭、鎖定、自動跟隨、衝刺
{const _p=o3Pre;o3Pre=function(dt){const s=dt/1000;
 try{if(CAM.my!=null&&Math.abs(camWrap(O3.yaw-CAM.my))>1e-4)CAM.man=performance.now();if(O3.cm)CAM.man=performance.now()}catch(e){}
 const r=_p.apply(this,arguments);
 try{if(S!="world"||!O3.hv)return r;const mv=!!OW.j;
  // 鎖定：目標消失或太遠就解除
  const L=CAM.lk;if(L&&(!OW.W.includes(L)||Math.hypot(L.x-OW.px,L.y-OW.py)>18)){CAM.lk=null;camBtn()}
  if(CAM.lk){O3.tg=CAM.lk;const want=Math.atan2(-(CAM.lk.x-OW.px),-(CAM.lk.y-OW.py)),d=camWrap(want-O3.yaw);O3.yaw+=d*Math.min(1,s*5)}
  else if(mv&&camOn("auto")&&!O3.cm&&performance.now()-CAM.man>1400){const want=Math.atan2(-O3.fx,-O3.fy),d=camWrap(want-O3.yaw),lat=Math.abs(Math.sin(d));if(Math.abs(d)<2.6){const st=s*(.25+.75*lat)*.6;O3.yaw+=Math.sign(d)*Math.min(Math.abs(d),st)}}
  CAM.my=O3.yaw;
  // 衝刺＋體力（按住衝刺鍵或 Shift；體力用完要恢復到 30 才能再衝）
  const want=(CAM.rk||(O3.K&&O3.K.shift))&&mv&&!CAM.ex;CAM.run=want&&CAM.st>0?1:0;
  if(CAM.run){const k=G.ow.m?1.35:1.7;OW.j={x:OW.j.x*k,y:OW.j.y*k};CAM.st=Math.max(0,CAM.st-s*(G.ow.m?10:20));CAM.idle=0;if(CAM.st<=0){CAM.ex=1;CAM.run=0}
   CAM.dash+=s;if(CAM.dash>.22&&Math.random()<s*14){CAM.dash=0;try{o3Pt(OW.px-O3.fx*.4,o3G(OW.px,OW.py)+.1,OW.py-O3.fy*.4,"rgba(230,220,200,.8)",.5)}catch(e){}}}
  else{CAM.idle+=s;if(CAM.idle>.7)CAM.st=Math.min(100,CAM.st+s*(mv?14:26));if(CAM.ex&&CAM.st>=30)CAM.ex=0}}catch(e){}return r}}
// 鎖定切換：最近的野生寶可夢（16 格內，優先目前選中的）
function camLock(){if(CAM.lk){CAM.lk=null;camBtn();return}const t=(O3.tg&&OW.W.includes(O3.tg)&&Math.hypot(O3.tg.x-OW.px,O3.tg.y-OW.py)<16)?O3.tg:o3Near(16);if(!t){o3Toast("附近沒有可鎖定的目標");return}CAM.lk=t;O3.tg=t;camBtn()}
// 畫面：鎖定準星＋原神風體力環（不滿時才顯示，在角色右側）
{const _f=o3Fx;o3Fx=function(c,dt,t,night){const r=_f.apply(this,arguments);try{const o={};
 if(CAM.lk){const w=CAM.lk;o3P(w.x,o3G(w.x,w.y)+.7,w.y,o);if(o.z>0){const R=Math.max(10,Math.min(30,o.k*.5||14)),a=t*2.2;c.save();c.translate(o.x,o.y);c.strokeStyle="#ffd25a";c.shadowColor="#ffb020";c.shadowBlur=8;c.lineWidth=2;c.rotate(a);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.arc(0,0,R,-.45,.45);c.stroke();c.beginPath();c.moveTo(R+3,0);c.lineTo(R+9,-4);c.lineTo(R+9,4);c.closePath();c.fillStyle="#ffd25a";c.fill()}c.restore()}}
 if(CAM.st<99.5){o3P(OW.px,o3G(OW.px,OW.py)+(G.ow.m==2?2.4+(O3.alt||0):1.5),OW.py,o);if(o.z>0){const x=o.x+20,y=o.y-6,R=8,k=CAM.st/100;c.save();c.lineCap="round";c.lineWidth=3.5;c.strokeStyle="rgba(0,0,0,.45)";c.beginPath();c.arc(x,y,R,-Math.PI/2,Math.PI*1.5);c.stroke();
  c.strokeStyle=CAM.ex?(Math.sin(t*14)>0?"#ff5a4a":"#c8302a"):k<.3?"#ffb02a":"#7cf05a";c.shadowColor=c.strokeStyle;c.shadowBlur=6;c.beginPath();c.arc(x,y,R,-Math.PI/2,-Math.PI/2+Math.PI*2*k);c.stroke();c.restore()}}}catch(e){}return r}}
// 按鈕：🎯 鎖定、💨 衝刺（按住）、⚙ 鏡頭設定；只在大世界顯示
function camBtn(){const b=document.getElementById("camLk");if(b)b.classList.toggle("on",!!CAM.lk)}
function camSet(){G.ow.cam=G.ow.cam||{};const o=G.ow.cam,ov=document.createElement("div");ov.id="camSetOv";const row=(k,n,d)=>`<label><input type=checkbox data-k=${k} ${o[k]!==0?"checked":""}> <b>${n}</b><br><small>${d}</small></label>`;
 ov.innerHTML=`<div class=cs><h3>🎥 鏡頭設定</h3>${row("auto","自動跟隨","移動時鏡頭慢慢轉到角色背後（手動轉鏡頭後 1.4 秒內不介入）")}${row("sm","平滑延遲","鏡頭稍微落後角色再追上，移動更柔順")}${row("w3","真 3D 地形","遠景、陰影、水面反光、草隨風（舊手機若卡頓可關閉）")}<p><small>操作：右半邊拖曳＝轉鏡頭、滾輪＝遠近、🎯／L 鍵＝鎖定、💨／Shift＝衝刺（消耗體力）</small></p><button class=bt>完成</button></div>`;
 ov.onclick=e=>{if(e.target==ov||e.target.tagName=="BUTTON"){ov.querySelectorAll("input").forEach(i=>o[i.dataset.k]=i.checked?1:0);try{save()}catch(_){}ov.remove()}};document.body.appendChild(ov)}
(function(){const st=document.createElement("style");st.textContent=`#camUi{position:fixed;right:8px;top:29%;z-index:40;display:none;flex-direction:column;gap:9px}
#camUi button{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(255,225,150,.7);background:radial-gradient(circle at 35% 30%,rgba(70,70,90,.85),rgba(14,16,26,.88));color:#fff;font-size:20px;line-height:1;padding:0;box-shadow:0 3px 10px rgba(0,0,0,.45);touch-action:none;-webkit-user-select:none;user-select:none}
#camUi button.on{border-color:#ffd25a;box-shadow:0 0 12px #ffb020,0 3px 10px rgba(0,0,0,.45);background:radial-gradient(circle at 35% 30%,#7a5a20,#2a1a08)}
#camUi button.sm{width:34px;height:34px;font-size:15px;align-self:flex-end}
#camSetOv{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center}
#camSetOv .cs{background:linear-gradient(#1c2030,#12141e);border:1.5px solid #c8a860;border-radius:14px;padding:16px 18px;color:#eee;max-width:320px;font-size:14px}
#camSetOv h3{margin:0 0 10px;color:#ffe0a0}#camSetOv label{display:block;margin:10px 0}#camSetOv small{color:#aab}`;document.head.appendChild(st)})();
(function(){const u=document.createElement("div");u.id="camUi";u.innerHTML=`<button id=camLk title="鎖定目標 (L)">🎯</button><button id=camRun title="衝刺 (Shift)">💨</button><button id=camCfg class=sm title="鏡頭設定">🎥</button>`;
 const add=()=>{if(!document.body)return setTimeout(add,200);document.body.appendChild(u);const lk=u.querySelector("#camLk"),rn=u.querySelector("#camRun");
  lk.onpointerdown=e=>{e.preventDefault();e.stopPropagation();camLock()};u.querySelector("#camCfg").onclick=e=>{e.stopPropagation();camSet()};
  rn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();CAM.rk=1;rn.classList.add("on");try{rn.setPointerCapture(e.pointerId)}catch(_){}};
  const up=()=>{CAM.rk=0;rn.classList.remove("on")};rn.onpointerup=rn.onpointercancel=rn.onlostpointercapture=up};add();
 addEventListener("keydown",e=>{if(S!="world")return;if(e.key=="Shift"){O3.K=O3.K||{};O3.K.shift=1}if(e.key=="l"||e.key=="L")camLock()});
 addEventListener("keyup",e=>{if(e.key=="Shift"&&O3.K)O3.K.shift=0});
 setInterval(()=>{try{const on=S=="world"&&!!document.getElementById("wc")&&!document.querySelector(".mnp")&&!document.getElementById("gimOv");u.style.display=on?"flex":"none";if(!on){CAM.rk=0;CAM.lk=null}}catch(e){}},300)})();
