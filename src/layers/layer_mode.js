// ===== v213 ModeManager＋AssetManager（規範 7.2、5.8／6.2 資源回報）=====
// ModeManager `MM`：所有頁面／模式（S）登記在 MM_DEF（名稱、分類、說明）。S 改變時（draw 包裝＋每 300ms 檢查）執行上一個模式登記的清理：
//   MM.timer(fn,ms)／MM.every(fn,ms)／MM.listen(target,ev,fn)／MM.raf(fn)／MM.onLeave(fn) 都綁在「目前模式」，離開時自動清掉。
//   draw 在非大世界模式丟例外 → 顯示錯誤卡（可回大世界），不會整頁空白；記錄在 MM.err。MM.log 保留最近 40 次切換。
// AssetManager `AM`：包裝 fetch 與 THREE.GLTFLoader.load，記錄每個資源（遊戲自己的檔案）的狀態、耗時、失敗；AM.get(url,kind) 統一快取載入（json/img/glb/text，
//   同時最多 6 個、失敗重試 1 次）；AM.idle(list) 閒置時預載。☰「紀錄與設定」→「🧰 資源與模式狀態」看失敗清單（規範：缺少資源要回報，不可默默用替代品）。
// 不新增存檔欄位。
const MM_DEF={world:["大世界探索","核心"],inr:["室內場景","核心"],abyss:["無盡深淵遠征","挑戰"],ruin:["古代遺跡","地城"],duel:["魔王對決","Boss"],colossus:["神域巨像","Boss"],a3:["3D 競技場","挑戰"],
 battle:["回合制對戰","戰鬥"],svx:["橫向對戰","戰鬥"],raid:["極巨團體戰","戰鬥"],da:["極巨大冒險","地城"],gacha:["星願祈禱","系統"],box:["隊伍／寄放","系統"],shop:["商店","系統"],bag:["背包","系統"],
 bond:["夥伴之書","養成"],season:["賽季","系統"],gate:["傳送門","系統"],saga:["前傳","主線"],dex:["圖鑑","系統"],owcos:["角色","系統"],fuse:["合體","養成"],owdx:["極巨化","養成"],sv:["存檔管理","系統"]};
const MM={cur:null,t0:0,cl:{},log:[],err:[]};
function mmName(k){return(MM_DEF[k]||[k])[0]}
function mmBag(k){return MM.cl[k]||(MM.cl[k]=[])}
MM.timer=(fn,ms)=>{const k=S,h=setTimeout(fn,ms);mmBag(k).push(()=>clearTimeout(h));return h};
MM.every=(fn,ms)=>{const k=S,h=setInterval(fn,ms);mmBag(k).push(()=>clearInterval(h));return h};
MM.listen=(tg,ev,fn,o)=>{const k=S;tg.addEventListener(ev,fn,o);mmBag(k).push(()=>tg.removeEventListener(ev,fn,o))};
MM.raf=fn=>{const k=S;let id=0,on=1;const f=t=>{if(!on)return;fn(t);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);mmBag(k).push(()=>{on=0;cancelAnimationFrame(id)});return()=>{on=0;cancelAnimationFrame(id)}};
MM.onLeave=fn=>mmBag(S).push(fn);
function mmSwitch(){if(typeof S=="undefined"||S===MM.cur)return;const old=MM.cur,now=performance.now();
 if(old!=null){const L=MM.cl[old]||[];MM.cl[old]=[];for(const f of L){try{f()}catch(e){console.warn("mm cleanup",old,e)}}}
 MM.log.unshift({from:old,to:S,t:Date.now(),stay:old!=null?Math.round(now-MM.t0):0});MM.log.length=Math.min(MM.log.length,40);MM.cur=S;MM.t0=now}
{const _d=draw;draw=function(){mmSwitch();try{return _d.apply(this,arguments)}catch(e){console.error("draw",S,e);MM.err.unshift({k:S,m:String(e&&e.message||e),t:Date.now()});MM.err.length=Math.min(MM.err.length,20);if(S!="world")mmErr(e);else throw e}}}
setInterval(()=>{try{mmSwitch()}catch(e){}},300);
function mmErr(e){let d=document.getElementById("mmErr");if(d)d.remove();d=document.createElement("div");d.id="mmErr";
 d.style.cssText="position:fixed;inset:0;z-index:900;background:#0a0c18ee;display:flex;align-items:center;justify-content:center;font-family:'Noto Serif TC',serif;color:#f3e6c4";
 d.innerHTML=`<div style="max-width:420px;padding:20px;border:1px solid #e8c87a;border-radius:12px;background:#151a30;text-align:center"><div style="font-size:30px">⚠️</div><b style="font-size:17px">「${mmName(S)}」載入失敗</b><div style="font-size:12.5px;color:#bbb;margin:8px 0;word-break:break-all">${String(e&&e.message||e).slice(0,160)}</div><button id=mmBack style="padding:8px 18px;border-radius:16px;border:1px solid #e8c87a;background:#2a2540;color:#fff">回到大世界</button></div>`;
 document.body.appendChild(d);d.querySelector("#mmBack").onclick=()=>{d.remove();try{go("world")}catch(x){S="world";draw()}}}
