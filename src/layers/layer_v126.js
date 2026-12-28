// ===== v126：連人帶衣抽獎／祈願碎片／擬王種／地圖主畫面＋選單／野生對手強化 =====
(function(){
const PK=["m1","m2","m3","m4","m5","f1","f2","f3","f4","f5"];
const ST=[["base","初始泳裝","N","🏖️"],["beach","夏日海灘","R","🌺"],["kimono","和風祭典","SR","🎐"],["gown","星夜禮服","SR","🌙"],["angel","聖天使","SSR","👼"],["demon","小惡魔","SSR","😈"]];
const RC={N:"#9aa7b8",R:"#6cf",SR:"#f6c",SSR:"#fc3"};
const GP=10000,WISH_MONEY=100000,A3_FRAG=.2,KING_FRAG=.5;
const LK=[];            // 全部造型 {key,k,st,r,i,name}
const BYI={};           // OWCS 索引 → 造型
// ---------- 造型登錄 ----------
const baseIdx={};OWCS.forEach((c,i)=>{if(c.k0&&PK.includes(c.k0)&&baseIdx[c.k0]==null)baseIdx[c.k0]=i});
PK.forEach(k=>{const bi=baseIdx[k];if(bi==null)return;const bc=OWCS[bi],pn=String(bc[0]).split("·")[0];
  ST.forEach(s=>{const st=s[0];let i,key;
    if(st=="base"){i=bi;key=k;bc[1]="N";const ba=(window.LOOKART||{}).base&&LOOKART.base[k];if(ba){OWIMG["bf_"+k]=ba[0];OWQ["bq_"+k]=ba[1];delete OWQ["bw_"+k]}}
    else{key=k+"_"+st;const art=(window.LOOKART||{})[st]&&LOOKART[st][k];if(!art)return;
      OWIMG["bf_"+key]=art[0];OWQ["bq_"+key]=art[1];if(st=="beach"||st=="kimono")OWQ["bw_"+key]=art[1];
      const p=bc[2].slice();p[6]="q:bq_"+key;const e=[pn+"·"+s[1],s[2],p,bc[3]||0,"bf_"+key];e.k0=key;e.pk=k;e.st=st;i=OWCS.push(e)-1}
    const L={key,k,st,r:s[2],i,name:pn+"·"+s[1],pn};LK.push(L);BYI[i]=L})});
const lookOf=i=>BYI[i];
const ownedSet=()=>{const o=G.ow;return new Set(o.cs||[])};
try{const k0=Object.keys(OWOBY)[0];for(let i=0;i<OWMS.length;i++)if(!OWRW[i]||!OWOBY[OWRW[i]])OWRW[i]=k0}catch(e){}
// ---------- 存檔遷移 ----------
const mig=()=>{const o=G.ow=G.ow||{};o.cs=o.cs||[0];if(o.oe||o.oa||o.ex){o.oe=null;o.oa=null;o.ex=null}if(typeof o.wf!="number")o.wf=0;if(typeof o.kq!="number")o.kq=0;if(typeof o.a3c!="number")o.a3c=0;
  o.cs=o.cs.filter(i=>OWCS[i]&&OWCS[i].k0);if(!(OWCS[o.o]&&OWCS[o.o].k0)&&o.cs.length)o.o=o.cs[0]};
const addFrag=(x)=>{const o=G.ow=G.ow||{};o.wf=Math.round(((o.wf||0)+x)*10)/10};
// ---------- 抽獎 ----------
const rar=()=>{const r=Math.random()*100;return r<2?"SSR":r<10?"SR":r<35?"R":"N"};
const pickLook=(q,prefNew)=>{let pool=LK.filter(l=>l.r==q);if(prefNew){const have=ownedSet(),nw=pool.filter(l=>!have.has(l.i));if(nw.length)pool=nw}return pool[Math.floor(Math.random()*pool.length)]};
const card=(l,sz)=>`<div style="display:inline-block;margin:3px;padding:3px;border-radius:12px;background:linear-gradient(#f4f1fb,#d6d0ec);border:2px solid ${RC[l.r]};${l.r=="SSR"?"box-shadow:0 0 12px #ffd34a;":""}"><img src="${OWIMG["bf_"+l.key]}" style="height:${sz}px;background:none"></div>`;
const result=(pulls,tag)=>{const o=G.ow;let im="",t="";pulls.forEach(l=>{const isNew=!o.cs.includes(l.i);if(isNew)o.cs.push(l.i);else{const b=Math.floor(GP*.3);G.money+=b;t+=`<br>${l.r} ・${l.name}（重複，退還$${b}）`;im+=card(l,pulls.length>1?96:200);return}
  im+=card(l,pulls.length>1?96:200);t+=`<br><b style="color:${RC[l.r]}">${l.r}</b> ・${l.name}（新！）`});
  M=`${tag}<br><div style="background:linear-gradient(#ece8f8,#c9c1e6);border-radius:12px;padding:6px;text-align:center">${im}</div>${t}`};
owRoll=function(n){const o=G.ow;mig();const c=GP*n;if(G.money<c){M="金錢不足";return draw()}G.money-=c;let sk="";
  const P=[];for(let i=0;i<n;i++){const z=Math.random();if(z<.05&&!o.rs){o.rs=1;sk+="<br>🌊 <b>解鎖技能：衝浪</b>"}else if(z<.08&&!o.rf){o.rf=1;sk+="<br>🐉 <b>解鎖技能：飛行</b>"}P.push(pickLook(rar(),0))}
  result(P,"🎰 抽獎結果");M+=sk;G.sx=G.sx||{};G.sx.owroll=(G.sx.owroll||0)+n;draw()};
owSynth=function(){const o=G.ow;mig();if((o.wf||0)<1-1e-9){M="祈願碎片不足（需要 1.0）";return draw()}o.wf=Math.max(0,Math.round((o.wf-1)*10)/10);o.wt=(o.wt||0)+1;M="🎫 合成了 1 張祈願卷！";draw()};
owWish=function(){const o=G.ow;mig();if((o.wt||0)<1){M="祈願卷不足（請先用 1.0 碎片合成）";return draw()}if(G.money<WISH_MONEY){M="金錢不足（需要 $"+WISH_MONEY.toLocaleString()+"）";return draw()}
  o.wt--;G.money-=WISH_MONEY;result([pickLook("SSR",1)],"🌟 祈願成功（必中 SSR・優先未擁有）");G.sx=G.sx||{};G.sx.owroll=(G.sx.owroll||0)+1;draw()};
owWear=function(i){const o=G.ow;if(!o.cs.includes(i))return;o.o=i;o.oe=o.oa=o.ex=null;OW.sc={};draw()};
// ---------- 造型頁 ----------
let TAB="all";
owTab=function(t){TAB=t;draw()};
owCos=function(){const o=G.ow=G.ow||{};mig();const cur=OWCS[o.o]||OWCS[0],cl=lookOf(o.o),have=ownedSet();
  const wf=o.wf||0,tick=Math.floor(wf+1e-9);
  const starter=!o.starter?`<div class=card style="border-color:#ffd34a"><b>🎁 免費選擇初始角色（限一次）</b><div class=lkg>${PK.filter(k=>baseIdx[k]!=null).map(k=>{const i=baseIdx[k];return`<div class=lkc><img src="${OWIMG["bf_"+k]}" style="height:92px"><div class=lkn>${String(OWCS[i][0]).split("·")[0]}</div>${bt("選擇",`owStarter('${k}')`)}</div>`}).join("")}</div></div>`:"";
  const tabs=[["all","全部"],...ST.map(s=>[s[0],s[3]+s[1]])].map(t=>`<button class="tb${TAB==t[0]?" on":""}" onclick="owTab('${t[0]}')">${t[1]}</button>`).join("");
  const list=LK.filter(l=>TAB=="all"||l.st==TAB);
  const cards=list.map(l=>{const own=have.has(l.i),on=o.o==l.i;return`<div class="lkc${own?"":" lk0"}" style="border-color:${RC[l.r]};${l.r=="SSR"?"box-shadow:0 0 10px #ffd34a88;":""}"><div class=lki><img src="${OWIMG["bf_"+l.key]}" style="${own?"":"filter:brightness(0);opacity:.28"}"></div><div class=lkn>${own?l.name:"？？？"}</div><div style="font-size:10px;font-weight:700;color:${RC[l.r]}">${l.r}</div>${own?(on?`<div class=lkon>使用中</div>`:bt("出戰",`owWear(${l.i})`)):"<small style=color:#789>未獲得</small>"}${own&&l.st=="base"?bt(owAltOn(l.key)?"🔄 改用泳裝版":"🔄 改用原版","owAlt('"+l.key+"')"):""}</div>`}).join("");
  const nown=LK.filter(l=>have.has(l.i)).length;
  return`<h3>👗 角色與造型</h3>${bt("🗺️ 回到地圖","go('world')")}${bt("🏇 騎乘抽獎（解鎖衝浪／飛行）","go('owride')")}<div class=card style="display:flex;gap:10px;align-items:flex-end;justify-content:center;background:linear-gradient(#2a2650,#1a1838)"><div style="text-align:center"><img src="${OWIMG[cur[4]]||""}" style="height:230px;background:none"><div style="font-size:12px">${cur[0]}${cl?`　<b style="color:${RC[cl.r]}">${cl.r}</b>`:""}</div></div><div style="text-align:center"><canvas id=owmap width=72 height=96 style="width:72px;height:96px;background:none"></canvas><div style="font-size:11px">地圖小人</div></div></div>`
  +starter
  +`<div class=card><div class=chips><span class="chip gold">💰 $${G.money}</span><span class=chip>已收集 ${nown}/${LK.length}</span><span class=chip style="${tick?"border-color:#ffd34a;color:#ffd34a":""}">🌟 祈願碎片 ${wf.toFixed(1)}</span></div><small>造型＝人物＋服裝完整一張，抽到就是整套。只能用「祈願卷＋巨額金錢」抽取，光有金錢不行。</small></div>`
  +`<div class=card style="border-color:${tick?"#ffd34a":"#445"};background:linear-gradient(135deg,#2c2540,#1e2338)"><b>🌟 祈願（必中 SSR）</b><br><small>消耗 1 張祈願卷＋$${WISH_MONEY.toLocaleString()}，必得 SSR，優先給你還沒有的。<br>碎片與卷分開：1.0 碎片可合成 1 張祈願卷。<br>取得碎片：完整通關 3D 競技場一次 +${A3_FRAG}（5 次湊滿 1.0）、打倒大世界的「擬王種」+${KING_FRAG}。（已通關競技場 ${o.a3c||0} 次・擊敗擬王種 ${o.kq||0} 隻）</small><div><span class=chip>🎫 祈願卷 ${o.wt||0}</span>${bt(tick?"🔧 合成祈願卷（碎片 1.0 → 卷 1）":"碎片不足（"+wf.toFixed(1)+"／1.0）","owSynth()",!tick)}${bt("🌟 祈願一次","owWish()",!(o.wt>0)||G.money<WISH_MONEY,"pri")}</div></div>`
  +`<div class=lkt>${tabs}</div><div class=lkg>${cards}</div>`};
// 圖鑑頁等若仍引用舊 owDoll，給它簡化版
owDoll=function(ci,oe,oa,H){const c=OWCS[ci];return c&&c[4]&&OWIMG[c[4]]?`<img src="${OWIMG[c[4]]}" style="height:${H||200}px;background:none">`:""};

// ---------- 祈願碎片來源 ----------
{const _e=a3End;a3End=function(res){const r=A3&&A3.run,was=r&&r.over;_e.apply(this,arguments);if(res=="win"&&!was){try{mig();G.ow.a3c++;addFrag(A3_FRAG);const f=G.ow.wf;G.items=G.items||{};setTimeout(()=>{try{o3Toast&&0}catch(e){}},0);if(r)r.sum+=`<br>🌟 祈願碎片 +${A3_FRAG}（累計 ${f.toFixed(1)}）`;if(r&&A3.ov&&A3.ov.firstChild){}}catch(e){console.error(e)}}}}

// ---------- 擬王種 ----------
{const _mh=mh;mh=function(m){const v=_mh.apply(this,arguments);return m&&m.hb?Math.round(v*m.hb):v}}
{const _d=owDmg;owDmg=function(a,b,mv){let r=_d.apply(this,arguments);if(a&&a.m&&a.m.kd&&r>0)r=Math.round(r*a.m.kd);return r}}
{const _s=owSpawn;owSpawn=function(){const n=OW.W.length;_s.apply(this,arguments);if(OW.W.length>n&&!OW.W.some(x=>x.king)&&Math.random()<(G.ow.kingW||0)){const w=OW.W[OW.W.length-1];if(w&&w.f&&!w.tr){w.king=1;w.f.hb=10;w.f.kd=3;w.f.hp=mh(w.f);owMsg(`👑 <b>擬王種</b>「${N[w.f.id-1]}」出現在附近！體型是一般的 5 倍、強度 10 倍，打贏可得祈願碎片 +${KING_FRAG}`)}}}}
{const _w=fbWin;fbWin=function(b){const k=b&&b.w&&b.w.king;_w.apply(this,arguments);if(k){try{mig();G.ow.kq++;addFrag(KING_FRAG);owMsg(`👑 擊敗擬王種！🌟 祈願碎片 +${KING_FRAG}（累計 ${G.ow.wf.toFixed(1)}）`)}catch(e){console.error(e)}}}}

// ---------- 地圖為主畫面＋選單 ----------
let MN=0,MG=null;
const css=document.createElement("style");css.textContent=`
.wv{position:relative}
.wv canvas{border-radius:16px;box-shadow:0 6px 24px #0008,0 0 0 1px #6c8cff55}
.mnb{position:absolute;left:8px;top:8px;z-index:5;width:38px;height:38px;border-radius:50%;padding:0;margin:0;font-size:18px;line-height:38px;background:radial-gradient(circle at 30% 25%,#7b93ff,#3b4fb8 70%);border:2px solid #cfd8ff;box-shadow:0 0 0 3px #1b2a6a66,0 4px 14px #0009,0 0 18px #6c8cff88;color:#fff;transition:transform .15s}
.mnb:active{transform:scale(.92)}.mnb.on{transform:rotate(90deg);background:radial-gradient(circle at 30% 25%,#ffb36b,#c4571f 70%);box-shadow:0 0 0 3px #6a2a1a66,0 4px 14px #0009,0 0 18px #ff9a5088}
.mnp{position:absolute;left:8px;top:62px;z-index:5;width:min(290px,86%);max-height:calc(100% - 74px);overflow:auto;padding:8px;border-radius:16px;background:linear-gradient(160deg,rgba(26,34,66,.96),rgba(14,18,38,.96));border:1px solid #7a92ff88;box-shadow:0 10px 30px #000a,inset 0 0 0 1px #ffffff12;animation:mnin .18s ease-out}
@keyframes mnin{from{opacity:0;transform:translateY(-8px) scale(.97)}to{opacity:1;transform:none}}
.mng{margin:0 0 6px}.mnh{display:flex;align-items:center;gap:8px;width:100%;margin:0;padding:10px 12px;text-align:left;border-radius:12px;background:linear-gradient(90deg,#3a4a86,#2a3566);border:1px solid #6b83e0;box-shadow:inset 0 1px 0 #ffffff2a,0 2px 0 #151c3a;font-size:14.5px}
.mnh .ic{font-size:19px;width:26px;text-align:center}.mnh .ch{margin-left:auto;transition:transform .2s;opacity:.8}.mng.open .mnh{background:linear-gradient(90deg,#c98a2c,#8f5a14);border-color:#ffd27a;color:#fff7e0}.mng.open .mnh .ch{transform:rotate(90deg)}
.mns{display:none;grid-template-columns:1fr 1fr;gap:5px;padding:6px 2px 2px}.mng.open .mns{display:grid}
.mns button{margin:0;padding:9px 6px;font-size:13px;border-radius:10px;background:linear-gradient(#34406f,#252d52);border:1px solid #5a70c8;box-shadow:inset 0 1px 0 #ffffff22;text-align:center}
.mns button:active{background:linear-gradient(#5266b8,#3a4a90)}
.dock{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin:8px 0 2px}
.dock button{margin:0;padding:9px 2px 7px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;border-radius:14px;background:linear-gradient(#3b4a82,#252e56);border:1px solid #6b83e0;box-shadow:inset 0 1px 0 #ffffff33,0 3px 0 #131a36,0 6px 12px #0006}
.dock button .ic{font-size:22px;line-height:1.1;filter:drop-shadow(0 2px 2px #0008)}
.dock button.hl{background:linear-gradient(#ee6a82,#b53a55);border-color:#ffb0c0;box-shadow:inset 0 1px 0 #fff5,0 3px 0 #5a1626,0 6px 12px #0006}
.dock button.gd{background:linear-gradient(#e8b040,#b87812);border-color:#ffe08a;color:#2a1a00}
.lkt{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.lkt .tb{margin:0;padding:6px 10px;font-size:12.5px;border-radius:999px;background:#2a3250;border:1px solid #4a5a96}.lkt .tb.on{background:linear-gradient(#e0a030,#b07010);border-color:#ffd27a;color:#1a1200}
.lkg{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.lkc{text-align:center;border:2px solid #667;border-radius:12px;padding:4px;background:linear-gradient(#f4f1fb,#d6d0ec);color:#1a1a2e}
.lkc.lk0{background:linear-gradient(#cfd3e2,#aeb3c9)}.lki{height:210px;display:flex;align-items:center;justify-content:center}.lki img{max-height:100%;max-width:100%;background:none}
.lkn{font-size:12px;font-weight:700;margin:2px 0}.lkon{margin:4px;padding:6px;border-radius:8px;background:#2fa86a;color:#fff;font-weight:700;font-size:13px}
.lkc button{margin:3px 0 0;padding:6px 14px;font-size:13px}
`;document.head.appendChild(css);
const MENU=[
 ["🗺️","探索",[["❖ 探索手冊","frUi()"],["野外選區／深淵","go('areas')"],["🌐 3D 競技場","lmArena()"],["🌀 傳送門","go('gate')"],["🏛️ 古代遺跡","ruList()"],["🕳️ 無盡深淵遠征","go('abyss')"],["💗 夥伴之書（養成／委託／派遣）","go('bond')"],["🗝️ 隱藏地點","go('areas')"],["🗼 試煉之塔","OW.ret=1;tower()",()=>G.xk&&G.xk.k4]]],
 ["⚔️","對戰",[["⚔️ 魔王對決・神域巨像","go('colossus')"],["訓練家對戰","trainer()"],["道館","go('gym')"],["連線對戰","go('lk')"]]],
 ["🎒","隊伍與補給",[["隊伍／寄放","go('box')"],["背包","go('bag')"],["商店","go('shop')"],["抽寶可夢","go('gacha')"],["⚡ 極巨化","go('owdx')"],["🧬 寶可夢合體","go('fuse')"],["🏠 隊伍總覽","mHome()"]]],
 ["👗","造型",[["角色／造型抽獎","go('owcos')"],["🏇 騎乘抽獎","go('owride')"]]],
 ["📜","任務劇情",[["✦ 主線：星脈紀","mGo2()"],["🌌 前傳：天裂紀元","go('saga')"],["🏆 賽季・每日研究","go('season')"],["任務","go('quests')"],["主線","go('main')"],["支線","go('stories')"]]],
 ["📖","紀錄與設定",[["圖鑑","go('dex')"],["存檔管理","go('sv')"],["🧰 資源與模式狀態","mmPanel()"]]]
];
mOpen=function(){MN=!MN;if(!MN)MG=null;draw()};
mGrp=function(i){MG=MG===i?null:i;draw()};
mGo=function(a){MN=0;MG=null;try{(new Function(a))()}catch(e){console.error(e);draw()}};
mHome=function(){HOMEOK=1;go("home");HOMEOK=0};
const mBadge=(g)=>g==4?(typeof qBadge=="function"?qBadge():""):"";
const menuHtml=()=>MENU.map((g,i)=>`<div class="mng${MG===i?" open":""}"><button class=mnh onclick="mGrp(${i})"><span class=ic>${g[0]}</span>${g[1]}<span class=ch>▶</span></button><div class=mns>${g[2].filter(b=>!b[2]||b[2]()).map(b=>`<button onclick="mGo(${JSON.stringify(b[1]).replace(/"/g,"&quot;")})">${b[0]}</button>`).join("")}</div></div>`).join("");
world=function(){G.ow=G.ow||{};mig();const[l,x,n]=owPg();
 return`<div class=wv><canvas id=wc width=704 height=704 style="width:100%;display:block;touch-action:none"></canvas><button class="mnb${MN?" on":""}" onclick="mOpen()" aria-label="選單">${MN?"✕":"☰"}</button>${MN?`<div class=mnp>${menuHtml()}</div>`:""}</div>`
 +`<div class=log id=wm style="margin-top:6px;min-height:22px">左半邊畫面拖曳移動。左上角列出了「極巨大冒險洞窟」與「3D 競技場」的座標（部分要等級才開放），自己去找吧！碰到野生寶可夢開戰；偶爾會出現體型 5 倍的 👑擬王種，打贏可得祈願碎片。</div>`
 +`<div class=chips style="margin:6px 0 0"><span class="chip gold" id=wi>💰 $${G.money}</span><span class=chip>🎖️ Lv${l}（${x}/${n}）</span><span class=chip>🌟 ${(G.ow.wf||0).toFixed(1)}</span><span class=chip>${stTxt()}</span></div>`
 +`<div class=dock><button onclick="owRide()"><span class=ic>🚶</span>騎乘切換</button><button class=hl onclick="heal()"><span class=ic>🏥</span>寶可夢中心</button><button class=gd onclick="go('owdx')"><span class=ic>⚡</span>極巨化</button>${G.xk&&G.xk.k4?`<button onclick="OW.ret=1;tower()"><span class=ic>🗼</span>試煉之塔</button>`:""}<button onclick="G.ow.x=G.ow.y=OWN/2+.5;draw()"><span class=ic>🏠</span>傳回城鎮</button></div>`};
// 返回主畫面一律回到地圖（除非明確要看隊伍總覽）
window.HOMEOK=0;
{const _go=go;go=function(s){if(s=="home"&&!HOMEOK&&G&&G.team&&G.team.length)s="world";return _go(s)}}
// 一開始就是地圖
if(G&&G.team&&G.team.length&&S=="home")S="world";
})();
