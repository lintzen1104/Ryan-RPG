// ===== 地圖地標：極巨大冒險洞窟（地圖唯一一處）、3D 競技場。玩家要自己到地圖上找；座標顯示在畫面上方，部分要等級才開放 =====
const LMS=[
 {id:"da",n:"極巨大冒險洞窟",ic:"🌋",c:[255,90,200],hex:"#ff6ad0",lv:25,off:[78,-62]},
 {id:"a3",n:"3D 競技場",ic:"🏟️",c:[90,200,255],hex:"#6ad0ff",lv:8,off:[-72,70]}];
let lmFor=0;
const lmPL=()=>typeof PL=="function"?PL():1;
function lmFind(){if(!OW||!OW.T||lmFor==OWN)return;lmFor=OWN;const N=OWN,cx=N/2,cy=N/2,T=OW.T,ok=(x,y)=>{for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const t=T[(y+j)*N+x+i];if(t==null||OWB(t)||(t>=12&&t<=17))return false;if(Math.abs(i)<=2&&Math.abs(j)<=2){const h=o3G(x+i+.5,y+j+.5);if(!(h>O3WL+.35))return false}}return true};
  // 只保留一個洞窟（tile 18）：選離目標最近的，其他恢復成草地
  const L=LMS[0],tx=Math.round(cx+L.off[0]),ty=Math.round(cy+L.off[1]);let best=null,bd=1e9;const dens=[];for(let i=0;i<N*N;i++)if(T[i]==18){const x=i%N,y=Math.floor(i/N);dens.push(i);const d=Math.hypot(x-tx,y-ty);if(d<bd&&d<40&&ok(x,y)){bd=d;best=i}}
  if(best==null){/* 沒有洞窟：自己找一塊平地放 */ const sp=lmSpot(tx,ty,ok,N);if(sp){T[sp[1]*N+sp[0]]=18;best=sp[1]*N+sp[0];dens.push(best)}}
  for(const i of dens)if(i!=best)T[i]=0;
  if(best!=null){L.x=best%N;L.y=Math.floor(best/N)}
  const A=LMS[1],sp2=lmSpot(Math.round(cx+A.off[0]),Math.round(cy+A.off[1]),ok,N);if(sp2){A.x=sp2[0];A.y=sp2[1]}
  O3.dens=best!=null?[{x:L.x+.5,y:L.y+.5}]:[];O3.lm=LMS.filter(l=>l.x!=null)}
function lmSpot(tx,ty,ok,N){for(let r=0;r<60;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(Math.max(Math.abs(i),Math.abs(j))!=r)continue;const x=tx+i,y=ty+j;if(x>2&&y>2&&x<N-3&&y<N-3&&ok(x,y))return[x,y]}return null}
{const _i=o3Init;o3Init=function(){_i.apply(this,arguments);try{lmFind()}catch(e){console.error(e)}}}
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);const L=O3.lm;if(!L)return;for(const l of L){if(l.id=="da")continue;const r=Math.hypot(l.x+.5-px,l.y+.5-py);if(r>60)continue;o3P(l.x+.5,o3G(l.x+.5,l.y+.5),l.y+.5,o);if(o.z>0)push(o.z,19,l)}}}
function o3LmFar(c,l,t,night,fog){const x=l.x+.5,y=l.y+.5,o={},o2={},gy=o3G(x,y),on=lmPL()>=l.lv;o3P(x,gy,y,o);o3P(x,gy+(on?30:12),y,o2);if(o.z<0||o2.z<0)return;const w=(on?.7:.4)*o.k,p=.7+.3*Math.sin(t*2.2+x),[r,g,b]=on?l.c:[150,150,160],gr=c.createLinearGradient(0,o2.y,0,o.y);gr.addColorStop(0,`rgba(${r},${g},${b},0)`);gr.addColorStop(1,`rgba(${r},${g},${b},${.6*p})`);c.fillStyle=gr;c.fillRect(o.x-w,o2.y,w*2,o.y-o2.y);c.fillStyle=`rgba(255,255,255,${.3*p})`;c.fillRect(o.x-w*.3,o2.y,w*.6,o.y-o2.y);
  c.strokeStyle=`rgba(${r},${g},${b},${.8*p})`;c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,w*2.2,w*.8,0,0,6.283);c.stroke();c.font=Math.max(12,.9*o.k)+"px serif";c.textAlign="center";c.fillText(on?l.ic:"🔒",o.x,o2.y+(o.y-o2.y)*.25)}
// 洞窟進入：等級不足被擋回；足夠才進入極巨大冒險
{const _d=owDen;owDen=function(){const L=LMS[0];if(lmPL()<L.lv){OW.py+=1.3;OW.j=null;OW.js=null;try{owMsg(`🔒 洞窟被巨大的能量封住了……需要玩家等級 Lv${L.lv}（目前 Lv${lmPL()}）`)}catch(e){}return}try{owMsg("🌋 你踏入了極巨大冒險洞窟……")}catch(e){}OW.py+=1.3;OW.j=null;OW.js=null;go("da")}}
// HUD：座標與距離
{const _h=owHud;owHud=function(c,tm){_h.apply(this,arguments);if(S!="world"||!O3.lm)return;try{c.save();c.fillStyle="rgba(8,12,28,.45)";c.beginPath();c.roundRect(5,60,212,46,6);c.fill();c.textAlign="left";c.font="bold 9px sans-serif";c.lineWidth=2.5;c.strokeStyle="#000";let y=68;for(const l of O3.lm){const d=Math.round(Math.hypot(l.x-OW.px,l.y-OW.py)),on=lmPL()>=l.lv,tx=`${on?l.ic:"🔒"} ${l.id=="da"?"極巨洞窟":"3D競技場"} (${l.x},${l.y}) ${d}格${on?"":" ・Lv"+l.lv}`;c.strokeText(tx,10,y);c.fillStyle=on?l.hex:"#aab";c.fillText(tx,10,y);y+=11}c.restore()}catch(e){}}}
// 競技場入口：走近出現按鈕
{let bt=null;setInterval(()=>{try{const A=LMS[1];const near=S=="world"&&O3&&A.x!=null&&Math.hypot(A.x+.5-OW.px,A.y+.5-OW.py)<3;
  if(!near){if(bt){bt.remove();bt=null}return}
  const on=lmPL()>=A.lv;if(!bt){bt=document.createElement("button");bt.id="lmGo";bt.style.cssText="position:fixed;left:50%;top:170px;transform:translateX(-50%);z-index:60;padding:12px 22px;font-size:16px;font-weight:bold;border-radius:14px;border:2px solid #6ad0ff;background:linear-gradient(#2a5f9a,#173b66);color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.5)";document.body.appendChild(bt)}
  bt.textContent=on?"🏟️ 進入 3D 競技場":`🔒 3D 競技場（需要 Lv${A.lv}，目前 Lv${lmPL()}）`;bt.onclick=on?()=>{bt.remove();bt=null;go("a3")}:null;bt.style.opacity=on?1:.7}catch(e){}},300)}

// 選單入口（v148 加回）：等級夠直接進入，不夠則提示座標
window.lmArena=function(){const A=LMS[1];if(lmPL()<A.lv){try{owMsg(`🔒 3D 競技場需要玩家等級 Lv${A.lv}（目前 Lv${lmPL()}）。位置在 (${A.x}, ${A.y})`)}catch(e){}return}go("a3")};
