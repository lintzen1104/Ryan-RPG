// ===== v215 活生生的世界：野生寶可夢生態行為＋NPC 作息（規範 13.1／13.2）=====
// 野生寶可夢 w.eco：每隻依主屬性有性格（膽小 shy／好奇 cur／好鬥 agg／沉穩 calm）、晝行或夜行（幽靈／惡／超能夜行），
// 行為：閒晃、發呆、進食（草地上低頭啃）、睡覺（夜晚／雨雪天休息，身體縮低、💤）、逃跑（玩家跑過來或靠太近）、好奇靠近（停在 2.4 格外看你）、
// 好鬥衝撞（5 格內直接衝過來＝開戰）、回巢（沉穩型離家太遠會走回去）、群體（生成時 28% 帶 1–2 隻同種跟隨首領）。
// 天氣：雨＝水電活躍（速度 ×1.3）、其他更常找地方休息；雪＝冰活躍；沙塵＝地面岩石；霧＝幽靈。睡著的寶可夢慢慢走近不會醒，用跑的會吵醒。
// 3D 姿態：A.body 在 wdStep 後加工（進食點頭、睡覺壓低側躺、受驚跳一下）；名牌旁顯示狀態圖示。
// NPC（路人 PSB）：夜裡回家（隱藏，早上再出來）、雨天一半的人待在屋裡、對話依時段／天氣換。不新增存檔欄位。
const ECO_SHY=[11,17,9],ECO_CUR=[4,2,10],ECO_AGG=[14,15,6,1],ECO_NOC=[13,15,10];
const ECO_IC={sleep:"💤",eat:"🍃",flee:"💦",cur:"❓",agg:"💢",wake:"❗"};
function ecoTy(id){try{return ty(id)}catch(e){return[0]}}
function ecoInit(w){if(w.eco)return w.eco;const t=ecoTy(w.f.id),p=t[0],h=((w.f.id*2654435761)>>>0)/4294967296;
 const tp=ECO_AGG.includes(p)&&h<.6?"agg":ECO_SHY.includes(p)||(p==0&&h<.5)?"shy":ECO_CUR.includes(p)||p==0?"cur":"calm";
 return w.eco={tp,noc:t.some(x=>ECO_NOC.includes(x)),st:"idle",tm:.5+Math.random()*2,hx:w.x,hy:w.y,ty:t,cd:0,sp:.9}}
function ecoWxMul(e){const k=typeof WX!="undefined"?WX.k:0,T=e.ty;if((k==2||k==3)&&(T.includes(2)||T.includes(4)))return 1.3;if(k==4&&T.includes(5))return 1.3;if(k==6&&(T.includes(8)||T.includes(12)))return 1.3;if(k==5&&T.includes(13))return 1.25;return 1}
function ecoRest(e){const k=typeof WX!="undefined"?WX.k:0,night=(OW.dk||0)>.3,T=e.ty;let p=0;if(night&&!e.noc)p+=.55;if(!night&&e.noc)p+=.25;
 if((k==2||k==3)&&!T.includes(2)&&!T.includes(4)&&!T.includes(3))p+=.35;if(k==4&&!T.includes(5))p+=.25;if(k==6&&!T.includes(8)&&!T.includes(12))p+=.2;return Math.min(.85,p)}
function ecoGrass(x,y){try{const t=owT(Math.floor(x),Math.floor(y));return t===0||t===1||t===5||t===6}catch(e){return false}}
function ecoPick(w,e){const r=Math.random(),rest=ecoRest(e);
 if(r<rest){e.st="sleep";e.tm=10+Math.random()*16;w.vx=w.vy=0;return}
 const q=Math.random();if(q<.22&&ecoGrass(w.x,w.y)){e.st="eat";e.tm=3+Math.random()*4;w.vx=w.vy=0;return}
 if(q<.5){e.st="idle";e.tm=1.5+Math.random()*3;w.vx=w.vy=0;return}
 let a=Math.random()*6.283;if(e.tp=="calm"&&Math.hypot(w.x-e.hx,w.y-e.hy)>4)a=Math.atan2(e.hy-w.y,e.hx-w.x)+(Math.random()-.5)*.6;
 const s=e.sp*ecoWxMul(e);e.st="wander";e.tm=1.5+Math.random()*2.5;w.vx=Math.cos(a)*s;w.vy=Math.sin(a)*s}
