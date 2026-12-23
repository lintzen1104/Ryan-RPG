// ===== v179 B4：攀爬、滑翔、元素互動（大世界，步行時）=====
// 攀爬：步行走進山（tile 7）就會攀爬（速度 ×0.55、消耗體力）；體力用完滑回最後站穩的位置。
// 滑翔：站在高處（比周圍高 1.2 以上）或攀爬中，按 🪂（X 鍵）展開滑翔翼，緩慢下降、往前飛，可飛越水面與山；落在深水會回到岸上。
// 元素互動：✨（C 鍵）依隊伍第一隻的屬性：火＝燒草（找到掉落物）、冰＝凍結水面成冰道、水＝澆灌（體力回滿、熄火）、草／蟲＝採集、
//   電＝落雷麻痺最近的野生寶可夢、飛行／龍＝上升氣流（滑翔中升高，步行時直接起飛）、地面／岩石／格鬥／鋼＝碎石震地、其他＝感知最近的寶物。
// 特效：真 3D 開著時用世界 vx 引擎（three 場景），否則畫在 2D 畫布上。存檔欄位：無（暫時狀態）。
var EX=window.EX={gl:0,A:0,safe:null,frz:{},burn:{},rk:{},cd:0,sense:null,slide:null,msgT:0};
const EX_TY={1:"fire",5:"ice",2:"water",3:"grow",11:"grow",4:"bolt",9:"gust",14:"gust",8:"quake",12:"quake",6:"quake",16:"quake"};
const EX_IC={fire:["🔥","燒草"],ice:["❄️","冰道"],water:["💧","澆灌"],grow:["🌿","採集"],bolt:["⚡","落雷"],gust:["🌪️","氣流"],quake:["🪨","碎石"],sense:["🔮","感知"]};
function exKind(){try{const m=G.mons[G.team[0]];const t=ty(m.id)[0];return EX_TY[t]||"sense"}catch(e){return"sense"}}
function exType(){try{return ty(G.mons[G.team[0]].id)[0]}catch(e){return 0}}
// 由 owFree（build.py R 注入）呼叫：t 擋路的格子還能不能走
function exFree(t,tx,ty){if(EX.gl)return true;if(G.ow.m)return false;const k=tx+","+ty;if((t==3)&&EX.frz[k]>Date.now())return true;
 if(t==7&&typeof CAM!="undefined"&&!CAM.ex&&CAM.st>0)return true;return false}
function exT(x,y){return owT(Math.floor(x),Math.floor(y))}
function exHigh(){const px=OW.px,py=OW.py,h=o3G(px,py);let mn=h;for(let a=0;a<8;a++){const q=a/8*6.283;mn=Math.min(mn,o3G(px+Math.cos(q)*3,py+Math.sin(q)*3))}return h-mn}
function exCanGlide(){return S=="world"&&!G.ow.m&&!EX.gl&&(typeof CAM=="undefined"||CAM.st>8)&&(exT(OW.px,OW.py)==7||exHigh()>1.2)}
function exToast(t){try{o3Toast(t)}catch(e){}}
// ---- 世界特效引擎 ----
function exE(){try{if(window.W3&&W3.on&&W3.sc&&W3.cam){const E=VXE.ow;if(E&&E.ad&&E.ad.sc===W3.sc)return E;if(E)vxClear(E);return vxEng("ow",Object.assign(vxThree(W3.sc,W3.cam,(x,y,h)=>new THREE.Vector3(x,o3G(x,y)+h,y),1),{al:.85}))}
 const E=VXE.ow;if(E&&E.ad&&E.ad.draw)return E;if(E)vxClear(E);const o={};return vxEng("ow",vx2D((x,y,h)=>{o3P(x,o3G(x,y)+h,y,o);return{x:o.x,y:o.y,s:O3F/Math.max(.5,o.z),ok:o.z>.3}},1,.5))}catch(e){return null}}
