// ===== 天空浮島（7 座）：騎飛行坐騎飛到島下方按 ✋ 降落；每座島一種玩法，通關得「天之印」（G.ow.isl[id]=1） =====
const ISL=[
 {id:"wind",n:"疾風之島",ic:"🌪️",lv:20,c:"#9ae8ff",d:"風之守護者盤踞在此。擊敗牠，證明你能駕馭天空。",k:"boss",foe:[[6,0],[18,0],[142,0]]},
 {id:"vault",n:"雲上寶庫",ic:"💰",lv:25,c:"#ffe27a",d:"古代天空民族的寶庫。三個寶箱只能開一個——其中一個藏著天之印。",k:"chest"},
 {id:"thunder",n:"雷雲之島",ic:"⚡",lv:40,c:"#ffd23c",d:"雷雲中的電氣寶可夢接連來襲，撐過 4 連戰！",k:"gaunt",ty:4,n2:4},
 {id:"star",n:"星辰祭壇",ic:"🌟",lv:50,c:"#c8a8ff",d:"夜空的星座會依序閃爍。記住它們的順序，在祭壇上重現。",k:"simon"},
 {id:"rainbow",n:"彩虹之島",ic:"🌈",lv:60,c:"#ff9ad8",d:"彩虹的守門人會考你的屬性知識：5 題全對才能通過。",k:"quiz"},
 {id:"dragon",n:"古龍巢穴",ic:"🐉",lv:80,c:"#7affb0",d:"天空之龍的巢穴。龍族寶可夢的 3 連戰之後，巢穴之主會現身。",k:"gaunt",ty:14,n2:3,lg:384},
 {id:"core",n:"天裂核心",ic:"🌀",lv:120,c:"#ff6a6a",d:"天空裂痕的源頭。集齊六枚天之印才能進入。最終的試煉在等著你。",k:"final"}];