function ecoPlayerRun(){try{return!!(typeof CAM!="undefined"&&CAM.run&&OW.j)||(G.ow.m&&OW.j)}catch(e){return false}}
function ecoStep(dt){if(S!="world"||typeof OW=="undefined"||!OW.W)return;const run=ecoPlayerRun();
 for(const w of OW.W){if(!w.f||w.king||(w.f.sh&&!w.eco)||w.isl)continue;if(w.f.sh)continue;let deep=false;try{deep=owT(Math.floor(w.x),Math.floor(w.y))==3}catch(e){}if(deep)continue;
  const e=ecoInit(w);w.t=1e9;e.tm-=dt;e.cd=Math.max(0,e.cd-dt);const dx=OW.px-w.x,dy=OW.py-w.y,d=Math.hypot(dx,dy);
  // 群體：跟著首領
  if(e.ldr){if(!OW.W.includes(e.ldr)){e.ldr=null}else if(e.st!="sleep"&&e.st!="flee"){const L=e.ldr,le=L.eco||{};if(le.st=="sleep"&&e.st!="sleep"){e.st="sleep";e.tm=le.tm+Math.random()*2;w.vx=w.vy=0}else if(le.st=="flee"&&e.st!="flee"){e.st="flee";e.tm=le.tm}else{const tx=L.x+e.ox,ty2=L.y+e.oy,gx=tx-w.x,gy=ty2-w.y,gl=Math.hypot(gx,gy);if(gl>.6){const s=Math.min(1.6,gl*.9)*ecoWxMul(e);w.vx=gx/gl*s;w.vy=gy/gl*s;e.st="follow"}else if(e.st=="follow"){w.vx=w.vy=0;e.st=le.st=="eat"?"eat":"idle";e.tm=1.5}}}}
  // 對玩家的反應
  if(e.st=="sleep"){w.vx=w.vy=0;if((run&&d<3)||d<1.3){e.st="wake";e.tm=.9;w.al=1;e.jt=0}else{if(e.tm<=0)ecoPick(w,e);continue}}
  if(e.st=="wake"){w.vx=w.vy=0;if(e.tm<=0){w.al=0;if(e.tp=="shy"||e.tp=="calm"){e.st="flee";e.tm=1.8}else if(e.tp=="agg"){e.st="agg";e.tm=3}else{e.st="cur";e.tm=4}}continue}
  if(e.st=="flee"){const l=d||1,s=2.4*ecoWxMul(e);w.vx=-dx/l*s;w.vy=-dy/l*s;w.al=0;if(e.tm<=0){e.cd=6;ecoPick(w,e)}continue}
  if(e.st=="agg"){w.al=1;if(d>7||e.tm<=0){w.al=0;e.cd=8;ecoPick(w,e)}else{const s=2.1;w.vx=dx/d*s;w.vy=dy/d*s}continue}
  if(e.st=="cur"){if(d>8||e.tm<=0){e.cd=12;ecoPick(w,e)}else if(d>2.4){const s=.95;w.vx=dx/d*s;w.vy=dy/d*s}else{w.vx=w.vy=0}continue}
  if(e.cd<=0&&!e.ldr){if(e.tp=="shy"&&d<4.5&&(run||d<2.3)){e.st="flee";e.tm=1.8;e.jt=0;continue}
   if(e.tp=="agg"&&d<5&&OW.cd<=0){e.st="agg";e.tm=3.5;continue}
   if(e.tp=="cur"&&d<6.5&&d>2.6&&!run){e.st="cur";e.tm=5;continue}
   if(e.tp=="calm"&&d<2.5&&run){e.st="flee";e.tm=1.2;continue}}
  if(e.ldr&&e.st=="follow")continue;
  if(e.tm<=0)ecoPick(w,e)}}
{const _p=o3Pre;o3Pre=function(dt){_p.apply(this,arguments);try{ecoStep(Math.min(.1,dt/1000))}catch(e){console.error("eco",e)}}}
// 群體生成
{const _s=owSpawn;owSpawn=function(){const n0=OW.W.length;const r=_s.apply(this,arguments);try{if(OW.W.length>n0&&OW.W.length<=12){const w=OW.W[OW.W.length-1];if(w&&w.f&&!w.f.sh&&!w.f.s&&!w.king&&!(typeof LG!="undefined"&&LG.includes(w.f.id))&&Math.random()<.28){const e=ecoInit(w),n=1+(Math.random()<.4?1:0);
  for(let i=0;i<n;i++){const a=Math.random()*6.283,x=w.x+Math.cos(a)*1.4,y=w.y+Math.sin(a)*1.4;let ok=false;try{ok=!OWB(owT(Math.floor(x),Math.floor(y)))&&!owTown(x,y)}catch(_){}if(!ok)continue;
   const f=JSON.parse(JSON.stringify(w.f));f.L=Math.max(1,f.L+Math.round(Math.random()*4-2));try{if(f.hp!=null&&typeof mh=="function")f.hp=mh(f)}catch(_){}
   const c={f,x,y,a:w.a,vx:0,vy:0,t:0};const ce=ecoInit(c);ce.ldr=w;ce.ox=Math.cos(a)*1.3;ce.oy=Math.sin(a)*1.3;OW.W.push(c)}}}}catch(e){}return r}}
