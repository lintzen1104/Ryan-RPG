// ===== 原神風提示：升級橫幅、獲得物品、警告、一般提示（取代單純文字卡片／畫布 toast） =====
{const lk=document.createElement("link");lk.rel="stylesheet";lk.href="https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@600;900&display=swap";document.head.appendChild(lk);
 const st=document.createElement("style");st.textContent=`
#gnL{position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:9500;font-family:"Noto Serif TC","Songti TC",serif}
.gnLv{position:absolute;left:0;right:0;top:30%;height:132px;display:flex;align-items:center;justify-content:center;animation:gnLv 3.2s ease forwards}
.gnLv:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(16,14,24,.86) 22%,rgba(16,14,24,.86) 78%,transparent)}
.gnLv:after{content:"";position:absolute;left:12%;right:12%;top:8px;bottom:8px;border-top:1px solid rgba(236,214,160,.7);border-bottom:1px solid rgba(236,214,160,.7);-webkit-mask:linear-gradient(90deg,transparent,#000 25%,#000 75%,transparent);mask:linear-gradient(90deg,transparent,#000 25%,#000 75%,transparent)}
.gnLv .in{position:relative;display:flex;align-items:center;gap:14px}
.gnLv img{width:96px;height:96px;object-fit:contain;background:none!important;border:none!important;box-shadow:none!important;padding:0!important;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6));animation:gnIm 3.2s ease forwards}
.gnLv .tx{text-align:left}
.gnLv .h{font-size:30px;font-weight:900;letter-spacing:8px;background:linear-gradient(#fff6d8,#e8c070 55%,#b8862a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 2px rgba(0,0,0,.6))}
.gnLv .s{color:#efe6d0;font-size:15px;letter-spacing:2px;margin-top:2px}.gnLv .s b{color:#ffe08a;font-size:20px}
.gnLv .sp{position:absolute;width:5px;height:5px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 8px 2px #ffd36a;animation:gnSp 1.8s ease-out forwards}
@keyframes gnLv{0%{opacity:0;transform:scaleY(.2)}8%{opacity:1;transform:scaleY(1.05)}12%{transform:none}84%{opacity:1}100%{opacity:0}}
@keyframes gnIm{0%{transform:scale(.4) translateX(-30px);opacity:0}14%{transform:scale(1.08);opacity:1}22%{transform:none}}
@keyframes gnSp{0%{transform:translate(0,0) scale(1);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
#gnI{position:absolute;left:max(10px,env(safe-area-inset-left));top:40%;display:flex;flex-direction:column;gap:6px;width:min(64vw,270px)}
.gnIt{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 8px;border-radius:4px 22px 22px 4px;background:linear-gradient(90deg,rgba(22,20,30,.9),rgba(22,20,30,.55) 80%,transparent);border-left:3px solid var(--c,#c8a8ff);color:#f4eedc;font-size:13px;animation:gnIt 3.6s ease forwards;text-shadow:0 1px 2px #000}
.gnIt i{font-style:normal;font-size:18px;width:28px;height:28px;display:flex;align-items:center;justify-content:center;border-radius:6px;background:radial-gradient(circle,var(--c,#c8a8ff) -40%,rgba(0,0,0,.35) 70%)}
@keyframes gnIt{0%{opacity:0;transform:translateX(-40px)}8%{opacity:1;transform:none}85%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
.gnW{position:absolute;left:50%;top:max(70px,12vh);transform:translateX(-50%);min-width:min(80vw,240px);max-width:min(92vw,460px);padding:9px 18px 9px 40px;border-radius:6px;background:linear-gradient(90deg,rgba(60,18,14,.0),rgba(48,16,14,.92) 12%,rgba(48,16,14,.92) 88%,rgba(60,18,14,0));color:#ffe8d8;font-size:14px;text-align:center;animation:gnW 3s ease forwards;border-top:1px solid rgba(255,140,100,.6);border-bottom:1px solid rgba(255,140,100,.6)}
.gnW:before{content:"!";position:absolute;left:14px;top:50%;transform:translateY(-50%) rotate(45deg);width:16px;height:16px;line-height:16px;font:900 11px sans-serif;color:#2a0a06;background:#ffae6a;border-radius:2px;text-align:center}
.gnW:before{content:""}.gnW b.ic{position:absolute;left:12px;top:50%;width:18px;height:18px;margin-top:-9px;transform:rotate(45deg);background:#ffae6a;border-radius:3px}.gnW b.ic:after{content:"!";position:absolute;inset:0;transform:rotate(-45deg);font:900 13px/18px sans-serif;color:#3a0a06;text-align:center}
@keyframes gnW{0%{opacity:0;transform:translate(-50%,-10px)}6%{opacity:1;transform:translate(calc(-50% - 6px),0)}9%{transform:translate(calc(-50% + 6px),0)}12%{transform:translate(-50%,0)}85%{opacity:1}100%{opacity:0}}
.gnN{position:absolute;left:50%;top:max(70px,12vh);transform:translateX(-50%);max-width:min(92vw,460px);padding:8px 22px;background:linear-gradient(90deg,transparent,rgba(18,18,28,.88) 15%,rgba(18,18,28,.88) 85%,transparent);color:#f4eedc;font-size:14px;text-align:center;animation:gnN 2.8s ease forwards;letter-spacing:1px}
.gnN:after{content:"";position:absolute;left:20%;right:20%;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(236,214,160,.8),transparent)}
@keyframes gnN{0%{opacity:0;transform:translate(-50%,6px)}10%{opacity:1;transform:translate(-50%,0)}85%{opacity:1}100%{opacity:0}}
.gnQ{position:absolute;left:50%;top:22%;transform:translateX(-50%);text-align:center;animation:gnLv 3.4s ease forwards;width:100%}
.gnQ .h{font-size:26px;font-weight:900;letter-spacing:10px;color:#fff3cf;text-shadow:0 0 18px rgba(255,210,120,.8),0 2px 3px #000}
.gnQ .s{display:inline-block;margin-top:6px;padding:4px 26px;color:#efe6d0;background:linear-gradient(90deg,transparent,rgba(16,14,24,.85),transparent);font-size:14px}`;document.head.appendChild(st)}
const GN={q:[],busy:0,seen:{}};
function gnRoot(){let r=document.getElementById("gnL");if(!r){r=document.createElement("div");r.id="gnL";r.innerHTML="<div id=gnI></div>";document.body.appendChild(r)}return r}
const gnTxt=t=>String(t).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
// 升級橫幅（同一隻在短時間內連升只顯示最後一次）
function gnLevel(m,from,to){if(!m)return;const k="lv"+m.u;clearTimeout(GN.seen[k]);GN.seen[k]=setTimeout(()=>{delete GN.seen[k];gnPush({k:"lv",m,from,to})},60)}
function gnPush(o){GN.q.push(o);gnRun()}
function gnRun(){if(GN.busy||!GN.q.length)return;if(["battle","duel","pvp","boss","raid","da","a3"].includes(S)&&GN.q[0].k=="lv"){setTimeout(gnRun,800);return}const o=GN.q.shift(),r=gnRoot();GN.busy=1;
 const d=document.createElement("div");if(o.k=="lv"){const im=typeof spr=="function"?spr(o.m.id,o.m.fm||0,o.m.s):"";d.className="gnLv";d.innerHTML=`<div class=in><img src="${im}" onerror="this.style.display='none'"><div class=tx><div class=h>等級提升</div><div class=s>${nm(o.m)}　Lv ${o.from} → <b>Lv ${o.to}</b></div></div></div>`;
  for(let i=0;i<16;i++){const s=document.createElement("i");s.className="sp";s.style.left=(30+Math.random()*40)+"%";s.style.top=(30+Math.random()*40)+"%";s.style.setProperty("--dx",(Math.random()-.5)*260+"px");s.style.setProperty("--dy",(Math.random()-.7)*120+"px");s.style.animationDelay=(.2+Math.random()*.6)+"s";d.appendChild(s)}r.appendChild(d);setTimeout(()=>{d.remove();GN.busy=0;gnRun()},2600);try{SQ&&SQ.push&&0}catch(e){}return}
 if(o.k=="q"){d.className="gnQ";d.innerHTML=`<div class=h>${o.h}</div><br><div class=s>${o.s||""}</div>`;r.appendChild(d);setTimeout(()=>{d.remove();GN.busy=0;gnRun()},3000);return}
 GN.busy=0}
