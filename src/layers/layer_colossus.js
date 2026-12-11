// ===== 神域巨像：每週限定開放的超強融合寶可夢（每隻每週 3 天、每天 2 次，打贏才有機會收服）=====
// 圖：col/<k>.webp（主圖）、col/<k>_m<i>.webp（招式插圖）、col/bg_<theme>.webp（Blender 算繪場景）
const CZ=[
 {k:"ryu",n:"終焉龍皇",en:"Dialga × Palkia × Giratina",id:487,ty:[14,13],bg:"purple",c:"#b47aff",ab:"時空支配：每回合有機率連續行動",d:"掌握時間、空間與反轉世界的最終合體。",mv:[["時空斬擊",14,150,0],["次元崩壞",13,140,1],["創世之光",14,180,2],["反轉世界",13,130,3],["帕路奇亞之潮",2,150,5],["終焉・三界滅絕",14,220,8]]},
 {k:"kage",n:"夢魘刃鬼",en:"Darkrai × Ceruledge",id:937,ty:[13,1],bg:"purple",c:"#9a5cff",ab:"夢魘之刃：攻擊有機率讓對手睡著",d:"在無盡的夢與戰場中徘徊的暗影騎士。",mv:[["暗影颶風斬",13,150,0],["夢魘之舞",15,130,1],["幻影突襲",13,140,2],["暗影領域",15,160,3],["無盡夢魘",13,200,4]]},
 {k:"umi",n:"創世海神",en:"Arceus × Kyogre",id:382,ty:[2,0],bg:"blue",c:"#5ab8ff",ab:"創世之海：HP 越低攻擊越強",d:"融合了創造神與海洋之王的存在。",mv:[["創世之海",2,170,0],["生命輪迴",0,140,1],["無盡潮汐",2,200,2]]},
 {k:"rinne",n:"輪迴神鳥",en:"Xerneas × Yveltal",id:716,ty:[17,9],bg:"purple",c:"#ff5ab0",ab:"永恆之光：瀕死時回復部分 HP",d:"承載生命與死亡的雙重意志。",mv:[["生命終焉",17,160,0],["死亡輪迴",15,150,1],["終焉審判",17,190,2],["重生之翼",9,120,3],["無盡輪迴",17,210,4]]},
 {k:"tenryu",n:"光耀天龍",en:"Rayquaza × ???",id:384,ty:[14,4],bg:"gold",c:"#ffc83a",ab:"天空神龍：每回合提升攻擊",d:"將天空與黃金之力融合的究極之龍。",mv:[["天空制裁",9,150,0],["光環爆裂",4,160,1],["龍光滅世",14,200,2],["黃金之環",4,130,3],["無盡天空",14,180,4]]},
 {k:"shingetsu",n:"星輝新月",en:"Shiny Colossus",id:491,ty:[15,10],bg:"gold",c:"#f0d070",ab:"星辰之夢：每回合回復 HP",d:"在宇宙盡頭綻放的光芒之影。",mv:[["星辰墜落",10,150,0],["月之領域",10,130,1],["暗影星爆",15,180,2],["新月輪迴",15,160,4]]},
 {k:"kaiten",n:"海天聖靈",en:"Ocean-Sky Guardian",id:249,ty:[2,9],bg:"blue",c:"#7ad8ff",ab:"海天共鳴：水與飛行招式威力提升",d:"守護海洋與天空平衡的聖靈。",mv:[["海潮漩渦",2,150,0],["蒼空飛翔",9,140,1],["天海淨化",2,130,2],["海天共鳴",9,190,3]]},
 {k:"enma",n:"焚世終焉神",en:"A Legendary Colossal",id:727,ty:[1,15],bg:"crimson",c:"#ff4a3a",ab:"終焉模式：HP 低於一半時招式威力大增",d:"擁有六隻手臂與無盡的熾焰之力。",mv:[["熔焰終焉",1,180,0],["無盡輪迴",15,140,1],["混沌終焉",15,190,2],["熾焰之爪",1,150,3],["終焉裁決",1,220,5]]},
 {k:"nisshoku",n:"日蝕鳳皇",en:"Ho-Oh × Necrozma",id:250,ty:[1,10],bg:"gold",c:"#ff9a3a",ab:"日蝕降臨：攻擊有機率燒傷",d:"將光與暗交織的神聖之翼。",mv:[["日蝕聖裁",10,190,0],["終焉虹焰",1,200,1]]},
 {k:"kokuryu",n:"終焉黑龍",en:"Eternatus × Zekrom",id:890,ty:[14,4],bg:"purple",c:"#ff3a6a",ab:"無限虛無：吸收對手的能量轉化為自身力量",d:"吸收了無盡的能量，足以吞噬世界的究極龍。",mv:[["無盡滅絕",14,200,0],["黑暗崩壞",15,160,1],["龍電審判",4,180,2],["無限終焉",14,220,3],["極黑龍鳴",14,170,4]]},
 {k:"raijin",n:"未來劍皇",en:"Zacian × Miraidon",id:1008,ty:[4,14],bg:"purple",c:"#8ab0ff",ab:"雙刃之翼：速度極快、必定先手",d:"以電磁能量構築的雙刃之翼。",mv:[["天穹電刃",4,160,0],["未來神罰",4,190,1],["雙極裂空斬",14,170,2],["終極零界超載",4,230,3]]}];
