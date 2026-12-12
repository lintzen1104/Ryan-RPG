// ===== v170 古代遺跡（原神「秘境」風）：大世界上的遺跡入口 → 路線圖 → 戰鬥間（3D 競技場即時戰）／解謎間（光之迴廊、符文星盤、封印石室）／寶箱 → 擬王種 Boss（魔王對決） =====
// 存檔：G.ow.ru = {run:{id,i,seed}, c:{id:通關次數}, d:{day, ids:[] 今日已領 Boss 獎勵]}, pz:解謎總數}
const RU_KF=.5;let RU_LIST=0;function ruList(){RU_LIST=1;go('ruin')}
const RU=[
 {id:"moss",n:"翠苔古殿",sub:"被藤蔓吞沒的森之神殿",lv:8,kit:0,th:"dungeon",col:"#6adf8a",king:254,ic:"🌿"},
 {id:"forge",n:"熔心神殿",sub:"地脈之火仍在燃燒的鍛造聖所",lv:25,kit:4,th:"crimson",col:"#ff7a3a",king:257,ic:"🔥"},
 {id:"tide",n:"沉潮聖堂",sub:"雨幕中半沉的海之祭壇",lv:45,kit:2,th:"dungeon",col:"#6ab8ff",king:260,ic:"🌊"},
 {id:"amethyst",n:"紫晶冥窟",sub:"星光結晶的地底墓所",lv:70,kit:3,th:"cosmic",col:"#c89aff",king:94,ic:"🔮"},
 {id:"sky",n:"天穹遺構",sub:"裂痕之上，王的最後居所",lv:100,kit:1,th:"crimson",col:"#ffd27a",king:373,ic:"👑"}];
