// ===== 競技場 PokéBorne 系統骨架：開場地區寶珠三選一（整場被動）、Boss 登場卡、天氣。精緻 3D 動畫等 Blender（docs/BLENDER_TODO.md） =====
const A3ORB=[
 {k:"kanto",rg:"關都",n:"暴風",ic:"🌪️",c:"#3fae5a",d:"閃避時捲起旋風：周圍敵人受到攻擊力 60% 傷害並被擊退"},
 {k:"johto",rg:"城都",n:"聖火",ic:"🔥",c:"#e0603a",d:"每擊倒一個敵人回復 3% 最大 HP"},
 {k:"hoenn",rg:"豐緣",n:"原始之力",ic:"🪨",c:"#c88a3a",d:"對守護者與傳說的傷害 +25%"},
 {k:"sinnoh",rg:"神奧",n:"時光咆哮",ic:"⏳",c:"#5a6ad8",d:"所有技能冷卻時間 -20%"},
 {k:"unova",rg:"合眾",n:"雷擊連鎖",ic:"⚡",c:"#e8c83a",d:"每第 5 次命中，閃電連鎖附近 3 個敵人"},
 {k:"kalos",rg:"卡洛斯",n:"妖精之鏡",ic:"🪞",c:"#e888c8",d:"格擋判定時間加長 60%，反擊傷害 ×1.5"},
 {k:"alola",rg:"阿羅拉",n:"Z 力量",ic:"💠",c:"#38b8d8",d:"終極技能量累積速度 +40%"},
 {k:"galar",rg:"伽勒爾",n:"極巨之心",ic:"🔴",c:"#d83a5a",d:"HP 低於 30% 時，傷害 +35%"}];
const A3WX=[{k:"clear",n:"晴朗",ic:"☀️"},{k:"rain",n:"大雨",ic:"🌧️",d:"水系招式 +15%"},{k:"snow",n:"暴風雪",ic:"🌨️",d:"冰系招式 +15%"},{k:"sand",n:"沙暴",ic:"🌪️",d:"岩石／地面系招式 +15%"},{k:"night",n:"妖月",ic:"🌙",d:"幽靈／惡系招式 +15%"}];
const a3Has=k=>A3&&A3.run&&A3.run.orbs&&A3.run.orbs.includes(k);
// ---------- 開場：寶珠三選一 ----------
{const _s=a3Start;a3Start=function(mode,m){_s.apply(this,arguments);const r=A3.run;if(!r)return;r.orbs=[];r.wx=A3WX[Math.floor(Math.random()*A3WX.length)];r.hits=0;setTimeout(()=>a3OrbPick(),350)}}
function a3OrbPick(){const r=A3.run;if(!r||r.over||!A3.root)return;r.cardT=9999;const pool=A3ORB.filter(o=>!r.orbs.includes(o.k)).sort(()=>Math.random()-.5).slice(0,3);
 const ov=document.createElement("div");ov.className="a3orb";ov.style.cssText="position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(6,8,20,.78);color:#fff;font-family:serif;gap:10px;padding:10px";
 ov.innerHTML=`<div style="font-size:22px;letter-spacing:2px;text-shadow:0 2px 0 #000">✦ 選擇起始寶珠 ✦</div><div style="font-size:12px;opacity:.8">一場只能帶一顆；守護者倒下後可再選一顆</div><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">`+pool.map((o,i)=>`<div data-i=${i} style="width:min(27vw,150px);cursor:pointer;border-radius:12px;border:3px solid ${o.c};background:linear-gradient(170deg,#2a2f44,#14182a);box-shadow:0 6px 18px #000a;overflow:hidden;transform:translateY(20px);opacity:0;animation:a3oi .4s ${i*.1}s forwards"><div style="background:${o.c};color:#111;font-weight:bold;font-size:12px;padding:3px 8px;text-align:left">● ${o.rg}</div><div style="height:min(18vw,80px);display:flex;align-items:center;justify-content:center;font-size:min(10vw,44px);background:radial-gradient(circle,${o.c}55,transparent 70%)">${o.ic}</div><div style="padding:6px 8px 10px"><div style="font-weight:bold;font-size:15px">${o.n}</div><div style="font-size:11px;line-height:1.4;opacity:.9;margin-top:3px;font-family:sans-serif">${o.d}</div></div></div>`).join("")+`</div>`;
 if(!document.getElementById("a3oiK")){const st=document.createElement("style");st.id="a3oiK";st.textContent="@keyframes a3oi{to{transform:none;opacity:1}}@keyframes a3bc{0%{transform:scale(.6) rotate(-6deg);opacity:0}15%{transform:scale(1.05) rotate(1deg);opacity:1}25%{transform:scale(1) rotate(0)}85%{opacity:1}100%{transform:scale(.95);opacity:0}}";document.head.appendChild(st)}
 ov.querySelectorAll("[data-i]").forEach(el=>el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();const o=pool[+el.dataset.i];r.orbs.push(o.k);ov.remove();r.cardT=0;try{a3Ban(`${o.ic} 寶珠「${o.n}」生效！　天氣：${r.wx.ic}${r.wx.n}`,2.6)}catch(x){}}));A3.root.appendChild(ov)}