const islG=()=>(G.ow.isl=G.ow.isl||{});
const islN=()=>ISL.filter(i=>islG()[i.id]).length;
let islFor=0;
function islFind(){if(!OW||!OW.T||islFor==OWN)return;islFor=OWN;const c=OWN/2;ISL.forEach((s,i)=>{const a=i/ISL.length*6.283+.4,r=OWN*(i==6?.12:.3);s.x=Math.round(c+Math.cos(a)*r)+.5;s.y=Math.round(c+Math.sin(a)*r)+.5;s.h=4.2+(i%3)*.8})}
setInterval(()=>{try{islFind()}catch(e){}},600);
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);try{for(const s of ISL){if(s.x==null)continue;const r=Math.hypot(s.x-px,s.y-py);if(r>90)continue;o3P(s.x,o3G(s.x,s.y)+s.h,s.y,o);if(o.z>0)push(o.z,22,s)}}catch(e){}}}
function o3Isle(c,s,t,night,fog){const gy=o3G(s.x,s.y),bob=Math.sin(t*.8+s.x)*.25,top={},tip={};o3P(s.x,gy+s.h+bob,s.y,top);o3P(s.x,gy+s.h+bob-4.5,s.y,tip);if(top.z<0)return;const k=top.k,R=3.4*k,done=islG()[s.id],far=Math.hypot(s.x-OW.px,s.y-OW.py);c.save();
 const al=far>60?Math.max(.25,1-(far-60)/40):1;c.globalAlpha=al;
 // 地面陰影
 const g0={};o3P(s.x,gy,s.y,g0);if(g0.z>0&&far<40){c.fillStyle="rgba(0,0,0,.18)";c.beginPath();c.ellipse(g0.x,g0.y,R*.9*(g0.k/k),R*.3*(g0.k/k),0,0,6.283);c.fill()}
 // 光暈
 const gl=c.createRadialGradient(top.x,top.y,0,top.x,top.y,R*1.8);gl.addColorStop(0,s.c+"55");gl.addColorStop(1,s.c+"00");c.fillStyle=gl;c.beginPath();c.arc(top.x,top.y,R*1.8,0,6.283);c.fill();
 // 倒錐形岩體
 const rk=c.createLinearGradient(0,top.y,0,tip.y);rk.addColorStop(0,night?"#5a4a5a":"#8a6a52");rk.addColorStop(1,night?"#2a2230":"#4a3428");c.fillStyle=rk;c.beginPath();c.moveTo(top.x-R,top.y);c.quadraticCurveTo(top.x-R*.7,top.y+(tip.y-top.y)*.5,top.x-R*.15,tip.y);c.lineTo(top.x+R*.1,tip.y+(tip.y-top.y)*.08);c.quadraticCurveTo(top.x+R*.75,top.y+(tip.y-top.y)*.45,top.x+R,top.y);c.closePath();c.fill();
 c.strokeStyle="rgba(0,0,0,.18)";c.lineWidth=Math.max(1,.06*k);for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(top.x+i*R*.35,top.y+R*.15);c.lineTo(top.x+i*R*.12,top.y+(tip.y-top.y)*.7);c.stroke()}
 // 瀑布
 c.fillStyle="rgba(180,225,255,.75)";const wx=top.x+R*.55;c.fillRect(wx,top.y,R*.1,(tip.y-top.y)*1.4);for(let i=0;i<4;i++){c.fillStyle="rgba(255,255,255,.7)";c.fillRect(wx,top.y+((t*60*k*.02+i*.25)%1)*(tip.y-top.y)*1.4,R*.1,R*.05)}
 // 草地頂面
 c.fillStyle=night?"#3e6a46":"#5fbf5a";c.beginPath();c.ellipse(top.x,top.y,R,R*.32,0,0,6.283);c.fill();c.fillStyle=night?"#4e7e56":"#7ad06a";c.beginPath();c.ellipse(top.x-R*.15,top.y-R*.05,R*.75,R*.2,0,0,6.283);c.fill();
 // 樹與遺跡
 for(const [dx,h] of[[-.55,1],[-.3,.7],[.4,.85]]){const tx=top.x+dx*R,ty=top.y-R*.05;c.fillStyle="#5a3a22";c.fillRect(tx-.04*R,ty-.35*R*h,.08*R,.35*R*h);c.fillStyle=night?"#2e5a36":"#3a9a44";c.beginPath();c.arc(tx,ty-.42*R*h,.18*R*h,0,6.283);c.fill()}
 c.fillStyle="#e8e2d0";for(const dx of[.05,.25]){c.fillRect(top.x+dx*R,top.y-.5*R,.07*R,.5*R)}c.fillRect(top.x+.02*R,top.y-.55*R,.32*R,.07*R);
 // 天之印光柱
 const pul=.6+.4*Math.sin(t*2+s.x);c.fillStyle=done?`rgba(122,255,216,${.5*pul})`:s.c;c.globalAlpha=al*(done?.6:.35*pul+.15);c.fillRect(top.x-.06*R,top.y-R*3,.12*R,R*2.5);c.globalAlpha=al;
 // 名稱
 if(far<45){c.font=`bold ${Math.max(9,.32*k)}px sans-serif`;c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const tx=(done?"✔ ":"")+s.ic+" "+s.n+(PL()<s.lv?`（Lv${s.lv}）`:"");c.strokeText(tx,top.x,top.y-R*.8);c.fillStyle=done?"#7affd8":"#fff";c.fillText(tx,top.x,top.y-R*.8)}
 c.restore()}
// ---------- 降落按鈕（由 ✋ 互動鈕觸發） ----------
let islB=null;
setInterval(()=>{try{let s=null;if(S=="world"&&OW&&!document.getElementById("gimOv"))for(const q of ISL)if(q.x!=null&&Math.hypot(q.x-OW.px,q.y-OW.py)<4){s=q;break}
  if(!s){if(islB){islB.remove();islB=null}return}if(!islB){islB=document.createElement("button");islB.id="isleGo";document.body.appendChild(islB)}
  const fly=G.ow.m==2,lock=PL()<s.lv;islB.textContent=lock?`🔒 ${s.n}（需要 Lv${s.lv}）`:fly?`🛬 降落到 ${s.ic}${s.n}`:`☁️ ${s.n} 在頭頂上——騎飛行坐騎飛上去`;islB.style.opacity=lock||!fly?.6:1;islB.onclick=()=>{if(lock)return owMsg(`🔒 ${s.n} 需要玩家等級 Lv${s.lv}`);if(!fly)return owMsg("☁️ 先切換成飛行坐騎（底部「騎乘切換」），飛到島的正下方再按 ✋");islOpen(s)}}catch(e){}},300);