const RU_ROUTE=[{k:"fight",n:"前廳",goal:14},{k:"puz",p:"beam",n:"光之迴廊"},{k:"fight",n:"守衛之間",goal:22,elite:1},{k:"puz",p:"rings",n:"符文星盤"},{k:"chest",n:"寶庫"},{k:"puz",p:"push",n:"封印石室"},{k:"boss",n:"王座"}];
const RU_IC={fight:"⚔️",puz:"🧩",chest:"🎁",boss:"👑"};
function ruG(){G.ow=G.ow||{};const g=G.ow.ru=G.ow.ru||{};g.c=g.c||{};g.d=g.d||{};const day=new Date().toDateString();if(g.d.day!=day)g.d={day,ids:[]};return g}
function ruPL(){try{return lmPL()}catch(e){return topL()}}
function ruBy(id){return RU.find(r=>r.id==id)}
// ---------- 大世界入口位置（依地圖決定，固定） ----------
function ruSpots(){if(RU.ok)return;RU.ok=1;const C=OWN/2;RU.forEach((r,i)=>{const a=i*1.2566+.45,R=34+i*16;let best=null;for(let s=0;s<400&&!best;s++){const aa=a+(s%20-10)*.03,rr=R+Math.floor(s/20)*1.5,x=Math.round(C+Math.cos(aa)*rr),y=Math.round(C+Math.sin(aa)*rr);if(x<4||y<4||x>OWN-5||y>OWN-5)continue;let ok=1;for(let j=-1;j<=1&&ok;j++)for(let k=-1;k<=1;k++){const t=owT(x+k,y+j);if(!(t in OWA)||t==2||t==3||t==7)ok=0}if(ok&&!(typeof owTown=="function"&&owTown(x,y)))best=[x,y]}if(!best)best=[Math.round(C+Math.cos(a)*R),Math.round(C+Math.sin(a)*R)];r.x=best[0]+.5;r.y=best[1]+.5})}
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);try{ruSpots();for(const r of RU){if(Math.hypot(r.x-px,r.y-py)>O3R+6)continue;o3P(r.x,o3G(r.x,r.y),r.y,o);if(o.z>0)push(o.z+.6,23,r)}}catch(e){}}}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky){if(k==23){try{ruGate(c,a,t,night)}catch(e){}return}return _o.apply(this,arguments)}}
// 遺跡大門：石階、兩根雕紋石柱、橫楣與符文、發光傳送門、浮空晶石、斷柱與光柱
function ruGate(c,r,t,night){const gy=o3G(r.x,r.y),o=o3P(r.x,gy,r.y,{});if(o.z<0)return;const k=o.k,X=o.x,Y=o.y,S=k*1.1,on=ruPL()>=r.lv,col=r.col;
 const P=(x,y)=>[X+x*S,Y-y*S],poly=(pts,f,s,lw)=>{c.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=(lw||.05)*S;c.stroke()}};
 const dk=night?.6:1,st=(v)=>`rgb(${150*v*dk|0},${144*v*dk|0},${134*v*dk|0})`;c.save();
 const sh=c.createRadialGradient(X,Y,0,X,Y,4.2*S);sh.addColorStop(0,"rgba(0,0,0,.42)");sh.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=sh;c.beginPath();c.ellipse(X,Y,4.3*S,1.3*S,0,0,6.283);c.fill();
 // 遠處可見的光柱
 if(on){c.globalCompositeOperation="lighter";const g=c.createLinearGradient(X,Y-12*S,X,Y-2*S);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(1,col+"55");c.fillStyle=g;c.fillRect(X-.35*S,Y-12*S,.7*S,10*S);c.globalCompositeOperation="source-over"}
 // 石階（三層）
 for(let i=0;i<3;i++){const w=3.4-i*.35,h=.22;poly([[-w,i*h],[w,i*h],[w-.12,(i+1)*h],[-w+.12,(i+1)*h]],st(.78+i*.06),st(.5),.03)}
 const base=.66;
 // 傳送門內面
 const pg=c.createRadialGradient(X,Y-(base+1.5)*S,.1*S,X,Y-(base+1.5)*S,1.9*S);if(on){pg.addColorStop(0,"#fff");pg.addColorStop(.22,col);pg.addColorStop(.7,"rgba(20,10,40,.9)");pg.addColorStop(1,"rgba(10,8,20,1)")}else{pg.addColorStop(0,"#3a3a46");pg.addColorStop(1,"#0c0c12")}
 c.beginPath();c.moveTo(...P(-1.25,base));c.lineTo(...P(-1.25,base+2.1));c.quadraticCurveTo(...P(0,base+3.5),...P(1.25,base+2.1));c.lineTo(...P(1.25,base));c.closePath();c.fillStyle=pg;c.fill();
 if(on){c.globalCompositeOperation="lighter";for(let i=0;i<4;i++){c.strokeStyle=col;c.globalAlpha=.55-i*.11;c.lineWidth=.07*S;c.beginPath();c.ellipse(X,Y-(base+1.55)*S,(.35+i*.26)*S,(.55+i*.33)*S,0,t*(1.2-i*.25)+i,t*(1.2-i*.25)+i+4.4);c.stroke()}c.globalAlpha=1;c.globalCompositeOperation="source-over"}
 else{c.strokeStyle="rgba(210,210,230,.6)";c.lineWidth=.08*S;c.beginPath();c.moveTo(...P(-1,base+.4));c.lineTo(...P(1,base+2.4));c.moveTo(...P(1,base+.4));c.lineTo(...P(-1,base+2.4));c.stroke();c.font=`${.9*S}px sans-serif`;c.textAlign="center";c.fillText("🔒",X,Y-(base+1.1)*S)}
 // 石柱（柱身溝紋＋柱頭）
 for(const sx of[-1,1]){const x0=sx*1.25,x1=sx*1.85,a=Math.min(x0,x1),b=Math.max(x0,x1);poly([[a,base],[b,base],[b-.04,base+3.1],[a+.04,base+3.1]],st(.92),st(.45),.04);c.strokeStyle=st(.6);c.lineWidth=.04*S;for(let j=1;j<4;j++){const xx=a+(b-a)*j/4;c.beginPath();c.moveTo(...P(xx,base+.15));c.lineTo(...P(xx,base+3));c.stroke()}
  poly([[a-.14,base+3.1],[b+.14,base+3.1],[b+.2,base+3.35],[a-.2,base+3.35]],st(1),st(.45),.04);poly([[a-.1,base],[b+.1,base],[b+.1,base+.25],[a-.1,base+.25]],st(.85),st(.45),.03);
  // 柱上的符文發光
  if(on){c.fillStyle=col;c.globalAlpha=.6+.4*Math.sin(t*2+sx);c.font=`bold ${.42*S}px serif`;c.textAlign="center";c.fillText(sx<0?"ᚱ":"ᛟ",X+(a+b)/2*S,Y-(base+1.9)*S);c.globalAlpha=1}}
 // 橫楣＋三角楣飾
 poly([[-2.15,base+3.35],[2.15,base+3.35],[2.15,base+3.85],[-2.15,base+3.85]],st(.95),st(.45),.04);poly([[-2.25,base+3.85],[2.25,base+3.85],[0,base+4.75]],st(.88),st(.45),.04);
 if(on){c.fillStyle=col;c.globalAlpha=.8;c.font=`bold ${.34*S}px serif`;c.textAlign="center";c.fillText("ᚨ ᛞ ᛉ ᚹ ᛒ",X,Y-(base+3.5)*S);c.globalAlpha=1}
 // 浮空晶石
 const fy=base+5.4+Math.sin(t*1.6)*.18;poly([[0,fy+.55],[.28,fy],[0,fy-.55],[-.28,fy]],on?col:"#555a66",on?"#fff":"#333",.03);if(on){c.globalCompositeOperation="lighter";const gl=c.createRadialGradient(X,Y-fy*S,0,X,Y-fy*S,1.2*S);gl.addColorStop(0,col+"aa");gl.addColorStop(1,col+"00");c.fillStyle=gl;c.fillRect(X-1.2*S,Y-(fy+1.2)*S,2.4*S,2.4*S);c.globalCompositeOperation="source-over"}
 // 兩側斷柱、碎石、藤蔓
 for(const sx of[-1,1]){const bx=sx*3.1;poly([[bx-.3,0],[bx+.3,0],[bx+.28,1.3+sx*.25],[bx+.05,1.55+sx*.2],[bx-.28,1.1]],st(.8),st(.45),.03);poly([[bx+sx*.7-.25,0],[bx+sx*.7+.3,0],[bx+sx*.7+.18,.3],[bx+sx*.7-.15,.35]],st(.7),st(.45),.03)}
 c.strokeStyle=night?"#2e5a34":"#4c9a4a";c.lineWidth=.08*S;c.beginPath();c.moveTo(...P(-1.85,base+3.3));c.bezierCurveTo(...P(-1.5,base+2.6),...P(-2.1,base+2),...P(-1.7,base+1.2));c.moveTo(...P(1.6,base+3.6));c.bezierCurveTo(...P(2,base+3),...P(1.5,base+2.6),...P(1.9,base+2));c.stroke();
 // 名稱牌
 if(o.z<26){const fs=Math.max(9,.36*k);c.font=`900 ${fs}px "Noto Serif TC",serif`;c.textAlign="center";const nm=`${r.ic} ${r.n}`,tw=c.measureText(nm).width+fs*1.6,ty=Y-(base+6.3)*S;c.fillStyle="rgba(12,14,24,.75)";c.beginPath();c.roundRect?c.roundRect(X-tw/2,ty-fs*1.05,tw,fs*1.55,fs*.3):c.rect(X-tw/2,ty-fs*1.05,tw,fs*1.55);c.fill();c.strokeStyle=col;c.lineWidth=1.2;c.stroke();c.fillStyle="#fff";c.fillText(nm,X,ty);c.font=`700 ${fs*.7}px sans-serif`;c.fillStyle=on?col:"#f88";c.fillText(on?`推薦 Lv${r.lv}`:`🔒 需要 Lv${r.lv}`,X,ty+fs*.95)}
 c.restore()}