// ---- 滑翔 ----
function exGlide(up){if(EX.gl){if(up){EX.A+=up;exUp()}return}if(!exCanGlide()&&!up)return;EX.gl=1;EX.A=o3G(OW.px,OW.py)+1.3+(up||0);O3.gl=1.3;EX.v0=performance.now();exToast("🪂 展開滑翔翼！搖桿控制方向");exBtn()}
function exUp(){const E=exE();if(E){vxS(E,{p:"tornado",c:"#dff4ff",g:[OW.px,OW.py,0],sz:3.5,L:.9,b:1,a:.6,gr:[.6,1.1]});vxS(E,{p:"shock",c:"#ffffff",g:[OW.px,OW.py,0],sz:3,L:.5,gnd:1})}}
function exLand(water){EX.gl=0;O3.gl=0;const t=exT(OW.px,OW.py);if(!owFree(OW.px,OW.py)){let best=null;for(let r=.5;r<=4&&!best;r+=.5)for(let a=0;a<12;a++){const q=a/12*6.283,x=OW.px+Math.cos(q)*r,y=OW.py+Math.sin(q)*r;if(owFree(x,y)&&exT(x,y)!=3){best=[x,y];break}}
  if(best){OW.px=best[0];OW.py=best[1]}else if(EX.safe){OW.px=EX.safe[0];OW.py=EX.safe[1];exToast(t==3?"💦 掉進深水，回到岸邊":"回到安全的地方")}}else{const E=exE();if(E)vxS(E,{p:"smoke",c:"#e8e0d0",n:1,g:[OW.px,OW.py,.3],sz:1.6,L:.6,a:.5,gr:[.5,1.3]})}exBtn()}
// ---- 元素互動 ----
function exAct(){if(S!="world"||G.ow.m&&exKind()!="gust")return;const now=Date.now();if(EX.cd>now){exToast("元素能量恢復中…"+Math.ceil((EX.cd-now)/1000)+" 秒");return}EX.cd=now+5000;
 const k=exKind(),t=exType(),E=exE(),px=OW.px,py=OW.py,fx=O3.fx||0,fy=O3.fy||1,cx=px+fx*2.2,cy=py+fy*2.2,N=OWN;let got=0;
 const tiles=(x,y,r,f)=>{for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++){if(i<0||j<0||i>=N||j>=N)continue;if(Math.hypot(i+.5-x,j+.5-y)<=r)f(i,j,OW.T[j*N+i])}};
 const near=(r)=>{let b=null,bd=r;for(const w of OW.W){const d=Math.hypot(w.x-px,w.y-py);if(d<bd){bd=d;b=w}}return b};
 if(E&&k!="sense")vxCast(E,t,[px,py],.9);
 if(k=="fire"){tiles(cx,cy,2.6,(i,j,tt)=>{if(tt==0||tt==1){EX.burn[i+","+j]=now+45000;if(tt==1&&Math.random()<.18)got+=200+Math.floor(Math.random()*400);if(E&&Math.random()<.35)vxS(E,{p:"flame",c:"#ff6a20",g:[i+.5,j+.5,0],sz:1.2,L:.9+Math.random()*.4,loop:1,b:1,gr:[.3,1]})}});if(E){vxImpact(E,1,[cx,cy,.6],1.4,0);vxS(E,{p:"smoke",c:"#3a2c26",n:1,g:[cx,cy,1.4],sz:3,L:1.6,a:.5,gr:[.5,1.4]})}
  for(const k2 in EX.frz)if(Math.hypot(+k2.split(",")[0]+.5-cx,+k2.split(",")[1]+.5-cy)<3)delete EX.frz[k2];exRe("g");exToast(got?"🔥 燒開草叢，找到 $"+got:"🔥 草叢燒起來了（45 秒後長回）")}
 else if(k=="ice"){let n=0;for(let s=0;s<=7;s++)tiles(px+fx*s*1.1,py+fy*s*1.1,1.4,(i,j,tt)=>{if(tt==3||tt==4){EX.frz[i+","+j]=now+30000;n++;if(E&&Math.random()<.4)vxS(E,{p:"spike",c:"#bfefff",g:[i+.5,j+.5,-.2],sz:.9,L:.7,b:1})}});if(E)vxImpact(E,5,[cx,cy,.4],1.3,0);exRe("i");exToast(n?"❄️ 水面結冰了，可以走過去（30 秒）":"❄️ 附近沒有水可以凍結")}
 else if(k=="water"){if(typeof CAM!="undefined"){CAM.st=100;CAM.ex=0}tiles(cx,cy,3,(i,j)=>{delete EX.burn[i+","+j]});if(E){vxImpact(E,2,[cx,cy,.6],1.4,0);vxS(E,{p:"splash",c:"#9ad8ff",g:[cx,cy,0],sz:2.4,L:.7,b:1})}exRe("g");exToast("💧 澆灌大地：體力回滿、草地恢復")}
 else if(k=="grow"){if(Math.random()<.6){got=150+Math.floor(Math.random()*350)}if(E){vxS(E,{p:"leaf",c:"#8aff6a",g:[cx,cy,1],sz:1.6,L:.8});vxImpact(E,3,[cx,cy,.5],1.2,0)}exToast(got?"🌿 採集到藥草，賣得 $"+got:"🌿 花草茂盛起來了")}
 else if(k=="bolt"){const w=near(9);if(w){w.stun=now+7000;w.al=0;if(E){vxFly(E,"bolt",4,[w.x,w.y,7],[w.x,w.y,.4],.12,2.2,0,()=>vxImpact(E,4,[w.x,w.y,.6],1.5,1));}exToast("⚡ 落雷！"+(N&&w.f?"Lv"+w.f.L+" 的寶可夢麻痺了（7 秒）":""))}else{if(E)vxFly(E,"bolt",4,[cx,cy,7],[cx,cy,.3],.12,2,0,()=>vxImpact(E,4,[cx,cy,.5],1.2,0));exToast("⚡ 附近沒有目標")}}
 else if(k=="gust"){if(G.ow.m){exToast("🌪️ 騎乘中無法使用");return}if(EX.gl){exGlide(2.4);exToast("🌪️ 上升氣流！")}else{EX.gl=0;exGlide(1.8);exUp();exToast("🌪️ 乘著氣流起飛！")}for(const w of OW.W){const d=Math.hypot(w.x-px,w.y-py);if(d<4&&d>.1){w.x+=(w.x-px)/d*1.5;w.y+=(w.y-py)/d*1.5}}}
 else if(k=="quake"){tiles(cx,cy,3,(i,j,tt)=>{if(tt==5||tt==6||tt==7||tt==8){EX.rk[i+","+j]=now+60000;if(Math.random()<.12)got+=300+Math.floor(Math.random()*500)}});for(const w of OW.W)if(Math.hypot(w.x-px,w.y-py)<4.5){w.stun=now+3500;w.al=0}
  if(E){vxS(E,{p:"crack",c:"#e0a048",g:[cx,cy,0],sz:4,L:1,gnd:1});vxImpact(E,8,[cx,cy,.4],1.6,1)}exRe("p");try{if(O3.fb)O3.fb.sh=.5}catch(e){}exToast(got?"🪨 碎石中找到礦石，賣得 $"+got:"🪨 大地震動，附近的寶可夢被震暈了")}
 else{let b=null,bd=80;for(const e of OW.E){if(!e.it||owGone(e))continue;const d=Math.hypot(e.x-px,e.y-py);if(d<bd){bd=d;b=e}}if(b){EX.sense={x:b.x,y:b.y,u:now+9000};exToast("🔮 感知到寶物，在 "+Math.round(bd)+" 格外（光柱指引 9 秒）")}else exToast("🔮 附近感知不到寶物")}
 if(got){G.money+=got;try{save()}catch(e){}}exBtn()}