const CZ_BASE=location.pathname.replace(/[^/]*$/,"")+"col/",CZ_TRY=2,CZ_BALL=3,CZ_RATE=.15,CZ_WD="日一二三四五六";
CZ.forEach((z,i)=>{z.days=[i%7,(i+2)%7,(i+5)%7].sort();z.img=CZ_BASE+z.k+".webp";FM.push({id:0,k:"z",n:z.n,c:z.c,img:z.img,cz:z.k});z.fm=FM.length});
const czBy=k=>CZ.find(z=>z.k==k),czOfM=m=>m&&m.cz?czBy(m.cz):null;
const czDay=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
function czG(){const o=G.ow=G.ow||{};const d=czDay();if(!o.cz||o.cz.d!=d)o.cz={d,t:{},w:(o.cz&&o.cz.w)||{}};o.cz.w=o.cz.w||{};return o.cz}
const czOpen=z=>z.days.includes(new Date().getDay()),czLeft=z=>czOpen(z)?Math.max(0,CZ_TRY-(czG().t[z.k]||0)):0;
// 存檔裡的巨像寶可夢：每次載入把 fm 對回目前的 FM 索引
setInterval(()=>{try{if(!G||!G.mons)return;for(const m of Object.values(G.mons))if(m.cz){const z=czBy(m.cz);if(z&&m.fm!=z.fm)m.fm=z.fm}}catch(e){}},2000);
// 圖片：所有用 ie() 的地方（地圖、競技場）都改讀巨像圖
{const _ie=ie;ie=function(e,id,fm,s){const f=fm&&FM[fm-1];if(f&&f.img){e.onerror=null;e.src=f.img;return}return _ie.apply(this,arguments)}}
// 招式
{const _m=mvs;mvs=function(m){const z=czOfM(m);if(z)return z.mv.map(x=>[x[0],x[1],m.foe?x[2]:Math.min(150,x[2])]);return _m.apply(this,arguments)}}
// ---------- 開戰 ----------
function czFight(k){const z=czBy(k),g=czG();if(!czOpen(z)){M=`🔒 ${z.n} 今天沒有開放（開放日：週${z.days.map(d=>CZ_WD[d]).join("、")}）`;return draw()}
  if(czLeft(z)<=0){M=`⛔ ${z.n} 今天的挑戰次數用完了，門已關閉。`;return draw()}
  if(!G.team.some(u=>G.mons[u].hp>0)){M="隊伍都倒下了，先回寶可夢中心吧";return draw()}
  g.t[k]=(g.t[k]||0)+1;save();
  const L=Math.min(LM,Math.max(60,topL()+30)),f=mk(z.id,L);bst(f,1);f.fm=z.fm;f.cz=k;f.hb=10;f.s=0;f.hp=mh(f);
  czIntro(z,()=>{STX={ow:1};const s0=S;S="world";start("wild",[f],"");if(S!="battle"){S=s0;return}B.cz=k;B.gmode=-3;B.log.push(`🌌 神域巨像「${z.n}」降臨！（今日剩 ${czLeft(z)} 次）`);B.log.push(`特性：${z.ab}`);draw()})}