// ✋ 互動：靠近入口 3 格
function ruNear(){if(S!="world"||!RU.ok)return null;for(const r of RU)if(Math.hypot(r.x-OW.px,r.y-OW.py)<3.2)return r;return null}
{const _a=actCur;actCur=function(){const r=ruNear();if(r)return{isConnected:true,textContent:`${r.ic} 進入 ${r.n}`,style:{opacity:ruPL()>=r.lv?1:.5},onclick:()=>ruEnter(r.id)};return _a.apply(this,arguments)}}
function ruEnter(id){const r=ruBy(id);if(ruPL()<r.lv){owMsg(`🔒 ${r.n} 需要玩家等級 Lv${r.lv}`);return}const g=ruG();if(!g.run||g.run.id!=id)g.run={id,i:0,seed:Math.floor(Math.random()*1e9)};save();go("ruin")}
// ---------- 遺跡頁：路線圖 ----------
function ruinUi(){const g=ruG(),run=g.run;if(!run||RU_LIST){RU_LIST=0;try{ruSpots()}catch(e){}return`<div class=ruW style="--c:#ffd27a"><div class=ruH><div class=ruK>🏛️</div><div><div class=ruNm>古代遺跡</div><div class=ruSub>走到大世界上的遺跡大門，按 ✋ 進入。擬王種只棲息在遺跡最深處。</div></div></div><div class=ruPath>${RU.map(r=>{const on=ruPL()>=r.lv,c=g.c[r.id]||0;return`<div class="ruN ${on?(c?"ok":"cur"):"lock"}" style="--c:${r.col}"><div class=ruI>${r.ic}</div><div class=ruT><b>${r.n}${c?"　✓ 通關 "+c+" 次":""}</b><small>${r.sub}・${on?"推薦 Lv"+r.lv:"🔒 需要 Lv"+r.lv}・座標 (${r.x|0}, ${r.y|0})・Boss：擬王種 ${N[r.king-1]}${g.d.ids.includes(r.id)?"（今日已討伐）":""}</small></div></div>`}).join("")}</div><div class=ruBt>${run?bt("繼續進行中的遺跡："+ruBy(run.id).n,"draw()"):""}${bt("回到地圖","go('world')")}</div></div>`}const r=ruBy(run.id),i=run.i,done=i>=RU_ROUTE.length;
 const kingN=N[r.king-1],claimed=g.d.ids.includes(r.id);
 let nodes="";RU_ROUTE.forEach((q,j)=>{const st=j<i?"ok":j==i?"cur":"lock";nodes+=`<div class="ruN ${st}" style="--c:${r.col}"><div class=ruI>${j<i?"✓":RU_IC[q.k]}</div><div class=ruT><b>${q.k=="boss"?"👑 擬王種・"+kingN:q.n}</b><small>${q.k=="fight"?`擊倒 ${q.goal} 隻遺跡魔物${q.elite?"（精英）":""}`:q.k=="puz"?{beam:"轉動鏡面，讓光束點亮所有晶石",rings:"轉動符文環，讓三道金紋對齊頂端",push:"推動封印石，壓住所有法陣"}[q.p]:q.k=="chest"?"古代寶箱":"擊敗遺跡之王（魔王對決）"}</small></div></div>`});
 return`<div class=ruW style="--c:${r.col}"><div class=ruH><div class=ruK>${r.ic}</div><div><div class=ruNm>${r.n}</div><div class=ruSub>${r.sub}　・　推薦 Lv${r.lv}</div></div></div>
 <div class=ruRw>首次通關：💰 $${(r.lv*20000).toLocaleString()}・🌟 祈願碎片 +1・稱號　｜　每日 Boss 獎勵：${claimed?"今日已領":"🌟 +"+RU_KF+"・✨ 星之砂 "+(r.lv*40)}　｜　通關 ${g.c[r.id]||0} 次</div>
 <div class=ruPath>${nodes}</div>
 <div class=ruBt>${done?bt("🏆 完成！回到地圖","ruLeave(1)"):bt(`${RU_IC[RU_ROUTE[i].k]} 前往：${RU_ROUTE[i].k=="boss"?"王座":RU_ROUTE[i].n}`,"ruNext()")}${bt("離開遺跡（保留進度）","ruLeave(0)")}${i>0&&!done?bt("重新開始","ruReset()"):""}</div></div>`}
function ruLeave(fin){const g=ruG();if(fin)g.run=null;save();go("world")}
function ruReset(){const g=ruG();if(g.run){g.run.i=0;g.run.seed=Math.floor(Math.random()*1e9)}save();draw()}
function ruAdv(msg){const g=ruG();if(!g.run)return;g.run.i++;save();try{gnQuest&&gnQuest(msg||"房間攻略完成")}catch(e){}}
function ruNext(){const g=ruG(),run=g.run,r=ruBy(run.id),q=RU_ROUTE[run.i];if(!q)return;
 if(q.k=="fight")ruFight(r,q);else if(q.k=="puz")ruPuz(r,q,run.seed+run.i);else if(q.k=="chest")ruChest(r);else if(q.k=="boss")ruBoss(r)}
// ---------- 戰鬥間：3D 競技場即時戰，擊倒數達標即過關 ----------
function ruFight(r,q){const m=duLead();if(!m){M="隊伍都倒下了，先回寶可夢中心";return draw()}go("a3");try{if(!A3)A3={ph:"menu",mode:"c",sel:null,k:{},run:null};a3Build();a3Start("c",m);const R=A3.run;R.ruin={id:r.id,goal:q.goal,elite:q.elite};R.guards=[];a3Ban(`${r.ic} ${r.n}・${q.n}：擊倒 ${q.goal} 隻魔物`,3.2);draw()}catch(e){console.error(e);go("ruin")}}
{const _k=a3Kill;a3Kill=function(e){const r=A3&&A3.run;const x=_k.apply(this,arguments);try{if(r&&r.ruin&&!r.over){if(r.ruin.elite&&!e.boss)e.hp=0;if(r.kills>=r.ruin.goal){r.guards=[];a3End("win")}else if(r.kills%5==0)a3Ban(`剩下 ${r.ruin.goal-r.kills} 隻`,1.4)}}catch(_){}return x}}
{const _e=a3End;a3End=function(res){const r=A3&&A3.run,ru=r&&r.ruin;if(ru&&res=="win")r.guards=[];const x=_e.apply(this,arguments);if(ru&&!ru.fin){ru.fin=1;const won=res=="win";if(won){ruAdv("⚔️ 戰鬥間攻略完成");G.money+=ruBy(ru.id).lv*3000}
  setTimeout(()=>{try{document.querySelectorAll('.a3orb').forEach(e=>e.remove());if(A3.run)A3.run.orbPick=0;a3Over(`<div class=card style="text-align:center"><h3 style="margin:4px 0">${won?"⚔️ 房間攻略完成":"💀 撤退"}</h3>${won?"💰 +$"+(ruBy(ru.id).lv*3000).toLocaleString()+"<br>":""}${r.sum||""}</div><button class=a3c onclick="a3Menu();go('ruin')"><span class=a3i>🗺️</span><span><b>回到遺跡路線</b></span></button>`)}catch(e){go("ruin")}},1500)}return x}}
