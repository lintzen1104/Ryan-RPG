// ===== 新紀元遷移：舊存檔（G.mgv 未設定且有一定進度）→ 強制選 5 隻寶可夢＋3 個資源包，其餘重置，依進度補償 =====
// 舊存檔完整備份在 localStorage "pkrpg2_era1_backup"（也可在畫面上下載）。
const MG_VER=1;
const MG_PACKS=[
 {k:"money",n:"💰 金錢 30%",d:o=>`$${Math.floor(Math.min(5e7,(o.money||0)*.3)).toLocaleString()}`},
 {k:"balls",n:"⚾ 全部寶可夢球",d:o=>`普通 ${o.balls.b||0}・超級 ${o.balls.g||0}・高級 ${o.balls.u||0}・大師 ${o.balls.m||0}`},
 {k:"items",n:"🍬 糖果與道具",d:o=>`神奇糖果 ${o.items.c||0}・招式能量 ${o.items.me||0}・抽獎券 ${o.items.gt||0}`},
 {k:"wish",n:"🌟 祈願碎片與祈願卷",d:o=>`碎片 ${(o.ow&&o.ow.wf||0).toFixed?(o.ow.wf||0).toFixed(1):0}・卷 ${o.ow&&o.ow.wt||0}`},
 {k:"mount",n:"🏇 全部坐騎",d:o=>`${(o.ow&&o.ow.mt||[]).length} 隻坐騎`},
 {k:"star",n:"✨ 星之砂與通行證",d:o=>`星之砂 ${(o.ss&&o.ss.sd||0).toLocaleString()}・團體戰通行證 ${o.ss&&o.ss.rp||0}`}];
