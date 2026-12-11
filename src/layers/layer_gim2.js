// ===== 機關第二批：點燈／追光靈／屬性問答／尋寶／守護者試煉（各有獨立玩法，沿用 layer_gim 的 GM/存檔 G.ow.gm） =====
const GT2=[
 {k:"lamps",n:"四盞燈籠",ic:"🏮",lv:3,big:0,rw:1},
 {k:"quiz",n:"屬性石碑",ic:"📜",lv:6,big:0,rw:1},
 {k:"chase",n:"逃跑的光靈",ic:"👻",lv:12,big:1,rw:2},
 {k:"treasure",n:"藏寶圖",ic:"🗺️",lv:8,big:1,rw:2},
 {k:"guard",n:"試煉守護者",ic:"🛡️",lv:20,big:1,rw:3}];
const G2K=GT2.map(t=>t.k);
function gm2Find(){if(!O3||!OW||!OW.T||OW.gm2For==OWN||!GM.length)return;OW.gm2For=OWN;const N=OWN,c=N/2,T=OW.T;
  const clear=(x,y)=>{const t=T[y*N+x];return t!=null&&!OWB(t)&&t!=18&&!(t>=12&&t<=17)&&o3G(x+.5,y+.5)>O3WL+.3};
  const ok=(x,y)=>{if(Math.hypot(x-c,y-c)<22)return false;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(!clear(x+i,y+j))return false;return true};
  const far=(x,y,big)=>{for(const g of GM)if(Math.hypot(g.x-x,g.y-y)<(g.big&&big?20:g.big||big?14:7))return false;for(const l of(O3.lm||[]))if(Math.hypot(l.x-x,l.y-y)<20)return false;for(const h of(OW.hs||[]))if(Math.hypot(h.x-x,h.y-y)<10)return false;return true};
  const per=[14,10,6,5,5];let tot=0;
  GT2.forEach((g,ty)=>{let made=0;for(let n=0;n<per[ty]*400&&made<per[ty];n++){const x=14+Math.floor(owh(n*13+ty*7,301+ty,5)*(N-28)),y=14+Math.floor(owh(n*13+ty*7,302+ty,5)*(N-28));if(!ok(x,y)||!far(x,y,g.big))continue;
    GM.push({i:GM.length,ty:100+ty,k:g.k,n:g.n,ic:g.ic,lv:g.lv,big:g.big,x:x+.5,y:y+.5,rw:g.rw,st:{}});made++;tot++}});
  O3.gm=GM}
{const _i=o3Init;o3Init=function(){_i.apply(this,arguments);try{gm2Find()}catch(e){console.error(e)}}}
setInterval(()=>{try{gm2Find()}catch(e){}},400);
const g2s=g=>G2K.includes(g.k);
// ---------- 玩法 ----------
function lampPts(g){return[0,1,2,3].map(i=>({x:g.x+Math.cos(i*1.571+.785)*3.2,y:g.y+Math.sin(i*1.571+.785)*3.2}))}
function gm2Tick(){if(S!="world"||!OW||!GM.length)return;const now=performance.now();
 for(const g of GM){if(!g2s(g)||gmDone(g.i)||gmPL()<g.lv)continue;const s=g.st,d=Math.hypot(g.x-OW.px,g.y-OW.py);
  if(g.k=="lamps"){s.l=s.l||[0,0,0,0];if(d>10){if(s.t0){s.l=[0,0,0,0];s.t0=0}continue}const P=lampPts(g);
    if(s.t0&&now>s.t0+14000){s.l=[0,0,0,0];s.t0=0;owMsg("🏮 燈籠熄滅了！要在 14 秒內點亮全部四盞。")}
    P.forEach((p,i)=>{if(!s.l[i]&&Math.hypot(p.x-OW.px,p.y-OW.py)<1){s.l[i]=1;if(!s.t0)s.t0=now;for(let k=0;k<10;k++)o3Pt(p.x,o3G(p.x,p.y)+1.3,p.y,"#ffb347",2)}});
    if(s.l.every(v=>v)){const r=gmGive(g);gmMark(g);owMsg(`✨ 四盞燈籠全亮！獲得 ${r}`)}}
  if(g.k=="chase"&&s.run){const dt=Math.min(.2,(now-(s.lt||now))/1000);s.lt=now;if(now>s.end){s.run=0;owMsg("⌛ 光靈溜走了……（回到原地可以重新挑戰）");continue}
    const w=s.w,dx=w.x-OW.px,dy=w.y-OW.py,L=Math.hypot(dx,dy)||1;
    if(L<1){s.run=0;const r=gmGive(g,1.3);gmMark(g);owMsg(`✨ 抓到光靈了！獲得 ${r}`);continue}
    if(L<7){let vx=dx/L,vy=dy/L;const tr=Math.hypot(w.x-g.x,w.y-g.y);if(tr>8){vx-=(w.x-g.x)/tr*1.4;vy-=(w.y-g.y)/tr*1.4}
      if(s.sd==null||now>s.sdt){s.sd=(Math.random()-.5)*1.6;s.sdt=now+500}const cs=Math.cos(s.sd),sn=Math.sin(s.sd),ux=vx*cs-vy*sn,uy=vx*sn+vy*cs,m=Math.hypot(ux,uy)||1,sp=3.0*dt;
      for(const a of[0,.8,-.8,1.6,-1.6]){const c2=Math.cos(a),s2=Math.sin(a),tx=w.x+(ux*c2-uy*s2)/m*sp,ty=w.y+(ux*s2+uy*c2)/m*sp;if(!OWB(owT(Math.floor(tx),Math.floor(ty)))&&o3G(tx,ty)>O3WL+.1){w.x=tx;w.y=ty;break}}}
    if(Math.random()<.4)o3Pt(w.x,o3G(w.x,w.y)+1,w.y,"#cfa8ff",2)}
  if(g.k=="treasure"){const T=(G.ow.gmt=G.ow.gmt||{})[g.i];if(T&&Math.hypot(T.x-OW.px,T.y-OW.py)<6&&Math.random()<.2)o3Pt(T.x+(Math.random()-.5),o3G(T.x,T.y)+.4+Math.random(),T.y+(Math.random()-.5),"#ffe27a",2)}
  if(g.k=="guard"&&s.fx){const f=s.fx;if(!OW.W.some(w=>w.f===f.f)&&!(B&&B.svw&&B.svw.f===f.f)&&!f.f.dead&&f.f.hp>0){/* 逃離或消失：可重來 */s.fx=null;owMsg("🛡️ 守護者退下了……再靠近一次可以重新挑戰。")}}
 }
 gm2Btn()}