function exRe(w){try{if(!window.W3)return;if(w=="g")W3.lastG="";if(w=="p")W3.lastP="";if(w=="i")W3.iceK=""}catch(e){}}
// ---- 每幀（接在 o3Pre 後）----
{const _p=o3Pre;o3Pre=function(dt){const r=_p.apply(this,arguments);try{exStep(dt/1000)}catch(e){console.error("ex",e)}return r}}
function exStep(s){if(S!="world")return;const now=Date.now(),px=OW.px,py=OW.py,tt=exT(px,py),C=typeof CAM!="undefined"?CAM:null;
 for(const w of OW.W)if(w.stun>now){w.vx=0;w.vy=0;w.al=0}
 if(EX.slide&&Math.hypot(EX.slide[0]-OW.px,EX.slide[1]-OW.py)>6)EX.slide=null;if(EX.slide){const S2=EX.slide,k=Math.min(1,s*5);OW.px+=(S2[0]-OW.px)*k;OW.py+=(S2[1]-OW.py)*k;OW.j=null;if(Math.hypot(S2[0]-OW.px,S2[1]-OW.py)<.08)EX.slide=null;return}
 if(EX.gl){const sink=(C&&C.st<=0)?3:.75;EX.A-=s*sink;let j=OW.j;if(!j){j={x:O3.fx||0,y:O3.fy||1}}else{const m=Math.hypot(j.x,j.y)||1;j={x:j.x/m,y:j.y/m}}OW.j={x:j.x*1.55,y:j.y*1.55};
  if(C){C.st=Math.max(0,C.st-s*5);C.idle=0}const g=o3G(OW.px,OW.py);O3.gl=Math.max(0,EX.A-g);
  if(Math.random()<s*20){const E=exE();if(E)vxS(E,{p:"beam",c:"#ffffff",beam:[[OW.px-j.x*.4+(Math.random()-.5),OW.py-j.y*.4,O3.gl+1.2+Math.random()],[OW.px-j.x*2.2,OW.py-j.y*2.2,O3.gl+1.2+Math.random()]],w:.05,L:.25,fo:.9,a:.7})}
  if(O3.gl<=.04)exLand();return}
 O3.gl=0;
 // 攀爬
 const _sl=Math.hypot(o3G(px+.3,py)-o3G(px-.3,py),o3G(px,py+.3)-o3G(px,py-.3))/.6;EX.sl=_sl;const onM=!G.ow.m&&tt!=3&&tt!=4&&_sl>(EX.cl?1.15:1.35);if(onM!=!!EX.cl){EX.cl=onM?1:0;exBtn();if(onM&&now-EX.msgT>8000){EX.msgT=now;exToast("🧗 攀爬中：消耗體力，用完會滑落")}}
 if(onM){if(OW.j){const _k=Math.max(.12,Math.min(.55,.55/Math.sqrt(1+_sl*_sl)*1.35));OW.j={x:OW.j.x*_k,y:OW.j.y*_k};if(C){C.st=Math.max(0,C.st-s*9);C.idle=0;if(C.st<=0){C.ex=1;C.run=0}}if(Math.random()<s*6){const E=exE();if(E)vxS(E,{p:"smoke",c:"#c8beb0",n:1,g:[px,py,.2],sz:.6,L:.5,a:.4,gr:[.5,1.2]})}}
  O3.clb=Math.abs(Math.sin(now/120))*.06*(OW.j?1:0);if(C&&C.ex&&EX.safe){EX.slide=EX.safe.slice();exToast("😵 體力耗盡，滑落下來了")}}
 else{O3.clb=0;if(!G.ow.m&&tt!=3&&tt!=2&&_sl<.7)EX.safe=[px,py]}
 // 冰道過期而站在深水上 → 回岸
 if(tt==3&&!G.ow.m&&!(typeof wxSwimOk=="function"&&wxSwimOk())&&!(EX.frz[Math.floor(px)+","+Math.floor(py)]>now)&&EX.safe){OW.px=EX.safe[0];OW.py=EX.safe[1];exToast("🧊 冰融化了，回到岸邊")}
 if(Math.random()<s*2)exBtn()}
