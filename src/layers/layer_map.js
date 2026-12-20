// ===== v182 大地圖（原神 M 鍵那種）=====
// 全螢幕地圖：地表顏色（真 3D 的 W3.cd 或圖塊色）＋高度陰影（hillshade）＋海水深淺＋海岸線＋等高細線，畫一次快取成 720² 畫布。
// 標記：玩家（箭頭＋視野扇形）、觀景點（已造訪＝傳送點，點了可以傳送）、古代遺跡、機關、地標、起始城鎮。
// 操作：拖曳平移、滾輪／雙指／＋－縮放、M 鍵或 🗺️ 開關、點已造訪的觀景點傳送。
const MAPV={cv:null,z:2.2,cx:0,cy:0};
function mapBase(){if(MAPV.cv)return MAPV.cv;const N=OWN,cv=document.createElement("canvas");cv.width=cv.height=N;const x=cv.getContext("2d"),d=x.createImageData(N,N),D=d.data,L=[-.6,.7,-.5],ll=Math.hypot(...L);
 for(let y=0;y<N;y++)for(let i=0;i<N;i++){const k=y*N+i,t=OW.T[k];let c;if(window.W3&&W3.cd){c=[W3.cd[k*4],W3.cd[k*4+1],W3.cd[k*4+2]]}else{c=(typeof w3TileCol=="function"?w3TileCol(i,y):(O3OC[t]||[90,160,80])).slice()}
  const h=o3H(i+.5,y+.5),hx=o3H(i+1.5,y+.5)-o3H(i-.5,y+.5),hy=o3H(i+.5,y+1.5)-o3H(i+.5,y-.5);let sh=(-hx*L[0]*2.2+L[1]*1-hy*L[2]*2.2)/Math.hypot(hx*2.2,1,hy*2.2)/ll;
  if(t==3||t==4||h<O3WL){const dp=Math.min(1,Math.max(0,(O3WL-h)/1.6));c=[30+60*(1-dp),110+70*(1-dp),170+50*(1-dp)];sh=.85+.15*sh}
  else{const ct=Math.abs((h*2.2)%1-.5)<.06&&h>.6?.88:1;c=c.map(v=>v*ct)}
  const k4=k*4,s=.55+.6*sh;D[k4]=Math.min(255,c[0]*s);D[k4+1]=Math.min(255,c[1]*s);D[k4+2]=Math.min(255,c[2]*s);D[k4+3]=255}
 // 海岸白線
 for(let y=1;y<N-1;y++)for(let i=1;i<N-1;i++){const k=y*N+i,w=OW.T[k]==3||OW.T[k]==4;if(!w)continue;if(OW.T[k-1]!=3&&OW.T[k-1]!=4||OW.T[k+1]!=3&&OW.T[k+1]!=4||OW.T[k-N]!=3&&OW.T[k-N]!=4||OW.T[k+N]!=3&&OW.T[k+N]!=4){const k4=k*4;D[k4]=D[k4]*.4+240*.6;D[k4+1]=D[k4+1]*.4+236*.6;D[k4+2]=D[k4+2]*.4+214*.6}}
 x.putImageData(d,0,0);MAPV.cv=cv;return cv}
function mapPOI(){const P=[];try{if(typeof vpList=="function")for(const v of vpList())P.push({x:v.x,y:v.y,ic:vpSeen(v.i)?"◈":"◇",n:v.n,c:vpSeen(v.i)?"#ffd25a":"#9aa",tp:vpSeen(v.i),k:"vp"})}catch(e){}
 try{if(typeof ruSpots=="function")ruSpots();for(const r of RU)if(r.x)P.push({x:r.x,y:r.y,ic:r.ic||"🏛️",n:r.n,c:r.col||"#fff",k:"ru"})}catch(e){}
 try{if(typeof gmFind=="function")gmFind();for(const g of GM)P.push({x:g.x+.5,y:g.y+.5,ic:(G.ow.gm||{})[g.i]?"✓":(g.ic||"🧩"),n:g.n,c:"#7fe",k:"gm",sm:1})}catch(e){}
 try{for(const l of (O3.lm||[]))P.push({x:l.x,y:l.y,ic:l.ic||"📍",n:l.n||l.id,c:"#fc6",k:"lm"})}catch(e){}
 P.push({x:OWN/2,y:OWN/2,ic:"🏠",n:"起始城鎮",c:"#fff",k:"town"});return P}
