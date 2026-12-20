// ===== v216 動態世界事件（規範 13.3）=====
// 每 6 分鐘一個時段（`owh` 雜湊決定），在玩家附近 30–55 格的陸地出現一個限時事件：
//   🌟 稀有寶可夢出沒（強力稀有種，色違率 1/8，靠近 11 格內現身，光柱＋光暈）
//   🐾 寶可夢大量出現（半徑 10 格內 65% 遇到同一種，等級稍高）
//   ☄️ 流星雨（只在夜晚：天空流星＋地上 6 顆星之碎片，走過去撿：星之砂＋機率碎片）
//   🌀 時空裂隙（✋ 進入 3D 競技場限時討伐，擊倒 18 隻；首次通關大獎）
// 3D：彩色光柱＋浮空圖示；HUD 左側追蹤條 #evQ（剩餘時間、方向、距離，點了開大地圖）；大地圖標記（mapPOI 包裝）；出現時提示。
// 存檔新欄位 G.ow.wev={s:時段,d:{事件已完成},c:[已撿碎片索引]}（換時段重置）。
const EV_RARE=[147,246,371,443,633,704,782,885,133,280,607,610,179,246,447,349,173,175,374,736,696,698,840,906,909,912,996,1000];
const EV_OUT=[1,4,7,25,133,152,155,158,252,255,258,387,390,393,495,498,501,650,653,656,722,725,728,810,813,816,906,909,912,129,92,66,74,63,41,52,37,58];
const EV_INIT={},EV_SUB={},EV_ACT={};
const EV_T={rare:["🌟","稀有寶可夢出沒","#ffd25a"],out:["🐾","寶可夢大量出現","#7aff9a"],star:["☄️","流星雨","#9ad8ff"],rift:["🌀","時空裂隙","#c88aff"]};
const WEV={slot:-1,e:null,o:null,lt:0,said:-1};
function evG(){G.ow.wev=G.ow.wev||{s:-1,d:{},c:[]};const g=G.ow.wev;if(g.s!==WEV.slot){g.s=WEV.slot;g.d={};g.c=[]}return g}
function evSlot(){return Math.floor(Date.now()/36e4)}
function evLeft(){return 36e4-(Date.now()%36e4)}
function evFind(x0,y0,seed,need){for(let k=0;k<80;k++){const a=owh(seed,k,3)*6.283,r=30+owh(seed,k,5)*25,x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;try{if(x<5||y<5||x>OWN-5||y>OWN-5)continue;const t=owT(Math.floor(x),Math.floor(y));if(!owFree(x,y)||owTown(x,y)||t==7||t==3)continue;if(need&&!(t in OWA))continue;return{x:Math.floor(x)+.5,y:Math.floor(y)+.5}}catch(e){}}return null}
function evMake(){const s=evSlot();if(s===WEV.slot&&WEV.e)return;WEV.slot=s;const night=(OW.dk||0)>.35,h=owh(s,1,7);
 let k=h<.22?"rare":h<.42?"out":h<.56?"rift":h<.7?"treasure":h<.82?"storm":"sky";if(k=="sky")k=night?(owh(s,6,29)<.5?"star":"aurora"):"treasure";if(!EV_T[k])k="rare";
 const p=evFind(OW.px,OW.py,s*7+3,k=="out");if(!p){WEV.e=null;return}
 const e={k,x:p.x,y:p.y,s};if(k=="rare"){e.id=EV_RARE[Math.floor(owh(s,2,9)*EV_RARE.length)];e.sh=owh(s,3,11)<.125}
 if(k=="out"){const pool=EV_OUT.filter(id=>id<=ALL.length);e.id=pool[Math.floor(owh(s,4,13)*pool.length)]}
 if(k=="star"){e.pts=[];for(let i=0;i<6;i++){const a=owh(s,10+i,17)*6.283,r=4+owh(s,20+i,19)*14;let x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r;try{if(!owFree(x,y)){x=p.x;y=p.y}}catch(_){}e.pts.push([x,y])}}
 try{EV_INIT[k]&&EV_INIT[k](e,s,p)}catch(_){}
 WEV.e=e;evG();evClear3();if(WEV.said!==s&&S=="world"){WEV.said=s;const T=EV_T[k];try{gnItem(`${T[0]} 附近出現了「${T[1]}」${k=="rare"||k=="out"?"："+N[e.id-1]:""}（約 6 分鐘）`)}catch(_){}}}