// 守護者倒下 → 再選一顆
{const _bd=a3BossDown;a3BossDown=function(){const r=_bd.apply(this,arguments);try{if(A3.run&&!A3.run.over&&A3.run.orbs.length<A3ORB.length)setTimeout(a3OrbPick,1200)}catch(e){}return r}}
// ---------- Boss 登場卡 ----------
const A3MECH={0:["蠻力衝撞","衝刺時無法被打斷"],1:["灼熱領域","腳下會留下燃燒地面"],2:["潮汐壁","受到攻擊時有機會產生水盾"],3:["寄生種子","每秒吸取附近的 HP"],4:["電磁場","被擊中會短暫麻痺"],5:["冰鏡","她會讀你的連段：在最後一刻格擋她的蓄力斬"],6:["連擊架勢","連續攻擊第 3 下必定暴擊"],7:["劇毒霧","霧中持續扣血"],8:["地裂","震地後周圍會隆起"],9:["俯衝","從空中急速衝下"],10:["精神干擾","會反轉你的移動方向"],11:["蟲群","會召喚小怪"],12:["岩石盔甲","前方的攻擊傷害減半"],13:["幽影","短時間隱形"],14:["龍之怒","HP 半血後狂暴"],15:["暗襲","從背後攻擊傷害加倍"],16:["鋼鐵之軀","需要連續命中才能擊破護甲"],17:["魅惑","降低你的攻擊力"]};
{const _st=a3Step;a3Step=function(dt){const r=A3&&A3.run;if(r&&r.boss&&r.boss!==r.bcard&&!r.over){r.bcard=r.boss;a3BossCard(r.boss)}if(r&&r.cardT>0){r.cardT-=dt;return}return _st.call(this,dt)}}
function a3BossCard(e){const r=A3.run;if(!A3.root)return;r.cardT=2.8;const t=e.types||ty(e.id),mech=t.map(x=>A3MECH[x]).filter(Boolean).slice(0,2),lv=Math.round((r.L||50)+(e.rift?40:15)),u=typeof pxURL=="function"?pxURL(e.id,0,0):null,col=TC[t[0]]||"#88a";
 const c=document.createElement("div");c.style.cssText="position:absolute;left:50%;top:50%;z-index:41;width:min(78vw,320px);margin-left:calc(min(78vw,320px)/-2);margin-top:-210px;pointer-events:none;animation:a3bc 2.8s forwards";
 c.innerHTML=`<div style="border-radius:16px;padding:8px;background:linear-gradient(160deg,#f4f6ff,#c8d0e8);box-shadow:0 10px 30px #000c,0 0 0 3px ${col};font-family:serif;color:#223">
  <div style="position:relative;height:200px;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 40%,${col}aa,#1a1a3a 75%)">${u?`<img src="${u}" style="position:absolute;inset:10px;width:calc(100% - 20px);height:calc(100% - 20px);object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 6px 4px #000a)">`:""}
   <div style="position:absolute;left:8px;top:8px;background:#1a1f3a;color:#fff;border-radius:8px;padding:4px 8px;font-size:12px;line-height:1.1;text-align:center;border:2px solid ${col}">RANK<br><b style="font-size:18px">${e.rift?"Ⅳ":"Ⅲ"}</b></div>
   <div style="position:absolute;right:8px;top:6px;color:#fff;font-size:34px;font-weight:900;text-shadow:0 3px 0 #000,0 0 10px ${col}">Lv${lv}</div></div>
  <div style="margin:-18px 10px 0;position:relative;background:linear-gradient(90deg,${col},#2a2f5a);color:#fff;border-radius:10px;padding:6px 12px;font-size:22px;font-weight:900;letter-spacing:1px;text-shadow:0 2px 0 #000;box-shadow:0 4px 0 #0005">${e.rift?"傳說・":""}${N[e.id-1]}</div>
  <div style="text-align:right;font-size:11px;letter-spacing:2px;margin:4px 6px">${t.map(x=>TCN[x]).join(" ✦ ")} ✦ ${e.rift?"LEGEND":"MINI-BOSS"}</div>
  ${mech.map(([a,b],i)=>`<div style="display:flex;gap:6px;align-items:flex-start;margin:4px 4px;font-size:12px;font-family:sans-serif"><span style="color:${i?"#5a6ad8":"#c83a5a"}">${i?"◐":"⬢"}</span><span><b style="font-family:serif;letter-spacing:1px">${a.toUpperCase?a:a}</b>　${b}</span></div>`).join("")}</div>`;
 A3.root.appendChild(c);setTimeout(()=>c.remove(),2900)}
