// ===== 戰鬥 AUTO／×2（橫向對戰＋極巨團體戰）、團體戰橫拿版面 =====
{const st=document.createElement("style");st.textContent=`
#btAux{position:fixed;z-index:85;display:flex;flex-direction:column;gap:6px;pointer-events:none}
#btAux button{pointer-events:auto;margin:0;padding:3px 10px;min-width:50px;font:bold 12px "DotGothic16",sans-serif;border-radius:10px;border:2px solid #cfe8ff;background:linear-gradient(#5ab8ff,#2a78d8);color:#fff;text-shadow:1px 1px 0 #024;box-shadow:0 2px 0 #0006}
#btAux button.off{background:linear-gradient(#5a6a88,#3a4660);border-color:#8aa}
@media (orientation:landscape) and (max-height:600px){
 .rd{position:fixed!important;inset:0!important;z-index:70;height:100vh!important;border-radius:0!important;margin:0!important}
 .swp{position:fixed!important;right:8px;bottom:8px;width:min(42vw,340px);z-index:78;background:rgba(14,8,30,.82);border:1px solid #ff8ae855;border-radius:14px;padding:8px!important}
 .swp .swdx{width:62px!important;height:62px!important}
}
.rdal2 img{filter:drop-shadow(0 4px 3px #0008)}`;document.head.appendChild(st)}
let BTA={auto:0,x2:0};try{BTA=Object.assign(BTA,JSON.parse(localStorage.getItem("btaux")||"{}"))}catch(e){}
const btaSave=()=>{try{localStorage.setItem("btaux",JSON.stringify(BTA))}catch(e){}};
function btaInBattle(){return (S=="battle"&&B&&B.sv)||(S=="raid"&&typeof R!="undefined"&&R)}
// ×2：戰鬥中的動畫計時減半
{const _st=window.setTimeout;window.setTimeout=function(f,d,...a){if(BTA.x2&&d>40&&btaInBattle())d=d/2;return _st.call(window,f,d,...a)}}
function btaScore(t){const m=/威力\s*(\d+)/.exec(t);let p=m?+m[1]:1;if(/沒有效果|無效/.test(t))p=0;else if(/效果絕佳|拔群/.test(t))p*=2;else if(/效果不佳/.test(t))p*=.5;return p}
function btaPick(sel){let best=null,bs=-1;document.querySelectorAll(sel).forEach(b=>{if(b.disabled)return;const s=btaScore(b.textContent);if(s>bs){bs=s;best=b}});return best}
let btaT=0;
setInterval(()=>{try{const on=btaInBattle();let w=document.getElementById("btAux");
  if(!on){if(w)w.remove();return}
  if(!w){w=document.createElement("div");w.id="btAux";w.innerHTML='<button id=btAuto>AUTO</button><button id=btX2>×2</button>';document.body.appendChild(w);
   w.querySelector("#btAuto").onclick=()=>{BTA.auto=!BTA.auto;btaSave()};w.querySelector("#btX2").onclick=()=>{BTA.x2=!BTA.x2;btaSave()}}
  w.querySelector("#btAuto").className=BTA.auto?"":"off";w.querySelector("#btX2").className=BTA.x2?"":"off";
  const sc=document.querySelector(S=="raid"?".rd":".svS");if(sc){const r=sc.getBoundingClientRect();w.style.left=(r.left+6)+"px";w.style.top=(r.top+r.height*(S=="raid"?.2:.34))+"px"}
  if(!BTA.auto||document.getElementById("gimOv")||document.getElementById("migOv"))return;const now=performance.now();if(now-btaT<(BTA.x2?450:900))return;
  if(S=="battle"){const b=btaPick(".mvgrid button");if(b){btaT=now;b.click()}}
  else if(S=="raid"){const r=R;if(r.busy)return;if(r.ph=="cmd"){const dx=document.querySelector(".swdx");if(dx&&!dx.disabled){btaT=now;dx.click();return}btaT=now;r.ph="mv";draw()}else if(r.ph=="mv"){const b=btaPick(".swm");if(b){btaT=now;b.click()}}else if(r.ph=="catch"){/* 捕捉交給玩家 */}}}catch(e){}},250);