function evDone(k){const g=evG();return!!g.d[k]}
function evNameOf(e){const T=EV_T[e.k];return T[1]+(e.k=="rare"||e.k=="out"?"・"+N[e.id-1]+(e.k=="rare"&&e.sh?"✨":""):"")}
// ---------- 3D ----------
function evIcon(t){const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.font="92px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(t,64,70);const T=new THREE.CanvasTexture(c);return T}
let EV_GLOW=null;function evGlow(){if(EV_GLOW)return EV_GLOW;const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return EV_GLOW=new THREE.CanvasTexture(c)}
function evClear3(){const o=WEV.o;if(!o)return;for(const m of o.all)if(m.parent)m.parent.remove(m);WEV.o=null}
function evBuild3(){const e=WEV.e;if(!e||WEV.o||!window.W3||!W3.sc)return;const T=EV_T[e.k],col=new THREE.Color(T[2]),o=WEV.o={all:[],stars:[],s:e.s};
 const pil=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.2,60,20,1,true),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
 const ex=e.mx??e.x,ey=e.my??e.y;pil.position.set(ex,o3G(ex,ey)+30,ey);W3.sc.add(pil);o.all.push(pil);o.pil=pil;
 const core=new THREE.Mesh(new THREE.CylinderGeometry(.16,.3,60,10,1,true),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(.85),transparent:true,opacity:.8,depthWrite:false,fog:false}));core.position.copy(pil.position);W3.sc.add(core);o.all.push(core);o.core=core;
 const gr=new THREE.Mesh(new THREE.RingGeometry(1.1,1.5,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide}));gr.rotation.x=-Math.PI/2;gr.position.set(ex,o3G(ex,ey)+.08,ey);if(e.k=="treasure")gr.visible=false;W3.sc.add(gr);o.all.push(gr);o.gr=gr;
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:evIcon(T[0]),transparent:true,depthTest:false}));sp.scale.set(1.6,1.6,1);sp.position.set(ex,o3G(ex,ey)+3.4,ey);sp.renderOrder=5;W3.sc.add(sp);o.all.push(sp);o.ic=sp;
 if(e.k=="rift"){const rg=new THREE.Mesh(new THREE.TorusGeometry(1.4,.12,12,48),new THREE.MeshBasicMaterial({color:0xd8a0ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));rg.position.set(e.x,o3G(e.x,e.y)+1.8,e.y);W3.sc.add(rg);o.all.push(rg);o.ring=rg;
  const cT=document.createElement("canvas");cT.width=cT.height=128;const cx=cT.getContext("2d"),g=cx.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(190,120,255,.9)");g.addColorStop(1,"rgba(40,0,80,0)");cx.fillStyle=g;cx.fillRect(0,0,128,128);
  const disk=new THREE.Mesh(new THREE.CircleGeometry(1.35,40),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cT),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));disk.position.copy(rg.position);W3.sc.add(disk);o.all.push(disk);o.disk=disk}
 if(e.k=="star"){e.pts.forEach((p,i)=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.28,0),new THREE.MeshBasicMaterial({color:0xbfe8ff}));m.position.set(p[0],o3G(p[0],p[1])+.6,p[1]);W3.sc.add(m);o.all.push(m);
  const h=new THREE.Sprite(new THREE.SpriteMaterial({map:evGlow(),color:0x9ad8ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));h.scale.set(1.4,1.4,1);h.position.copy(m.position);W3.sc.add(h);o.all.push(h);o.stars.push([m,h,i])});
  // 天空流星
  o.met=[];for(let i=0;i<14;i++){const g=new THREE.PlaneGeometry(9,.18);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xdff2ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));W3.sc.add(m);o.all.push(m);o.met.push({m,t:Math.random()*4})}}}
function evStep3(t,dt){const e=WEV.e,o=WEV.o;if(!e||!o)return;const g=evG(),done=evDone(e.k);o.pil.visible=o.core.visible=!done;o.gr.visible=!done&&e.k!="treasure";o.ic.visible=!done;o.gr.scale.setScalar(1+.25*Math.sin(t*2.4));o.core.material.opacity=.6+.25*Math.sin(t*3);{const dd=Math.hypot(OW.px-(e.mx??e.x),OW.py-(e.my??e.y)),nf=Math.min(1,Math.max(.25,(dd-3)/14));o.pil.material.opacity=(.22+.08*Math.sin(t*2))*nf;o.core.scale.x=o.core.scale.z=o.pil.scale.x=o.pil.scale.z=.55+.45*nf+Math.min(2,dd/60)}o.ic.position.y=o3G(e.mx??e.x,e.my??e.y)+3.4+Math.sin(t*1.6)*.2;
 if(o.ring){o.ring.rotation.y=t*.8;o.ring.rotation.x=Math.sin(t*.7)*.3;o.disk.lookAt(W3.cam.position);o.disk.material.opacity=.7+.3*Math.sin(t*3);o.ring.visible=o.disk.visible=!done}
 for(const[m,h,i]of o.stars){const got=g.c.includes(i);m.visible=h.visible=!got;m.rotation.y=t*1.5+i;m.position.y=o3G(e.pts[i][0],e.pts[i][1])+.6+Math.sin(t*2+i)*.1}
 if(o.met){const cp=W3.cam.position;for(const M of o.met){M.t-=dt;if(M.t<=0){M.t=1.2+Math.random()*3.5;M.x0=cp.x+(Math.random()-.5)*160;M.z0=cp.z+(Math.random()-.5)*160;M.y0=50+Math.random()*25;M.a=Math.random()*6.283;M.l=0}
  M.l+=dt;const u=Math.min(1,M.l/.9),dx=Math.cos(M.a),dz=Math.sin(M.a);M.m.position.set(M.x0+dx*u*40,M.y0-u*14,M.z0+dz*u*40);M.m.rotation.set(0,-M.a,-.33);M.m.lookAt(cp);M.m.rotateZ(Math.atan2(-14,40));M.m.material.opacity=u<1?Math.sin(u*Math.PI)*.9:0}}}