// ---------- 寶庫 ----------
function ruChest(r){const g=ruG(),L=r.lv,gain=[];G.money+=L*8000;gain.push("💰 $"+(L*8000).toLocaleString());G.balls=G.balls||{};G.balls.u=(G.balls.u||0)+3;gain.push("🔵 高級球 ×3");G.items=G.items||{};G.items.f=(G.items.f||0)+2;gain.push("💊 全滿藥 ×2");if(G.ss){G.ss.sd+=L*20;gain.push("✨ 星之砂 "+(L*20))}
 try{const c=addCandy(2);if(c&&c.txt)gain.push(c.txt)}catch(e){}ruAdv("🎁 寶庫開啟");ruOv(`<div class=ruChest style="--c:${r.col}"><div class=ruCh>🎁</div><h2>古代寶箱</h2><div>${gain.join("<br>")}</div><button onclick="ruOvX();draw()">收下</button></div>`)}
function ruOv(h){ruOvX();const d=document.createElement("div");d.id="ruOv";d.innerHTML=h;document.body.appendChild(d)}
function ruOvX(){const d=document.getElementById("ruOv");if(d)d.remove()}
// ---------- Boss：擬王種（魔王對決） ----------
function ruBoss(r){const L=Math.min(LM,Math.max(r.lv+15,topL()+10));duelStart({d:{id:r.king,L,rw:2.6,th:r.th,key:"ru_"+r.id,tier:"擬王種"},ruin:r.id})}
{const _d=duEnd;duEnd=function(won,retreat){const ru=DU&&DU.o&&DU.o.ruin;let w0=null;if(ru){try{const dg=duG();w0=dg.wins;dg.wins=99}catch(e){}}const x=_d.apply(this,arguments);if(!ru)return x;try{if(w0!=null)duG().wins=w0}catch(e){}try{const r=ruBy(ru),g=ruG(),lines=[];if(won){G.ow.kq=(G.ow.kq||0)+1;const first=!g.c[r.id];g.c[r.id]=(g.c[r.id]||0)+1;
   if(first){G.money+=r.lv*20000;G.ow.wf=Math.round(((G.ow.wf||0)+1)*10)/10;G.ow.ti=G.ow.ti||{};lines.push(`🏅 首次通關：$${(r.lv*20000).toLocaleString()}・🌟 祈願碎片 +1・稱號「${r.n}的征服者」`)}
   if(!g.d.ids.includes(r.id)){g.d.ids.push(r.id);G.ow.wf=Math.round(((G.ow.wf||0)+RU_KF)*10)/10;if(G.ss)G.ss.sd+=r.lv*40;lines.push(`👑 擬王種討伐：🌟 祈願碎片 +${RU_KF}・✨ 星之砂 ${r.lv*40}`)}
   g.run.i=RU_ROUTE.length;save()}
  const ov=DU&&DU.root.querySelector(".duRes");if(ov){ov.innerHTML=ov.innerHTML.replace("今日 5 場獎勵已領完（仍可練習）","");const d=document.createElement("div");d.style.cssText="font-size:14px;line-height:1.7;color:#ffe9a8";d.innerHTML=lines.join("<br>");ov.insertBefore(d,ov.lastElementChild);const bx=ov.lastElementChild;bx.innerHTML=`<button id=ruBk>${won?"🏆 回到遺跡":"回到遺跡（可再挑戰）"}</button>`;bx.querySelector("#ruBk").onclick=()=>{const rt=document.getElementById("duRoot");if(rt)rt.remove();DU=null;go("ruin")}}}catch(e){console.error(e)}return x}}
