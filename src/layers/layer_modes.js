// ===== 新戰鬥模式（地圖機關第三批）＋每日活動 =====
// 連戰石陣：5 連戰、等級逐場上升（橫向對戰）。王者祭壇：一隻 Lv+30、血量 ×3 的王者。夜行者營地：只在夜晚出現的幽靈／惡系 3 連戰。
const GT3=[{k:"gaunt",n:"連戰石陣",ic:"⚔️",lv:15,big:1,rw:3},{k:"altar",n:"王者祭壇",ic:"👑",lv:35,big:1,rw:4},{k:"night",n:"夜行者營地",ic:"🌙",lv:20,big:1,rw:3}];
const G3K=GT3.map(t=>t.k);
function gm3Find(){if(!O3||!OW||!OW.T||OW.gm3For==OWN||!GM.length||OW.gm2For!=OWN)return;OW.gm3For=OWN;const N=OWN,c=N/2,T=OW.T;
  const clear=(x,y)=>{const t=T[y*N+x];return t!=null&&!OWB(t)&&t!=18&&!(t>=12&&t<=17)&&o3G(x+.5,y+.5)>O3WL+.3};
  const ok=(x,y)=>{if(Math.hypot(x-c,y-c)<40)return false;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(!clear(x+i,y+j))return false;return true};
  const far=(x,y)=>{for(const g of GM)if(Math.hypot(g.x-x,g.y-y)<(g.big?24:8))return false;for(const l of(O3.lm||[]))if(Math.hypot(l.x-x,l.y-y)<24)return false;return true};
  const per=[4,3,3];GT3.forEach((g,ty)=>{let made=0;for(let n=0;n<4000&&made<per[ty];n++){const x=14+Math.floor(owh(n*17+ty*5,401+ty,5)*(N-28)),y=14+Math.floor(owh(n*17+ty*5,402+ty,5)*(N-28));if(!ok(x,y)||!far(x,y))continue;GM.push({i:GM.length,ty:200+ty,k:g.k,n:g.n,ic:g.ic,lv:g.lv,big:1,x:x+.5,y:y+.5,rw:g.rw,st:{}});made++}});O3.gm=GM}