// ---------- 邏輯 ----------
function evLogic(){const e=WEV.e;if(!e||S!="world")return;const g=evG(),d=Math.hypot(OW.px-e.x,OW.py-e.y);
 if(e.k=="rare"&&!g.d.rare&&d<11&&!OW.W.some(w=>w.evr)){let L=topL?Math.max(5,topL()+Math.floor(Math.random()*5)):20;const f=mk(e.id,L);f.s=e.sh?1:0;f.evr=1;f.hp=mh(f);const w={f,x:e.x,y:e.y,a:0,vx:0,vy:0,t:0,evr:1};OW.W.push(w);try{ecoInit(w).tp="cur"}catch(_){}}
 if(e.k=="star")e.pts.forEach((p,i)=>{if(!g.c.includes(i)&&Math.hypot(OW.px-p[0],OW.py-p[1])<1.6){g.c.push(i);const sd=40+Math.floor(Math.random()*40),wf=Math.random()<.15?.1:0;if(G.ss)G.ss.sd+=sd;if(wf)G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;try{gnItem(`☄️ 撿到星之碎片（${g.c.length}/6）：✨ 星之砂 ${sd}${wf?"・🌟 碎片 +0.1":""}`)}catch(_){}if(g.c.length>=6){g.d.star=1;G.ow.wt=(G.ow.wt||0)+1;try{gnQuest("☄️ 流星雨","收集了全部星之碎片・祈願卷 ×1")}catch(_){}}try{save()}catch(_){}}})}