// 獲得物品（左側堆疊）
function gnItem(t,ic,c){const r=gnRoot(),L=r.querySelector("#gnI");const d=document.createElement("div");d.className="gnIt";d.style.setProperty("--c",c||"#c8a8ff");d.innerHTML=`<i>${ic||"✦"}</i><span>${t}</span>`;L.appendChild(d);while(L.children.length>5)L.firstChild.remove();setTimeout(()=>d.remove(),3600)}
// 警告／提示（上方置中，同時只留一個）
function gnWarn(t){const r=gnRoot();r.querySelectorAll(".gnW,.gnN").forEach(x=>x.remove());const d=document.createElement("div");d.className="gnW";d.innerHTML=`<b class=ic></b>${t}`;r.appendChild(d);setTimeout(()=>d.remove(),3000)}
function gnNote(t){const r=gnRoot();r.querySelectorAll(".gnW,.gnN").forEach(x=>x.remove());const d=document.createElement("div");d.className="gnN";d.textContent=t;r.appendChild(d);setTimeout(()=>d.remove(),2800)}
// 任務／章節完成等大標題
function gnQuest(h,s){gnPush({k:"q",h,s})}
// 依文字內容分類
const GN_W=/無法|不能|不足|不夠|沒有開放|用完|請先|倒下|失敗|⛔|🔒|❌|太遠|已滿|不可|禁止|尚未/,GN_I=/獲得|得到|收服|捕捉成功|抓到|入手|領取|贈送|\+\d|×\s?\d|x\s?\d/i,GN_Q=/完成！|通關|解鎖|突破|章.*完成|賽季/;
function gnAuto(t){const s=gnTxt(t);if(!s||s.length>140)return 0;if(/升到 Lv\d+/.test(s))return 1;
 const ic=(s.match(/^(\p{Extended_Pictographic}️?)/u)||[])[1];const body=ic?s.slice(ic.length).trim():s;
 if(GN_W.test(s)){gnWarn(body);return 1}if(GN_Q.test(s)&&s.length<40){gnQuest(body.replace(/！$/,""),"");return 1}if(GN_I.test(s)){gnItem(body,ic||"✦",/色違|✨/.test(s)?"#ffd36a":/傳說|神域/.test(s)?"#ff8ad8":"#a8c8ff");return 1}gnNote(body);return 1}
// 升級：包裝 addXp
{const _a=addXp;addXp=function(m,x,L){const f=m&&m.L;const r=_a.apply(this,arguments);try{if(m&&m.L>f&&G.mons&&G.mons[m.u]===m)gnLevel(m,f,m.L)}catch(e){}return r}}
// 大世界訊息（原本畫在畫布底部）→ 橫幅
{const _m=owMsg;owMsg=function(t){const r=_m.apply(this,arguments);try{if(gnAuto(t)&&window.O3)O3.toast=null}catch(e){}return r}}
// 一般頁面的 M 訊息：大世界頁直接改成橫幅（不再把畫面往下推），其他頁保留卡片並同時跳出提示
{const _d=draw;draw=function(){try{if(M&&typeof M=="string"){const s=gnTxt(M);if(s&&s.length<140&&!/<button|onclick|<input|<img/.test(M)){if(S=="world"){gnAuto(M);M=""}else if(GN_W.test(s))gnWarn(s)}}}catch(e){}return _d.apply(this,arguments)}}