// ---------- 寶珠效果 ----------
{const _h=a3Hit;a3Hit=function(e,d,t,o){const r=A3&&A3.run;if(r&&r.orbs&&e){let m=1;if(a3Has("hoenn")&&(e.boss||e.role=="B"))m*=1.25;if(a3Has("galar")&&r.p&&r.p.hp<r.p.mx*.3)m*=1.35;const W=r.wx&&r.wx.k;if((W=="rain"&&t==2)||(W=="snow"&&t==5)||(W=="sand"&&(t==12||t==8))||(W=="night"&&(t==13||t==15)))m*=1.15;d*=m}
  const was=e&&!e.dead;const res=_h.call(this,e,d,t,o);try{if(r&&r.orbs){if(was&&e.dead&&a3Has("johto"))r.p.hp=Math.min(r.p.mx,r.p.hp+r.p.mx*.03);if(a3Has("unova")&&!(o&&o.chain)){r.hits=(r.hits||0)+1;if(r.hits%5==0){const N2=r.E.filter(x=>!x.dead&&x!==e&&Math.hypot(x.x-e.x,x.z-e.z)<7).slice(0,3);for(const x of N2){_h.call(this,x,d*.6,4,{chain:1});a3Part(x.x,x.y+1,x.z,10,"#ffe83a",5,.3,0)}}}}}catch(x){}return res}}
{const _c=a3Cool;a3Cool=function(s){return _c.call(this,s)*(a3Has("sinnoh")?.8:1)}}
{const _st=a3Step;a3Step=function(dt){const r=A3&&A3.run;const u0=r?r.ult:0,dash0=r&&r.p?r.p.dash:0;const res=_st.call(this,dt);try{if(r&&r.orbs){if(a3Has("alola")&&r.ult>u0&&r.ult<100)r.ult=Math.min(100,u0+(r.ult-u0)*1.4);
  if(a3Has("kanto")&&r.p&&r.p.dash>0&&!(dash0>0)){for(const e of r.E)if(!e.dead&&Math.hypot(e.x-r.p.x,e.z-r.p.z)<4.5){a3Hit(e,(r.a*.6+10)*r.atk,9,{});const k=Math.hypot(e.x-r.p.x,e.z-r.p.z)||1;e.x+=(e.x-r.p.x)/k*1.6;e.z+=(e.z-r.p.z)/k*1.6}a3Part(r.p.x,r.p.y+.6,r.p.z,22,"#cfffd8",7,.45,0)}}}catch(x){}return res}}
{const _pa=a3Parry;a3Parry=function(){_pa.apply(this,arguments);try{const p=A3.run.p;if(a3Has("kalos")&&p.parry>0)p.parry*=1.6}catch(e){}}}
{const _hu=a3Hurt;a3Hurt=function(d,t,from){const r=A3.run,p=r&&r.p;if(p&&p.parry>0&&a3Has("kalos")){const E0=r.E.map(e=>e.hp);const res=_hu.apply(this,arguments);r.E.forEach((e,i)=>{if(e.hp<E0[i]){const lost=E0[i]-e.hp;e.hp=Math.max(0,e.hp-lost*.5)}});return res}return _hu.apply(this,arguments)}}
// ---------- 天氣繪製＋HUD ----------
{const _H=a3HUD;a3HUD=function(c,r,W,Hh,u,Z){try{const k=r.wx&&r.wx.k;if(k&&k!="clear"){c.save();const t=performance.now()/1000;if(k=="rain"){c.strokeStyle="rgba(170,200,255,.45)";c.lineWidth=1.2*u;c.beginPath();for(let i=0;i<70;i++){const x=((i*97+t*420)%(W+60))-30,y=((i*53+t*900)%(Hh+40))-20;c.moveTo(x,y);c.lineTo(x-5*u,y+16*u)}c.stroke();c.fillStyle="rgba(20,30,60,.15)";c.fillRect(0,0,W,Hh)}
   else if(k=="snow"){c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<60;i++){const x=((i*83+Math.sin(t+i)*30+t*30)%W+W)%W,y=((i*61+t*60)%(Hh+10));c.fillRect(x,y,2.5*u,2.5*u)}}
   else if(k=="sand"){c.fillStyle="rgba(210,170,100,.18)";c.fillRect(0,0,W,Hh);c.fillStyle="rgba(230,190,120,.6)";for(let i=0;i<60;i++){const x=((i*71+t*500)%(W+40))-20,y=(i*37)%Hh;c.fillRect(x,y,6*u,1.5*u)}}
   else if(k=="night"){c.fillStyle="rgba(40,10,60,.22)";c.fillRect(0,0,W,Hh)}c.restore()}}catch(e){}
  _H.apply(this,arguments);try{c.save();c.font="bold "+9*u+"px sans-serif";c.textAlign="left";c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=3*u;const ob=(r.orbs||[]).map(k=>A3ORB.find(o=>o.k==k).ic).join("");const tx=`${r.wx?r.wx.ic+r.wx.n:""} ${ob?"寶珠 "+ob:""}`;c.strokeText(tx,8*u,Hh-92*u);c.fillText(tx,8*u,Hh-92*u);c.restore()}catch(e){}}}
