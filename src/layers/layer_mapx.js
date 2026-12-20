// ===== v223 地圖系統完整化（規範 Phase 5-2）=====
// ・探索迷霧：世界切成 8×8 格的區塊（90×90），玩家 32 格內自動揭開；存成位元字串 G.ow.fog（base64）。
//   舊存檔第一次載入時，起始城鎮、已解鎖傳送錨點、已造訪觀景點周圍先揭開。大地圖上未探索區域蓋上雲霧（柔邊＋雲紋），
//   未探索區域的遺跡／機關／地標／觀景點／錨點不顯示；標題列顯示「探索度 n%」。
// ・區域地圖：依生態區（O3BN）把陸地分成區塊，在大地圖上標出大字區域名（如「北・雪原」），只標已探索過的。
// ・任務位置：主線目標（金色 ✦ 脈動圈）、委託目標（藍色 ◆）、玩家自訂標記，都畫在雲霧之上。
// ・自訂標記：點地圖空白處 →「📍 在此標記」（最多 12 個、4 種顏色輪替），點標記可移除；大世界裡標記位置有細光柱（160 格內）。
//   存檔 G.ow.mpin=[[x,y,色]]。
// ・圖例篩選：右側「☰」切換顯示 遺跡／機關／地標／錨點／標記（存在 MAPV.f，不存檔）。
const FOGM={N:90,C:8,b:null,cv:null,dirty:1,last:0};
function fogLoad(){if(FOGM.b)return FOGM.b;const n=FOGM.N*FOGM.N,b=new Uint8Array(Math.ceil(n/8));const s=G.ow.fog;
 if(s){try{const r=atob(s);for(let i=0;i<b.length&&i<r.length;i++)b[i]=r.charCodeAt(i)}catch(e){}}FOGM.b=b;
 if(!s){const rv=(x,y,r)=>fogReveal(x,y,r,1);rv(OWN/2,OWN/2,48);try{(G.ow.wpu?Object.keys(G.ow.wpu):[]).forEach(i=>{const w=WPT[+i];if(w)rv(w.x,w.y,30)})}catch(e){}
  try{if(typeof vpList=="function")for(const v of vpList())if(vpSeen(v.i))rv(v.x,v.y,30)}catch(e){}fogSave()}return b}
function fogHas(x,y){const b=fogLoad(),i=Math.floor(y/FOGM.C)*FOGM.N+Math.floor(x/FOGM.C);if(i<0||i>=FOGM.N*FOGM.N)return false;return!!(b[i>>3]&(1<<(i&7)))}
function fogReveal(x,y,r,quiet){const b=FOGM.b||fogLoad(),C=FOGM.C,N=FOGM.N,cr=Math.ceil(r/C);let ch=0;const cx=Math.floor(x/C),cy=Math.floor(y/C);
 for(let j=-cr;j<=cr;j++)for(let i=-cr;i<=cr;i++){const X=cx+i,Y=cy+j;if(X<0||Y<0||X>=N||Y>=N)continue;if(Math.hypot((X+.5)*C-x,(Y+.5)*C-y)>r+C*.5)continue;const k=Y*N+X;if(!(b[k>>3]&(1<<(k&7)))){b[k>>3]|=1<<(k&7);ch=1}}
 if(ch){FOGM.dirty=1;if(!quiet)fogSave()}return ch}
function fogSave(){const b=FOGM.b;let s="";for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);G.ow.fog=btoa(s)}
function fogPct(){const b=fogLoad();let n=0,L=0;const N=FOGM.N,C=FOGM.C;FOGM.land=FOGM.land||(()=>{const a=new Uint8Array(N*N);for(let Y=0;Y<N;Y++)for(let X=0;X<N;X++){let l=0;for(let j=0;j<C;j+=2)for(let i=0;i<C;i+=2){const t=OW.T[(Y*C+j)*OWN+X*C+i];if(t!==3&&t!==4)l++}a[Y*N+X]=l>2?1:0}return a})();
 for(let k=0;k<N*N;k++)if(FOGM.land[k]){L++;if(b[k>>3]&(1<<(k&7)))n++}return L?Math.round(n/L*100):0}