// ---- 繪製：滑翔翼、冰道（沒有真 3D 時）、感知光柱、世界特效 ----
{const _f=o3Fx;o3Fx=function(c,dt,t,night){const r=_f.apply(this,arguments);try{const now=Date.now(),o={},o2={};
 const E=VXE.ow;if(E){vxStep(E,Math.min(.05,dt||.016));if(E.ad&&E.ad.draw)E.ad.draw(E,c)}
 if(!(window.W3&&W3.on))for(const k in EX.frz){if(EX.frz[k]<now){delete EX.frz[k];continue}const[i,j]=k.split(",").map(Number);const P=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(p=>o3P(p[0],O3WL+.03,p[1],{}));if(P.some(p=>p.z<0))continue;c.fillStyle="rgba(200,240,255,.78)";c.strokeStyle="rgba(255,255,255,.9)";c.lineWidth=1;c.beginPath();P.forEach((p,n)=>n?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();c.fill();c.stroke()}
 if(EX.sense&&EX.sense.u>now){const S2=EX.sense;o3P(S2.x,o3G(S2.x,S2.y),S2.y,o);o3P(S2.x,o3G(S2.x,S2.y)+14,S2.y,o2);if(o.z>0&&o2.z>0){const w=Math.max(4,.5*o.k),g=c.createLinearGradient(0,o2.y,0,o.y);g.addColorStop(0,"rgba(200,140,255,0)");g.addColorStop(1,"rgba(220,170,255,.8)");c.fillStyle=g;c.globalAlpha=.6+.3*Math.sin(t*4);c.fillRect(o.x-w/2,o2.y,w,o.y-o2.y);c.globalAlpha=1}}
 if(EX.gl){const gy=o3G(OW.px,OW.py)+O3.gl;o3P(OW.px,gy+2.35,OW.py,o);o3P(OW.px,gy+1.05,OW.py,o2);if(o.z>0){const k=o.k,w=1.9*k,h=.5*k,sw=Math.sin(t*2.2)*.06;c.save();c.translate(o.x,o.y);c.rotate(sw);
  const g=c.createLinearGradient(-w/2,0,w/2,0);g.addColorStop(0,"#2a6ad8");g.addColorStop(.5,"#ffd25a");g.addColorStop(1,"#2a6ad8");c.fillStyle=g;c.strokeStyle="rgba(20,30,60,.85)";c.lineWidth=1.5;
  c.beginPath();c.moveTo(-w/2,h*.4);c.quadraticCurveTo(0,-h*1.4,w/2,h*.4);c.quadraticCurveTo(0,-h*.35,-w/2,h*.4);c.fill();c.stroke();c.restore();
  c.strokeStyle="rgba(255,255,255,.7)";c.lineWidth=.8;c.beginPath();c.moveTo(o.x-w*.45,o.y+h*.4);c.lineTo(o2.x,o2.y);c.moveTo(o.x+w*.45,o.y+h*.4);c.lineTo(o2.x,o2.y);c.moveTo(o.x,o.y-h*.1);c.lineTo(o2.x,o2.y);c.stroke()}}}catch(e){}return r}}
// ---- 冰道（真 3D）----
function exIce3(){if(!(window.W3&&W3.on&&W3.sc))return;const now=Date.now(),K=Object.keys(EX.frz).filter(k=>EX.frz[k]>now),key=K.join("|");if(W3.iceK===key)return;W3.iceK=key;
 if(!W3.ice){W3.ice=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.1,1),new THREE.MeshLambertMaterial({color:0xcff2ff,transparent:true,opacity:.86,emissive:0x203848}),400);W3.ice.receiveShadow=true;W3.ice.frustumCulled=false;W3.sc.add(W3.ice)}
 const M=new THREE.Matrix4();let n=0;for(const k of K){if(n>=400)break;const[i,j]=k.split(",").map(Number);M.makeScale(.98,1,.98);M.setPosition(i+.5,O3WL+.03,j+.5);W3.ice.setMatrixAt(n++,M)}W3.ice.count=n;W3.ice.instanceMatrix.needsUpdate=true}