const mgDex=o=>Object.keys(o.dex||{}).filter(k=>o.dex[k]>=2).length||Object.keys(o.dex||{}).length;
const mgNeed=()=>G&&G.mons&&!G.mgv&&(Object.keys(G.mons).length>=8||mgDex(G)>=20);
function mgComp(o){const dx=mgDex(o),lv=Math.max(0,...Object.values(o.mons).map(m=>m.L||0));return{dx,lv,sd:Math.min(300000,dx*200+lv*30),rp:5,bt:Math.min(3,Math.floor(dx/150)),money:500000,ti:dx>=400?"傳奇開拓者":"開拓者",wt:dx>=150?1:0}}
let MGS={sel:[],pk:[],q:"",st:0};
function mgOv(){let ov=document.getElementById("migOv");if(!ov){const st=document.createElement("style");st.textContent="#migOv *{box-sizing:border-box}#migOv .mgi img{width:56px!important;height:56px!important;object-fit:contain;margin:0!important;padding:0!important;border:none!important;background:none!important}";document.head.appendChild(st);ov=document.createElement("div");ov.id="migOv";ov.style.cssText="position:fixed;inset:0;z-index:300;overflow:auto;background:radial-gradient(ellipse at 50% 0%,#3a2a6a,#060914 70%);color:#eef;font-family:sans-serif;padding:18px max(14px,env(safe-area-inset-left))";document.body.appendChild(ov)}return ov}
const mgB=(t,js,pri,dis)=>`<button onclick="${js}" ${dis?"disabled":""} style="padding:12px 20px;margin:6px 4px;font-size:15px;font-weight:bold;border-radius:12px;border:2px solid ${pri?"#ffd34a":"#fff4"};background:${pri?"linear-gradient(#e8a22a,#9a5a0a)":"#1c2a4a"};color:#fff;opacity:${dis?.45:1}">${t}</button>`;
function mgImg(m){const u=typeof pxURL=="function"?pxURL(m.id,0,m.s):null;return u?`<img src="${u}" style="width:56px;height:56px;image-rendering:pixelated;background:none;border:none">`:`<div class=mgi style="width:56px;height:56px;margin:0 auto;overflow:hidden">${igx(m,"")}</div>`}
function mgRender(){const ov=mgOv(),o=G,c=mgComp(o);let h="";
 if(MGS.st==0){h=`<div style="max-width:560px;margin:0 auto;text-align:center"><svg viewBox="0 0 300 40" style="width:100%;max-width:420px"><path d="M0 22 L60 18 L80 26 L120 12 L150 24 L175 10 L210 22 L240 14 L300 20" stroke="#cfd8ff" stroke-width="2" fill="none" style="filter:drop-shadow(0 0 6px #9ab8ff)"/></svg>
  <h2 style="margin:6px 0">🌌 新紀元「天裂紀元」開始</h2><p style="line-height:1.7;text-align:left">遊戲進入了新的紀元：圖鑑、等級與資源重新開始，所有人在同一條起跑線上收集。<br>身為<b>老玩家</b>，你可以從舊存檔帶走：</p>
  <div style="text-align:left;background:#0008;border-radius:12px;padding:10px 14px;line-height:1.8">① 精選 <b>5 隻寶可夢</b>（保留等級、色違、招式）<br>② 從 6 種資源包中挑 <b>3 種</b><br>③ 造型、服裝自動保留</div>
  <p style="text-align:left;margin-top:12px">依你的舊進度（圖鑑 ${c.dx} 種、最高 Lv${c.lv}）另外獲得<b>開拓者補償</b>：</p>
  <div style="text-align:left;background:#2a2050;border:1px solid #ffd34a88;border-radius:12px;padding:10px 14px;line-height:1.8">✨ 星之砂 ${c.sd.toLocaleString()}<br>🎫 團體戰通行證 ${c.rp}<br>💰 $${c.money.toLocaleString()}${c.bt?`<br>🌠 傳說相遇 ${c.bt} 次`:""}${c.wt?`<br>🌟 祈願卷 ${c.wt}`:""}<br>🎖️ 稱號「${c.ti}」</div>
  <p style="font-size:12px;opacity:.75;margin-top:10px">舊存檔已完整備份在這台裝置上，也可以先下載保存。</p>${mgB("⬇️ 下載舊存檔備份","dl()")}${mgB("開始挑選 →","MGS.st=1;mgRender()",1)}</div>`}
 else if(MGS.st==1){const L=Object.values(o.mons).filter(m=>!MGS.q||nm(m).includes(MGS.q)).sort((a,b)=>(b.s-a.s)||(b.L-a.L));
  h=`<div style="max-width:760px;margin:0 auto"><h2 style="margin:4px 0">① 選擇帶走的 5 隻寶可夢（${MGS.sel.length}/5）</h2><input placeholder="搜尋名字…" value="${MGS.q}" oninput="MGS.q=this.value;mgRender();setTimeout(()=>{const i=document.querySelector('#migOv input');i&&(i.focus(),i.setSelectionRange(99,99))},0)" style="width:100%;padding:10px;border-radius:10px;border:1px solid #fff4;background:#0a1020;color:#fff;font-size:15px;margin:6px 0">
   <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px;max-height:56vh;overflow:auto;padding:4px">${L.slice(0,300).map(m=>{const on=MGS.sel.includes(m.u);return`<div onclick="mgTog(${m.u})" style="cursor:pointer;text-align:center;padding:6px;border-radius:12px;background:${on?"#3a5a2a":"#141c34"};border:2px solid ${on?"#7affb0":"#fff2"}">${mgImg(m)}<div style="font-size:12px;font-weight:bold">${nm(m)}${m.s?" ✨":""}</div><div style="font-size:11px;opacity:.8">Lv${m.L}</div></div>`}).join("")}</div>
   <div style="position:sticky;bottom:0;background:#060914e8;padding:6px 0;text-align:center">${mgB("← 上一步","MGS.st=0;mgRender()")}${mgB(`下一步（${MGS.sel.length}/5）→`,"MGS.st=2;mgRender()",1,MGS.sel.length<1)}</div></div>`}
 else if(MGS.st==2){h=`<div style="max-width:560px;margin:0 auto"><h2 style="margin:4px 0">② 選擇 3 個資源包（${MGS.pk.length}/3）</h2>${MG_PACKS.map(p=>{const on=MGS.pk.includes(p.k);return`<div onclick="mgPk('${p.k}')" style="cursor:pointer;margin:8px 0;padding:12px;border-radius:12px;background:${on?"#3a5a2a":"#141c34"};border:2px solid ${on?"#7affb0":"#fff2"}"><b>${on?"✅ ":""}${p.n}</b><br><small style="opacity:.85">${p.d(o)}</small></div>`}).join("")}
   <div style="text-align:center">${mgB("← 上一步","MGS.st=1;mgRender()")}${mgB("確認 →","MGS.st=3;mgRender()",1,MGS.pk.length<3)}</div></div>`}
 else if(MGS.st==3){h=`<div style="max-width:560px;margin:0 auto;text-align:center"><h2>③ 最後確認</h2><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">${MGS.sel.map(u=>{const m=o.mons[u];return`<div style="padding:6px;border-radius:12px;background:#141c34">${mgImg(m)}<div style="font-size:12px">${nm(m)} Lv${m.L}</div></div>`}).join("")}</div><p>資源包：${MGS.pk.map(k=>MG_PACKS.find(p=>p.k==k).n).join("、")}</p><p style="color:#ffb0b0">確認後，其他寶可夢、圖鑑與進度會重新開始（舊存檔仍備份在這台裝置上）。</p>${mgB("← 上一步","MGS.st=2;mgRender()")}${mgB("🌌 進入新紀元","mgDo()",1)}</div>`}
 ov.innerHTML=h}
function mgTog(u){const i=MGS.sel.indexOf(u);if(i>=0)MGS.sel.splice(i,1);else if(MGS.sel.length<5)MGS.sel.push(u);mgRender()}
function mgPk(k){const i=MGS.pk.indexOf(k);if(i>=0)MGS.pk.splice(i,1);else if(MGS.pk.length<3)MGS.pk.push(k);mgRender()}
function mgDo(){const o=G,c=mgComp(o),n=fresh(),P=MGS.pk;
  try{localStorage.setItem("pkrpg2_era1_backup",JSON.stringify(o))}catch(e){}
  n.nu=o.nu;n.mons={};n.dex={};for(const u of MGS.sel){const m=JSON.parse(JSON.stringify(o.mons[u]));m.hp=999999;n.mons[u]=m;n.dex[m.id]=2}n.team=MGS.sel.slice(0,6);for(const u of n.team){const m=n.mons[u];try{m.hp=mh(m)}catch(e){}}
  // 造型保留（去掉進度類欄位）
  const DROP=["x","y","gm","gmt","isl","sg","kq","a3c","gt","mt","pk","rf","gf","wf","wt","m","dn","hs","q"];n.ow={};for(const k in(o.ow||{}))if(!DROP.includes(k))n.ow[k]=o.ow[k];
  if(o.tu)n.tu=o.tu;n.money+=c.money;
  if(P.includes("money"))n.money+=Math.floor(Math.min(5e7,(o.money||0)*.3));
  if(P.includes("balls"))n.balls=Object.assign({},o.balls);
  if(P.includes("items"))for(const k of["c","me","gt","p","q","r","f"])if(o.items[k])n.items[k]=o.items[k];
  if(P.includes("wish")){n.ow.wf=(o.ow&&o.ow.wf)||0;n.ow.wt=(o.ow&&o.ow.wt)||0}
  if(P.includes("mount")){for(const k of["mt","pk","rf","gf"])if(o.ow&&o.ow[k]!=null)n.ow[k]=JSON.parse(JSON.stringify(o.ow[k]))}
  n.ss={sd:c.sd+(P.includes("star")&&o.ss?o.ss.sd||0:0),rp:c.rp+(P.includes("star")&&o.ss?o.ss.rp||0:0),st:0,bt:c.bt,vet:1,ti:[c.ti]};
  n.ow.wt=(n.ow.wt||0)+c.wt;n.ow.sg={p0:0,c:{}};n.mgv=MG_VER;n.era=2;n.mgFrom={dx:c.dx,lv:c.lv,at:Date.now()};
  G=n;save();try{localStorage.setItem(K,JSON.stringify(G))}catch(e){}location.reload()}
try{pxSheet('front').addEventListener('load',()=>{if(document.getElementById('migOv'))mgRender()});pxSheet('sfront')}catch(e){}
setTimeout(function chk(){try{if(!G||!G.mons)return setTimeout(chk,800);if(mgNeed()){mgRender()}else if(!G.mgv){G.mgv=MG_VER;save()}}catch(e){console.error(e)}},1200);