// 雲霧貼圖（720²，柔邊＋雲紋），迷霧改變才重畫
function fogCanvas(){if(FOGM.cv&&!FOGM.dirty)return FOGM.cv;const N=FOGM.N,s=document.createElement("canvas");s.width=s.height=N;const x=s.getContext("2d"),im=x.createImageData(N,N),b=fogLoad();
 for(let k=0;k<N*N;k++){const v=b[k>>3]&(1<<(k&7));im.data[k*4]=20;im.data[k*4+1]=26;im.data[k*4+2]=40;im.data[k*4+3]=v?0:235}x.putImageData(im,0,0);
 const S=OWN,cv=FOGM.cv||document.createElement("canvas");cv.width=cv.height=S;const c=cv.getContext("2d");c.clearRect(0,0,S,S);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
 // 兩次放大讓邊緣更柔
 const m=document.createElement("canvas");m.width=m.height=N*4;const mc=m.getContext("2d");mc.imageSmoothingEnabled=true;mc.drawImage(s,0,0,N*4,N*4);c.drawImage(m,0,0,S,S);
 // 雲紋（只畫在迷霧上）
 if(!FOGM.pat){const p=document.createElement("canvas");p.width=p.height=128;const pc=p.getContext("2d");for(let i=0;i<70;i++){const r=8+Math.random()*26,X=Math.random()*128,Y=Math.random()*128,g=pc.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,"rgba(190,200,225,.22)");g.addColorStop(1,"rgba(190,200,225,0)");pc.fillStyle=g;for(const[dx,dy]of[[0,0],[128,0],[-128,0],[0,128],[0,-128]]){pc.save();pc.translate(dx,dy);pc.beginPath();pc.arc(X,Y,r,0,6.283);pc.fill();pc.restore()}}FOGM.pat=p}
 c.globalCompositeOperation="source-atop";c.fillStyle=c.createPattern(FOGM.pat,"repeat");c.fillRect(0,0,S,S);c.globalCompositeOperation="source-over";FOGM.cv=cv;FOGM.dirty=0;return cv}
// ---------- 區域名稱 ----------
function mapRegions(){if(FOGM.reg)return FOGM.reg;const N=OWN,G2=48,cnt={},R=[];if(!O3.bio)return[];
 for(let y=0;y<N;y+=3)for(let x=0;x<N;x+=3){const t=OW.T[y*N+x];if(t===3||t===4)continue;const b=O3.bio[y*N+x],k=b+":"+Math.floor(x/G2/3)+":"+Math.floor(y/G2/3);const c=cnt[k]||(cnt[k]={b,n:0,sx:0,sy:0});c.n++;c.sx+=x;c.sy+=y}
 const dir=(x,y)=>{const dx=x-N/2,dy=y-N/2;if(Math.hypot(dx,dy)<70)return"中央";const a=Math.atan2(dy,dx)*180/Math.PI;return a<-157||a>157?"西":a<-112?"西北":a<-67?"北":a<-22?"東北":a<22?"東":a<67?"東南":a<112?"南":"西南"};
 for(const k in cnt){const c=cnt[k];if(c.n<260)continue;const x=c.sx/c.n,y=c.sy/c.n;if(R.some(r=>r.b===c.b&&Math.hypot(r.x-x,r.y-y)<110))continue;R.push({x,y,b:c.b,n:dir(x,y)+"・"+(O3BN[c.b]||"原野")})}
 FOGM.reg=R;return R}
// ---------- 自訂標記 ----------
const PIN_C=["#ff6a6a","#ffd24a","#6ad0ff","#a8ff7a"];
function pins(){return G.ow.mpin=G.ow.mpin||[]}
// ---------- 地圖疊層 ----------
MAPV.f=MAPV.f||{ru:1,gm:1,lm:1,wp:1,pin:1};
function mapUnder(c,ox,oy,z,dpr,cv){const fc=fogCanvas();c.save();c.imageSmoothingEnabled=true;c.drawImage(fc,ox,oy,OWN*z,OWN*z);c.restore();
 // 區域名稱
 if(MAPV.z<3.2){c.save();c.textAlign="center";c.textBaseline="middle";for(const r of mapRegions()){if(!fogHas(r.x,r.y))continue;const X=ox+r.x*z,Y=oy+r.y*z;if(X<-200||Y<-50||X>cv.width+200||Y>cv.height+50)continue;
  const fs=Math.max(12,Math.min(26,15*MAPV.z))*dpr;c.font=`700 ${fs}px "Noto Serif TC",serif`;c.fillStyle=`rgba(255,240,205,${Math.max(.15,.62-MAPV.z*.12)})`;c.strokeStyle="rgba(30,20,8,.45)";c.lineWidth=3*dpr;
  const t=r.n.split("").join(" ");c.strokeText(t,X,Y);c.fillText(t,X,Y)}c.restore()}}
