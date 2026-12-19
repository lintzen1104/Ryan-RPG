// ===== v213 無盡深淵遠征（規範 7.3-A，高優先候選模式）=====
// S=="abyss"（abyssUi，build.py R 登記在 draw 表；☰「探索」→「🕳️ 無盡深淵遠征」）。由 ModeManager（layer_mode.js）管理切換與清理。
// 一層一層往下：每層三扇門可選（⚔️ 戰鬥／💀 精英／🧩 謎題／🎁 寶箱／✨ 祝福／❓ 事件／⛲ 泉水），每 5 層是守門魔王（魔王對決），
// 戰鬥用 3D 競技場（擊倒數達標即過關，越深越多）、謎題沿用遺跡的三種解謎、魔王用魔王對決（越深越強）。
// 祝福（AB_BL）會疊加：攻擊、生命、金錢、復活、幸運、銳眼、湧泉、星屑。戰利品逐層累積，任何時候可以「帶著戰利品撤退」；
// 被擊敗只拿回一半。最深紀錄與里程碑（10／20／30／50 層）有首次獎勵。
// 存檔（新欄位）：G.ow.ab={best,runs,ms:{},run:{fl,seed,bl:{},loot:{m,sd,wf,c,rl},st,cur,ev}}。
const AB_TH=[["深淵外環","#7ad0ff","dungeon","#0a1a2a"],["晶洞迴廊","#c89aff","dungeon","#160a28"],["熔岩裂谷","#ff8a4a","crimson","#2a0c06"],["冥河彼岸","#9a8aff","cosmic","#0c0820"],["星淵","#ffd27a","cosmic","#1a1206"]];
const AB_BL={atk:["⚔️","鋒刃祝福","攻擊 +15%"],hp:["🛡️","磐石祝福","生命 +20%"],gold:["💰","黃金祝福","金錢 +30%"],rev:["🪶","不死鳥之羽","魔王戰復活 +1"],luck:["🍀","幸運星","寶箱與事件更豐厚"],crit:["👁️","銳眼","攻擊 +8%、魔王戰暴擊率提升"],heal:["⛲","湧泉","每下一層回復隊伍 25%"],shard:["🌟","星屑","祈願碎片 +50%"]};
const AB_ROOM={fight:["⚔️","戰鬥","擊倒魔物"],elite:["💀","精英","擊倒強大的守衛"],puz:["🧩","謎題","解開古代機關"],chest:["🎁","寶箱","豐厚的戰利品"],bless:["✨","祝福","三選一祝福"],event:["❓","事件","不知道會發生什麼"],rest:["⛲","泉水","回復隊伍"]};
const AB_BOSS=[248,445,376,635,149,373,887,998,1018,483,484,487];
const AB_MS={10:[1,"深淵探索者"],20:[2,"深淵行者"],30:[3,"深淵征服者"],50:[5,"無底之主"]};
function abG(){G.ow=G.ow||{};const a=G.ow.ab=G.ow.ab||{best:0,runs:0,ms:{}};a.ms=a.ms||{};return a}
function abTh(fl){return AB_TH[Math.floor((fl-1)/10)%AB_TH.length]}
function abN(k){const r=abG().run;return r&&r.bl[k]||0}
function abR(fl,salt){let s=(abG().run.seed+fl*7919+salt*104729)%2147483647;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function abDoors(fl){if(fl%5==0)return["boss"];const R=abR(fl,1),pool=["fight","fight","elite","puz","chest","bless","event","rest"],out=[];
 while(out.length<3){let k=pool[Math.floor(R()*pool.length)];if(fl<=2&&k=="elite")k="fight";if(out.includes(k)&&k!="fight")continue;if(out.filter(x=>x=="fight").length>=2&&k=="fight")continue;out.push(k)}return out}
function abLoot(m,sd,wf,c){const L=abG().run.loot;L.m+=Math.round(m*(1+.3*abN("gold")));L.sd+=sd||0;L.wf=Math.round((L.wf+(wf||0)*(1+.5*abN("shard")))*100)/100;L.c+=c||0}
function abStart(){const a=abG();if(!duLead()){M="隊伍都倒下了，先回寶可夢中心";return draw()}a.run={fl:1,seed:Math.floor(Math.random()*1e9),bl:{},loot:{m:0,sd:0,wf:0,c:0,rl:0},st:"door"};a.runs=(a.runs||0)+1;save();go("abyss")}
function abHealTeam(k){for(const u of G.team||[]){const m=G.mons[u];if(m){try{m.hp=Math.min(mh(m),Math.round(m.hp+mh(m)*k))}catch(e){}}}}
// 一層結束 → 下一層
function abDone(ok,msg){const a=abG(),r=a.run;if(!r)return;if(ok){const fl=r.fl;abLoot(1500*fl,8*fl,0,0)}r.fl++;r.st="door";r.cur=null;r.ev=null;
 if(abN("heal"))abHealTeam(.25*abN("heal"));const done=r.fl-1;if(done>a.best)a.best=done;
 for(const k in AB_MS)if(done>=+k&&!a.ms[k]){a.ms[k]=1;const[t,ti]=AB_MS[k];G.ow.wt=(G.ow.wt||0)+t;G.ow.ti=G.ow.ti||{};G.ow.ti[ti]=1;try{gnQuest("🏅 深淵 "+k+" 層",`稱號「${ti}」・祈願卷 ×${t}`)}catch(e){}}
 save();try{if(msg)gnItem(msg)}catch(e){}go("abyss")}
function abEnd(win){const a=abG(),r=a.run;if(!r)return;const L=r.loot,k=win?1:.5;const m=Math.round(L.m*k),sd=Math.round(L.sd*k),wf=Math.round(L.wf*k*10)/10,c=Math.round(L.c*k);
 G.money+=m;if(G.ss)G.ss.sd+=sd;G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;try{if(c)addCandy(c)}catch(e){}
 a.last={fl:r.fl-1,m,sd,wf,c,rl:L.rl,win,t:Date.now()};a.run=null;save();go("abyss")}
// ---------- 房間 ----------
function abEnter(i){const a=abG(),r=a.run;if(!r||r.st!="door")return;const k=abDoors(r.fl)[i];r.cur=k;
 if(k=="fight"||k=="elite")return abFight(k=="elite");if(k=="boss")return abBoss();
 if(k=="puz"){const R=abR(r.fl,3),p=["beam","rings","push"][Math.floor(R()*3)],th=abTh(r.fl);try{ruPuz({id:"ab",ab:1,col:th[1],lv:Math.min(100,10+r.fl*2),n:th[0]},{p,n:th[0]+"・"+["光之迴廊","符文星盤","封印石室"][["beam","rings","push"].indexOf(p)]},Math.floor(R()*1e9))}catch(e){console.error(e);abDone(1)}return}
 if(k=="chest"){const lk=abN("luck"),fl=r.fl,m=6000*fl*(1+lk*.4),sd=30*fl,c=1+(lk?1:0);abLoot(m,sd,.1,c);let rl="";if(typeof bdRelic=="function"&&Math.random()<.35+lk*.15){try{bdRelic(null,fl>=20||Math.random()<.25?5:4);r.loot.rl++;rl="・🏺 遺珍 ×1"}catch(e){}}
  r.st="msg";r.ev={ic:"🎁",t:"深淵寶箱",d:`💰 $${Math.round(m*(1+.3*abN("gold"))).toLocaleString()}・✨ 星之砂 ${sd}・🍬 糖果 ×${c}・🌟 碎片 +${(.1*(1+.5*abN("shard"))).toFixed(2)}${rl}`};save();return draw()}
 if(k=="bless"){r.st="bless";const R=abR(r.fl,5),K=Object.keys(AB_BL),o=[];while(o.length<3){const x=K[Math.floor(R()*K.length)];if(!o.includes(x))o.push(x)}r.ev={opt:o};save();return draw()}
 if(k=="rest"){abHealTeam(1);abLoot(0,15*r.fl,0,0);r.st="msg";r.ev={ic:"⛲",t:"深淵泉水",d:"泉水的光滲進傷口，隊伍完全回復了。"};save();return draw()}
 if(k=="event"){const R=abR(r.fl,7),e=Math.floor(R()*4);r.st="ev";r.ev={e};save();return draw()}}
function abEv(c){const a=abG(),r=a.run,e=r.ev.e,lk=abN("luck");let d="";
 if(e==0){if(c){const cost=20000*r.fl;if(G.money<cost){try{gnWarn("金錢不足")}catch(x){}return}G.money-=cost;const K=Object.keys(AB_BL),k=K[Math.floor(Math.random()*K.length)];r.bl[k]=(r.bl[k]||0)+1;d=`商人遞給你一枚刻著符文的石頭：${AB_BL[k][0]} ${AB_BL[k][1]}`}else d="商人聳聳肩，消失在黑暗裡。"}
 else if(e==1){if(c){if(Math.random()<.55+lk*.1){r.loot.m=Math.round(r.loot.m*1.6);r.loot.sd=Math.round(r.loot.sd*1.6);d="祭壇亮起金光：目前戰利品 ×1.6！"}else{r.loot.m=Math.round(r.loot.m*.7);r.loot.sd=Math.round(r.loot.sd*.7);d="祭壇吞掉了一部分戰利品……（×0.7）"}}else d="你沒有碰那座祭壇。"}
 else if(e==2){abLoot(3000*r.fl,0,0,2);d="一隻迷路的寶可夢跟著你走了一段，留下 🍬 糖果 ×2 才離開。"}
 else{if(c){const K=Object.keys(r.bl);if(K.length){const k=K[Math.floor(Math.random()*K.length)];r.bl[k]--;if(!r.bl[k])delete r.bl[k];const K2=Object.keys(AB_BL);for(let i=0;i<2;i++){const x=K2[Math.floor(Math.random()*K2.length)];r.bl[x]=(r.bl[x]||0)+1}d="舊的祝福碎裂，化成兩道新的光。"}else d="你身上沒有可以獻出的祝福。"}else d="你繞過了那面鏡子。"}
 r.st="msg";r.ev={ic:"❓",t:"深淵事件",d};save();draw()}
function abBless(k){const r=abG().run;r.bl[k]=(r.bl[k]||0)+1;abDone(1,AB_BL[k][0]+" 獲得「"+AB_BL[k][1]+"」")}
// 戰鬥：3D 競技場
function abFight(elite){const r=abG().run,m=duLead();if(!m){M="隊伍都倒下了";return draw()}const goal=elite?Math.min(14,4+Math.floor(r.fl/4)):Math.min(30,10+Math.floor(r.fl*.8)),th=abTh(r.fl);
 go("a3");try{if(!A3)A3={ph:"menu",mode:"c",sel:null,k:{},run:null};a3Build();AB_F=1;a3Start("c",m);AB_F=0;const R=A3.run;R.ab={goal,elite};R.guards=[];a3Ban(`🕳️ ${th[0]}・第 ${r.fl} 層：擊倒 ${goal} 隻${elite?"精英":"魔物"}`,3.2);draw()}catch(e){AB_F=0;console.error(e);go("abyss")}}
let AB_F=0;
{const _a=a3Start;a3Start=function(){const x=_a.apply(this,arguments);try{if(AB_F&&A3.run){const R=A3.run;R.atk*=1+.15*abN("atk")+.08*abN("crit");const h=1+.2*abN("hp");R.p.mx=Math.round(R.p.mx*h);R.p.hp=R.p.mx}}catch(e){}return x}}
{const _k=a3Kill;a3Kill=function(e){const r=A3&&A3.run;const x=_k.apply(this,arguments);try{if(r&&r.ab&&!r.over){if(r.ab.elite&&!e.boss)e.hp=0;if(r.kills>=r.ab.goal){r.guards=[];a3End("win")}else if(r.kills%5==0)a3Ban(`剩下 ${r.ab.goal-r.kills} 隻`,1.4)}}catch(_){}return x}}
{const _e=a3End;a3End=function(res){const r=A3&&A3.run,ab=r&&r.ab;if(ab&&res=="win")r.guards=[];const x=_e.apply(this,arguments);if(ab&&!ab.fin){ab.fin=1;const won=res=="win";
 setTimeout(()=>{try{document.querySelectorAll('.a3orb').forEach(e=>e.remove());if(A3.run)A3.run.orbPick=0;a3Over(`<div class=card style="text-align:center"><h3 style="margin:4px 0">${won?"🕳️ 本層攻略完成":"💀 在深淵中倒下"}</h3>${won?"":"戰利品只能帶回一半"}</div><button class=a3c onclick="a3Menu();${won?"abDone(1,'⚔️ 第 '+(abG().run.fl)+' 層攻略完成')":"abEnd(0)"}"><span class=a3i>🕳️</span><span><b>${won?"繼續往下":"離開深淵"}</b></span></button>`)}catch(e){won?abDone(1):abEnd(0)}},1400)}return x}}
// 謎題：沿用遺跡的解謎畫面
{const _p=ruPzEnd;ruPzEnd=function(ok){const P=PZ;if(P&&P.r&&P.r.ab){const d=document.getElementById("pzOv");if(d)d.remove();removeEventListener("resize",P.fit);PZ=null;if(ok)abLoot(4000*abG().run.fl,20*abG().run.fl,.05,0);abDone(ok,ok?"🧩 機關解開了":"🧩 放棄了這道機關（沒有獎勵）");return}return _p.apply(this,arguments)}}
// 守門魔王：魔王對決
function abBoss(){const r=abG().run,i=Math.floor(r.fl/5-1),id=AB_BOSS[i%AB_BOSS.length],th=abTh(r.fl),L=Math.min(LM,Math.max(r.fl*3+10,topL()+Math.floor(r.fl/2)));
 duelStart({d:{id,L,rw:Math.min(3.4,1.6+r.fl*.04),th:th[2],key:"ab_"+r.fl,tier:"深淵守門者"},ab:r.fl})}
{const _h=duHitB;duHitB=function(d,t,big,ult){try{if(DU&&DU.o&&DU.o.ab)d*=1+.15*abN("atk")+.08*abN("crit")}catch(e){}return _h.call(this,d,t,big,ult)}}
setInterval(()=>{try{if(typeof DU!="undefined"&&DU&&DU.o&&DU.o.ab&&DU.p&&!DU._ab){DU._ab=1;const h=1+.2*abN("hp");DU.p.max=Math.round(DU.p.max*h);DU.p.hp=DU.p.max;DU.p.rev+=abN("rev");if(abN("crit"))DU.p.pcr=(DU.p.pcr||0)+abN("crit")*2}}catch(e){}},250);
{const _d=duEnd;duEnd=function(won,retreat){const ab=DU&&DU.o&&DU.o.ab;let w0=null;if(ab){try{const dg=duG();w0=dg.wins;dg.wins=99}catch(e){}}const x=_d.apply(this,arguments);if(!ab)return x;try{if(w0!=null)duG().wins=w0}catch(e){}
 try{const r=abG().run,lines=[];if(won&&r){const fl=r.fl;abLoot(12000*fl,60*fl,.3,2);if(typeof bdRelic=="function"){try{bdRelic(null,fl>=15?5:4);r.loot.rl++}catch(e){}}lines.push(`🕳️ 守門魔王倒下了：戰利品增加（💰・✨・🌟 碎片 +0.3・🍬 ×2・🏺 遺珍）`);save()}
  const ov=DU&&DU.root.querySelector(".duRes");if(ov){ov.innerHTML=ov.innerHTML.replace("今日 5 場獎勵已領完（仍可練習）","");const d=document.createElement("div");d.style.cssText="font-size:14px;line-height:1.7;color:#ffe9a8";d.innerHTML=lines.join("<br>")||"戰利品只能帶回一半……";ov.insertBefore(d,ov.lastElementChild);const bx=ov.lastElementChild;
   bx.innerHTML=`<button id=abBk>${won?"🕳️ 繼續往下":"離開深淵"}</button>`;bx.querySelector("#abBk").onclick=()=>{const rt=document.getElementById("duRoot");if(rt)rt.remove();DU=null;won?abDone(0,"👑 第 "+r.fl+" 層守門魔王擊破"):abEnd(0)}}}catch(e){console.error(e)}return x}}
// ---------- 介面 ----------
function abCss(){if(document.getElementById("abCss"))return;const s=document.createElement("style");s.id="abCss";s.textContent=`
.abW{--c:#7ad0ff;min-height:80vh;margin:-8px;padding:14px 14px 30px;color:#eee6ff;font-family:'Noto Serif TC',serif;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--c) 22%,transparent),transparent 60%),radial-gradient(ellipse at 50% 120%,#000,transparent 70%),linear-gradient(#06060f,var(--bg,#0a0a1a) 40%,#020206);position:relative;overflow:hidden}
.abW:before{content:"";position:absolute;inset:0;background:repeating-radial-gradient(circle at 50% -10%,transparent 0 38px,color-mix(in srgb,var(--c) 7%,transparent) 39px 40px);pointer-events:none;animation:abSpin 60s linear infinite}
@keyframes abSpin{to{transform:rotate(360deg) scale(1.4)}}@keyframes abFl{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}@keyframes abIn{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
.abH{position:relative;display:flex;align-items:center;gap:12px}.abK{font-size:38px;filter:drop-shadow(0 0 12px var(--c));animation:abFl 3s ease-in-out infinite}
.abNm{font-size:22px;font-weight:900;letter-spacing:4px;color:#fff;text-shadow:0 0 14px var(--c)}.abSub{font-size:12.5px;color:#bfb6d8}
.abDepth{position:relative;margin:14px 0 8px;display:flex;align-items:flex-end;gap:10px}.abDepth b{font-size:44px;line-height:1;color:var(--c);text-shadow:0 0 20px var(--c)}.abDepth span{font-size:13px;color:#cfc6e8}
.abBar{position:relative;height:6px;border-radius:3px;background:#ffffff14;overflow:hidden;margin-bottom:12px}.abBar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(90deg,transparent,var(--c));border-radius:3px}
.abDoors{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:10px 0}
.abDoor{position:relative;padding:18px 12px 14px;border-radius:70px 70px 12px 12px;text-align:center;cursor:pointer;background:linear-gradient(#ffffff10,#00000060);border:1.5px solid color-mix(in srgb,var(--c) 70%,#fff 0%);box-shadow:inset 0 0 30px color-mix(in srgb,var(--c) 25%,transparent),0 6px 20px #000a;animation:abIn .5s both;transition:transform .15s,box-shadow .15s}
.abDoor:hover{transform:translateY(-3px);box-shadow:inset 0 0 40px color-mix(in srgb,var(--c) 45%,transparent),0 0 24px color-mix(in srgb,var(--c) 50%,transparent)}
.abDoor .ic{font-size:40px;filter:drop-shadow(0 0 10px var(--c))}.abDoor b{display:block;font-size:17px;margin:6px 0 2px}.abDoor small{color:#bfb6d8;font-size:12px}
.abDoor.boss{grid-column:1/-1;border-radius:90px 90px 14px 14px;--c:#ff5a6a;padding:26px}.abDoor.boss .ic{font-size:56px}
.abChips{position:relative;display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.abChip{padding:3px 10px;border-radius:12px;background:#ffffff12;border:1px solid #ffffff22;font-size:12.5px}
.abLoot{position:relative;padding:10px 12px;border-radius:10px;background:#00000055;border:1px solid #ffffff18;font-size:13px;line-height:1.7}
.abBtns{position:relative;display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.abBtns button{padding:9px 18px;border-radius:20px;border:1px solid var(--c);background:#ffffff10;color:#fff;font:700 14px 'Noto Serif TC',serif}
.abBtns button.go{background:linear-gradient(color-mix(in srgb,var(--c) 70%,#000),color-mix(in srgb,var(--c) 30%,#000))}
.abCard{position:relative;margin:16px auto;max-width:520px;padding:18px;border-radius:14px;text-align:center;background:#0c0a1ccc;border:1px solid var(--c);box-shadow:0 0 30px color-mix(in srgb,var(--c) 30%,transparent);animation:abIn .4s both}
.abCard .big{font-size:46px}.abCard h3{margin:6px 0;font-size:19px}.abOpt{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:10px}
.abOpt div{padding:14px 10px;border-radius:12px;background:#ffffff0e;border:1px solid #ffffff30;cursor:pointer}.abOpt div:hover{border-color:var(--c);background:#ffffff18}.abOpt b{display:block;margin:4px 0}.abOpt small{color:#cfc6e8}
.abMs{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.abMs span{padding:3px 9px;border-radius:10px;font-size:12px;border:1px solid #ffffff30;color:#aaa}.abMs span.on{color:#ffe6a0;border-color:#ffd25a;background:#ffd25a1a}`;document.head.appendChild(s)}
function abyssUi(){abCss();const a=abG(),r=a.run;
 if(!r){const L=a.last;return`<div class=abW style="--c:#9a8aff"><div class=abH><div class=abK>🕳️</div><div><div class=abNm>無盡深淵遠征</div><div class=abSub>往下，再往下。每一層都是選擇：戰鬥、機關、寶箱、祝福……每 5 層有守門魔王。</div></div></div>
  ${L?`<div class=abCard style="--c:${L.win?"#ffd25a":"#ff6a7a"}"><div class=big>${L.win?"🏆":"💀"}</div><h3>${L.win?"帶著戰利品回到地面":"在深淵中倒下"}</h3><div>抵達第 ${L.fl} 層${L.win?"":"・戰利品只帶回一半"}</div><div style="margin-top:6px;color:#ffe6a0">💰 $${L.m.toLocaleString()}・✨ 星之砂 ${L.sd}・🌟 碎片 +${L.wf}・🍬 ×${L.c}${L.rl?`・🏺 遺珍 ×${L.rl}`:""}</div></div>`:""}
  <div class=abLoot>最深紀錄：<b style="color:#ffe6a0">第 ${a.best||0} 層</b>・遠征次數 ${a.runs||0}<div class=abMs>${Object.entries(AB_MS).map(([k,v])=>`<span class="${a.ms[k]?"on":""}">${k} 層：🎫×${v[0]}・「${v[1]}」${a.ms[k]?" ✓":""}</span>`).join("")}</div></div>
  <div class=abLoot style="margin-top:10px;font-size:12.5px;color:#cfc6e8">・戰鬥房間在 3D 競技場進行，越深需要擊倒的數量越多。<br>・謎題沿用古代遺跡的機關；放棄不會失敗，只是沒有獎勵。<br>・祝福可以疊加，只在這次遠征有效。<br>・隨時可以撤退並拿走全部戰利品；被擊敗只能帶回一半。</div>
  <div class=abBtns><button class=go onclick="abStart()">🕳️ 開始遠征</button><button onclick="go('world')">回到大世界</button></div></div>`}
 const th=abTh(r.fl),Lt=r.loot,chips=Object.entries(r.bl).map(([k,n])=>`<span class=abChip title="${AB_BL[k][2]}">${AB_BL[k][0]} ${AB_BL[k][1]}${n>1?" ×"+n:""}</span>`).join("")||`<span class=abChip style="opacity:.6">尚無祝福</span>`;
 let body="";
 if(r.st=="door"){const D=abDoors(r.fl);body=`<div class=abDoors>${D.map((k,i)=>k=="boss"?`<div class="abDoor boss" onclick="abEnter(0)"><div class=ic>👑</div><b>守門魔王</b><small>${N[AB_BOSS[Math.floor(r.fl/5-1)%AB_BOSS.length]-1]}・魔王對決</small></div>`:`<div class=abDoor style="animation-delay:${i*.08}s" onclick="abEnter(${i})"><div class=ic>${AB_ROOM[k][0]}</div><b>${AB_ROOM[k][1]}</b><small>${AB_ROOM[k][2]}</small></div>`).join("")}</div>`}
 else if(r.st=="bless"){body=`<div class=abCard><div class=big>✨</div><h3>選擇一道祝福</h3><div class=abOpt>${r.ev.opt.map(k=>`<div onclick="abBless('${k}')"><div style="font-size:30px">${AB_BL[k][0]}</div><b>${AB_BL[k][1]}</b><small>${AB_BL[k][2]}</small></div>`).join("")}</div></div>`}
 else if(r.st=="ev"){const E=[["🧙","深淵商人",`「一枚祝福，只要 $${(20000*r.fl).toLocaleString()}。」`,"買下","不用了"],["🗿","賭徒的祭壇","把手放上去，戰利品可能翻倍，也可能被吞掉。","把手放上去","離開"],["🐾","迷途的寶可夢","黑暗中有一雙發亮的眼睛，正怯生生地看著你。","陪牠走一段",null],["🪞","碎裂的鏡子","鏡子說：「獻出一道祝福，我還你兩道。」","獻出","繞過"]][r.ev.e];
  body=`<div class=abCard><div class=big>${E[0]}</div><h3>${E[1]}</h3><div>${E[2]}</div><div class=abBtns style="justify-content:center"><button class=go onclick="abEv(1)">${E[3]}</button>${E[4]?`<button onclick="abEv(0)">${E[4]}</button>`:""}</div></div>`}
 else if(r.st=="msg"){body=`<div class=abCard><div class=big>${r.ev.ic}</div><h3>${r.ev.t}</h3><div>${r.ev.d}</div><div class=abBtns style="justify-content:center"><button class=go onclick="abDone(0)">繼續往下</button></div></div>`}
 const nb=5-((r.fl-1)%5);
 return`<div class=abW style="--c:${th[1]};--bg:${th[3]}"><div class=abH><div class=abK>🕳️</div><div><div class=abNm>${th[0]}</div><div class=abSub>無盡深淵遠征・最深紀錄 ${a.best||0} 層</div></div></div>
  <div class=abDepth><b>B${r.fl}</b><span>${r.fl%5==0?"⚠️ 守門魔王":"距離守門魔王還有 "+nb+" 層"}</span></div><div class=abBar><i style="width:${((r.fl-1)%5+1)/5*100}%"></i></div>
  ${body}<div class=abChips>${chips}</div>
  <div class=abLoot>目前戰利品：💰 $${Lt.m.toLocaleString()}・✨ 星之砂 ${Lt.sd}・🌟 碎片 +${Lt.wf}・🍬 ×${Lt.c}${Lt.rl?`・🏺 遺珍 ×${Lt.rl}（已放進夥伴之書）`:""}</div>
  ${r.st=="door"?`<div class=abBtns><button onclick="if(confirm('帶著全部戰利品撤退？'))abEnd(1)">🏳️ 帶著戰利品撤退</button><button onclick="go('world')">暫時離開（保留進度）</button></div>`:""}</div>`}