setInterval(()=>{try{exIce3();const now=Date.now();for(const k in EX.burn)if(EX.burn[k]<now){delete EX.burn[k];exRe("g")}for(const k in EX.rk)if(EX.rk[k]<now){delete EX.rk[k];exRe("p")}}catch(e){}},500);
// ---- 按鈕 ----
(function(){const st=document.createElement("style");st.textContent=`#exUi{position:fixed;right:62px;top:29%;z-index:40;display:none;flex-direction:column;gap:9px}
#exUi button{width:46px;height:46px;border-radius:50%;border:1.5px solid rgba(160,230,255,.75);background:radial-gradient(circle at 35% 30%,rgba(50,80,110,.88),rgba(10,16,28,.9));color:#fff;font-size:19px;line-height:1;padding:0;box-shadow:0 3px 10px rgba(0,0,0,.45);position:relative;touch-action:none}
#exUi button small{position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);font-size:9px;white-space:nowrap;color:#dff;text-shadow:0 1px 2px #000}
#exUi button.cd{opacity:.5}#exUi button.on{border-color:#ffd25a;box-shadow:0 0 12px #ffb020}`;document.head.appendChild(st)})();
function exBtn(){let u=document.getElementById("exUi");if(!u){u=document.createElement("div");u.id="exUi";u.innerHTML='<button id=exGl title="滑翔 (X)">🪂<small>滑翔</small></button><button id=exEl title="元素互動 (C)">✨<small>元素</small></button>';document.body.appendChild(u);
  u.querySelector("#exGl").onclick=()=>{if(EX.gl){exLand(exT(OW.px,OW.py)==3)}else exGlide()};u.querySelector("#exEl").onclick=()=>exAct()}
 const show=S=="world"&&!document.querySelector(".mnp")&&!document.getElementById("gimOv");u.style.display=show?"flex":"none";if(!show)return;
 const g=u.querySelector("#exGl");g.style.display=(EX.gl||exCanGlide())?"block":"none";g.classList.toggle("on",!!EX.gl);g.querySelector("small").textContent=EX.gl?"收起":"滑翔";
 const k=exKind(),e=u.querySelector("#exEl");e.firstChild.textContent=EX_IC[k][0];e.querySelector("small").textContent=EX_IC[k][1];e.classList.toggle("cd",EX.cd>Date.now())}
setInterval(()=>{try{exBtn()}catch(e){}},400);
addEventListener("keydown",e=>{if(S!="world")return;if(e.key=="x"||e.key=="X"){if(EX.gl)exLand(exT(OW.px,OW.py)==3);else exGlide()}else if(e.key=="c"||e.key=="C")exAct()});
