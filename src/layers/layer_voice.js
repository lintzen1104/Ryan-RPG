// ===== v203 配音／背景音樂系統（日文配音＋繁體中文字幕；檔案還沒放之前什麼都不播）=====
// 配音檔命名：voice/ja/<場景id>/<句序號三位數>.mp3（例：voice/ja/pro1/012.mp3）。序號＝該場景第幾個 say 步驟（從 1 開始，含角色心聲與夢境）。
// 也可以在 say 步驟寫 vo:"自訂路徑"（不含副檔名）。旁白 narr 用 voice/ja/<場景>/n<序號>.mp3。
// 背景音樂：場景步驟 {bgm:"名稱"} → bgm/<名稱>.mp3（循環、交叉淡入）；{bgm:null} 停止。章節可設 bgm 欄位。
// 放檔案後要更新清單：python3 src/tools/voice/index.py（掃描 voice/ 與 bgm/ 產生 index.json）。
// 設定存 G.ow.snd={vo,bgm,se}（0–1，新欄位）。對話框上方「🔊」開設定。台詞清單 sxVoList() 可匯出（docs/voice/lines.tsv 由 tests/voicelist.py 產生）。
const SXV={ok:{},cur:null,bgm:null,bgmN:null,idx:0,scene:null};
function sxSnd(){G.ow.snd=G.ow.snd||{vo:1,bgm:.6,se:.8};return G.ow.snd}
// 清單：voice/index.json 與 bgm/index.json（字串陣列，例如 ["voice/ja/pro1/001.mp3",...]）；沒有清單就完全不發請求
function sxMan(){if(SXV.man)return SXV.man;const get=u=>fetch(u,{cache:"no-cache"}).then(r=>r.ok?r.json():[]).catch(()=>[]);SXV.man=Promise.all([get("voice/index.json"),get("bgm/index.json")]).then(([a,b])=>new Set([].concat(a||[],b||[])));return SXV.man}
function sxVoExists(url){return sxMan().then(S=>S.has(url))}
function sxVoStop(){if(SXV.cur){try{SXV.cur.pause()}catch(e){}SXV.cur=null}sxBgmDuck(0)}
function sxVoPlay(path){sxVoStop();const v=sxSnd().vo;if(!v||SXR.skip)return Promise.resolve(false);const url=path+".mp3";
 return sxVoExists(url).then(ok=>{if(!ok)return false;const a=new Audio(url);a.volume=v;SXV.cur=a;sxBgmDuck(1);a.onended=()=>{if(SXV.cur===a){SXV.cur=null;sxBgmDuck(0)}};return a.play().then(()=>true).catch(()=>false)})}
function sxBgmDuck(on){if(SXV.bgm)SXV.bgm.volume=sxSnd().bgm*(on?.35:1)}
function sxBgm(name){const vol=sxSnd().bgm;if(name==SXV.bgmN)return;SXV.bgmN=name;const old=SXV.bgm;
 const fadeOut=a=>{if(!a)return;const t0=performance.now(),v0=a.volume;const f=()=>{const k=Math.min(1,(performance.now()-t0)/1200);a.volume=v0*(1-k);if(k<1)requestAnimationFrame(f);else a.pause()};f()};
 fadeOut(old);SXV.bgm=null;if(!name||!vol)return;const url="bgm/"+name+".mp3";
 sxVoExists(url).then(ok=>{if(!ok||SXV.bgmN!==name)return;const a=new Audio(url);a.loop=true;a.volume=0;SXV.bgm=a;a.play().catch(()=>{});const t0=performance.now();const f=()=>{if(SXV.bgm!==a)return;const k=Math.min(1,(performance.now()-t0)/1500);a.volume=sxSnd().bgm*k;if(k<1)requestAnimationFrame(f)};f()})}
// 場景開始：記住場景 id、句序號歸零；結束：停配音，背景音樂回到章節曲（沒有就停）
{const _s=sxScene;sxScene=async function(id,opt){const prev=SXV.scene;SXV.scene=id;SXV.idx=0;SXV.nidx=0;try{return await _s.apply(this,arguments)}finally{sxVoStop();SXV.scene=prev;try{const C=sxCh();sxBgm(C&&C.bgm||null)}catch(e){}}}}
{const _st=sxStep;sxStep=async function(st,opt){if(st&&st.bgm!==undefined&&Object.keys(st).length<=2){sxBgm(st.bgm);return}
 if(st&&st.say){SXV.idx++;const p=st.vo?"voice/ja/"+st.vo:"voice/ja/"+SXV.scene+"/"+String(SXV.idx).padStart(3,"0");sxVoPlay(p)}
 else if(st&&st.narr){SXV.nidx++;sxVoPlay(st.vo?"voice/ja/"+st.vo:"voice/ja/"+SXV.scene+"/n"+String(SXV.nidx).padStart(3,"0"))}
 try{return await _st.apply(this,arguments)}finally{if(st&&(st.say||st.narr))sxVoStop()}}}
// 設定面板
function sxSndUi(){const o=document.getElementById("sxOv");if(!o)return;let p=document.getElementById("sxSnd");if(p){p.remove();return}const s=sxSnd();p=document.createElement("div");p.id="sxSnd";
 p.style.cssText="position:absolute;top:calc(10.5vh + 44px);right:14px;background:rgba(10,12,26,.94);border:1px solid #e8c87a;border-radius:12px;padding:12px 14px;color:#f3e6c4;font:600 13px 'Noto Serif TC',serif;z-index:5;min-width:200px;pointer-events:auto";
 const row=(k,n)=>`<div style="margin:6px 0">${n}　<input type=range min=0 max=1 step=.05 value="${s[k]}" data-k="${k}" style="width:110px;vertical-align:middle"></div>`;
 p.innerHTML=`<div style="color:#e8c87a;letter-spacing:2px;margin-bottom:4px">音量</div>${row("vo","配音（日文）")}${row("bgm","背景音樂")}${row("se","音效")}<div style="font-size:11px;color:#b9c3dd;margin-top:6px">字幕：繁體中文</div>`;
 p.querySelectorAll("input").forEach(i=>{i.oninput=()=>{s[i.dataset.k]=+i.value;if(i.dataset.k=="bgm")sxBgmDuck(!!SXV.cur);if(i.dataset.k=="vo"&&SXV.cur)SXV.cur.volume=+i.value};i.onchange=()=>{try{save()}catch(e){}}});
 p.addEventListener("pointerdown",e=>e.stopPropagation());o.appendChild(p)}
setInterval(()=>{try{const t=document.getElementById("sxTop");if(t&&!document.getElementById("sxVoB")){const b=document.createElement("span");b.className="sxB";b.id="sxVoB";b.textContent="🔊";b.onclick=e=>{e.stopPropagation();sxSndUi()};t.insertBefore(b,t.firstChild)}}catch(e){}},800);
// 台詞清單（給配音／翻譯用）：[檔名, 場景, 說話者, 中文台詞, 風格]
function sxVoList(){const out=[];for(const id in SXS){let i=0,n=0;for(const st of SXS[id]){if(st.say){i++;const who=st.say,name=st.nm||(who=="pc"?"（主角）":SXN[who]||who);out.push([st.vo||id+"/"+String(i).padStart(3,"0"),id,name,String(st.t).replace(/\{P\}/g,"｛主角名｝"),st.style||""])}else if(st.narr){n++;out.push([st.vo||id+"/n"+String(n).padStart(3,"0"),id,"（旁白）",String(st.narr).replace(/\{P\}/g,"｛主角名｝"),"narr"])}}}return out}