// ---------- AssetManager ----------
const AM={st:{},C:{},q:[],act:0,MAX:6};
function amOwn(u){try{const x=new URL(u,location.href);return x.origin==location.origin&&!/\.html?$/.test(x.pathname)}catch(e){return false}}
function amRec(u,s,t0,extra){const k=(()=>{try{return new URL(u,location.href).pathname.replace(/^.*?\/Ryan-RPG\//,"/")}catch(e){return u}})();const r=AM.st[k]||(AM.st[k]={n:0});r.s=s;r.n++;if(t0)r.ms=Math.round(performance.now()-t0);if(extra)Object.assign(r,extra);r.at=Date.now()}
{const _f=window.fetch;window.fetch=function(u,o){const url=typeof u=="string"?u:(u&&u.url)||"";if(!amOwn(url))return _f.apply(this,arguments);const t0=performance.now();amRec(url,"load");
 return _f.apply(this,arguments).then(r=>{amRec(url,r.ok?"ok":"fail",t0,r.ok?null:{code:r.status});return r},e=>{amRec(url,"fail",t0,{code:"net"});throw e})}}
function amPatchGLTF(){try{if(!window.THREE||!THREE.GLTFLoader||THREE.GLTFLoader.prototype._am)return;const P=THREE.GLTFLoader.prototype,_l=P.load;P._am=1;
 P.load=function(url,ok,pr,no){if(!amOwn(url))return _l.call(this,url,ok,pr,no);const t0=performance.now();amRec(url,"load",0,{kind:"glb"});return _l.call(this,url,g=>{amRec(url,"ok",t0);ok&&ok(g)},pr,e=>{amRec(url,"fail",t0,{code:"glb"});no&&no(e)})}}catch(e){}}
setInterval(amPatchGLTF,1000);
function amRun(){while(AM.act<AM.MAX&&AM.q.length){const j=AM.q.shift();AM.act++;j().finally(()=>{AM.act--;amRun()})}}
AM.get=function(url,kind){kind=kind||(/\.json$/.test(url)?"json":/\.(png|jpe?g|webp)$/.test(url)?"img":/\.glb$/.test(url)?"glb":"text");const key=kind+":"+url;if(AM.C[key])return AM.C[key];
 const once=()=>kind=="img"?new Promise((ok,no)=>{const t0=performance.now(),im=new Image();im.onload=()=>{amRec(url,"ok",t0);ok(im)};im.onerror=()=>{amRec(url,"fail",t0,{code:"img"});no(new Error("img "+url))};im.src=url})
  :kind=="glb"?(typeof d3Lib=="function"?d3Lib():Promise.resolve()).then(()=>{amPatchGLTF();return new Promise((ok,no)=>new THREE.GLTFLoader().load(url,ok,undefined,no))})
  :fetch(url).then(r=>{if(!r.ok)throw new Error(r.status+" "+url);return kind=="json"?r.json():r.text()});
 const p=new Promise((ok,no)=>{AM.q.push(()=>once().catch(e=>new Promise(r=>setTimeout(r,600)).then(once)).then(ok,no));amRun()});AM.C[key]=p;p.catch(()=>{delete AM.C[key]});return p};
AM.idle=function(list){const go2=()=>{const u=list.shift();if(!u)return;AM.get(u).catch(()=>{}).finally(()=>(window.requestIdleCallback||setTimeout)(go2))};(window.requestIdleCallback||setTimeout)(go2)};
AM.opt=/\/(voice|bgm)\/index\.json$/;// 選用資源：沒有是正常的（配音／音樂尚未提供）
AM.fails=()=>Object.entries(AM.st).filter(([k,v])=>v.s=="fail"&&!AM.opt.test(k));
// 開機後閒置預載：室內場景用到的 NPC、角色登記表
setTimeout(()=>{try{AM.idle(["chars/registry.json","chars/npcgirl.json","chars/npcboy.json"])}catch(e){}},8000);
// ---------- 狀態頁 ----------
function mmPanel(){let d=document.getElementById("mmPan");if(d){d.remove();return}d=document.createElement("div");d.id="mmPan";
 d.style.cssText="position:fixed;inset:6vh 4vw;z-index:880;background:#0c0e1ef4;border:1px solid #e8c87a;border-radius:12px;color:#eee;font:13px/1.65 'Noto Serif TC',serif;overflow:auto;padding:14px 16px";
 const all=Object.entries(AM.st),ok=all.filter(x=>x[1].s=="ok").length,fl=AM.fails(),ld=all.filter(x=>x[1].s=="load").length;
 const ms=all.filter(x=>x[1].ms).map(x=>x[1].ms),avg=ms.length?Math.round(ms.reduce((a,b)=>a+b,0)/ms.length):0;
 const byCat={};for(const k in MM_DEF){const c=MM_DEF[k][1];(byCat[c]=byCat[c]||[]).push(mmName(k))}
 d.innerHTML=`<div style="display:flex;align-items:center"><b style="font-size:16px;color:#ffe6a0;flex:1">🧰 資源與模式狀態</b><span id=mmX style="padding:4px 12px;border:1px solid #e8c87a;border-radius:14px;cursor:pointer">關閉</span></div>
 <div style="margin:8px 0;padding:8px 10px;border-radius:8px;background:#ffffff0c">資源：成功 <b style="color:#8f8">${ok}</b>・載入中 ${ld}・失敗 <b style="color:${fl.length?"#f88":"#8f8"}">${fl.length}</b>・平均 ${avg} ms</div>
 ${fl.length?`<div style="color:#ffb0b0"><b>缺少／載入失敗的資源</b>（這些地方會顯示替代內容，請檢查檔案是否存在）：</div><div style="font:12px monospace;color:#fcc;max-height:30vh;overflow:auto">${fl.slice(0,80).map(([k,v])=>`${k}　<span style="color:#999">(${v.code||"?"}・${v.n} 次)</span>`).join("<br>")}</div><button id=mmRt style="margin:6px 0;padding:5px 12px;border-radius:12px;border:1px solid #e8c87a;background:#2a2540;color:#fff">重新嘗試失敗的資源</button>`:`<div style="color:#9f9">目前沒有載入失敗的資源。</div>`}
 <div style="margin-top:10px"><b style="color:#ffe6a0">目前模式</b>：${mmName(MM.cur)}（${MM.cur}）</div>
 <div style="font-size:12px;color:#bbb">${Object.entries(byCat).map(([c,L])=>`<b style="color:#d8c8ff">${c}</b>：${L.join("、")}`).join("<br>")}</div>
 <div style="margin-top:10px"><b style="color:#ffe6a0">最近切換</b></div><div style="font-size:12px;color:#ccc">${MM.log.slice(0,12).map(l=>`${new Date(l.t).toLocaleTimeString()}　${l.from?mmName(l.from):"—"} → ${mmName(l.to)}${l.stay?`（停留 ${(l.stay/1000).toFixed(1)} 秒）`:""}`).join("<br>")}</div>
 ${MM.err.length?`<div style="margin-top:10px;color:#ffb0b0"><b>模式錯誤</b><br>${MM.err.slice(0,6).map(e=>`${mmName(e.k)}：${e.m}`).join("<br>")}</div>`:""}`;
 document.body.appendChild(d);d.querySelector("#mmX").onclick=()=>d.remove();const rt=d.querySelector("#mmRt");if(rt)rt.onclick=()=>{for(const[k]of AM.fails()){delete AM.st[k];AM.get(k.replace(/^\//,"")).catch(()=>{})}setTimeout(()=>{d.remove();mmPanel()},1500)}}