function czIntro(z,done){const ov=document.createElement("div");ov.id="gimOv";ov.className="czIntro";ov.innerHTML=`<div class=czbg style="background-image:url(${CZ_BASE}bg_${z.bg}.webp)"></div><div class=czart style="background-image:url(${z.img})"></div><div class=czt><small>神域巨像 降臨</small><b style="color:${z.c}">${z.n}</b><i>${z.en}</i><span>${z.ty.map(t=>TCN[t]).join(" ／ ")}</span></div>`;document.body.appendChild(ov);let ok=0;const go=()=>{if(ok)return;ok=1;ov.remove();done()};ov.onclick=go;setTimeout(go,2800)}
{const st=document.createElement("style");st.textContent=`
.czIntro{position:fixed;inset:0;z-index:120;overflow:hidden;background:#05030c;animation:czIn .4s}
.czIntro .czbg{position:absolute;inset:0;background:center/cover;filter:brightness(.7);animation:czZ 3s ease-out forwards}
.czIntro .czart{position:absolute;left:50%;top:44%;width:min(96vw,74vh,620px);aspect-ratio:1;transform:translate(-50%,-50%);background:center/cover no-repeat;-webkit-mask-image:radial-gradient(ellipse 50% 50%,#000 50%,transparent 70%);mask-image:radial-gradient(ellipse 50% 50%,#000 50%,transparent 70%);animation:czA 2.8s ease-out forwards}
.czIntro .czt{position:absolute;left:0;right:0;bottom:8%;text-align:center;color:#fff;font-family:serif;text-shadow:0 2px 0 #000,0 0 18px #000}
.czIntro .czt small{display:block;letter-spacing:8px;font-size:14px;opacity:.85}.czIntro .czt b{display:block;font-size:min(11vw,52px);letter-spacing:4px;filter:drop-shadow(0 0 14px currentColor)}.czIntro .czt i{display:block;font-size:13px;opacity:.8;margin:4px 0}.czIntro .czt span{font-size:14px;letter-spacing:2px}
@keyframes czIn{from{opacity:0}}@keyframes czZ{from{transform:scale(1.25)}to{transform:scale(1)}}@keyframes czA{0%{transform:translate(-50%,-40%) scale(.7);opacity:0;filter:brightness(4)}25%{opacity:1;filter:brightness(1.6)}100%{transform:translate(-50%,-50%) scale(1);filter:none}}
.svS.cz .czbg{position:absolute;inset:0;background:center/cover;z-index:0}
.svS.cz>div[style*="pixelated"]{display:none}
.svS.cz .spr:not(.me){right:0!important;top:0!important;width:62%!important;height:72%!important;animation:czF 3s ease-in-out infinite}
.svS.cz .spr:not(.me) img{-webkit-mask-image:radial-gradient(ellipse 50% 50%,#000 55%,transparent 72%);mask-image:radial-gradient(ellipse 50% 50%,#000 55%,transparent 72%);object-fit:cover!important;filter:drop-shadow(0 0 18px var(--czc))!important}
@keyframes czF{50%{transform:translateY(-3%)}}
.svS.cz .sh{display:none}
.czCut{position:fixed;inset:0;z-index:110;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.55);animation:czCi 1.5s forwards}
.czCut img{width:min(94vw,640px);max-height:72vh;object-fit:contain;border-radius:10px;box-shadow:0 0 0 3px var(--czc),0 0 40px var(--czc);animation:czCs 1.5s forwards}
.czCut b{margin-top:10px;font:900 min(9vw,40px) serif;color:#fff;letter-spacing:4px;text-shadow:0 3px 0 #000,0 0 20px var(--czc)}
@keyframes czCi{0%{opacity:0}10%,85%{opacity:1}100%{opacity:0}}@keyframes czCs{0%{transform:translateX(30%) skewX(-8deg);opacity:0}15%{transform:none;opacity:1}100%{transform:scale(1.06)}}
.czcard{display:flex;gap:10px;align-items:stretch;padding:0!important;overflow:hidden;border-width:2px!important}
.czcard .ci{flex:none;width:110px;background:center/cover}
.czcard .cb{flex:1;padding:8px 8px 8px 0;min-width:0}
.czdays{display:flex;gap:3px;margin:4px 0}.czdays i{font-style:normal;width:20px;height:20px;border-radius:5px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;background:#1a2040;color:#667}.czdays i.on{background:#3a2a6a;color:#fff}.czdays i.td{outline:2px solid #ffd34a}
`;document.head.appendChild(st)}
// 戰鬥畫面：Blender 場景＋巨像大圖
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.cz||h.indexOf("svS")<0)return h;try{const z=czBy(B.cz);let i=h.indexOf('<div class="svS');if(i<0)i=h.indexOf("<div class=svS");if(i<0)return h;const j=h.indexOf(">",i);
  let open=h.slice(i,j).replace("svS","svS cz");open=open.includes("style=")?open:open+` style="--czc:${z.c}"`;
  return h.slice(0,i)+open+`><div class=czbg style="background-image:url(${CZ_BASE}bg_${z.bg}.webp)"></div>`+h.slice(j+1)}catch(e){return h}}}