// ---------- 島上頁面（疊層） ----------
function islOv(s,html){let ov=document.getElementById("gimOv");if(!ov){ov=document.createElement("div");ov.id="gimOv";document.body.appendChild(ov)}ov.style.cssText=`position:fixed;inset:0;z-index:92;background:radial-gradient(circle at 50% 20%,${s.c}66,transparent 65%),#081428;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;font-family:sans-serif;text-align:center;padding:22px`;ov.innerHTML=html;return ov}
const islBtn=(t,js,pri)=>`<button onclick="${js}" style="min-width:220px;padding:12px 20px;font-size:16px;font-weight:bold;border-radius:14px;border:2px solid ${pri?"#ffe27a":"#ffffff55"};background:${pri?"linear-gradient(#c88a1a,#7a4a0a)":"#1c2a4a"};color:#fff">${t}</button>`;
function islClose(){const o=document.getElementById("gimOv");if(o)o.remove()}
function islOpen(s){const done=islG()[s.id];if(s.k=="final"&&islN()<6&&!done){islOv(s,`<div style="font-size:42px">${s.ic}</div><b style="font-size:20px">${s.n}</b><div>裂痕被六道封印擋住……<br>需要六枚天之印（目前 ${islN()}/6）。</div>${islBtn("離開","islClose()")}`);return}
  islOv(s,`<div style="font-size:46px">${s.ic}</div><b style="font-size:22px">${s.n}</b><div style="max-width:320px;line-height:1.6">${s.d}</div>${done?`<div style="color:#7affd8">✔ 已取得天之印（可再挑戰拿獎勵）</div>`:""}<div>天之印 ${islN()}/7</div>${islBtn(done?"再挑戰一次":"開始試煉",`islGo('${s.id}')`,1)}${islBtn("離開","islClose()")}`)}
function islFoe(id,L,hm){const f=mk(id,Math.min(LM,L));bst(f,1);if(hm)f.hb=hm;f.hp=mh(f);return f}
function islPool(t){return ALL.filter(i=>{try{return ty(i).includes(t)&&!LG.includes(i)&&!EV[i]}catch(e){return false}})}
function islGo(id){const s=ISL.find(x=>x.id==id),L0=Math.max(s.lv,avgL());islClose();
  const fight=(foes,msg)=>{if(!G.team.some(u=>G.mons[u].hp>0))return owMsg("隊伍都倒下了，先回寶可夢中心吧。");STX={ow:1};start("wild",foes,"");if(B){B.isle=s.id;B.gmode=-2;B.log.push(msg)}};
  if(s.k=="boss")fight(s.foe.map(([i],k)=>islFoe(i,L0+5+k*4,k==2?3:1.5)),`${s.ic} ${s.n}：守護者 3 連戰！`);
  else if(s.k=="gaunt"){const P=islPool(s.ty),f=[];for(let k=0;k<s.n2;k++)f.push(islFoe(P[Math.floor(Math.random()*P.length)],L0+k*5,1.4));if(s.lg)f.push(islFoe(s.lg,L0+25,4));fight(f,`${s.ic} ${s.n}：${f.length} 連戰開始！`)}
  else if(s.k=="final"){const T=[[150,0],[249,0],[384,0],[493,0]].map(([i],k)=>islFoe(i,L0+20+k*10,3+k));fight(T,"🌀 天裂核心：最終試煉！四隻傳說接連出現！")}
  else if(s.k=="chest")islChest(s);
  else if(s.k=="simon")islSimon(s);
  else if(s.k=="quiz")islQuiz(s)}