setInterval(()=>{try{gm2Tick()}catch(e){console.error(e)}},60);
// 守護者被擊敗 → 完成
{const _w=fbWin;fbWin=function(b){const f=b&&b.w&&b.w.f;try{_w.apply(this,arguments)}finally{gm2Won(f)}};function gm2Won(f){if(!f)return;for(const g of GM)if(g.k=="guard"&&g.st.fx&&g.st.fx.f===f&&!gmDone(g.i)){g.st.fx=null;const r=gmGive(g,2);gmMark(g);try{owMsg(`🛡️ 試煉通過！獲得 ${r}`)}catch(e){}}}}
// ---------- 按鈕 ----------
let g2B=null;
function gm2Near(){let b=null,bd=1e9;for(const g of GM){if(!g2s(g))continue;const T=(G.ow.gmt||{})[g.i],tx=g.k=="treasure"&&T?T.x:g.x,ty=g.k=="treasure"&&T?T.y:g.y;const d=Math.hypot(tx-OW.px,ty-OW.py),lim=g.k=="treasure"&&T?1.8:2.6;if(d<lim&&d<bd&&!(gmDone(g.i)&&g.k!="quiz")){bd=d;b=g}}return b}
function gm2Btn(){const g=gm2Near();if(!g||document.querySelector(".mnp")||document.getElementById("gimOv")||(gmDone(g.i))||g.k=="lamps"){if(g2B){g2B.remove();g2B=null}return}
  if(!g2B){g2B=document.createElement("button");g2B.id="gim2Go";g2B.style.cssText="position:fixed;left:50%;top:214px;transform:translateX(-50%);z-index:60;padding:12px 22px;font-size:16px;font-weight:bold;border-radius:14px;border:2px solid #ffd27a;background:linear-gradient(#8a5a1f,#52330f);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5)";document.body.appendChild(g2B)}
  const lock=gmPL()<g.lv,s=g.st,T=(G.ow.gmt||{})[g.i];let tx;
  if(lock)tx=`🔒 ${g.n}（需要 Lv${g.lv}）`;else if(g.k=="quiz")tx="📜 解讀屬性石碑（3 題）";else if(g.k=="chase")tx=s.run?`👻 追！剩 ${Math.max(0,Math.ceil((s.end-performance.now())/1000))} 秒`:"👻 喚醒光靈（30 秒內抓住牠）";
  else if(g.k=="treasure")tx=T?"⛏️ 在這裡挖掘！":"🗺️ 取得藏寶圖";else if(g.k=="guard")tx=s.fx?"🛡️ 守護者戰鬥中":"🛡️ 挑戰試煉守護者";else tx="";
  g2B.textContent=tx;g2B.style.opacity=lock?.6:1;g2B.onclick=lock?null:()=>gm2Action(g)}