// 巨像出招：招式插圖切入＋連續行動
function czCut(z,i){const m=z.mv[i];if(!m)return;const d=document.createElement("div");d.className="czCut";d.style.setProperty("--czc",z.c);d.innerHTML=`<img src="${CZ_BASE}${z.k}_m${m[3]}.webp"><b>${m[0]}</b>`;document.body.appendChild(d);setTimeout(()=>d.remove(),1500)}
{const _f=foeTurn;foeTurn=function(){const f=B&&B.foes[B.fi],z=czOfM(f);if(!z)return _f.apply(this,arguments);const n0=B.log.length,me=G.mons[B.act];
  let extra=f.hp>0&&me.hp>0&&Math.random()<.4;if(extra){B.log.push(`⚡ ${z.n}的連續行動！`);B.log.push(act(f,aT(me),fm(f,me)))}
  if(me.hp>0)_f.apply(this,arguments);else after();
  try{for(let k=B.log.length-1;k>=n0;k--){const t=String(B.log[k]);const i=z.mv.findIndex(x=>t.includes("使用"+x[0])||t.includes("使用了"+x[0]));if(i>=0){czCut(z,i);break}}}catch(e){}}}
// 禁止直接丟球
{const _bl=ball;ball=function(k){if(B&&B.cz){B.log.push("神域巨像無法直接捕捉！先打倒牠，才有機會收服。");return draw()}return _bl.apply(this,arguments)}}
// 勝利 → 收服階段
{const _w=win;win=function(){const k=B&&B.cz,L=B&&B.foes[0]&&B.foes[0].L;const r=_w.apply(this,arguments);if(k){const z=czBy(k),g=czG();g.w[k]=(g.w[k]||0)+1;G.money+=2000000;if(G.ss)G.ss.sd+=5000;G.ow.wf=Math.round(((G.ow.wf||0)+1)*10)/10;save();try{B.log.push(`🏆 擊敗神域巨像「${z.n}」！$2,000,000、星之砂 5000、祈願碎片 +1`);draw()}catch(e){}setTimeout(()=>czCatch(z,L),600)}return r}}
function czCatch(z,L){let left=CZ_BALL,done=0;const ov=document.createElement("div");ov.id="gimOv";ov.className="czIntro";document.body.appendChild(ov);
  const show=msg=>{ov.innerHTML=`<div class=czbg style="background-image:url(${CZ_BASE}bg_${z.bg}.webp)"></div><div class=czart id=czM style="background-image:url(${z.img});animation:none;transition:transform .4s,opacity .4s"></div><div class=czt><b style="color:${z.c}">${z.n}</b><span>${msg||""}</span><div style="margin-top:12px">${done?`<button id=czX style="padding:12px 30px;font-size:16px;border-radius:12px;border:2px solid #fff6;background:#2b3a6a;color:#fff">回去</button>`:`<button id=czT style="padding:14px 28px;font-size:18px;font-weight:bold;border-radius:14px;border:2px solid ${z.c};background:linear-gradient(#7a3ad8,#3a1a7a);color:#fff;box-shadow:0 0 20px ${z.c}">🔮 丟出神域球（剩 ${left}）</button>`}</div></div>`;
   const x=ov.querySelector("#czX");if(x)x.onclick=()=>{ov.remove();if(S=="battle")draw()};const t=ov.querySelector("#czT");if(t)t.onclick=thr};
  const thr=()=>{left--;const m=ov.querySelector("#czM");m.style.transform="translate(-50%,-50%) scale(.05)";m.style.opacity=".2";setTimeout(()=>{if(Math.random()<CZ_RATE){done=1;const mm=newMon(z.id,Math.min(LM,L||100));mm.fm=z.fm;mm.cz=z.k;mm.hp=mh(mm);if(G.team.length<cap()&&!G.team.includes(mm.u))G.team.push(mm.u);G.dex=G.dex||{};save();show(`🎉 成功收服了 ${z.n}！`)}else if(left<=0){done=1;show("💨 巨像掙脫後消失在裂縫中……下個開放日再來吧！")}else{m.style.transform="";m.style.opacity="";show("巨像掙脫了！再丟一次！")}},900)};
  show(`擊敗了巨像！有 ${CZ_BALL} 顆神域球，每顆機率很低……`)}