// ---------- 解謎：共用全螢幕畫布 ----------
let PZ=null;
function ruRand(s){return()=>{s=(s*16807+11)%2147483647;return s/2147483647}}
function ruPuz(r,q,seed){const d=document.createElement("div");d.id="pzOv";d.style.setProperty("--c",r.col);d.innerHTML=`<div class=pzTop><b>${q.n}</b><small id=pzHint></small></div><canvas id=pzC></canvas><div class=pzBar id=pzBar></div><div class=pzBot><button id=pzRs>↺ 重置</button><button id=pzQ>離開</button></div>`;document.body.appendChild(d);
 const cv=d.querySelector("#pzC");PZ={r,q,cv,x:cv.getContext("2d"),t:0,win:0,rnd:ruRand(seed|0||7),seed};d.querySelector("#pzQ").onclick=()=>ruPzEnd(0);d.querySelector("#pzRs").onclick=()=>{PZ.init();};
 ({beam:pzBeam,rings:pzRings,push:pzPush})[q.p](PZ);PZ.init();const fit=()=>{const w=Math.min(innerWidth-20,innerHeight-190,560);cv.width=cv.height=w*2;cv.style.width=cv.style.height=w+"px";PZ.W=w*2};fit();PZ.fit=fit;addEventListener("resize",fit);
 cv.onpointerdown=e=>{const b=cv.getBoundingClientRect();PZ.tap&&!PZ.win&&PZ.tap((e.clientX-b.left)*2,(e.clientY-b.top)*2,e);e.preventDefault()};
 let lt=performance.now();const loop=now=>{if(!PZ||PZ.cv!==cv)return;PZ.t+=(now-lt)/1000;lt=now;try{pzFrame(PZ)}catch(e){console.error(e)}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
function pzFrame(P){const c=P.x,W=P.W;c.setTransform(1,0,0,1,0,0);
 // 石板背景：暗色大理石＋符文邊框
 const g=c.createRadialGradient(W/2,W/2,W*.1,W/2,W/2,W*.75);g.addColorStop(0,"#2a2838");g.addColorStop(1,"#0c0b14");c.fillStyle=g;c.fillRect(0,0,W,W);
 c.strokeStyle=P.r.col;c.globalAlpha=.35;c.lineWidth=W*.006;c.strokeRect(W*.02,W*.02,W*.96,W*.96);c.globalAlpha=.18;c.strokeRect(W*.035,W*.035,W*.93,W*.93);c.globalAlpha=1;
 P.draw(c,W,P.t);
 if(P.win){P.wt=(P.wt||0)+1/60;const a=Math.min(1,P.wt*2);c.fillStyle=`rgba(255,240,200,${.25*a*(1-Math.min(1,P.wt/2))})`;c.fillRect(0,0,W,W);c.globalAlpha=a;c.font=`900 ${W*.09}px "Noto Serif TC",serif`;c.textAlign="center";c.fillStyle="#fff";c.shadowColor=P.r.col;c.shadowBlur=W*.04;c.fillText("封印解除",W/2,W*.52);c.shadowBlur=0;c.globalAlpha=1;if(P.wt>1.6&&!P.ended){P.ended=1;ruPzEnd(1)}}}
function ruPzEnd(ok){const d=document.getElementById("pzOv");if(d)d.remove();removeEventListener("resize",PZ&&PZ.fit);const P=PZ;PZ=null;if(ok){const g=ruG();g.pz=(g.pz||0)+1;G.money+=P.r.lv*2500;ruAdv("🧩 解謎完成");owMsg&&0}draw()}
function pzHint(t){const h=document.getElementById("pzHint");if(h)h.textContent=t}
function pzGlow(c,x,y,r,col,a){c.save();c.globalCompositeOperation="lighter";const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");c.globalAlpha=a==null?1:a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
// ① 光之迴廊：從發光源射出的光束，經鏡面反射點亮晶石（倒推路徑產生，一定有解）
function pzBeam(P){const n=7;P.init=()=>{const R=ruRand(P.seed*3+1);let tries=0;for(;;){tries++;const M=[...Array(n*n)].map(()=>0),path=[];let x=0,y=1+Math.floor(R()*(n-2)),d=0,turns=0;const DX=[1,0,-1,0],DY=[0,1,0,-1];const src={x:-1,y,d:0};const used=new Set();let ok=1,mir=[];for(let s=0;s<40;s++){if(x<0||y<0||x>=n||y>=n||used.has(x+y*n)){ok=0;break}used.add(x+y*n);path.push([x,y]);const stop=s>=8&&turns>=3&&R()<.25;if(stop)break;if(s>0&&R()<.38&&turns<6){const nd=(d+(R()<.5?1:3))%4;const m=((d%2==0)==(nd==(d+1)%4))?2:1;mir.push([x,y,m]);M[x+y*n]=m;d=nd;turns++}x+=DX[d];y+=DY[d]}
   if(!ok||turns<3||path.length<8){if(tries<300)continue}
   const T=path[path.length-1];M[T[0]+T[1]*n]=9;mir=mir.filter(m=>!(m[0]==T[0]&&m[1]==T[1]));
   // 額外誘餌鏡與石柱（不在路徑上）
   for(let k=0;k<5;k++){const i=Math.floor(R()*n*n);if(!used.has(i)&&!M[i])M[i]=R()<.6?(R()<.5?1:2):8}
   // 打亂所有鏡子方向
   for(let i=0;i<n*n;i++)if(M[i]==1||M[i]==2)M[i]=R()<.5?1:2;
   if(pzBeamTrace(M,n,src).hit&&tries<300)continue;P.M=M;P.src=src;P.n=n;break}pzHint("點鏡面旋轉 90°，讓光束打到晶石");P.win=0};
 P.tap=(x,y)=>{const W=P.W,m=W*.08,cs=(W-2*m)/n,i=Math.floor((x-m)/cs),j=Math.floor((y-m)/cs);if(i<0||j<0||i>=n||j>=n)return;const v=P.M[i+j*n];if(v==1||v==2){P.M[i+j*n]=3-v;P.rot={i,j,t:P.t};if(pzBeamTrace(P.M,n,P.src).hit)P.win=1}};
 P.draw=(c,W,t)=>{const m=W*.08,cs=(W-2*m)/n,col=P.r.col,tr=pzBeamTrace(P.M,n,P.src);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=m+i*cs,y=m+j*cs;c.fillStyle=(i+j)%2?"#1e1c2a":"#23212f";c.fillRect(x+1,y+1,cs-2,cs-2);c.strokeStyle="rgba(255,255,255,.04)";c.strokeRect(x+3,y+3,cs-6,cs-6)}
  // 光源
  const sx=m-cs*.35,sy=m+(P.src.y+.5)*cs;pzGlow(c,sx,sy,cs*.9,col,.9);c.fillStyle="#fff";c.beginPath();c.arc(sx,sy,cs*.16,0,6.283);c.fill();
  // 光束
  c.save();c.globalCompositeOperation="lighter";c.lineCap="round";c.lineJoin="round";const pts=[[sx,sy],...tr.pts.map(([i,j])=>[m+(i+.5)*cs,m+(j+.5)*cs])];if(tr.end){pts.push([m+(tr.end[0]+.5)*cs,m+(tr.end[1]+.5)*cs])}
  for(const[w,a]of[[cs*.32,.18],[cs*.14,.45],[cs*.05,1]]){c.strokeStyle=a==1?"#fff":col;c.globalAlpha=a*(.85+.15*Math.sin(t*9));c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()}c.restore();
  // 物件
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=P.M[i+j*n],x=m+(i+.5)*cs,y=m+(j+.5)*cs;if(!v)continue;
   if(v==1||v==2){let a=v==1?-Math.PI/4:Math.PI/4;if(P.rot&&P.rot.i==i&&P.rot.j==j){const k=Math.min(1,(t-P.rot.t)*6);a+=(1-k)*(v==1?Math.PI/2:-Math.PI/2)}c.save();c.translate(x,y);c.fillStyle="#3a3648";c.beginPath();c.arc(0,0,cs*.36,0,6.283);c.fill();c.strokeStyle="rgba(255,255,255,.15)";c.lineWidth=cs*.03;c.stroke();c.rotate(a);const gg=c.createLinearGradient(-cs*.4,0,cs*.4,0);gg.addColorStop(0,"#9fb8d8");gg.addColorStop(.5,"#fff");gg.addColorStop(1,"#7a8eaa");c.fillStyle=gg;c.fillRect(-cs*.42,-cs*.06,cs*.84,cs*.12);c.fillStyle="#5a4a30";c.fillRect(-cs*.44,-cs*.09,cs*.06,cs*.18);c.fillRect(cs*.38,-cs*.09,cs*.06,cs*.18);c.restore()}
   else if(v==8){c.fillStyle="#4a4658";c.fillRect(x-cs*.38,y-cs*.38,cs*.76,cs*.76);c.fillStyle="#5c586c";c.fillRect(x-cs*.38,y-cs*.38,cs*.76,cs*.14);c.strokeStyle="#2a2834";c.lineWidth=cs*.03;c.strokeRect(x-cs*.38,y-cs*.38,cs*.76,cs*.76)}
   else if(v==9){const on=tr.hit,s=cs*.36,bb=Math.sin(t*2)*cs*.04;if(on)pzGlow(c,x,y,cs*1.3,col,.9);c.fillStyle=on?"#fff":"#6a6680";c.strokeStyle=on?col:"#9a96b0";c.lineWidth=cs*.04;c.beginPath();c.moveTo(x,y-s+bb);c.lineTo(x+s*.6,y+bb);c.lineTo(x,y+s+bb);c.lineTo(x-s*.6,y+bb);c.closePath();c.fill();c.stroke()}}}}
function pzBeamTrace(M,n,src){const DX=[1,0,-1,0],DY=[0,1,0,-1];let x=0,y=src.y,d=src.d;const pts=[];for(let s=0;s<200;s++){if(x<0||y<0||x>=n||y>=n)return{pts,hit:0,end:null};const v=M[x+y*n];pts.push([x,y]);if(v==9)return{pts,hit:1};if(v==8){pts.pop();return{pts,hit:0,end:null}}
  if(v==1)d=[3,2,1,0][d];else if(v==2)d=[1,0,3,2][d];x+=DX[d];y+=DY[d]}return{pts,hit:0}}
// ② 符文星盤：三圈各 6 格，點一圈會連動下一圈；讓三道金紋都轉到頂端
function pzRings(P){P.init=()=>{P.a=[0,0,0];P.va=[0,0,0];const R=ruRand(P.seed*7+3);for(let k=0;k<7;k++){const i=Math.floor(R()*3);pzRot(P,i,1,1)}if(P.a.every(v=>v==0))pzRot(P,0,1,1);P.win=0;pzHint("點圓環轉動 60°（會帶動外側一圈），讓金色符紋全部朝上")};
 P.tap=(x,y)=>{const W=P.W,d=Math.hypot(x-W/2,y-W/2)/(W/2);const i=d<.36?0:d<.62?1:d<.9?2:-1;if(i<0)return;pzRot(P,i,1);if(P.a.every(v=>v%6==0))P.win=1};
 P.draw=(c,W,t)=>{const cx=W/2,cy=W/2,col=P.r.col,SY="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒ";for(let i=0;i<3;i++)P.va[i]+=(P.a[i]*Math.PI/3-P.va[i])*.18;
  // 頂端指標
  c.fillStyle=col;c.beginPath();c.moveTo(cx,W*.045);c.lineTo(cx-W*.03,W*.0);c.lineTo(cx+W*.03,W*.0);c.closePath();c.fill();pzGlow(c,cx,W*.05,W*.08,col,.7);
  for(let i=2;i>=0;i--){const r0=W/2*[.1,.38,.64][i],r1=W/2*[.36,.62,.9][i],ok=P.a[i]%6==0;c.save();c.translate(cx,cy);c.rotate(P.va[i]);
   for(let s=0;s<6;s++){const a0=-Math.PI/2+s*Math.PI/3-Math.PI/6+.02,a1=a0+Math.PI/3-.04;c.beginPath();c.arc(0,0,r1,a0,a1);c.arc(0,0,r0,a1,a0,true);c.closePath();const g=c.createRadialGradient(0,0,r0,0,0,r1);g.addColorStop(0,s==0?"#5a4a22":"#26243a");g.addColorStop(1,s==0?"#8a7030":"#33304a");c.fillStyle=g;c.fill();c.strokeStyle=s==0?"#ffd27a":"rgba(255,255,255,.12)";c.lineWidth=W*.004;c.stroke();
    const am=(a0+a1)/2,rm=(r0+r1)/2;c.save();c.rotate(am+Math.PI/2);c.translate(0,-rm);c.font=`bold ${(r1-r0)*.45}px serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle=s==0?"#ffe9a8":"rgba(200,190,255,.55)";if(s==0){c.shadowColor="#ffd27a";c.shadowBlur=W*.02}c.fillText(SY[(i*6+s)%SY.length],0,0);c.restore()}
   c.restore();if(ok&&!P.win)pzGlow(c,cx,cy-(r0+r1)/2,W*.06,"#ffd27a",.5)}
  pzGlow(c,cx,cy,W*.12,col,.6+.3*Math.sin(t*2));c.fillStyle="#fff";c.beginPath();c.arc(cx,cy,W*.025,0,6.283);c.fill()}}
function pzRot(P,i,k,silent){P.a[i]=(P.a[i]+k)%6;P.a[(i+1)%3]=(P.a[(i+1)%3]+k)%6;if(silent){P.va=P.a.map(v=>v*Math.PI/3)}}
// ③ 封印石室：推石頭壓住法陣（倒著拉出關卡，一定有解）
function pzPush(P){const n=7;P.init=()=>{const R=ruRand(P.seed*13+5);let best=null;for(let tr=0;tr<60;tr++){const wall=new Set();for(let i=0;i<n;i++){wall.add(i);wall.add(i+(n-1)*n);wall.add(i*n);wall.add(n-1+i*n)}for(let k=0;k<3;k++){const x=1+Math.floor(R()*(n-2)),y=1+Math.floor(R()*(n-2));wall.add(x+y*n)}
   const free=[];for(let i=0;i<n*n;i++)if(!wall.has(i))free.push(i);const pick=()=>free[Math.floor(R()*free.length)];const goals=[];while(goals.length<2){const g=pick();if(!goals.includes(g))goals.push(g)}
   let st=goals.slice(),pl=pick();while(st.includes(pl))pl=pick();const DD=[1,-1,n,-n];let moved=0;
   for(let s=0;s<160;s++){const d=DD[Math.floor(R()*4)],np=pl+d;if(wall.has(np)||st.includes(np))continue;const bi=st.indexOf(pl-d);if(bi>=0&&R()<.7){st[bi]=pl;moved++}pl=np}
   const dist=st.filter(s=>!goals.includes(s)).length;if(dist==2&&moved>6){best={wall,goals,st,pl};break}if(!best&&dist>=1)best={wall,goals,st,pl}}
  P.L=best;P.n=n;P.st=best.st.slice();P.pl=best.pl;P.hist=[];P.mvs=0;P.win=0;pzHint("點人物旁邊的格子移動；走向石頭會把它推過去");
  const bar=document.getElementById("pzBar");if(bar){bar.innerHTML=`<button data-d=up>▲</button><button data-d=lf>◀</button><button data-d=dn>▼</button><button data-d=rt>▶</button><button data-d=un>↶ 上一步</button>`;bar.querySelectorAll("button").forEach(b=>b.onclick=()=>{const d=b.dataset.d;if(d=="un"){const h=P.hist.pop();if(h){P.st=h[0];P.pl=h[1]}return}pzMove(P,{up:-n,dn:n,lf:-1,rt:1}[d])})}};
 P.tap=(x,y)=>{const W=P.W,n=P.n,m=W*.06,cs=(W-2*m)/n,i=Math.floor((x-m)/cs),j=Math.floor((y-m)/cs),px=P.pl%n,py=P.pl/n|0,dx=i-px,dy=j-py;if(Math.abs(dx)+Math.abs(dy)==0)return;if(Math.abs(dx)>=Math.abs(dy))pzMove(P,Math.sign(dx));else pzMove(P,Math.sign(dy)*n)};
 P.draw=(c,W,t)=>{const n=P.n,m=W*.06,cs=(W-2*m)/n,L=P.L,col=P.r.col;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const id=i+j*n,x=m+i*cs,y=m+j*cs;if(L.wall.has(id)){c.fillStyle="#3c3848";c.fillRect(x,y,cs,cs);c.fillStyle="#4c4860";c.fillRect(x,y,cs,cs*.22);c.strokeStyle="#22202c";c.lineWidth=2;c.strokeRect(x+1,y+1,cs-2,cs-2)}else{c.fillStyle=(i+j)%2?"#25222f":"#2a2736";c.fillRect(x,y,cs,cs);c.strokeStyle="rgba(0,0,0,.3)";c.strokeRect(x,y,cs,cs)}}
  for(const g of L.goals){const x=m+(g%n+.5)*cs,y=m+((g/n|0)+.5)*cs,on=P.st.includes(g);pzGlow(c,x,y,cs*(on?1.1:.7),col,on?1:.45+.2*Math.sin(t*3));c.strokeStyle=col;c.lineWidth=cs*.04;c.beginPath();c.arc(x,y,cs*.34,0,6.283);c.stroke();c.save();c.translate(x,y);c.rotate(t*.8);c.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283;c.lineTo(Math.cos(a)*cs*.26,Math.sin(a)*cs*.26)}c.closePath();c.stroke();c.restore()}
  for(const s of P.st){const x=m+(s%n)*cs,y=m+(s/n|0)*cs,on=L.goals.includes(s);c.fillStyle="#7a7088";c.fillRect(x+cs*.1,y+cs*.14,cs*.8,cs*.78);c.fillStyle="#9a90a8";c.fillRect(x+cs*.1,y+cs*.08,cs*.8,cs*.2);c.strokeStyle="#3a3444";c.lineWidth=2;c.strokeRect(x+cs*.1,y+cs*.08,cs*.8,cs*.84);c.font=`bold ${cs*.4}px serif`;c.textAlign="center";c.textBaseline="middle";c.fillStyle=on?"#fff":"rgba(255,255,255,.35)";if(on){c.shadowColor=col;c.shadowBlur=cs*.3}c.fillText("ᛟ",x+cs/2,y+cs*.55);c.shadowBlur=0}
  const px=m+(P.pl%n+.5)*cs,py=m+((P.pl/n|0)+.5)*cs,lead=duLead();pzGlow(c,px,py,cs*.6,"#fff",.25);const im=lead?owIm(lead.id,lead.s?1:0,lead.fm):null;if(im&&im.complete&&im.naturalWidth){const h=cs*.95,w=h*im.naturalWidth/im.naturalHeight;c.drawImage(im,px-w/2,py-h*.62+Math.sin(t*5)*cs*.03,w,h)}else{c.fillStyle="#ffd27a";c.beginPath();c.arc(px,py,cs*.3,0,6.283);c.fill()}
  c.font=`700 ${W*.03}px sans-serif`;c.textAlign="right";c.fillStyle="rgba(255,255,255,.6)";c.fillText("步數 "+P.mvs,W-m,W-m*.25)}}
function pzMove(P,d){if(P.win)return;const n=P.n,np=P.pl+d,L=P.L;if(L.wall.has(np))return;const bi=P.st.indexOf(np);if(bi>=0){const nb=np+d;if(L.wall.has(nb)||P.st.includes(nb))return;P.hist.push([P.st.slice(),P.pl]);P.st[bi]=nb}else P.hist.push([P.st.slice(),P.pl]);P.pl=np;P.mvs++;if(L.goals.every(g=>P.st.includes(g)))P.win=1}
// ---------- 樣式 ----------
(function(){const st=document.createElement("style");st.textContent=`
.ruW{max-width:620px;margin:0 auto;padding:12px 4px 90px;font-family:"Noto Serif TC","Songti TC",serif;color:#eee}
.ruH{display:flex;gap:12px;align-items:center;padding:16px;border-radius:14px;background:linear-gradient(120deg,rgba(0,0,0,.55),rgba(0,0,0,.15)),radial-gradient(circle at 15% 50%,var(--c),#141220 70%);border:1px solid color-mix(in srgb,var(--c) 60%,transparent);box-shadow:0 8px 30px rgba(0,0,0,.5)}
.ruK{font-size:44px;filter:drop-shadow(0 0 12px var(--c))}.ruNm{font-size:24px;font-weight:900;letter-spacing:2px;text-shadow:0 0 14px var(--c)}.ruSub{font-size:12px;opacity:.8;margin-top:3px}
.ruRw{margin:10px 0;padding:8px 12px;font-size:12px;border-left:3px solid var(--c);background:rgba(255,255,255,.04);border-radius:4px;line-height:1.6;font-family:system-ui,sans-serif}
.ruPath{position:relative;padding-left:8px}
.ruN{position:relative;display:flex;gap:12px;align-items:center;padding:8px 0 8px 4px}
.ruN:not(:last-child)::after{content:"";position:absolute;left:25px;top:48px;bottom:-8px;width:2px;background:linear-gradient(var(--c),rgba(255,255,255,.08))}
.ruN.lock::after{background:rgba(255,255,255,.08)}
.ruI{width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:50%;font-size:20px;background:#1a1826;border:2px solid rgba(255,255,255,.15);transform:rotate(45deg);border-radius:10px}
.ruI>*,.ruI{line-height:1}.ruN .ruI{font-size:0}.ruN .ruI::before{content:attr(data-x)}
.ruN .ruI{font-size:20px}.ruN .ruI{transform:none;border-radius:50%}
.ruN.ok .ruI{background:color-mix(in srgb,var(--c) 35%,#111);border-color:var(--c);color:#fff}
.ruN.cur .ruI{border-color:#fff;box-shadow:0 0 0 4px color-mix(in srgb,var(--c) 40%,transparent),0 0 22px var(--c);animation:ruP 1.6s ease-in-out infinite}
@keyframes ruP{50%{box-shadow:0 0 0 8px color-mix(in srgb,var(--c) 15%,transparent),0 0 30px var(--c)}}
.ruN.lock{opacity:.45}.ruT{display:flex;flex-direction:column;gap:2px}.ruT b{font-size:15px}.ruT small{font-size:11.5px;opacity:.75;font-family:system-ui,sans-serif}
.ruBt{display:flex;flex-direction:column;gap:8px;margin-top:14px}.ruBt button:first-child{background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#222),color-mix(in srgb,var(--c) 40%,#111));font-size:16px;padding:12px;font-weight:900;border:1px solid var(--c)}
#ruOv{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:rgba(4,4,10,.78);backdrop-filter:blur(3px)}
.ruChest{text-align:center;padding:26px 34px;border-radius:16px;background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--c) 40%,#1a1826),#12101c);border:1px solid var(--c);color:#fff;line-height:1.8;box-shadow:0 0 40px color-mix(in srgb,var(--c) 40%,transparent);animation:ruIn .5s cubic-bezier(.2,1.6,.4,1)}
.ruCh{font-size:64px;animation:ruB 1s ease-in-out infinite alternate}@keyframes ruB{to{transform:translateY(-6px) scale(1.05)}}@keyframes ruIn{from{transform:scale(.6);opacity:0}}
.ruChest h2{margin:4px 0 8px;letter-spacing:3px;font-family:"Noto Serif TC",serif}.ruChest button{margin-top:14px;padding:10px 40px;border-radius:24px;border:1px solid var(--c);background:#1d1a2a;color:#fff;font-weight:900}
#pzOv{position:fixed;inset:0;z-index:9000;background:radial-gradient(circle at 50% 30%,#1c1a2c,#07060c);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;touch-action:none;user-select:none;-webkit-user-select:none}
.pzTop{text-align:center;color:#fff;font-family:"Noto Serif TC",serif}.pzTop b{display:block;font-size:22px;letter-spacing:4px;text-shadow:0 0 14px var(--c)}.pzTop small{font-size:12px;opacity:.75;font-family:system-ui,sans-serif}
#pzC{border-radius:12px;box-shadow:0 0 0 1px color-mix(in srgb,var(--c) 40%,transparent),0 10px 40px rgba(0,0,0,.6)}
.pzBar{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.pzBar:empty{display:none}.pzBar button{min-width:48px;padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:#1d1a2a;color:#fff;font-size:16px}
.pzBot{display:flex;gap:10px}.pzBot button{padding:8px 22px;border-radius:20px;border:1px solid rgba(255,255,255,.25);background:#1d1a2a;color:#fff}`;document.head.appendChild(st)})();
// 小地圖上的遺跡標記
{const _h=o3Hud;o3Hud=function(c,t){_h.apply(this,arguments);try{if(S!="world"||!RU.ok)return;let best=null,bd=1e9;for(const r of RU){const d=Math.hypot(r.x-OW.px,r.y-OW.py);if(d<bd&&ruPL()>=r.lv&&!(ruG().c[r.id])){bd=d;best=r}}if(best&&bd>8&&bd<140){const a=Math.atan2(best.y-OW.py,best.x-OW.px)-(-O3.yaw)-Math.PI/2;c.font="bold 9px sans-serif";c.textAlign="right";c.fillStyle="rgba(10,12,24,.6)";const tx=`${best.ic} ${best.n} ${Math.round(bd)}格`;const w=c.measureText(tx).width+10;c.fillRect(342-w,160,w,14);c.fillStyle=best.col;c.fillText(tx,338,170)}}catch(e){}}}