// 3D 姿態加工
{const _w=wdStep;wdStep=function(tm){const r=_w.apply(this,arguments);try{const t=tm/1000;for(const[w,A]of WD.m){if(!A.ok||!A.body||!w.eco)continue;const e=w.eco,B=A.body;
  if(e.st=="eat"){B.rotation.x+=.32+Math.sin(t*5+w.x)*.12;B.position.y-=.03}
  else if(e.st=="sleep"){B.scale.y*=.8;B.rotation.z=Math.sin(w.x*3)>0?.18:-.18;B.position.y-=.06*A.h;B.scale.x*=1+Math.sin(t*1.4+w.y)*.015}
  else B.rotation.z=0;
  if(e.st=="wake"){e.jt=(e.jt||0)+.016;B.position.y+=Math.max(0,Math.sin(Math.min(1,e.jt*3)*Math.PI))*.35*A.h}
  if(e.st=="flee"&&Math.random()<.02)B.position.y+=.05}}catch(e){}return r}}
// 名牌旁狀態圖示（3D 有模型時；沒有模型時也畫在 2D 位置）
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){const r=_o.apply(this,arguments);try{if(k==6&&a&&a.eco){const e=a.eco,ic=e.st=="sleep"?ECO_IC.sleep:e.st=="eat"?ECO_IC.eat:e.st=="flee"?ECO_IC.flee:e.st=="cur"&&Math.hypot(a.x-OW.px,a.y-OW.py)<5?ECO_IC.cur:e.st=="agg"?ECO_IC.agg:e.st=="wake"?ECO_IC.wake:"";
  if(ic){const A=typeof WD!="undefined"&&WD.m.get(a),h=A&&A.ok?A.h:1,o={};o3P(a.x,o3G(a.x,a.y)+h+.85+(e.st=="sleep"?Math.sin(t/400)*.08:0),a.y,o);if(o.z>0){c.font=Math.max(9,.42*o.k)+"px sans-serif";c.textAlign="center";c.globalAlpha=e.st=="sleep"?.75+.25*Math.sin(t/300):1;c.fillText(ic,o.x,o.y);c.globalAlpha=1}}}}catch(e){}return r}}