// ---------- 頁面 ----------
function colUi(){const g=czG(),wd=new Date().getDay(),open=CZ.filter(czOpen);
  let h=`<h2>🌌 神域巨像</h2>`+(M?`<div class=card>${M}</div>`:"")+`<div class=card style="background:linear-gradient(135deg,#2a1a5a,#0a0f24);border-color:#b47aff"><b>傳說的融合體在神域中沉睡。</b><br><small>每隻巨像每週只開放 3 天，每個開放日只有 ${CZ_TRY} 次挑戰機會，次數用完就關門。牠們極度強大（等級比你的隊伍高 30、血量 10 倍、會連續行動），大多數時候打不贏。打贏後有 ${CZ_BALL} 顆神域球可以收服（每顆約 ${CZ_RATE*100}%）。<br>今天（週${CZ_WD[wd]}）開放：${open.map(z=>z.n).join("、")||"無"}</small></div>`;
  for(const z of CZ.slice().sort((a,b)=>czOpen(b)-czOpen(a))){const op=czOpen(z),lf=czLeft(z),own=Object.values(G.mons).some(m=>m.cz==z.k);
   h+=`<div class="card czcard" style="border-color:${op?z.c:"#334"};opacity:${op?1:.6}"><div class=ci style="background-image:url(${z.img})"></div><div class=cb><b style="color:${z.c};font-size:16px">${z.n}</b>${own?" ✅已收服":""}<br><small style="opacity:.75">${z.en}・${z.ty.map(t=>TCN[t]).join("／")}</small><div class=czdays>${[0,1,2,3,4,5,6].map(d=>`<i class="${z.days.includes(d)?"on":""} ${d==wd?"td":""}">${CZ_WD[d]}</i>`).join("")}</div><small>${z.d}<br>⭐ ${z.ab}<br>招式：${z.mv.map(x=>x[0]).join("、")}</small><div>${op?bt(lf>0?`⚔️ 挑戰（今日剩 ${lf}/${CZ_TRY}）`:"⛔ 今日已關門",`czFight('${z.k}')`,lf<=0,lf>0?"pri":""):`<small>🔒 今天沒有開放</small>`}</div></div></div>`}
  return h+bt("← 回地圖","go('world')")}
