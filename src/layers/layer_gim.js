// ===== 地圖機關：每種都有自己的玩法。大型機關稀疏、小型機關較密。完成後在小地圖與畫面上留下標記 =====
const GT=[
 {k:"plate",n:"符文踏板",ic:"🔣",lv:1,big:0,rw:1},
 {k:"orb",n:"限時光球",ic:"⏱️",lv:10,big:1,rw:2},
 {k:"simon",n:"記憶石柱",ic:"🗿",lv:5,big:1,rw:2},
 {k:"dig",n:"可疑土堆",ic:"⛏️",lv:1,big:0,rw:0},
 {k:"well",n:"許願泉",ic:"⛲",lv:1,big:0,rw:0},
 {k:"warp",n:"傳送石",ic:"🌀",lv:15,big:1,rw:0}];
let GM=[],gmFor=0,gmAct=null,gmCd=0;
const gmPL=()=>typeof PL=="function"?PL():1;
const gmDone=i=>!!((G.ow.gm||{})[i]);
function gmFind(){if(!OW||!OW.T||gmFor==OWN)return;gmFor=OWN;const N=OWN,c=N/2,T=OW.T;GM=[];
  const clear=(x,y)=>{const t=T[y*N+x];return t!=null&&!OWB(t)&&t!=18&&!(t>=12&&t<=17)&&o3G(x+.5,y+.5)>O3WL+.3};
  const ok=(x,y,ty)=>{if(Math.hypot(x-c,y-c)<26)return false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(!clear(x+i,y+j))return false;if(GT[ty].k=="plate")for(let i=0;i<4;i++)if(!clear(Math.floor(x+.5+Math.cos(i*1.571+.8)*3.4),Math.floor(y+.5+Math.sin(i*1.571+.8)*3.4)))return false;return true};
  const far=(x,y,min)=>{for(const g of GM)if(Math.hypot(g.x-x,g.y-y)<(g.big||min.big?26:min.s))return false;for(const l of (O3.lm||[]))if(Math.hypot(l.x-x,l.y-y)<20)return false;for(const h of (OW.hs||[]))if(Math.hypot(h.x-x,h.y-y)<10)return false;return true};
  let seed=0;for(let n=0;n<120&&GM.length<72;n++){const ty=n%GT.length,g=GT[ty];let tries=0;while(tries++<400){const x=14+Math.floor(owh(n*7+tries,201,5)*(N-28)),y=14+Math.floor(owh(n*7+tries,202,5)*(N-28));if(!ok(x,y,ty)||!far(x,y,{big:g.big,s:12}))continue;GM.push({i:GM.length,ty,k:g.k,n:g.n,ic:g.ic,lv:g.lv,big:g.big,x:x+.5,y:y+.5,rw:g.rw,st:{}});break}}
  // 傳送石兩兩成對（跨半張地圖）
  const W=GM.filter(g=>g.k=="warp");for(let a=0;a<W.length;a++){const b=W[(a+Math.max(1,W.length>>1))%W.length];W[a].to=b.i}
  O3.gm=GM}
{const _i=o3Init;o3Init=function(){_i.apply(this,arguments);try{gmFind()}catch(e){console.error(e)}}}
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);for(const g of GM){if(Math.hypot(g.x-px,g.y-py)>38)continue;o3P(g.x,o3G(g.x,g.y),g.y,o);if(o.z>0)push(o.z,18,g)}}}
function gmGive(g,mult){mult=mult||1;const r=[];const m=Math.round((600+Math.random()*900)*mult*(1+g.rw));G.money+=m;r.push("$"+m);
  const b=1+Math.floor(Math.random()*3)+g.rw;G.balls.g=(G.balls.g||0)+b;r.push("高級球 x"+b);
  if(Math.random()<.5){G.items.me=(G.items.me||0)+1;r.push("招式能量 x1")}
  try{if(Math.random()<.5+g.rw*.2){const c=addCandy(1+g.rw);if(c.tot)r.push(c.txt)}}catch(e){}
  if(g.rw>=2){G.ow.wf=Math.round(((G.ow.wf||0)+.1)*10)/10;r.push("祈願碎片 +0.1")}
  try{owXp(30+g.rw*30)}catch(e){}return r.join("、")}