function gm2Action(g){const s=g.st;
 if(g.k=="chase"){if(s.run)return;s.run=1;s.end=performance.now()+30000;s.lt=performance.now();s.w={x:g.x+3,y:g.y};owMsg("👻 光靈飄了出來！它會躲著你，把牠逼到角落再碰到牠。")}
 else if(g.k=="treasure"){G.ow.gmt=G.ow.gmt||{};const T=G.ow.gmt[g.i];if(!T){for(let n=0;n<300;n++){const a=Math.random()*6.283,r=22+Math.random()*26,x=Math.floor(g.x+Math.cos(a)*r),y=Math.floor(g.y+Math.sin(a)*r);if(x<4||y<4||x>OWN-5||y>OWN-5)continue;const t=owT(x,y);if(OWB(t)||t==18||o3G(x+.5,y+.5)<=O3WL+.3)continue;G.ow.gmt[g.i]={x:x+.5,y:y+.5};break}try{save()}catch(e){}owMsg("🗺️ 取得藏寶圖！畫面左上角會顯示寶藏的方向與距離。")}
   else{const d=Math.hypot(T.x-OW.px,T.y-OW.py);if(d<1.8){const r=gmGive(g,1.6);gmMark(g);delete G.ow.gmt[g.i];owMsg(`⛏️ 挖到寶藏！${r}`)}}}
 else if(g.k=="guard"){if(s.fx||O3.fb)return;try{const f=wildFoe(2);f.L=Math.min(LM,f.L+12);f.hp=mh(f);OW.W.push({f,x:g.x+2,y:g.y+1,a:0,vx:0,vy:0,t:2000,al:1});s.fx={f};owMsg("🛡️ 守護者現身了！擊敗牠通過試煉。（比一般野生強很多）")}catch(e){console.error(e)}}
 else if(g.k=="quiz")gm2Quiz(g)}