setInterval(()=>{try{gm3Find()}catch(e){}},500);
const g3s=g=>G3K.includes(g.k);
const isNight=()=>{try{return (OW.dk||0)>.08}catch(e){return false}};
function gm3Fight(g){if(O3.fb||S!="world")return;if(!G.team.some(u=>G.mons[u].hp>0)){owMsg("隊伍都倒下了，先回寶可夢中心吧。");return}
  const L0=Math.max(5,avgL()),mk2=(id,L,hm)=>{const f=mk(id,Math.min(LM,L));bst(f,1);f.bm=(f.bm||1)*(hm||1);f.hp=mh(f);return f};let foes=[];
  if(g.k=="gaunt"){for(let i=0;i<5;i++){const f=wildFoe(Math.min(AR.length-1,i));foes.push(mk2(f.id,L0+i*3,1+i*.15))}}
  else if(g.k=="altar"){const okT=i=>{try{return ty(i).length>0}catch(e){return false}},pool=ALL.filter(i=>!LG.includes(i)&&okT(i)&&!EV[i]&&EV[i-1]);foes=[mk2(pool[Math.floor(Math.random()*pool.length)],L0+30,3)];foes[0].s=Math.random()<.15?1:0}
  else if(g.k=="night"){if(!(devOn("night")||isNight())){owMsg("🌙 營地空無一人……夜晚再來看看吧。");return}const pool=ALL.filter(i=>{try{return ty(i).some(t=>t==13||t==15)&&!LG.includes(i)}catch(e){return false}});for(let i=0;i<3;i++)foes.push(mk2(pool[Math.floor(Math.random()*pool.length)],L0+6+i*4,1.3))}
  STX={ow:1};start("wild",foes,"");if(B){B.gmode=g.i;B.log.push(`${g.ic} ${g.n}挑戰開始！共 ${foes.length} 場，無法捕捉。`)}}
{const _w=win;win=function(){const gi=B&&B.gmode;const r=_w.apply(this,arguments);if(gi!=null){const g=GM[gi];if(g&&!gmDone(g.i)){const t=gmGive(g,2.5)+(g.k=="altar"?"、祈願碎片 +0.3":"");if(g.k=="altar")G.ow.wf=Math.round(((G.ow.wf||0)+.3)*10)/10;gmMark(g);try{B.log.push(`🏆 ${g.n}制霸！獲得 ${t}`);draw()}catch(e){}}}return r}}
// 挑戰模式中不能丟球
{const _b=ball;ball=function(k){if(B&&B.gmode!=null){B.log.push(B.ssRaid?"先打倒傳說寶可夢，之後會進入捕捉階段！":"這是挑戰模式，無法捕捉！");return draw()}return _b.apply(this,arguments)}}
let g3B=null;
setInterval(()=>{try{let g=null;if(S=="world"&&OW&&GM.length&&!document.querySelector(".mnp")&&!document.getElementById("gimOv")){for(const q of GM)if(g3s(q)&&!gmDone(q.i)&&Math.hypot(q.x-OW.px,q.y-OW.py)<3){g=q;break}}
  if(!g){if(g3B){g3B.remove();g3B=null}return}
  if(!g3B){g3B=document.createElement("button");g3B.id="gim3Go";g3B.style.cssText="position:fixed;left:50%;top:170px;transform:translateX(-50%);z-index:60;padding:12px 22px;font-size:16px;font-weight:bold;border-radius:14px;border:2px solid #ff8a8a;background:linear-gradient(#8a1f2a,#4a0f16);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5)";document.body.appendChild(g3B)}
  const lock=gmPL()<g.lv;g3B.textContent=lock?`🔒 ${g.n}（需要 Lv${g.lv}）`:g.k=="night"&&!(devOn("night")||isNight())?"🌙 夜行者營地（只在夜晚開放）":`${g.ic} 挑戰 ${g.n}`;g3B.style.opacity=lock?.6:1;g3B.onclick=lock?null:()=>gm3Fight(g)}catch(e){}},300);
{const _d=o3GimDraw;o3GimDraw=function(c,g,t,night,fog){if(!g3s(g))return _d.apply(this,arguments);const D=gmDone(g.i),o={},gy=o3G(g.x,g.y),lock=gmPL()<g.lv,pulse=.6+.4*Math.sin(t*2+g.i);o3P(g.x,gy,g.y,o);if(o.z<0)return;const k=o.k,col=D?"122,255,216":lock?"150,150,160":g.k=="altar"?"255,210,80":g.k=="night"?"170,120,255":"255,110,110";
  o3Shadow(c,g.x,g.y,2,.25);const pil=(x,z,hh,w,cl)=>{const p={},q={};o3P(x,o3G(x,z),z,p);o3P(x,o3G(x,z)+hh,z,q);if(p.z<0)return;c.fillStyle=cl;c.beginPath();c.moveTo(p.x-w*p.k,p.y);c.lineTo(p.x+w*p.k,p.y);c.lineTo(q.x+w*.8*p.k,q.y);c.lineTo(q.x-w*.8*p.k,q.y);c.closePath();c.fill()};
  const n=g.k=="gaunt"?5:g.k=="altar"?4:3;for(let i=0;i<n;i++){const a=i/n*6.283+.3;pil(g.x+Math.cos(a)*1.8,g.y+Math.sin(a)*1.8,g.k=="altar"?2.4:1.7,.28,g.k=="night"?"#3a3050":"#6e6a72")}
  const p={};o3P(g.x,gy+1.4,g.y,p);if(p.z>0){const q=c.createRadialGradient(p.x,p.y,0,p.x,p.y,1.6*p.k);q.addColorStop(0,"rgba("+col+","+.8*pulse+")");q.addColorStop(1,"rgba("+col+",0)");c.fillStyle=q;c.beginPath();c.arc(p.x,p.y,1.6*p.k,0,6.283);c.fill()}
  const gr=c.createLinearGradient(0,o.y-14*k,0,o.y);gr.addColorStop(0,"rgba("+col+",0)");gr.addColorStop(1,"rgba("+col+","+.3*pulse+")");c.fillStyle=gr;c.fillRect(o.x-.25*k,o.y-14*k,.5*k,14*k);
  if(Math.hypot(g.x-OW.px,g.y-OW.py)<16){const o2={};o3P(g.x,gy+3.6,g.y,o2);if(o2.z>0){c.font="bold "+Math.max(9,.36*k)+"px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const tx=(D?"✔ ":lock?"🔒 ":"")+g.ic+" "+g.n;c.strokeText(tx,o2.x,o2.y);c.fillStyle=D?"#7affd8":lock?"#aab":"#ffd0d0";c.fillText(tx,o2.x,o2.y)}}}}
// ---------- 每日活動（依日期輪替，人人相同） ----------
const DEV=[{n:"🌟 色違日",d:"野生寶可夢色違機率 ×3",k:"shiny"},{n:"📈 經驗日",d:"野外戰鬥經驗 ×2",k:"xp"},{n:"💰 黃金日",d:"機關與戰鬥金錢 ×2",k:"gold"},{n:"🍬 糖果日",d:"捕捉額外獲得糖果",k:"candy"},{n:"👑 王者日",d:"擬王種出現率 ×2",k:"king"},{n:"🧩 機關日",d:"機關獎勵 ×1.5",k:"gim"},{n:"🌙 長夜",d:"夜行者營地全天開放",k:"night"}];
const devToday=()=>{const d=new Date(),n=Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);return DEV[n%DEV.length]};
window.devOn=k=>devToday().k==k;
{const _gv=gmGive;gmGive=function(g,m){m=(m||1)*(devOn("gim")?1.5:1)*(devOn("gold")?1.4:1);return _gv.call(this,g,m)}}
{const _x=addXp;addXp=function(m,n,L){if(devOn("xp")&&B&&B.kind=="wild")n*=2;return _x.call(this,m,n,L)}}
{const _wf=wildFoe;wildFoe=function(i){const f=_wf.apply(this,arguments);if(devOn("shiny")&&!f.s&&Math.random()<.02)f.s=1;return f}}
{const _h=owHud;owHud=function(c,tm){_h.apply(this,arguments);if(S!="world")return;try{const e=devToday();c.save();c.font="bold 9px sans-serif";c.textAlign="left";c.lineWidth=2.5;c.strokeStyle="#000";const tx="今日 "+e.n+"："+e.d.slice(0,12);c.strokeText(tx,10,90);c.fillStyle="#ffd27a";c.fillText(tx,10,90);c.restore()}catch(x){}}}