function mapQuest(){const Q=[];try{const g=typeof sxGoal=="function"?sxGoal():null;if(g&&g.at){const p=sxAt(g.at);if(p)Q.push({x:p.x,y:p.y,c:"#ffd27a",ic:"✦",n:"主線："+sxTx(g.g||"")})}}catch(e){}
 try{if(typeof sqCur=="function"){const q=sqCur();if(q&&q.step&&q.step.at){const p=sxAt(q.step.at);if(p)Q.push({x:p.x,y:p.y,c:"#8fd3ff",ic:"◆",n:"委託："+(q.Q.t||"")})}}}catch(e){}return Q}
function mapOver(c,ox,oy,z,dpr,cv,sel){const t=performance.now()/1000;c.save();c.textAlign="center";c.textBaseline="middle";
 if(MAPV.f.pin)pins().forEach((p,i)=>{const X=ox+p[0]*z,Y=oy+p[1]*z,col=PIN_C[p[2]%4];c.fillStyle="rgba(0,0,0,.35)";c.beginPath();c.ellipse(X,Y+2*dpr,6*dpr,2.5*dpr,0,0,6.283);c.fill();
  c.fillStyle=col;c.strokeStyle="#200";c.lineWidth=1.5*dpr;c.beginPath();c.moveTo(X,Y);c.bezierCurveTo(X-9*dpr,Y-12*dpr,X-9*dpr,Y-24*dpr,X,Y-24*dpr);c.bezierCurveTo(X+9*dpr,Y-24*dpr,X+9*dpr,Y-12*dpr,X,Y);c.fill();c.stroke();
  c.fillStyle="#fff";c.beginPath();c.arc(X,Y-17*dpr,3.2*dpr,0,6.283);c.fill()});
 for(const q of mapQuest()){const X=ox+q.x*z,Y=oy+q.y*z,pr=(t%1.6)/1.6;c.strokeStyle=q.c;c.globalAlpha=1-pr;c.lineWidth=2*dpr;c.beginPath();c.arc(X,Y,(10+pr*22)*dpr,0,6.283);c.stroke();c.globalAlpha=1;
  c.fillStyle="rgba(10,8,16,.85)";c.beginPath();c.arc(X,Y,11*dpr,0,6.283);c.fill();c.strokeStyle=q.c;c.lineWidth=2*dpr;c.stroke();c.fillStyle=q.c;c.font=`${14*dpr}px sans-serif`;c.fillText(q.ic,X,Y+1)}
 c.restore();
 // 標題列探索度
 const hd=document.querySelector("#mapOv .hd span");if(hd&&!hd.dataset.fp){hd.dataset.fp=1;hd.textContent=`探索度 ${fogPct()}%・拖曳移動・縮放・點空白處可標記`}
 // 主線／委託仍在動 → 持續重畫脈動圈
 if(!MAPV.anim){MAPV.anim=1;const loop=()=>{if(!document.getElementById("mapOv")){MAPV.anim=0;return}if(MAPV.draw)MAPV.draw();setTimeout(()=>requestAnimationFrame(loop),90)};requestAnimationFrame(loop)}}
function mapTap(mx,my,b,tip,draw){const P=pins();let pi=-1,bd=14/MAPV.z;P.forEach((p,i)=>{const d=Math.hypot(p[0]-mx,p[1]-(my+8/MAPV.z));if(d<bd){bd=d;pi=i}});
 if(pi>=0&&MAPV.f.pin){tip.style.display="block";tip.innerHTML=`📍 自訂標記 ${pi+1}<button>移除</button>`;tip.querySelector("button").onclick=()=>{P.splice(pi,1);tip.style.display="none";try{save()}catch(e){}pinBuild();draw()};return true}
 for(const q of mapQuest()){if(Math.hypot(q.x-mx,q.y-my)<16/MAPV.z){tip.style.display="block";tip.textContent=`${q.ic} ${q.n}`;return true}}
 if(!b){if(mx<0||my<0||mx>OWN||my>OWN)return false;tip.style.display="block";tip.innerHTML=fogHas(mx,my)?`（${Math.round(mx)}, ${Math.round(my)}）<button>📍 在此標記</button>`:`尚未探索的區域<button>📍 在此標記</button>`;
  tip.querySelector("button").onclick=()=>{if(P.length>=12){try{gnWarn("標記最多 12 個，請先移除舊的")}catch(e){}return}P.push([Math.round(mx*10)/10,Math.round(my*10)/10,P.length%4]);tip.style.display="none";try{save()}catch(e){}pinBuild();draw()};return true}
 return false}