(function(){const st=document.createElement("style");st.textContent=`#mapOv{position:fixed;inset:0;z-index:310;background:#0c1018;touch-action:none;font-family:"Noto Serif TC",serif;color:#f4ead2}
#mapOv canvas{position:absolute;inset:0;width:100%;height:100%}#mapOv .hd{position:absolute;left:0;right:0;top:0;padding:10px 14px calc(10px + env(safe-area-inset-top));background:linear-gradient(rgba(10,10,20,.85),transparent);display:flex;align-items:center;gap:10px;pointer-events:none}
#mapOv .hd b{font-size:18px;letter-spacing:.25em;color:#ffe0a0}#mapOv .hd span{font-size:12px;opacity:.8}
#mapOv .zb{position:absolute;right:12px;bottom:90px;display:flex;flex-direction:column;gap:8px}#mapOv .zb button,#mapOv .x{width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(255,224,160,.6);background:rgba(20,16,28,.85);color:#ffe8b8;font-size:20px}
#mapOv .x{position:absolute;right:12px;top:calc(10px + env(safe-area-inset-top))}#mapOv .tip{position:absolute;left:50%;bottom:24px;transform:translateX(-50%);padding:8px 14px;border-radius:14px;background:rgba(20,16,28,.9);border:1px solid #c8a060;display:none;white-space:nowrap}
#mapOv .tip button{margin-left:10px;padding:5px 12px;border-radius:12px;border:1px solid #ffd25a;background:#4a3420;color:#ffe8b8}`;document.head.appendChild(st)})();
function mapOpen(){if(document.getElementById("mapOv")){mapClose();return}if(!O3.hv)return;const ov=document.createElement("div");ov.id="mapOv";ov.innerHTML=`<canvas></canvas><div class=hd><b>✦ 天裂大陸 ✦</b><span>拖曳移動・滾輪／雙指縮放・點 ◈ 傳送</span></div><button class=x>✕</button><div class=zb><button data-z=1.4>＋</button><button data-z=.7>－</button><button data-c=1>⌖</button></div><div class=tip></div>`;document.body.appendChild(ov);
 MAPV.cx=OW.px;MAPV.cy=OW.py;const cv=ov.querySelector("canvas"),tip=ov.querySelector(".tip");let sel=null;const P=mapPOI(),base=mapBase();
 const draw=()=>{const r=ov.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;const c=cv.getContext("2d"),z=MAPV.z*dpr,ox=cv.width/2-MAPV.cx*z,oy=cv.height/2-MAPV.cy*z;
  c.fillStyle="#1a3a66";c.fillRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";c.drawImage(base,ox,oy,OWN*z,OWN*z);
  // 羊皮紙暗角＋經緯線
  c.strokeStyle="rgba(255,240,200,.08)";c.lineWidth=1;for(let g=0;g<=OWN;g+=60){c.beginPath();c.moveTo(ox+g*z,oy);c.lineTo(ox+g*z,oy+OWN*z);c.moveTo(ox,oy+g*z);c.lineTo(ox+OWN*z,oy+g*z);c.stroke()}
  const vg=c.createRadialGradient(cv.width/2,cv.height/2,Math.min(cv.width,cv.height)*.35,cv.width/2,cv.height/2,Math.max(cv.width,cv.height)*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(10,6,0,.55)");c.fillStyle=vg;c.fillRect(0,0,cv.width,cv.height);
  try{if(typeof mapUnder=="function")mapUnder(c,ox,oy,z,dpr,cv)}catch(e){console.error(e)}
  c.textAlign="center";c.textBaseline="middle";for(const p of P){const X=ox+p.x*z,Y=oy+p.y*z;if(X<-20||Y<-20||X>cv.width+20||Y>cv.height+20)continue;if(p.sm&&MAPV.z<1.6)continue;const s=(p.sm?11:p.k=="vp"?19:16)*dpr;
   c.fillStyle="rgba(10,8,16,.75)";c.beginPath();c.arc(X,Y,s*.75,0,6.283);c.fill();c.strokeStyle=p.c;c.lineWidth=1.5*dpr;c.stroke();c.fillStyle=p.c;c.font=`${s}px sans-serif`;c.fillText(p.ic,X,Y+1);
   if(MAPV.z>2.6&&!p.sm||p===sel){c.font=`700 ${11*dpr}px "Noto Serif TC",serif`;c.fillStyle="#fff6dc";c.strokeStyle="rgba(0,0,0,.8)";c.lineWidth=3*dpr;c.strokeText(p.n,X,Y+s*1.1);c.fillText(p.n,X,Y+s*1.1)}}
  // 玩家
  const X=ox+OW.px*z,Y=oy+OW.py*z,a=Math.atan2(O3.fy||1,O3.fx||0),ca=Math.atan2(-Math.cos(O3.yaw),-Math.sin(O3.yaw));c.save();c.translate(X,Y);
  const fv=c.createRadialGradient(0,0,0,0,0,60*dpr);fv.addColorStop(0,"rgba(255,240,180,.35)");fv.addColorStop(1,"rgba(255,240,180,0)");c.fillStyle=fv;c.beginPath();c.moveTo(0,0);c.arc(0,0,60*dpr,ca-.55,ca+.55);c.closePath();c.fill();
  c.rotate(a);c.fillStyle="#ffd25a";c.strokeStyle="#3a2400";c.lineWidth=2*dpr;c.beginPath();c.moveTo(12*dpr,0);c.lineTo(-8*dpr,-8*dpr);c.lineTo(-4*dpr,0);c.lineTo(-8*dpr,8*dpr);c.closePath();c.fill();c.stroke();c.restore();try{if(typeof mapOver=="function")mapOver(c,ox,oy,z,dpr,cv,sel)}catch(e){console.error(e)}};
 MAPV.draw=draw;draw();const P2={};let pinch=0;
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);P2[e.pointerId]={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()}};
 cv.onpointermove=e=>{const p=P2[e.pointerId];if(!p)return;const ids=Object.keys(P2);if(ids.length==2){const[a,b]=ids.map(i=>P2[i]),d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const d1=Math.hypot(a.x-b.x,a.y-b.y);if(d0>0)MAPV.z=Math.max(.6,Math.min(12,MAPV.z*d1/d0));pinch=1;draw();return}
  MAPV.cx-=(e.clientX-p.x)/MAPV.z;MAPV.cy-=(e.clientY-p.y)/MAPV.z;p.x=e.clientX;p.y=e.clientY;draw()};
 cv.onpointerup=cv.onpointercancel=e=>{const p=P2[e.pointerId];delete P2[e.pointerId];if(!p||pinch){if(!Object.keys(P2).length)pinch=0;return}if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)>8)return;
  const r=cv.getBoundingClientRect(),mx=MAPV.cx+(e.clientX-r.left-r.width/2)/MAPV.z,my=MAPV.cy+(e.clientY-r.top-r.height/2)/MAPV.z;let b=null,bd=22/MAPV.z;for(const q of P){const d=Math.hypot(q.x-mx,q.y-my);if(d<bd){bd=d;b=q}}sel=b;draw();
  if(typeof mapTap=="function"&&mapTap(mx,my,b,tip,draw))return;
  if(!b){tip.style.display="none";return}tip.style.display="block";tip.innerHTML=`${b.ic} ${b.n}${b.tp?`<button>傳送</button>`:b.k=="vp"?"（尚未造訪）":""}`;const bt=tip.querySelector("button");if(bt)bt.onclick=()=>{mapTp(b);mapClose()}};
 cv.onwheel=e=>{e.preventDefault();MAPV.z=Math.max(.6,Math.min(12,MAPV.z*(e.deltaY<0?1.15:.87)));draw()};
 ov.querySelector(".x").onclick=mapClose;ov.querySelectorAll(".zb button").forEach(b=>b.onclick=()=>{if(b.dataset.c){MAPV.cx=OW.px;MAPV.cy=OW.py}else MAPV.z=Math.max(.6,Math.min(12,MAPV.z*+b.dataset.z));draw()});
 addEventListener("resize",draw)}