// 睡著時被偷偷靠近（沒有吵醒）→ 對手睡眼惺忪，開場生命 -25%（比較好抓）
{const _s=start;start=function(k,f){let sl=0;try{if(k=="wild"&&f&&f[0]){const w=OW.W.find(x=>x.f===f[0])||null;if(w&&w.eco&&w.eco.st=="sleep")sl=1}}catch(e){}const r=_s.apply(this,arguments);
 if(sl)setTimeout(()=>{try{if(B&&B.foes&&B.foes[0]&&!B.ecoSleep){B.ecoSleep=1;const F=B.foes[0];F.hp=Math.max(1,Math.round(F.hp*.75));try{gnItem("💤 偷偷接近成功！對手還睡眼惺忪（生命 -25%）")}catch(e){}try{draw()}catch(e){}}}catch(e){}},80);return r}}
// ---------- NPC 作息 ----------
const PSB_TL={m:["早安！今天也要元氣滿滿喔。","一早就出門，好勤勞呢。"],d:null,e:["傍晚的風好舒服。","天色要暗了，早點找地方休息吧。"],n:["這麼晚了還在外面？小心夜行的寶可夢。","我也差不多該回家了。"],
 2:["下雨了，我得快點回家收衣服！","雨天水屬性的寶可夢特別多呢。"],3:["打雷了！好可怕……","雷雨天電屬性的寶可夢會變得很興奮。"],4:["下雪了！好冷好冷。","聽說雪天會出現冰屬性的寶可夢。"],5:["霧好濃……什麼都看不清楚。"],6:["沙子吹得眼睛好痛。"]};
function psbPhase(){const dk=OW.dk||0,h=new Date().getHours();return dk>.45?"n":dk>.2?"e":h<10?"m":"d"}
{const _s=psbSay;psbSay=function(P){const L0=PSB.lines;try{const k=typeof WX!="undefined"?WX.k:0,ph=psbPhase(),pool=(PSB_TL[k]||[]).concat(PSB_TL[ph]||[]);if(pool.length&&Math.random()<.65)PSB.lines=pool}catch(e){}const r=_s.apply(this,arguments);PSB.lines=L0;return r}}
{const _p=psbStep;psbStep=function(dt){try{if(PSB.L){const dk=OW.dk||0,k=typeof WX!="undefined"?WX.k:0,wet=k==2||k==3;
  for(const P of PSB.L){const stay=dk>.42||(wet&&P.id%2==0);if(stay&&!P.hid&&P.st!="greet"){if(P.st!="home"){P.st="home";P.tx=P.hx;P.ty=P.hy;if(P.I)try{crPlay(P.I,"Walk",.3)}catch(e){}}
    if(Math.hypot(P.x-P.hx,P.y-P.hy)<.3||!P.I){P.hid=1;P.rx=P.hx;P.ry=P.hy;P.x=-9999;P.y=-9999;P.st="idle";P.t=1}else{const dx=P.hx-P.x,dy=P.hy-P.y,l=Math.hypot(dx,dy),s=(wet?2.2:1.4)*dt;P.x+=dx/l*Math.min(l,s);P.y+=dy/l*Math.min(l,s);P.yaw=Math.atan2(dx,dy)}}
   else if(!stay&&P.hid){P.hid=0;P.x=P.rx;P.y=P.ry;P.st="idle";P.t=1+Math.random()*3}}}}catch(e){}
  const r=_p.apply(this,arguments);try{if(PSB.L)for(const P of PSB.L)if(P.st=="home"&&P.I){P.I.g.position.set(P.x,o3G(P.x,P.y),P.y);P.I.g.rotation.y=P.yaw}}catch(e){}return r}}