// 篩選鈕
{const _o=mapOpen;mapOpen=function(){const had=document.getElementById("mapOv");_o.apply(this,arguments);if(had)return;const ov=document.getElementById("mapOv");if(!ov)return;
 const zb=ov.querySelector(".zb");const fb=document.createElement("button");fb.textContent="☰";zb.prepend(fb);const pn=document.createElement("div");
 pn.style.cssText="position:absolute;right:62px;bottom:90px;display:none;flex-direction:column;gap:6px;padding:10px 12px;border-radius:14px;background:rgba(20,16,28,.92);border:1px solid #c8a060;font-size:13px";
 const L=[["ru","🏛️ 遺跡"],["gm","🧩 機關"],["lm","📍 地標"],["wp","◈ 傳送與觀景"],["pin","📍 自訂標記"]];pn.innerHTML=L.map(([k,n])=>`<label style="display:flex;gap:8px;align-items:center"><input type=checkbox data-k=${k} ${MAPV.f[k]?"checked":""}>${n}</label>`).join("");
 zb.parentNode.appendChild(pn);fb.onclick=()=>{pn.style.display=pn.style.display=="flex"?"none":"flex"};pn.querySelectorAll("input").forEach(i=>i.onchange=()=>{MAPV.f[i.dataset.k]=i.checked?1:0;mapClose();mapOpen()})}}
// 未探索區域的 POI 不顯示；篩選
{const _p=mapPOI;mapPOI=function(){const P=_p.apply(this,arguments);return P.filter(p=>{const k=p.k;if(k=="ru"&&!MAPV.f.ru||k=="gm"&&!MAPV.f.gm||k=="lm"&&!MAPV.f.lm||(k=="vp"||k=="wp")&&!MAPV.f.wp)return false;if(!k||k=="town")return true;return fogHas(p.x,p.y)})}}
// ---------- 大世界：自訂標記光柱 ----------
const PIN3={g:null};
function pinBuild(){if(!window.W3||!W3.sc)return;if(PIN3.g){W3.sc.remove(PIN3.g);PIN3.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}PIN3.g=new THREE.Group();W3.sc.add(PIN3.g);
 for(const p of pins()){const col=new THREE.Color(PIN_C[p[2]%4]),h=o3G(p[0],p[1]);const m=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,30,8,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
  m.position.set(p[0],h+15,p[1]);m.userData.p=p;PIN3.g.add(m);const d=new THREE.Mesh(new THREE.RingGeometry(.5,.75,24),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));d.rotation.x=-Math.PI/2;d.position.set(p[0],h+.08,p[1]);PIN3.g.add(d)}}
// ---------- 每幀 ----------
{const _w=w3Frame;let lt=0;w3Frame=function(){try{if(W3.ok&&W3.on&&S=="world"){const now=performance.now();if(now-FOGM.last>500){FOGM.last=now;if(fogReveal(OW.px,OW.py,32,1)){if(!FOGM.sv||now-FOGM.sv>4000){FOGM.sv=now;fogSave()}}}
 if(!PIN3.g)pinBuild();if(PIN3.g)PIN3.g.children.forEach(m=>{if(m.userData.p){const d=Math.hypot(m.position.x-OW.px,m.position.z-OW.py);m.visible=d<160&&d>3;m.material.opacity=.3+.15*Math.sin(now/400)}})}}catch(e){console.error("map2",e)}return _w.apply(this,arguments)}}
// 傳送後立即揭開目的地
if(typeof mapTp=="function"){const _t=mapTp;mapTp=function(b){const r=_t.apply(this,arguments);setTimeout(()=>{try{fogReveal(OW.px,OW.py,32)}catch(e){}},900);return r}}