function mapClose(){const o=document.getElementById("mapOv");if(o)o.remove()}
function mapTp(b){if(G.ow.m==2){}const vt=document.createElement("div");vt.style.cssText="position:fixed;inset:0;z-index:340;background:#fff;opacity:0;transition:opacity .35s;pointer-events:none";document.body.appendChild(vt);requestAnimationFrame(()=>vt.style.opacity="1");
 setTimeout(()=>{OW.px=b.x+1.6;OW.py=b.y+.4;try{if(window.EX){EX.gl=0;O3.gl=0;EX.safe=[OW.px,OW.py]}if(window.W3){W3.lastC=W3.lastP=W3.lastG=""}OW.W.length=0}catch(e){}vt.style.opacity="0";setTimeout(()=>vt.remove(),400);try{o3Toast("✦ 傳送到「"+b.n+"」")}catch(e){}},380)}
addEventListener("keydown",e=>{if((e.key=="m"||e.key=="M")&&S=="world"){mapOpen();e.preventDefault()}else if(e.key=="Escape")mapClose()});
setInterval(()=>{try{const u=document.getElementById("exUi");if(u&&!document.getElementById("exMap")){const b=document.createElement("button");b.id="exMap";b.innerHTML='🗺️<small>地圖</small>';b.onclick=mapOpen;const h=document.getElementById("exHero");u.insertBefore(b,h?h.nextSibling:u.firstChild)}if(S!="world")mapClose()}catch(e){}},700);