function gmMark(g){G.ow.gm=G.ow.gm||{};G.ow.gm[g.i]=1;try{save()}catch(e){}for(let k=0;k<36;k++)o3Pt(g.x+(Math.random()-.5)*2,o3G(g.x,g.y)+1+Math.random()*2,g.y+(Math.random()-.5)*2,"#7affd8",3)}
function gmHere(){let b=null,bd=1e9;for(const g of GM){const d=Math.hypot(g.x-OW.px,g.y-OW.py);if(d<(g.k=="plate"||g.k=="orb"?7:2.6)&&d<bd){bd=d;b=g}}return b}
// ---- 各機關的玩法 ----
function gmPlates(g){const s=g.st;if(!s.p){const o=[0,1,2,3].sort(()=>Math.random()-.5);s.p=o.map((v,i)=>({x:g.x+Math.cos(i*1.571+.8)*3.4,y:g.y+Math.sin(i*1.571+.8)*3.4,n:v}));s.nx=0}return s.p}
function gmTick(){if(S!="world"||!O3||!OW||!GM.length){gmBtn(null);return}
  const now=performance.now();
  for(const g of GM){const s=g.st;if(gmDone(g.i)&&g.k!="warp")continue;
    if(g.k=="plate"){const P=gmPlates(g),d=Math.hypot(g.x-OW.px,g.y-OW.py);if(d>9){s.nx=0;continue}if(gmPL()<g.lv)continue;
      for(let i=0;i<4;i++){const p=P[i];if(Math.hypot(p.x-OW.px,p.y-OW.py)<.9&&s.last!=i){s.last=i;if(p.n==s.nx){s.nx++;p.on=1;owMsg(`🔣 符文亮起（${s.nx}/4）`);if(s.nx>=4){const r=gmGive(g);gmMark(g);owMsg(`✨ 踏板謎題解開了！寶藏出現：${r}`)}}else{s.nx=0;P.forEach(q=>q.on=0);owMsg("💢 順序錯誤，符文全部熄滅了！提示：石板上刻的數字記號。")}}if(Math.hypot(p.x-OW.px,p.y-OW.py)>1.4&&s.last==i)s.last=-1}}
    if(g.k=="orb"&&s.run){if(now>s.end){s.run=0;s.orbs=null;owMsg("⌛ 時間到，光球消失了。再來一次吧！");continue}
      for(const o of s.orbs){if(!o.got&&Math.hypot(o.x-OW.px,o.y-OW.py)<1.1){o.got=1;s.cnt++;for(let k=0;k<10;k++)o3Pt(o.x,o3G(o.x,o.y)+1,o.y,"#ffe27a",2)}}
      if(s.cnt>=s.orbs.length){s.run=0;s.orbs=null;const r=gmGive(g);gmMark(g);owMsg(`✨ 光球全部收集完成！獲得 ${r}`)}}
    if(g.k=="warp"&&gmPL()>=g.lv&&g.to!=null&&now>gmCd&&Math.hypot(g.x-OW.px,g.y-OW.py)<1.1){const t=GM[g.to];if(t){gmCd=now+3500;OW.px=t.x+2.2;OW.py=t.y;OW.pz=null;gmMark(g);G.ow.gm[g.i]=1;owMsg("🌀 傳送石把你送到了遠方！（對面的傳送石在 "+Math.round(t.x)+","+Math.round(t.y)+"）")}}}
  const g=gmHere();gmBtn(g)}
let gmB=null;
function gmBtn(g){const need=g&&(g.k=="orb"||g.k=="simon"||g.k=="dig"||g.k=="well");if(!g||!need||(gmDone(g.i)&&g.k!="well")||document.querySelector(".mnp")||document.getElementById("gimOv")){if(gmB){gmB.remove();gmB=null}return}
  if(!gmB){gmB=document.createElement("button");gmB.id="gimGo";gmB.style.cssText="position:fixed;left:50%;top:170px;transform:translateX(-50%);z-index:60;padding:12px 22px;font-size:16px;font-weight:bold;border-radius:14px;border:2px solid #7affd8;background:linear-gradient(#1f7a68,#12493f);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5)";document.body.appendChild(gmB)}
  const lock=gmPL()<g.lv,s=g.st;let tx="";
  if(lock)tx=`🔒 ${g.n}（需要 Lv${g.lv}）`;
  else if(g.k=="orb")tx=s.run?`⏱️ 剩 ${Math.max(0,Math.ceil((s.end-performance.now())/1000))} 秒　${s.cnt}/${s.orbs.length}`:"⏱️ 啟動限時光球（25 秒收集 8 顆）";
  else if(g.k=="simon")tx="🗿 挑戰記憶石柱";
  else if(g.k=="dig")tx=`⛏️ 挖掘（${s.d||0}/5）`;
  else tx="⛲ 投入 $1000 許願";
  gmB.textContent=tx;gmB.style.opacity=lock?.6:1;gmB.onclick=lock?null:()=>gmAction(g)}