function islSeal(s,extra){const first=!islG()[s.id];islG()[s.id]=1;let r=[];G.money+=first?500000:100000;r.push(`$${(first?500000:100000).toLocaleString()}`);if(G.ss){G.ss.sd+=first?3000:500;r.push(`星之砂 ${first?3000:500}`)}if(first){G.ow.wf=Math.round(((G.ow.wf||0)+.5)*10)/10;r.push("祈願碎片 +0.5")}if(extra)r.push(extra);
  if(s.id=="core"&&first){G.balls.m=(G.balls.m||0)+3;r.push("大師球 ×3");try{G.ss.ti=G.ss.ti||[];G.ss.ti.push("天裂終結者")}catch(e){}}
  save();try{ssEv("gim")}catch(e){}return (first?`🌟 取得天之印「${s.n}」！（${islN()}/7）`:"✨ 再次通過試煉！")+"　獎勵："+r.join("、")}
{const _w=win;win=function(){const id=B&&B.isle;const r=_w.apply(this,arguments);if(id){const s=ISL.find(x=>x.id==id);try{B.log.push(islSeal(s));draw()}catch(e){console.error(e)}}return r}}
{const _b=ball;ball=function(k){if(B&&B.isle){B.log.push("浮島試煉中無法捕捉！");return draw()}return _b.apply(this,arguments)}}
function islChest(s){const win2=Math.floor(Math.random()*3);islOv(s,`<b style="font-size:20px">💰 選一個寶箱</b><div style="display:flex;gap:14px">${[0,1,2].map(i=>`<button onclick="islPick(${i},${win2})" style="font-size:54px;padding:10px 14px;border-radius:14px;border:2px solid #ffe27a;background:#3a2a10">🧰</button>`).join("")}</div><div style="opacity:.8">（沒選中也能拿到安慰獎，可再試）</div>`)}
function islPick(i,w){const s=ISL.find(x=>x.id=="vault");if(i==w){islOv(s,`<div style="font-size:50px">✨🧰✨</div><div>${islSeal(s)}</div>${islBtn("離開","islClose()",1)}`)}else{G.money+=50000;save();islOv(s,`<div style="font-size:50px">🧰💨</div><div>空的……裡面只有 $50,000。<br>天之印在第 ${w+1} 個寶箱！再試一次吧。</div>${islBtn("再選一次","islGo('vault')",1)}${islBtn("離開","islClose()")}`)}}
function islSimon(s){const C=["♈","♌","♏","♒","♓","♉"],seq=[];let lv=0,inp=[];const N2=6;
  const render=(msg,lock)=>{islOv(s,`<b style="font-size:20px">🌟 星辰祭壇（${lv}/${N2}）</b><div style="min-height:24px">${msg||""}</div><div style="display:grid;grid-template-columns:repeat(3,72px);gap:10px">${C.map((x,i)=>`<button id=st${i} ${lock?"disabled":""} onclick="islSP(${i})" style="height:72px;font-size:34px;border-radius:50%;border:2px solid #c8a8ff;background:#1c1a3a;color:#fff">${x}</button>`).join("")}</div>${islBtn("離開","islClose()")}`)};
  const play=()=>{lv++;seq.push(Math.floor(Math.random()*6));inp=[];render("看好星座閃爍的順序……",1);seq.forEach((v,j)=>{setTimeout(()=>{const b=document.getElementById("st"+v);if(b){b.style.background="#c8a8ff";b.style.boxShadow="0 0 22px #fff"}setTimeout(()=>{if(b){b.style.background="#1c1a3a";b.style.boxShadow=""}},380)},600+j*650)});setTimeout(()=>render("換你了！"),700+seq.length*650)};
  window.islSP=i=>{inp.push(i);const b=document.getElementById("st"+i);if(b){b.style.background="#7affd8";setTimeout(()=>b&&(b.style.background="#1c1a3a"),200)}if(seq[inp.length-1]!=i){render("❌ 順序錯了！",1);setTimeout(()=>islOv(s,`<div>星光散去了……</div>${islBtn("再試一次","islGo('star')",1)}${islBtn("離開","islClose()")}`),900);return}if(inp.length==seq.length){if(lv>=N2){islOv(s,`<div style="font-size:50px">🌟</div><div>${islSeal(s)}</div>${islBtn("離開","islClose()",1)}`)}else setTimeout(play,500)}};play()}
function islQuiz(s){const qs=[...QZ].sort(()=>Math.random()-.5).slice(0,5);let i=0;const ask=()=>{const q=qs[i],o=q[1].map((t,k)=>[t,k]).sort(()=>Math.random()-.5);islOv(s,`<b style="font-size:20px">🌈 守門人的試煉（${i+1}/5）</b><div style="font-size:17px;max-width:320px">${q[0]}</div>${o.map(a=>`<button onclick="islQA(${a[1]},${q[2]})" style="width:240px;padding:12px;font-size:16px;border-radius:12px;border:2px solid #ff9ad8;background:#2b2236;color:#fff">${a[0]}</button>`).join("")}`)};
  window.islQA=(a,c)=>{if(a!=c){islOv(s,`<div>❌ 答錯了！守門人搖搖頭。</div>${islBtn("再試一次","islGo('rainbow')",1)}${islBtn("離開","islClose()")}`);return}i++;if(i>=5)islOv(s,`<div style="font-size:50px">🌈</div><div>${islSeal(s)}</div>${islBtn("離開","islClose()",1)}`);else ask()};ask()}
// HUD：天之印數量併入賽季研究那一行（layer_season 的 owHud 讀 window.islN）
