// ===== 傳送門：玩家等級 250 解鎖 3 個，可自己指定地點；重設要巨額金幣；第 4、5 個可用鉅額金幣購買 =====
const GATE_LV=250,GATE_RESET=2000000,GATE_BUY=[0,0,0,10000000,30000000],GATE_FREE=3;
function gateOwn(){const o=G.ow=G.ow||{};o.gt=o.gt||{n:GATE_FREE,s:[null,null,null,null,null],b:0};if(!o.gt.s)o.gt.s=[null,null,null,null,null];return o.gt}
function gateOpen(){return (typeof PL=="function"?PL():1)>=GATE_LV}
function gateUi(){const g=gateOwn(),o=G.ow,lv=typeof PL=="function"?PL():1,ok=lv>=GATE_LV;
  const nm=i=>"傳送門 "+"①②③④⑤"[i];
  const slots=[0,1,2,3,4].map(i=>{const own=i<GATE_FREE?ok:(g.b>=i-GATE_FREE+1),s=g.s[i];
    if(!own){const prev=i==GATE_FREE?ok:(g.b>=i-GATE_FREE);return`<div class=card style="opacity:${prev?1:.55}"><b>${nm(i)}</b>　<small>未開通</small><br>${bt("購買 $"+GATE_BUY[i].toLocaleString(),`gateBuy(${i})`,!prev||G.money<GATE_BUY[i])}</div>`}
    return`<div class=card style="border-color:${s?"#6cf":"#445"}"><b>${nm(i)}</b>　<small>${s?`已設定：(${s[0]}, ${s[1]})　${s[2]||""}`:"尚未設定地點"}</small><br>`+(s?bt("🌀 傳送過去",`gateGo(${i})`)+bt("重設為目前位置（$"+GATE_RESET.toLocaleString()+"）",`gateSet(${i})`,G.money<GATE_RESET):bt("📍 設為目前位置（免費）",`gateSet(${i})`))+`</div>`}).join("");
  return`<h3>🌀 傳送門</h3><div class=card><small>玩家等級達 Lv${GATE_LV} 解鎖 3 個傳送門，可以自己指定地點（在大世界站到想要的位置再回來設定）。重設已設定的地點需要 $${GATE_RESET.toLocaleString()}；第 4、5 個傳送門可用鉅額金幣購買。<br>目前玩家等級：Lv${lv}${ok?"　✅ 已解鎖":"　🔒 尚未解鎖"}　　目前位置：(${Math.round(o.x)}, ${Math.round(o.y)})</small></div>`+(ok?slots:`<div class=card><small>🔒 到達 Lv${GATE_LV} 後才能使用傳送門。</small></div>`)+bt("🗺️ 回到地圖","go('world')")}
function gateSet(i){const g=gateOwn(),o=G.ow;if(!gateOpen())return;const s=g.s[i];if(s){if(G.money<GATE_RESET){M="金錢不足";return draw()}G.money-=GATE_RESET}let nm="";try{nm=(typeof owPg=="function"?"":"")}catch(e){}g.s[i]=[Math.round(o.x),Math.round(o.y),new Date().toLocaleDateString()];M=`📍 傳送門 ${"①②③④⑤"[i]} 已設定在 (${g.s[i][0]}, ${g.s[i][1]})`;draw()}
function gateGo(i){const g=gateOwn(),s=g.s[i];if(!s||!gateOpen())return;G.ow.x=s[0]+.5;G.ow.y=s[1]+.5;try{if(typeof owReloc=="function")owReloc()}catch(e){}go("world");try{owMsg("🌀 傳送完成！")}catch(e){}}
function gateBuy(i){const g=gateOwn();if(i<GATE_FREE||g.b>=i-GATE_FREE+1||(i>GATE_FREE&&g.b<i-GATE_FREE)||G.money<GATE_BUY[i])return;G.money-=GATE_BUY[i];g.b=i-GATE_FREE+1;M=`🌀 購買了傳送門 ${"①②③④⑤"[i]}`;draw()}