function gmAction(g){const s=g.st;
  if(g.k=="orb"){if(s.run)return;s.run=1;s.cnt=0;s.end=performance.now()+25000;s.orbs=[];for(let i=0;i<8;i++){const a=i/8*6.283+Math.random()*.3,r=4+Math.random()*3.5;let x=g.x+Math.cos(a)*r,y=g.y+Math.sin(a)*r;if(OWB(owT(Math.floor(x),Math.floor(y)))||o3G(x,y)<=O3WL+.2){x=g.x+Math.cos(a)*2.5;y=g.y+Math.sin(a)*2.5}s.orbs.push({x,y})}owMsg("⏱️ 光球出現了！在時間內全部碰到它們。")}
  else if(g.k=="dig"){s.d=(s.d||0)+1;for(let k=0;k<8;k++)o3Pt(g.x+(Math.random()-.5),o3G(g.x,g.y)+.3,g.y+(Math.random()-.5),"#a07850",2);if(s.d>=5){const r=gmGive(g,1.2),mon=Math.random()<.25;gmMark(g);owMsg(`⛏️ 挖到了：${r}`);if(mon&&!O3.fb){try{const f=wildFoe(0);OW.W.push({f,x:g.x+2,y:g.y+1,a:0,vx:0,vy:0,t:2000,al:1});owMsg("⚠️ 土堆裡跳出一隻野生寶可夢！")}catch(e){}}}}
  else if(g.k=="well"){if(G.money<1000){owMsg("錢不夠……許願泉需要 $1000。");return}G.money-=1000;const r=Math.random();for(let k=0;k<20;k++)o3Pt(g.x+(Math.random()-.5)*1.5,o3G(g.x,g.y)+.8,g.y+(Math.random()-.5)*1.5,"#8ad4ff",2);
    if(r<.5)owMsg("⛲ 泉水閃了一下……什麼也沒發生。");else if(r<.8){const b=1+Math.floor(Math.random()*4);G.balls.g=(G.balls.g||0)+b;owMsg(`⛲ 泉水回贈了高級球 x${b}！`)}else if(r<.95){const m=3000+Math.floor(Math.random()*5000);G.money+=m;owMsg(`⛲ 泉水吐出了 $${m}！`)}else{G.ow.wf=Math.round(((G.ow.wf||0)+.05)*100)/100;owMsg("⛲ 泉底閃爍著光芒——撈到祈願碎片 +0.05！")}if(!gmDone(g.i)&&Math.random()<.15)gmMark(g)}
  else if(g.k=="simon")gmSimon(g)}