// 屬性問答
const QZ=[["水對火屬性的效果是？",["拔群","不太有效","沒有效果"],0],["電屬性打地面屬性的效果是？",["拔群","沒有效果","不太有效"],1],["火屬性打草屬性的效果是？",["拔群","不太有效","沒有效果"],0],["一般屬性打幽靈屬性的效果是？",["沒有效果","拔群","不太有效"],0],["草屬性打火屬性的效果是？",["拔群","不太有效","沒有效果"],1],["龍屬性對什麼屬性完全無效？",["妖精","鋼","冰"],0],["格鬥屬性打一般屬性的效果是？",["拔群","不太有效","沒有效果"],0],["超能力屬性打惡屬性的效果是？",["沒有效果","拔群","不太有效"],0],["冰屬性打龍屬性的效果是？",["拔群","不太有效","沒有效果"],0],["地面屬性打飛行屬性的效果是？",["沒有效果","拔群","不太有效"],0],["毒屬性打鋼屬性的效果是？",["沒有效果","拔群","不太有效"],0],["水屬性打水屬性的效果是？",["不太有效","拔群","沒有效果"],0]];
function gm2Quiz(g){if(document.getElementById("gimOv"))return;const qs=[...QZ].sort(()=>Math.random()-.5).slice(0,3);let i=0,ok=0;
 const ov=document.createElement("div");ov.id="gimOv";ov.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(5,8,20,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;font-family:sans-serif;padding:20px;text-align:center";document.body.appendChild(ov);
 const show=()=>{const q=qs[i],o=q[1].map((t,k)=>[t,k]).sort(()=>Math.random()-.5);ov.innerHTML=`<div style="font-size:20px;font-weight:bold">📜 屬性石碑（${i+1}/3）</div><div style="font-size:17px;max-width:320px">${q[0]}</div>${o.map(a=>`<button data-k=${a[1]} style="width:240px;padding:12px;font-size:16px;border-radius:12px;border:2px solid #ffd27a;background:#2b2236;color:#fff">${a[0]}</button>`).join("")}<button id=qx style="padding:8px 16px;border-radius:10px;border:1px solid #fff5;background:none;color:#ccc">離開</button>`;
  ov.querySelector("#qx").onclick=()=>ov.remove();ov.querySelectorAll("button[data-k]").forEach(b=>b.onclick=()=>{if(+b.dataset.k==q[2]){ok++;b.style.background="#2a7a4a"}else b.style.background="#8a2a2a";ov.querySelectorAll("button").forEach(x=>x.onclick=null);setTimeout(()=>{i++;if(i<3)show();else{if(ok==3&&!gmDone(g.i)){const r=gmGive(g);gmMark(g);ov.innerHTML=`<div style="font-size:20px">✨ 全對！</div><div>${r}</div>`;setTimeout(()=>ov.remove(),2200)}else{ov.innerHTML=`<div style="font-size:20px">答對 ${ok}/3</div><div>${gmDone(g.i)?"已經完成過了":"要全對才能通過，再試一次！"}</div>`;setTimeout(()=>ov.remove(),1800)}}},650)})};show()}
// ---------- 繪製：包裝原繪製函式 ----------
{const _d=o3GimDraw;o3GimDraw=function(c,g,t,night,fog){if(!g2s(g))return _d.apply(this,arguments);
  const D=gmDone(g.i),o={},gy=o3G(g.x,g.y),lock=gmPL()<g.lv,pulse=.6+.4*Math.sin(t*2.4+g.i);o3P(g.x,gy,g.y,o);if(o.z<0)return;const k=o.k,col=D?"122,255,216":lock?"150,150,160":"255,200,110";
  const glow=(x,y,z,r,cl,al)=>{const p={};o3P(x,y,z,p);if(p.z<0)return;const q=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r*p.k);q.addColorStop(0,"rgba("+cl+","+(al||.9)+")");q.addColorStop(1,"rgba("+cl+",0)");c.fillStyle=q;c.beginPath();c.arc(p.x,p.y,r*p.k,0,6.283);c.fill()};
  const pil=(x,z,hh,w,cl)=>{const p={},q={};o3P(x,o3G(x,z),z,p);o3P(x,o3G(x,z)+hh,z,q);if(p.z<0)return;c.fillStyle=cl;c.beginPath();c.moveTo(p.x-w*p.k,p.y);c.lineTo(p.x+w*p.k,p.y);c.lineTo(q.x+w*.8*p.k,q.y);c.lineTo(q.x-w*.8*p.k,q.y);c.closePath();c.fill()};
  o3Shadow(c,g.x,g.y,1.1,.2);
  if(g.k=="lamps"){const P=lampPts(g),l=g.st.l||[0,0,0,0];P.forEach((p,i)=>{pil(p.x,p.y,1.1,.14,"#5a4a3a");const on=D||l[i];glow(p.x,o3G(p.x,p.y)+1.3,p.y,on?1.3:.6,on?"255,170,70":"120,120,130",on?.95:.4)})}
  else if(g.k=="quiz"){pil(g.x,g.y,1.7,.5,"#6a6a7e");glow(g.x,gy+1.9,g.y,.9,col,.5*pulse)}
  else if(g.k=="chase"){glow(g.x,gy+.5,g.y,1.2,col,.35*pulse);const w=g.st.w;if(g.st.run&&w)glow(w.x,o3G(w.x,w.y)+1.1+Math.sin(t*4)*.15,w.y,.9,"200,160,255",.95);else if(!D)glow(g.x,gy+1.2+Math.sin(t*2)*.2,g.y,.6,"200,160,255",.7)}
  else if(g.k=="treasure"){pil(g.x,g.y,1.2,.4,"#8a6a3a");glow(g.x,gy+1.5,g.y,.9,col,.5*pulse);const T=(G.ow.gmt||{})[g.i];if(T&&!D){const q={};o3P(T.x,o3G(T.x,T.y),T.y,q);if(q.z>0&&Math.hypot(T.x-OW.px,T.y-OW.py)<9){c.fillStyle="rgba(255,226,122,"+(.5+.4*pulse)+")";c.font="bold "+Math.max(10,.7*q.k)+"px sans-serif";c.textAlign="center";c.fillText("✖",q.x,q.y)}}}
  else if(g.k=="guard"){pil(g.x-.9,g.y,2,.35,"#7a7a8a");pil(g.x+.9,g.y,2,.35,"#7a7a8a");glow(g.x,gy+1.4,g.y,1.5,col,.45*pulse)}
  if(g.big||!D){const hh=g.big?12:5,gr=c.createLinearGradient(0,o.y-hh*k,0,o.y);gr.addColorStop(0,"rgba("+col+",0)");gr.addColorStop(1,"rgba("+col+","+(.28*pulse)+")");c.fillStyle=gr;c.fillRect(o.x-.2*k,o.y-hh*k,.4*k,hh*k)}
  if(Math.hypot(g.x-OW.px,g.y-OW.py)<14){const o2={};c.font="bold "+Math.max(9,.34*k)+"px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const tx=(D?"✔ ":lock?"🔒 ":"")+g.ic+" "+g.n;o3P(g.x,gy+3.4,g.y,o2);if(o2.z>0){c.strokeText(tx,o2.x,o2.y);c.fillStyle=D?"#7affd8":lock?"#aab":"#ffe9a0";c.fillText(tx,o2.x,o2.y)}}}}
// HUD：藏寶方向
{const _h=owHud;owHud=function(c,tm){_h.apply(this,arguments);if(S!="world"||!GM.length)return;try{const T=G.ow.gmt||{};let y=102;c.save();c.font="bold 9px sans-serif";c.textAlign="left";c.lineWidth=2.5;c.strokeStyle="#000";
  for(const g of GM){if(g.k!="treasure"||!T[g.i]||gmDone(g.i))continue;const t=T[g.i],dx=t.x-OW.px,dy=t.y-OW.py,d=Math.round(Math.hypot(dx,dy));const ar="→↘↓↙←↖↑↗"[(Math.round(Math.atan2(dy,dx)/.7854)+8)%8],tx=`🗺️ 寶藏 ${ar} ${d} 格`;c.strokeText(tx,10,y);c.fillStyle="#ffe27a";c.fillText(tx,10,y);y+=11}c.restore()}catch(e){}}}