// 稀有寶可夢：開戰就算完成
{const _s=start;start=function(k,f){try{if(k=="wild"&&f&&f[0]&&f[0].evr){evG().d.rare=1;try{save()}catch(_){}}}catch(e){}return _s.apply(this,arguments)}}
// 大量出現：附近 65% 換成同一種
{const _w=wildFoe;wildFoe=function(i){const f=_w.apply(this,arguments);try{const e=WEV.e;if(e&&e.k=="out"&&S=="world"&&Math.hypot(OW.px-e.x,OW.py-e.y)<14&&Math.random()<.65){const g=mk(e.id,Math.max(2,f.L+2));try{bst(g,1)}catch(_){}g.evo=1;return g}}catch(e){}return f}}
// 時空裂隙：✋ 進入
let EV_RF=0;
function evRift(){const e=WEV.e;if(!e||e.k!="rift")return;const m=duLead();if(!m){M="隊伍都倒下了";return draw()}go("a3");try{if(!A3)A3={ph:"menu",mode:"c",sel:null,k:{},run:null};a3Build();a3Start("c",m);const R=A3.run;R.evr={goal:18};R.guards=[];a3Ban("🌀 時空裂隙：限時擊倒 18 隻",3.2);draw()}catch(err){console.error(err);go("world")}}
{const _k=a3Kill;a3Kill=function(en){const r=A3&&A3.run;const x=_k.apply(this,arguments);try{if(r&&r.evr&&!r.over){if(r.kills>=r.evr.goal){r.guards=[];a3End("win")}else if(r.kills%6==0)a3Ban(`裂隙還剩 ${r.evr.goal-r.kills} 隻`,1.3)}}catch(_){}return x}}
{const _e=a3End;a3End=function(res){const r=A3&&A3.run,ev=r&&r.evr;if(ev&&res=="win")r.guards=[];const x=_e.apply(this,arguments);if(ev&&!ev.fin){ev.fin=1;const won=res=="win";let rw="";
 if(won){const g=evG(),first=!g.d.rift;g.d.rift=1;const m=Math.round((first?120000:20000)*(1+topL()/60));G.money+=m;if(G.ss)G.ss.sd+=first?200:40;if(first)G.ow.wf=Math.round(((G.ow.wf||0)+.5)*10)/10;try{if(first&&typeof bdRelic=="function")bdRelic(null,5)}catch(_){}try{save()}catch(_){}rw=`💰 $${m.toLocaleString()}・✨ ${first?200:40}${first?"・🌟 碎片 +0.5・🏺 5★ 遺珍":""}`}
 setTimeout(()=>{try{a3Over(`<div class=card style="text-align:center"><h3 style="margin:4px 0">${won?"🌀 裂隙封閉了":"💀 被裂隙吞沒"}</h3>${rw}</div><button class=a3c onclick="a3Menu();go('world')"><span class=a3i>🌍</span><span><b>回到大世界</b></span></button>`)}catch(_){go("world")}},1400)}return x}}
{const _a=actCur;actCur=function(){try{const e=WEV.e;if(e&&EV_ACT[e.k]&&S=="world"&&!evDone(e.k)){const r=EV_ACT[e.k](e);if(r)return r}if(e&&e.k=="rift"&&S=="world"&&!evDone("rift")&&Math.hypot(OW.px-e.x,OW.py-e.y)<2.8)return{isConnected:true,textContent:"🌀 進入時空裂隙",style:{opacity:1},onclick:evRift}}catch(_){}return _a.apply(this,arguments)}}
// ---------- HUD ----------
function evHud(){let q=document.getElementById("evQ");if(!q){q=document.createElement("div");q.id="evQ";q.style.cssText="position:fixed;left:10px;z-index:30;max-width:230px;padding:6px 12px 7px;border-left:3px solid #7aff9a;background:linear-gradient(90deg,rgba(8,10,22,.78),rgba(8,10,22,0));color:#eef;font:13px/1.45 'Noto Serif TC',serif;cursor:pointer;text-shadow:0 1px 3px #000";document.body.appendChild(q);q.onclick=()=>{try{mapOpen()}catch(e){}}}
 const e=WEV.e,show=!!(e&&S=="world"&&!(typeof SXR!="undefined"&&SXR.on)&&!evDone(e.k)&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv,#migOv"));q.style.display=show?"block":"none";if(!show)return;
 const sq=document.getElementById("sxQ"),sqr=sq&&sq.style.display!="none"?sq.getBoundingClientRect():null;q.style.top=(sqr?sqr.bottom+6:184)+"px";const T=EV_T[e.k];q.style.borderLeftColor=T[2];
 const tx=e.mx??e.x,ty=e.my??e.y,d=Math.hypot(tx-OW.px,ty-OW.py),a=Math.atan2(tx-OW.px,ty-OW.py)-(O3.yaw||0)+Math.PI,arr=["↑","↗","→","↘","↓","↙","←","↖"][((Math.round(-a/(Math.PI/4))%8)+8)%8],L=evLeft(),mm=Math.floor(L/6e4),ss=Math.floor(L/1e3)%60;
 const sub=EV_SUB[e.k]?EV_SUB[e.k](e,d):e.k=="star"?`星之碎片 ${evG().c.length}/6`:e.k=="rift"?"靠近後按 ✋ 進入":e.k=="out"?(d<14?"你在大量出現的範圍內！":"範圍內 65% 遇到同一種"):"靠近就會現身";
 q.innerHTML=`<div style="color:${T[2]};font-size:11px;letter-spacing:1px">${T[0]} 限時事件・剩 ${mm}:${String(ss).padStart(2,"0")}</div><div>${evNameOf(e)}</div><div style="color:#b9c3dd;font-size:11px">${arr} ${Math.round(d)} m・${sub}</div>`}
{const _m=mapPOI;mapPOI=function(){const P=_m.apply(this,arguments);try{const e=WEV.e;if(e&&!evDone(e.k)){const T=EV_T[e.k];P.push({x:e.mx??e.x,y:e.my??e.y,ic:T[0],n:evNameOf(e),c:T[2],k:"ev"})}}catch(_){}return P}}
// ---------- 迴圈 ----------
setInterval(()=>{try{if(typeof OW=="undefined"||!OW.T||S!="world")return evHud&&document.getElementById("evQ")&&(document.getElementById("evQ").style.display="none");if(evSlot()!==WEV.slot)WEV.e=null;evMake();evLogic();evHud()}catch(e){console.error("ev",e)}},400);
{const _w=w3Frame;w3Frame=function(tm){try{if(WEV.e&&S=="world"){evBuild3();const t=tm/1000,dt=Math.min(.1,Math.max(0,t-(WEV.lt||t)));WEV.lt=t;evStep3(t,dt)}if(WEV.o&&(!WEV.e||WEV.o.s!==WEV.e.s||S!="world"&&false))evClear3()}catch(e){}return _w.apply(this,arguments)}}