// 記憶石柱：看順序 → 照順序按
function gmSimon(g){const seq=[];for(let i=0;i<5;i++)seq.push(Math.floor(Math.random()*4));const C=["#e0524a","#4aa0e0","#52c46a","#e8c03a"],N=["赤","藍","翠","金"];
  const ov=document.createElement("div");ov.id="gimOv";ov.style.cssText="position:fixed;inset:0;z-index:90;background:rgba(5,8,20,.88);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;color:#fff;font-family:sans-serif";
  ov.innerHTML=`<div style="font-size:20px;font-weight:bold">🗿 記憶石柱</div><div id=gsT style="font-size:15px;min-height:22px"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${C.map((c,i)=>`<button data-i=${i} style="width:110px;height:110px;border-radius:18px;border:3px solid #fff3;background:${c};opacity:.35;font-size:26px;font-weight:bold;color:#fff">${N[i]}</button>`).join("")}</div><button id=gsX style="padding:8px 18px;border-radius:10px;border:1px solid #fff5;background:#0008;color:#fff">離開</button>`;document.body.appendChild(ov);
  const bs=[...ov.querySelectorAll("button[data-i]")],T=ov.querySelector("#gsT");let inp=0,pos=0,alive=1;
  const flash=(i,ms)=>new Promise(r=>{bs[i].style.opacity=1;setTimeout(()=>{bs[i].style.opacity=.35;setTimeout(r,160)},ms)});
  const close=()=>{alive=0;ov.remove()};ov.querySelector("#gsX").onclick=close;
  const play=async()=>{inp=0;pos=0;T.textContent="仔細看……";await new Promise(r=>setTimeout(r,700));for(const v of seq){if(!alive)return;await flash(v,520)}if(alive){T.textContent="換你了（"+seq.length+" 步）";inp=1}};
  bs.forEach(b=>b.onclick=async()=>{if(!inp)return;const i=+b.dataset.i;await flash(i,160);if(i!=seq[pos]){inp=0;T.textContent="❌ 順序錯了，再看一次！";setTimeout(()=>alive&&play(),900);return}pos++;if(pos>=seq.length){inp=0;const r=gmGive(g);gmMark(g);T.textContent="✨ 成功！"+r;setTimeout(close,2200)}});
  play()}
