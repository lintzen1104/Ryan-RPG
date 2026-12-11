// ===== 互動鈕 ✋：統一觸發附近的機關／地標（取代畫面中央會擋路的浮動按鈕），附近沒東西時指出最近的機關 =====
{const st=document.createElement("style");st.textContent=`#gimGo,#gim2Go,#gim3Go,#lmGo,#isleGo{display:none!important}
#actW{position:fixed;z-index:61;display:flex;align-items:center;gap:6px;pointer-events:none}
#actB{pointer-events:auto;width:58px;height:58px;border-radius:50%;margin:0;padding:0;font-size:26px;border:3px solid #ffe27a;background:radial-gradient(circle at 40% 35%,#ffcf5a,#c27a12);box-shadow:0 4px 14px rgba(0,0,0,.5),0 0 0 0 rgba(255,226,122,.7);color:#3a2200}
#actB.hot{animation:actP 1s infinite}@keyframes actP{50%{box-shadow:0 4px 14px rgba(0,0,0,.5),0 0 0 10px rgba(255,226,122,0)}}
#actB.dim{border-color:#889;background:radial-gradient(circle at 40% 35%,#9aa,#556);opacity:.8}
#actL{max-width:200px;padding:5px 10px;border-radius:10px;background:rgba(8,12,28,.82);color:#fff;font-size:12px;font-weight:bold;border:1px solid #ffe27a66;line-height:1.35}
#actL:empty{display:none}`;document.head.appendChild(st)}
const ACT_HINT={plate:"依石碑上的符號順序（▲●◆■）踩上四塊踏板",lamps:"14 秒內走過去點亮四盞燈籠",orb:"啟動後 25 秒內碰到 8 顆光球",warp:"站上傳送石就會傳送到成對的另一顆"};
function actCur(){for(const id of["isleGo","lmGo","gim3Go","gim2Go","gimGo"]){const b=document.getElementById(id);if(b&&b.isConnected)return b}return null}
function actNearG(r){let b=null,bd=r;for(const g of(typeof GM!="undefined"?GM:[])){if(gmDone(g.i)&&g.k!="well")continue;const d=Math.hypot(g.x-OW.px,g.y-OW.py);if(d<bd){bd=d;b=g}}return b?{g:b,d:bd}:null}
const actArrow=(dx,dy)=>"→↘↓↙←↖↑↗"[(Math.round(Math.atan2(dy,dx)/.7854)+8)%8];
function actDo(){const b=actCur();if(b&&b.onclick){b.onclick();return}
  const n=actNearG(9);if(n&&ACT_HINT[n.g.k]){const g=n.g;let t=`${g.ic} ${g.n}：${ACT_HINT[g.k]}`;if(gmPL()<g.lv)t=`🔒 ${g.n} 需要 Lv${g.lv}`;if(g.k=="plate"){try{const P=gmPlates(g),i=P.findIndex(p=>p.n==(g.st.nx||0));if(i>=0){const p=P[i];t+=`。下一塊在 ${actArrow(p.x-OW.px,p.y-OW.py)} 方向`;for(let k=0;k<14;k++)o3Pt(p.x,o3G(p.x,p.y)+.3+k*.15,p.y,"#7affd8",2)}}catch(e){}}owMsg(t);return}
  const f=actNearG(1e9);if(f){const g=f.g;owMsg(`🔍 附近沒有可以互動的東西。最近的機關：${g.ic} ${g.n}（${actArrow(g.x-OW.px,g.y-OW.py)} ${Math.round(f.d)} 格${gmPL()<g.lv?"・需要 Lv"+g.lv:""}）`)}else owMsg("🔍 附近沒有可以互動的東西。")}
let actW=null;
setInterval(()=>{try{const c=document.getElementById("wc");const show=S=="world"&&c&&!document.querySelector(".mnp")&&!document.getElementById("gimOv");
  if(!show){if(actW){actW.remove();actW=null}return}
  if(!actW){actW=document.createElement("div");actW.id="actW";actW.innerHTML='<button id=actB>✋</button><div id=actL></div>';document.body.appendChild(actW);actW.querySelector("#actB").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();actDo()})}
  const r=c.getBoundingClientRect();actW.style.left=(r.left+(O3X/352+.03)*r.height)+"px";actW.style.top=(r.top+r.height*.66)+"px";
  const b=actCur(),n=b?null:actNearG(9),B2=actW.querySelector("#actB"),L=actW.querySelector("#actL");
  if(b){L.textContent=b.textContent;B2.className=b.style.opacity&&+b.style.opacity<1?"dim":"hot"}else if(n&&ACT_HINT[n.g.k]){L.textContent=`${n.g.ic} ${n.g.n}・點 ✋ 看提示`;B2.className=""}else{L.textContent="";B2.className=""}}catch(e){}},250);