setInterval(()=>{try{gmFind();gmTick()}catch(e){console.error(e)}},150);
// ---- 繪製 ----
function o3GimDraw(c,g,t,night,fog){const D=gmDone(g.i),o={},o2={},gy=o3G(g.x,g.y);o3P(g.x,gy,g.y,o);if(o.z<0)return;const k=o.k,dd=o3Fd(o.z),lock=gmPL()<g.lv,L=a=>o3Rgb(o3Mix(a,fog,dd*dd),1-night*.45),pulse=.6+.4*Math.sin(t*2.4+g.i);
  const glow=(x,y,z,r,col,al)=>{const p={};o3P(x,y,z,p);if(p.z<0)return;const q=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r*p.k);q.addColorStop(0,"rgba("+col+","+(al||.9)+")");q.addColorStop(1,"rgba("+col+",0)");c.fillStyle=q;c.beginPath();c.arc(p.x,p.y,r*p.k,0,6.283);c.fill()};
  const pil=(x,z,hh,w,col)=>{const p={},q={};o3P(x,o3G(x,z),z,p);o3P(x,o3G(x,z)+hh,z,q);if(p.z<0)return;c.fillStyle=L(col);c.beginPath();c.moveTo(p.x-w*p.k,p.y);c.lineTo(p.x+w*p.k,p.y);c.lineTo(q.x+w*.8*p.k,q.y);c.lineTo(q.x-w*.8*p.k,q.y);c.closePath();c.fill()};
  const col=D?"122,255,216":lock?"150,150,160":"255,226,122";
  o3Shadow(c,g.x,g.y,1.2,.22);
  if(g.k=="plate"){const P=gmPlates(g);for(const p of P){const a={},b={},cc={},d={};o3P(p.x-.55,o3G(p.x,p.y)+.04,p.y-.55,a);o3P(p.x+.55,o3G(p.x,p.y)+.04,p.y-.55,b);o3P(p.x+.55,o3G(p.x,p.y)+.04,p.y+.55,cc);o3P(p.x-.55,o3G(p.x,p.y)+.04,p.y+.55,d);if(a.z<0||cc.z<0)continue;c.fillStyle=p.on||D?"rgba(122,255,216,.85)":"rgba(90,100,130,.8)";c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineTo(cc.x,cc.y);c.lineTo(d.x,d.y);c.closePath();c.fill();c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1;c.stroke();const m={};o3P(p.x,o3G(p.x,p.y)+.1,p.y,m);c.font="bold "+Math.max(8,.5*m.k)+"px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.fillText("▲●◆■".charAt(p.n)+"",m.x,m.y+3)}
    // 中央石碑：刻著順序
    pil(g.x,g.y,1.6,.4,[110,110,126]);const z={};o3P(g.x,gy+1.9,g.y,z);if(z.z>0&&o.z<26){c.font="bold "+Math.max(9,.42*z.k)+"px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const seq=P.map(p=>p.n).map((n,i)=>[n,i]).sort((a,b)=>a[0]-b[0]).map(a=>"▲●◆■".charAt(a[1])).join(" ");const tx=lock?"🔒":seq;c.strokeText(tx,z.x,z.y);c.fillStyle="#cfe";c.fillText(tx,z.x,z.y)}}
  else if(g.k=="orb"){pil(g.x,g.y,1.2,.5,[90,80,70]);glow(g.x,gy+1.6,g.y,1.1,col,.7*pulse+.2);if(g.st.orbs)for(const q of g.st.orbs){if(q.got)continue;glow(q.x,o3G(q.x,q.y)+1+Math.sin(t*3+q.x)*.2,q.y,.75,"255,226,122",.95)}}
  else if(g.k=="simon"){for(let i=0;i<4;i++){const cl=[[224,82,74],[74,160,224],[82,196,106],[232,192,58]][i];pil(g.x+Math.cos(i*1.571+.8)*1.4,g.y+Math.sin(i*1.571+.8)*1.4,1.5+i%2*.4,.3,D?cl:[110,110,120])}glow(g.x,gy+1.3,g.y,1.2,col,.5*pulse)}
  else if(g.k=="dig"){const w=1.1*k;c.fillStyle=L(D?[110,98,82]:[132,98,62]);c.beginPath();c.ellipse(o.x,o.y-.2*k,w,w*.5,0,Math.PI,6.283);c.fill();c.fillStyle=L([92,66,40]);c.beginPath();c.ellipse(o.x,o.y,w*1.15,w*.32,0,0,6.283);c.fill();if(!D)glow(g.x,gy+.4,g.y,.9,col,.35*pulse)}
  else if(g.k=="well"){c.fillStyle=L([128,128,138]);c.beginPath();c.ellipse(o.x,o.y-.35*k,1.1*k,.5*k,0,0,6.283);c.fill();c.fillStyle=L([90,170,230]);c.beginPath();c.ellipse(o.x,o.y-.42*k,.85*k,.36*k,0,0,6.283);c.fill();glow(g.x,gy+.8,g.y,1,"140,210,255",.5*pulse)}
  else if(g.k=="warp"){for(let i=0;i<3;i++){const a=t*(1+i*.3)+i*2.1;glow(g.x+Math.cos(a)*.9,gy+.6+i*.5,g.y+Math.sin(a)*.9,.55,lock?"150,150,160":"180,140,255",.8)}glow(g.x,gy+1,g.y,1.4,lock?"150,150,160":"140,100,255",.45*pulse)}
  // 光柱：大型機關遠處可見，完成後轉青綠
  if(g.big||!D){const gr=c.createLinearGradient(0,o.y-(g.big?12:5)*k,0,o.y);gr.addColorStop(0,"rgba("+col+",0)");gr.addColorStop(1,"rgba("+col+","+(.28*pulse)+")");c.fillStyle=gr;c.fillRect(o.x-.2*k,o.y-(g.big?12:5)*k,.4*k,(g.big?12:5)*k)}
  if(Math.hypot(g.x-OW.px,g.y-OW.py)<14){c.font="bold "+Math.max(9,.34*k)+"px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const tx=(D?"✔ ":lock?"🔒 ":"")+g.ic+" "+g.n;o3P(g.x,gy+3.4,g.y,o2);if(o2.z>0){c.strokeText(tx,o2.x,o2.y);c.fillStyle=D?"#7affd8":lock?"#aab":"#ffe9a0";c.fillText(tx,o2.x,o2.y)}}}
// ---- HUD：計數＋小地圖標記 ----
{const _h=owHud;owHud=function(c,tm){_h.apply(this,arguments);if(S!="world"||!GM.length)return;try{c.save();c.font="bold 9px sans-serif";c.textAlign="right";c.lineWidth=2.5;c.strokeStyle="#000";const n=GM.filter(g=>gmDone(g.i)).length,tx="🧩 機關 "+n+"/"+GM.length;c.strokeText(tx,347,128);c.fillStyle="#9dffe6";c.fillText(tx,347,128);
  for(const g of GM){if(!gmDone(g.i))continue;const x=248+g.x*96/OWN,y=8+g.y*96/OWN;c.fillStyle="#7affd8";c.strokeStyle="#043";c.lineWidth=.8;c.beginPath();c.moveTo(x,y-3);c.lineTo(x+2.6,y);c.lineTo(x,y+3);c.lineTo(x-2.6,y);c.closePath();c.fill();c.stroke()}c.restore()}catch(e){}}}
