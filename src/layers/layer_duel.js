// ===== 魔王對決（PokéBorne 風格一對一即時動作戰）：一般魔王每日輪替；神域巨像在開放日登場 =====
// 場景：duel/<theme>.webp（Blender 正交相機 pitch 40°、ortho 26、1024²；世界座標 x,y 地面，z 高度）
const DUB=location.pathname.replace(/[^/]*$/,"")+"duel/",DUK=1024/26,DUCY=.766,DUCZ=.643,DUR=7.3;
const DU_TORCH=[[-9.77,9.7],[9.77,9.7],[-9.77,2.8],[9.77,2.8],[-9.77,-5.2],[9.77,-5.2],[-5.1,10.7],[5.1,10.7]];
let DU=null;
const duImg={};function duBg(t){if(!duImg[t]){const i=new Image();i.src=DUB+t+".webp";duImg[t]=i}return duImg[t]}
// ---------- 一般魔王（每日輪替） ----------
const DU_POOL=[149,248,373,376,445,635,706,784,887,998,6,130,212,282,448,94,248,461,609,612,697,715,724,727,730,823,887,908,911,914,1018];
function duLead(){const u=G.team.find(u=>G.mons[u]&&G.mons[u].hp>0);return u!=null?G.mons[u]:null}
function duDaily(){const d=czDay();let sd=d*7919;const R=()=>{sd=(sd*16807+11)%2147483647;return sd/2147483647};const P=DU_POOL.slice().sort(()=>R()-.5),lead=duLead(),L0=lead?lead.L:30;
  return[["普通",8,"dungeon",1],["困難",18,"crimson",1.6],["惡夢",30,"dungeon",2.4]].map((x,i)=>({id:P[i],tier:x[0],L:Math.min(LM,L0+x[1]),th:x[2],rw:x[3],key:"d"+i}))}
function duG(){const o=G.ow;o.du=o.du||{};const d=czDay();if(o.du.d!=d){o.du.d=d;o.du.wins=0}o.du.best=o.du.best||{};return o.du}
// ---------- 起始寶珠（整場被動） ----------
const DU_ORB=[["⚔️","猛攻","攻擊傷害 +20%","atk"],["⏳","時之砂","技能冷卻 -25%","cd"],["💨","疾風","閃避距離＋無敵時間加長","dash"],["🛡️","明鏡","格擋判定 +60%，反擊傷害 ×1.5","par"],["💠","Z 之心","終極技能量累積 +40%","ult"],["🩸","吸血","造成傷害的 4% 回復 HP","vamp"],["✨","再起","多一次復活","rev"],["🎯","慧眼","暴擊率 +15%","crit"]];
const duHas=k=>DU&&DU.orbs.includes(k);
// ---------- 開始 ----------
function duelUi(){return`<div style="height:60vh"></div>`}
function duelStart(o){const me=duLead();if(!me){M="隊伍都倒下了，先回寶可夢中心";return draw()}
  const z=o.cz?czBy(o.cz):null;let boss;
  if(z){const L=Math.min(LM,Math.max(60,topL()+30));boss={id:z.id,fm:z.fm,s:0,L,n:z.n,ty:z.ty,col:z.c,mv:z.mv.map(m=>[m[0],m[1],m[2],m[3]]),hpM:2600,dmg:26,cd:1.5,sp:3.1,size:6.2,th:"cosmic",cz:z.k,img:z.img}}
  else{const t=o.d;const f={id:t.id,L:t.L,foe:1,lm:[]};let mv=[];try{mv=mvs(f).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]).slice(0,4)}catch(e){}if(!mv.length)mv=[["猛撞",0,80]];
   boss={id:t.id,fm:0,s:0,L:t.L,n:N[t.id-1],ty:ty(t.id),col:TC[ty(t.id)[0]],mv,hpM:1500*t.rw,dmg:15+t.rw*3,cd:2.1-t.rw*.15,sp:2.6+t.rw*.2,size:4.6,th:t.th,key:t.key,rw:t.rw,tier:t.tier}}
  const ratio=Math.max(.5,boss.L/Math.max(1,me.L));boss.max=Math.round(boss.hpM*ratio);boss.hp=boss.max;boss.dmg*=Math.min(1.8,Math.pow(ratio,.7));
  let sk=[];try{sk=mvs(me).filter(x=>x[2]>0).sort((a,b)=>b[2]-a[2]).slice(0,3)}catch(e){}while(sk.length<3)sk.push([["撞擊","衝撞","破壞光線"][sk.length],ty(me.id)[0],60]);
  DU={me,boss,orbs:[],z,o,t:0,run:0,res:null,ratio,sk,
   p:{x:0,y:-4.5,z:0,vx:0,vy:0,face:1,hp:100,max:100,rev:z?1:2,dash:0,dcd:0,inv:0,par:0,pcd:0,acd:0,combo:0,ct:0,s1:0,s2:0,ult:0,flash:0,hurt:0,atkT:0,pcr:0,dashT:-9},
   b:{x:0,y:4,z:0,face:-1,st:"intro",t:1.2,atk:null,cd:2,flash:0,stag:0,poise:0,ph:1,lean:0,atkT:0},
   fx:[],pt:[],tx:[],pops:[],tg:[],pj:[],shake:0,hs:0,slow:0,splash:null,dark:0,keys:{},joy:null};
  if(z){const g=czG();g.t[z.k]=(g.t[z.k]||0)+1;save()}
  S="duel";draw();duBuild();duBg(boss.th);DU.run=1;DU.go=0;DU.last=performance.now();requestAnimationFrame(duLoop);duOrbPick(()=>{const go=()=>{DU.go=1;DU.last=performance.now()};if(z)czIntro(z,go);else duCard(go)})}
function duOrbPick(done){const pool=DU_ORB.slice().sort(()=>Math.random()-.5).slice(0,3),ov=document.createElement("div");ov.className="duOv";
  ov.innerHTML=`<div class=duT>✦ 選擇起始寶珠 ✦</div><small>這場戰鬥中持續生效</small><div class=duOrbs>${pool.map((o,i)=>`<div class=duOrb data-i=${i} style="animation-delay:${i*.08}s"><div class=oi>${o[0]}</div><b>${o[1]}</b><small>${o[2]}</small></div>`).join("")}</div>`;
  DU.root.appendChild(ov);ov.querySelectorAll(".duOrb").forEach(el=>el.onclick=()=>{DU.orbs.push(pool[+el.dataset.i][3]);if(duHas("rev"))DU.p.rev++;ov.remove();done()})}
function duCard(done){const b=DU.boss,u=typeof pxURL=="function"?pxURL(b.id,0,0):null,ov=document.createElement("div");ov.className="duOv";
  const mech=[["連續招式",`會使用 ${b.mv.slice(0,2).map(x=>x[0]).join("、")}`],["狂暴","HP 低於一半時速度與攻擊頻率提升"]];
  ov.innerHTML=`<div class=duCard style="--c:${b.col}"><div class=cimg>${u?`<img src="${u}">`:""}<span class=rk>RANK<br><b>${b.tier=="惡夢"?"Ⅳ":b.tier=="困難"?"Ⅲ":"Ⅱ"}</b></span><span class=lv>Lv${b.L}</span></div><div class=cn>${b.n}</div><div class=ct>${b.ty.map(t=>TCN[t]).join(" ✦ ")} ✦ ${b.tier}魔王</div>${mech.map((m,i)=>`<div class=cm><i>${i?"◐":"⬢"}</i><span><b>${m[0]}</b>　${m[1]}</span></div>`).join("")}</div>`;
  DU.root.appendChild(ov);let ok=0;const go=()=>{if(ok)return;ok=1;ov.remove();done()};ov.onclick=go;setTimeout(go,3000)}
// ---------- DOM ----------
{const st=document.createElement("style");st.textContent=`
#duRoot{position:fixed;inset:0;z-index:90;background:#05060c;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#duRoot canvas{position:absolute;inset:0;width:100%;height:100%}
#duRoot .duBtns{position:absolute;right:max(10px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:210px;height:210px;pointer-events:none}
#duRoot .duBtns button{position:absolute;pointer-events:auto;margin:0;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.55);background:radial-gradient(circle at 40% 35%,rgba(90,110,170,.75),rgba(20,26,50,.85));color:#fff;font:900 15px "DotGothic16",sans-serif;text-shadow:0 1px 2px #000;box-shadow:0 4px 12px #0009}
#duRoot .duBtns button:active{transform:scale(.92)}
#duRoot .bA{right:0;bottom:0;width:86px;height:86px;font-size:22px!important;background:radial-gradient(circle at 40% 35%,#ff8a5a,#a8281a)!important;border-color:#ffd0b0!important}
#duRoot .bD{right:96px;bottom:0;width:58px;height:58px}#duRoot .bP{right:0;bottom:96px;width:58px;height:58px;background:radial-gradient(circle at 40% 35%,#ffe27a,#a87010)!important;color:#3a2000!important}
#duRoot .b1{right:86px;bottom:66px;width:56px;height:56px;font-size:12px!important}#duRoot .b2{right:66px;bottom:128px;width:56px;height:56px;font-size:12px!important}#duRoot .bU{right:150px;bottom:96px;width:52px;height:52px;background:radial-gradient(circle at 40% 35%,#ff7ad8,#6a1a8a)!important}
#duRoot .bU.off{opacity:.35}
#duRoot .duX{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));margin:0;padding:6px 12px;font-size:12px;border-radius:10px;background:#0008;border:1px solid #fff4;color:#fff;z-index:5}
.duOv{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(4,6,16,.82);color:#fff;font-family:serif;text-align:center;padding:12px}
.duT{font-size:22px;letter-spacing:3px;text-shadow:0 2px 0 #000}
.duOrbs{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.duOrb{width:min(28vw,150px);cursor:pointer;border-radius:12px;border:2px solid #9ab8ff;background:linear-gradient(170deg,#2a2f48,#12162a);padding:10px 8px;box-shadow:0 6px 18px #000a;animation:duIn .4s backwards}
.duOrb .oi{font-size:38px;margin:6px 0}.duOrb b{display:block;font-size:16px}.duOrb small{display:block;font:12px sans-serif;opacity:.85;margin-top:4px}
@keyframes duIn{from{transform:translateY(24px);opacity:0}}
.duCard{width:min(78vw,320px);border-radius:16px;padding:8px;background:linear-gradient(160deg,#f4f6ff,#c8d0e8);box-shadow:0 10px 30px #000c,0 0 0 3px var(--c);color:#223;animation:duCd 3s forwards;text-align:left}
@keyframes duCd{0%{transform:scale(.6) rotate(-6deg);opacity:0}12%{transform:scale(1.04);opacity:1}20%{transform:none}88%{opacity:1}100%{opacity:0}}
.duCard .cimg{position:relative;height:190px;border-radius:10px;overflow:hidden;background:radial-gradient(circle at 50% 40%,var(--c),#1a1a3a 75%)}
.duCard .cimg img{position:absolute;inset:8px;width:calc(100% - 16px);height:calc(100% - 16px);object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 6px 4px #000a)}
.duCard .rk{position:absolute;left:8px;top:8px;background:#1a1f3a;color:#fff;border-radius:8px;padding:4px 8px;font-size:12px;line-height:1.1;text-align:center;border:2px solid var(--c)}.duCard .rk b{font-size:18px}
.duCard .lv{position:absolute;right:10px;top:4px;color:#fff;font-size:34px;font-weight:900;text-shadow:0 3px 0 #000}
.duCard .cn{margin:-18px 10px 0;position:relative;background:linear-gradient(90deg,var(--c),#2a2f5a);color:#fff;border-radius:10px;padding:6px 12px;font-size:22px;font-weight:900;text-shadow:0 2px 0 #000}
.duCard .ct{text-align:right;font-size:11px;letter-spacing:2px;margin:4px 6px}.duCard .cm{display:flex;gap:6px;margin:4px;font:12px sans-serif}.duCard .cm i{font-style:normal;color:#c83a5a}
.duRes{position:absolute;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:radial-gradient(circle,#1a2040ee,#05060cf5);color:#fff;font-family:serif;text-align:center;padding:16px}
.duRes h2{font-size:min(10vw,44px);margin:0;letter-spacing:6px;text-shadow:0 3px 0 #000,0 0 20px var(--c)}
.duRes button{padding:12px 26px;font-size:16px;border-radius:12px;border:2px solid #fff6;background:#2b3a6a;color:#fff;margin:4px}`;document.head.appendChild(st)}
function duBuild(){let r=document.getElementById("duRoot");if(r)r.remove();r=document.createElement("div");r.id="duRoot";
  r.innerHTML=`<canvas id=duCv></canvas><button class=duX>✕ 撤退</button><div class=duBtns><button class=bU>極</button><button class=b2>技2</button><button class=b1>技1</button><button class=bP>擋</button><button class=bD>閃</button><button class=bA>攻</button></div>`;document.body.appendChild(r);DU.root=r;DU.cv=r.querySelector("canvas");
  const B2={bA:()=>duAtk(),b1:()=>duSkill(1),b2:()=>duSkill(2),bD:()=>duDash(),bP:()=>duParry(),bU:()=>duUlt()};for(const k in B2){const el=r.querySelector("."+k);el.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();if(DU&&DU.go&&!DU.res)B2[k]()})}
  r.querySelector(".duX").onclick=()=>{if(DU&&DU.run&&!DU.res)duEnd(0,1)};
  const cv=DU.cv;cv.addEventListener("pointerdown",e=>{if(!DU)return;const rc=cv.getBoundingClientRect();if(e.clientX-rc.left<rc.width*.55){DU.joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0};cv.setPointerCapture(e.pointerId)}});
  cv.addEventListener("pointermove",e=>{const j=DU&&DU.joy;if(!j||j.id!=e.pointerId)return;const dx=e.clientX-j.ox,dy=e.clientY-j.oy,L=Math.hypot(dx,dy),m=Math.min(1,L/55);j.x=L?dx/L*m:0;j.y=L?dy/L*m:0});
  const up=e=>{if(DU&&DU.joy&&DU.joy.id==e.pointerId)DU.joy=null};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up)}
addEventListener("keydown",e=>{if(S!="duel"||!DU)return;const k=e.key.toLowerCase();DU.keys[k]=1;if(!DU.go||DU.res||e.repeat)return;if(k=="j")duAtk();if(k=="k")duSkill(1);if(k=="l")duSkill(2);if(k==" "){duDash();e.preventDefault()}if(k=="f")duParry();if(k=="u")duUlt()});
addEventListener("keyup",e=>{if(DU)DU.keys[e.key.toLowerCase()]=0});
// ---------- 玩家動作 ----------
const duDist=()=>Math.hypot(DU.b.x-DU.p.x,DU.b.y-DU.p.y);
function duAim(){const p=DU.p,b=DU.b,dx=b.x-p.x,dy=b.y-p.y,L=Math.hypot(dx,dy)||1;return[dx/L,dy/L]}
function duAtk(){const p=DU.p;if(p.acd>0||p.dash>0)return;p.combo=p.ct>0?(p.combo+1)%3:0;p.ct=.8;p.acd=p.combo==2?.5:.32;p.atkT=.2;const[ax,ay]=duAim();p.face=ax>=0?1:-1;const t=ty(DU.me.id)[0],big=p.combo==2;
  if(duDist()<3.4){p.x+=ax*.5;p.y+=ay*.5;DU.fx.push({k:"slash",x:p.x+ax*1.2,y:p.y+ay*1.2,a:Math.atan2(ay,ax),r:big?2.2:1.6,l:0,L:.22,c:TC[t],f:p.combo%2});duHitB((big?1.8:1)*10,t,big)}
  else DU.pj.push({x:p.x+ax*.8,y:p.y+ay*.8,vx:ax*17,vy:ay*17,l:0,d:(big?1.8:1)*9,t,r:big?.5:.32,c:TC[t]})}
function duSkill(i){const p=DU.p,k="s"+i;if(p[k]>0||p.dash>0)return;const s=DU.sk[i-1],t=s[1],cd=(i==1?5:9)*(duHas("cd")?.75:1);p[k]=cd;p.atkT=.35;duSplash(s[0],TC[t]);const[ax,ay]=duAim(),pw=Math.max(.7,Math.min(1.6,(s[2]||80)/100));
  if(i==1){for(let n=-2;n<=2;n++){const a=Math.atan2(ay,ax)+n*.16;DU.pj.push({x:p.x,y:p.y,vx:Math.cos(a)*15,vy:Math.sin(a)*15,l:0,d:11*pw,t,r:.45,c:TC[t]})}}
  else{const b=DU.b;DU.tg.push({k:"boom",x:b.x,y:b.y,r:2.6,l:0,L:.38,c:TC[t],mine:1,d:55*pw,t})}}
function duDash(){const p=DU.p;if(p.dcd>0)return;let[ix,iy]=duIn();if(!ix&&!iy){const[ax,ay]=duAim();ix=-ax;iy=-ay}const L=Math.hypot(ix,iy)||1,dl=duHas("dash")?1.3:1;p.vx=ix/L*17*dl;p.vy=iy/L*17*dl;p.dash=.2*dl;p.inv=.32*dl;p.dcd=.75;p.dashT=DU.t;for(let k=0;k<10;k++)duPt(p.x,p.y,.4,"#cfe",3)}
function duParry(){const p=DU.p;if(p.pcd>0)return;p.par=.24*(duHas("par")?1.6:1);p.pcd=.8;DU.fx.push({k:"ring",x:p.x,y:p.y,r0:.6,r1:1.6,l:0,L:.25,c:"#ffe27a"})}
function duUlt(){const p=DU.p;if(p.ult<100)return;p.ult=0;const s=DU.sk[0],t=s[1];DU.dark=1.4;DU.slow=.6;duSplash("終極・"+s[0],TC[t],1);const b=DU.b;
  for(let i=0;i<6;i++)setTimeout(()=>{if(!DU||DU.res)return;DU.fx.push({k:"burst",x:b.x+(Math.random()-.5)*2,y:b.y+(Math.random()-.5)*1.4,r:2.6,l:0,L:.45,c:TC[t]});duHitB(DU.z?28:40,t,1,1);DU.shake=.5},350+i*140)}
function duIn(){const k=DU.keys;let x=(k.d||k.arrowright?1:0)-(k.a||k.arrowleft?1:0),y=(k.w||k.arrowup?1:0)-(k.s||k.arrowdown?1:0);if(DU.joy){x=DU.joy.x;y=-DU.joy.y}return[x,y]}
function duHitB(d,t,big,ult){const b=DU.b,p=DU.p;let e=1;try{e=eff(t,DU.boss.ty)}catch(x){}if(e==0)e=.35;let cr=Math.random()<.08+(duHas("crit")?.15:0)||p.pcr>0;if(p.pcr>0&&!ult)p.pcr--;
  let dmg=d*e*(cr?1.6:1)*(duHas("atk")?1.2:1)*(b.stag>0?1.5:1)/Math.pow(DU.ratio,.6);dmg=Math.max(1,Math.round(dmg));DU.boss.hp=Math.max(0,DU.boss.hp-dmg);b.flash=.12;b.poise+=dmg;
  p.ult=Math.min(100,p.ult+(ult?0:dmg/DU.boss.max*260*(duHas("ult")?1.4:1)));if(duHas("vamp"))p.hp=Math.min(p.max,p.hp+dmg/DU.boss.max*100*.04*8);
  DU.tx.push({x:b.x+(Math.random()-.5),y:b.y,z:DU.boss.size*.7,t:String(dmg),c:cr?"#ffd84a":e>=2?"#ff8a5a":e<1?"#9ab":"#fff",l:0,big:cr||big});
  if(cr)DU.pops.push({t:"CRITICAL",c:"#ffd84a",l:0});if(e>=2&&Math.random()<.3)DU.pops.push({t:"效果絕佳！",c:"#ff8a5a",l:0});
  DU.hs=Math.max(DU.hs,big?.07:.035);DU.shake=Math.max(DU.shake,big?.25:.1);for(let k=0;k<(big?14:7);k++)duPt(b.x,b.y,DU.boss.size*.4,k%2?"#fff":TC[t],big?6:4);
  if(b.poise>DU.boss.max*.16&&b.st!="stag"){b.poise=0;duStagger(1.1,"BREAK!")}}
function duStagger(t,txt){const b=DU.b;b.st="stag";b.t=t;b.stag=t;b.atk=null;DU.tg=DU.tg.filter(g=>g.mine);DU.pops.push({t:txt,c:"#8affff",l:0,big:1})}
function duPt(x,y,z,c,s){DU.pt.push({x,y,z,vx:(Math.random()-.5)*s,vy:(Math.random()-.5)*s,vz:Math.random()*s*.8,l:0,L:.4+Math.random()*.4,c,s:2+Math.random()*3})}
function duSplash(t,c,big){DU.splash={t,c,l:0,big:!!big}}
// ---------- 魔王 AI ----------
const DU_SH=["circle","cone","line","ring","multi","charge","nova"];
function duPick(){const B2=DU.boss,b=DU.b,n=B2.mv.length,i=Math.floor(Math.random()*n),mv=B2.mv[i],ult=DU.z&&mv[2]>=Math.max(...B2.mv.map(x=>x[2]));let sh=ult?"nova":DU_SH[(i+Math.floor(Math.random()*3))%6];
  if(duDist()>7&&sh=="ring")sh="line";if(duDist()<2.5&&sh=="charge")sh="ring";return{mv,i,sh,ult}}
function duBossStep(dt){const B2=DU.boss,b=DU.b,p=DU.p;if(b.flash>0)b.flash-=dt;if(b.stag>0)b.stag-=dt;b.atkT=Math.max(0,b.atkT-dt);
  if(B2.hp<=B2.max*.5&&b.ph==1){b.ph=2;duSplash("狂暴化！",B2.col,1);DU.shake=.6;DU.fx.push({k:"ring",x:b.x,y:b.y,r0:1,r1:6,l:0,L:.6,c:B2.col})}
  const spd=B2.sp*(b.ph==2?1.3:1),dx=p.x-b.x,dy=p.y-b.y,L=Math.hypot(dx,dy)||1;b.face=dx>=0?1:-1;
  if(b.st=="intro"){b.t-=dt;if(b.t<=0)b.st="chase";return}
  if(b.st=="stag"){b.t-=dt;if(b.t<=0)b.st="chase";return}
  if(b.st=="chase"){if(L>3.2){b.x+=dx/L*spd*dt;b.y+=dy/L*spd*dt}b.cd-=dt;if(b.cd<=0){const a=duPick();b.st="tele";b.atk=a;duTele(a);b.t=a.tw}}
  else if(b.st=="tele"){b.t-=dt;if(b.atk.sh=="charge"){/* 站定蓄力 */}if(b.t<=0){duExec(b.atk);b.st="rec";b.t=.55;b.atkT=.3}}
  else if(b.st=="rec"){b.t-=dt;if(b.t<=0){b.st="chase";b.cd=B2.cd*(b.ph==2?.72:1)*(.8+Math.random()*.5)}}}
function duTele(a){const B2=DU.boss,b=DU.b,p=DU.p,[ax,ay]=[p.x-b.x,p.y-b.y],L=Math.hypot(ax,ay)||1,ang=Math.atan2(ay,ax);a.tw=(a.ult?1.9:1.05)*(DU.z?.9:1)*(b.ph==2?.85:1);const c=TC[a.mv[1]]||"#f44";
  duSplash(a.mv[0],c,a.ult);if(DU.z&&typeof czCut=="function"&&(a.ult||Math.random()<.35))duCzBanner(a);
  const G2=[];if(a.sh=="circle")G2.push({k:"circle",x:p.x,y:p.y,r:2.3});
  else if(a.sh=="multi")for(let n=0;n<5;n++)G2.push({k:"circle",x:p.x+(Math.random()-.5)*5,y:p.y+(Math.random()-.5)*4,r:1.5,dl:n*.12});
  else if(a.sh=="cone")G2.push({k:"cone",x:b.x,y:b.y,a:ang,r:6,w:1.0});
  else if(a.sh=="line")G2.push({k:"line",x:b.x,y:b.y,a:ang,len:17,w:1.9});
  else if(a.sh=="ring")G2.push({k:"ring",x:b.x,y:b.y,r0:1.8,r:5.2});
  else if(a.sh=="charge"){G2.push({k:"line",x:b.x,y:b.y,a:ang,len:Math.min(15,L+3),w:2.6,charge:1})}
  else if(a.sh=="nova")G2.push({k:"nova",x:0,y:0,r:DUR+1,sx:p.x+(Math.random()-.5)*6,sy:p.y+(Math.random()-.5)*4,sr:1.9});
  for(const g of G2){g.l=-(g.dl||0);g.L=a.tw-(g.dl?0:0);g.c=c;g.mv=a;DU.tg.push(g)}}
function duIn2(g,x,y){if(g.k=="circle")return Math.hypot(x-g.x,y-g.y)<g.r;if(g.k=="ring"){const d=Math.hypot(x-g.x,y-g.y);return d>g.r0&&d<g.r}
  if(g.k=="nova")return Math.hypot(x-g.sx,y-g.sy)>g.sr;const dx=x-g.x,dy=y-g.y,c=Math.cos(g.a),s=Math.sin(g.a),u=dx*c+dy*s,v=-dx*s+dy*c;
  if(g.k=="line")return u>0&&u<g.len&&Math.abs(v)<g.w/2;if(g.k=="cone")return u>0&&Math.hypot(dx,dy)<g.r&&Math.abs(Math.atan2(v,u))<g.w;return false}
function duExec(a){const b=DU.b;for(const g of DU.tg)if(g.mv===a&&g.charge){b.x+=Math.cos(g.a)*g.len*.85;b.y+=Math.sin(g.a)*g.len*.85;duClamp(b)}}
function duTgHit(g){const p=DU.p,B2=DU.boss;if(g.mine){/* 玩家技能爆炸 */DU.fx.push({k:"burst",x:g.x,y:g.y,r:g.r,l:0,L:.45,c:g.c});if(Math.hypot(DU.b.x-g.x,DU.b.y-g.y)<g.r+1)duHitB(g.d,g.t,1);return}
  DU.fx.push({k:g.k=="line"?"beam":"burst",x:g.x,y:g.y,a:g.a,len:g.len,w:g.w,r:g.k=="nova"?6:(g.r||2),l:0,L:.4,c:g.c});DU.shake=Math.max(DU.shake,g.mv.ult?.8:.35);
  if(!duIn2(g,p.x,p.y)||p.hp<=0)return;
  if(p.par>0){p.par=0;p.pcd=.2;p.inv=.4;DU.hs=.16;DU.slow=.35;DU.shake=.5;DU.pops.push({t:"PARRY!",c:"#ffd84a",l:0,big:1});p.ult=Math.min(100,p.ult+15);duHitB(B2.max*.035*(duHas("par")?1.5:1)*Math.pow(DU.ratio,.6),ty(DU.me.id)[0],1);duStagger(1.4,"STAGGER");for(let k=0;k<26;k++)duPt(p.x,p.y,1,"#ffe27a",8);return}
  if(p.inv>0){if(DU.t-p.dashT<.3){DU.pops.push({t:"PERFECT DODGE",c:"#8affff",l:0,big:1});DU.slow=.45;p.pcr=3;p.ult=Math.min(100,p.ult+8)}else DU.pops.push({t:"DODGED",c:"#cfe",l:0});return}
  const d=Math.round(B2.dmg*(g.mv.ult?2.2:1)*(g.k=="circle"&&g.r<2?.6:1));p.hp=Math.max(0,p.hp-d);p.hurt=.3;p.flash=.15;p.inv=.5;DU.tx.push({x:p.x,y:p.y,z:2,t:"-"+d,c:"#ff5a5a",l:0,big:1});DU.flashR=.25;
  const k2=Math.hypot(p.x-g.x,p.y-g.y)||1;p.vx+=(p.x-g.x)/k2*9;p.vy+=(p.y-g.y)/k2*9;
  if(p.hp<=0){if(p.rev>0){p.rev--;setTimeout(()=>{if(!DU||DU.res)return;p.hp=p.max*.6;p.inv=1.5;DU.pops.push({t:p.rev?`復活！剩 ${p.rev} 次`:"NO REVIVES LEFT",c:"#ff8ad8",l:0,big:1});for(let k=0;k<30;k++)duPt(p.x,p.y,1,"#ffd0f0",6)},900)}else setTimeout(()=>duEnd(0),900)}}
function duCzBanner(a){const z=DU.z,m=a.mv;if(m[3]==null)return;const d=document.createElement("div");d.style.cssText=`position:absolute;left:50%;top:${a.ult?"30%":"14%"};transform:translateX(-50%);z-index:6;pointer-events:none;width:${a.ult?"min(90vw,560px)":"min(52vw,300px)"};animation:czCi ${a.ult?1.8:1.1}s forwards`;d.innerHTML=`<img src="${CZ_BASE}${z.k}_m${m[3]}.webp" style="width:100%;border-radius:8px;box-shadow:0 0 0 2px ${z.c},0 0 30px ${z.c}">`;DU.root.appendChild(d);setTimeout(()=>d.remove(),a.ult?1800:1100)}
const duClamp=o=>{const d=Math.hypot(o.x,o.y);if(d>DUR){o.x*=DUR/d;o.y*=DUR/d}};
// ---------- 主迴圈 ----------
function duLoop(now){if(!DU||!DU.run||S!="duel")return;let dt=Math.min(.05,(now-DU.last)/1000);DU.last=now;const real=dt;
  if(DU.hs>0){DU.hs-=dt;dt*=.05}else if(DU.slow>0){DU.slow-=dt;dt*=.35}
  if(DU.go&&!DU.res&&!document.querySelector("#duRoot .duOv"))duStep(dt,real);duDraw(real);requestAnimationFrame(duLoop)}
function duStep(dt,real){DU.t+=dt;const p=DU.p,b=DU.b;
  for(const k of["dcd","pcd","acd","s1","s2","inv","par","ct","hurt","flash"])if(p[k]>0)p[k]-=dt;if(p.atkT>0)p.atkT-=dt;
  if(p.dash>0){p.dash-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(Math.random()<.8)DU.fx.push({k:"ghost",x:p.x,y:p.y,l:0,L:.25,f:p.face})}
  else{const[ix,iy]=duIn(),L=Math.hypot(ix,iy);const sp=5.2;p.x+=(ix/(L>1?L:1))*sp*dt+p.vx*dt;p.y+=(iy/(L>1?L:1))*sp*dt+p.vy*dt;p.vx*=Math.pow(.02,dt);p.vy*=Math.pow(.02,dt);if(Math.abs(ix)>.1)p.face=ix>0?1:-1;p.mv=L>.1}
  duClamp(p);const d=duDist();if(d<1.6){const dx=p.x-b.x,dy=p.y-b.y;p.x+=dx/d*(1.6-d);p.y+=dy/d*(1.6-d)}
  duBossStep(dt);
  for(const j of DU.pj){j.l+=dt;j.x+=j.vx*dt;j.y+=j.vy*dt;if(Math.random()<.5)duPt(j.x,j.y,1,j.c,1);if(Math.hypot(j.x-b.x,j.y-b.y)<DU.boss.size*.35+j.r){j.dead=1;duHitB(j.d,j.t,j.r>.4);DU.fx.push({k:"ring",x:j.x,y:j.y,r0:.2,r1:1.1,l:0,L:.2,c:j.c})}if(j.l>1.2)j.dead=1}DU.pj=DU.pj.filter(j=>!j.dead);
  for(const g of DU.tg){g.l+=dt;if(g.l>=g.L&&!g.done){g.done=1;duTgHit(g)}}DU.tg=DU.tg.filter(g=>!g.done);
  for(const a of[DU.fx,DU.tx])for(const f of a)f.l+=real;DU.fx=DU.fx.filter(f=>f.l<(f.L||1));DU.tx=DU.tx.filter(f=>f.l<.9);
  for(const q of DU.pt){q.l+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vz-=6*dt}DU.pt=DU.pt.filter(q=>q.l<q.L);if(DU.pt.length>500)DU.pt.splice(0,DU.pt.length-500);
  for(const q of DU.pops)q.l+=real;DU.pops=DU.pops.filter(q=>q.l<1.1);if(DU.splash){DU.splash.l+=real;if(DU.splash.l>1.3)DU.splash=null}
  if(DU.shake>0)DU.shake-=real*1.6;if(DU.dark>0)DU.dark-=real;if(DU.flashR>0)DU.flashR-=real;
  if(DU.boss.hp<=0&&!DU.res)duEnd(1)}
// ---------- 繪製 ----------
function duView(){const cv=DU.cv,dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const port=h>w,bw=port?380:620,s=Math.min(w/bw,h/(port?560:600))*dpr;if(DU){const mx=(DU.p.x*.6+DU.b.x*.4),my=(DU.p.y*.6+DU.b.y*.4);DU.cx=DU.cx==null?mx:DU.cx+(mx-DU.cx)*.08;DU.cy=DU.cy==null?my:DU.cy+(my-DU.cy)*.08}return{w:cv.width,h:cv.height,s,dpr,ox:cv.width/2-(DU?DU.cx:0)*DUK*s,oy:cv.height*(port?.47:.64)+(DU?DUCY*DU.cy:0)*DUK*s-52*s}}
function duP(V,x,y,z){const px=x*DUK,py=-(DUCY*y+DUCZ*(z||0))*DUK+52;return[V.ox+px*V.s,V.oy+py*V.s]}
function duDraw(real){const c=DU.cv.getContext("2d"),V=duView(),t=performance.now()/1000,B2=DU.boss,b=DU.b,p=DU.p;c.save();c.fillStyle="#05060c";c.fillRect(0,0,V.w,V.h);
  if(DU.shake>0){const s=DU.shake*14*V.dpr;c.translate((Math.random()-.5)*s,(Math.random()-.5)*s)}
  const bg=duBg(B2.th);if(bg.complete&&bg.naturalWidth){const S2=1024*V.s,[cx,cy]=duP(V,0,0,0);c.drawImage(bg,cx-512*V.s,cy-512*V.s,S2,S2)}
  // 火把光
  c.globalCompositeOperation="lighter";for(const[tx2,ty2]of DU_TORCH){const[x,y]=duP(V,tx2,ty2,3.05),r=(40+6*Math.sin(t*13+tx2)+4*Math.sin(t*23+ty2))*V.s,col=B2.th=="cosmic"?"190,120,255":"255,150,60",g=c.createRadialGradient(x,y,0,x,y,r*2.2);g.addColorStop(0,`rgba(${col},.55)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.2,0,6.283);c.fill();c.fillStyle=`rgba(255,240,200,.9)`;c.beginPath();c.ellipse(x,y-4*V.s,3*V.s,6*V.s+Math.sin(t*20+tx2)*1.5*V.s,0,0,6.283);c.fill()}c.globalCompositeOperation="source-over";
  // 地面警示
  for(const g of DU.tg){if(g.l<0)continue;const k=Math.min(1,g.l/g.L),fl=k>.8?(Math.sin(t*40)>0?1:.5):1;c.save();if(g.mine){c.globalAlpha=.5;duEll(c,V,g.x,g.y,g.r*k,g.c,1);c.restore();continue}
   const col=g.mv&&g.mv.ult?"255,60,200":"255,50,50";c.strokeStyle=`rgba(${col},${.9*fl})`;c.lineWidth=2*V.dpr;c.fillStyle=`rgba(${col},${.16*fl})`;duShape(c,V,g,1);c.fill();c.stroke();c.fillStyle=`rgba(${col},${.35*fl})`;duShape(c,V,g,k);c.fill();c.restore()}
  // 實體排序
  const ents=[{y:p.y,d:()=>duMon(c,V,DU.me,p,2.9,0,t)},{y:b.y,d:()=>duMon(c,V,B2,b,B2.size,1,t)}];for(const j of DU.pj)ents.push({y:j.y,d:()=>{const[x,y]=duP(V,j.x,j.y,1);const g=c.createRadialGradient(x,y,0,x,y,j.r*DUK*V.s*1.6);g.addColorStop(0,"#fff");g.addColorStop(.35,j.c);g.addColorStop(1,"rgba(0,0,0,0)");c.globalCompositeOperation="lighter";c.fillStyle=g;c.beginPath();c.arc(x,y,j.r*DUK*V.s*1.6,0,6.283);c.fill();c.globalCompositeOperation="source-over"}});
  for(const f of DU.fx)if(f.k=="ghost")ents.push({y:f.y,d:()=>{c.globalAlpha=.35*(1-f.l/f.L);duMon(c,V,DU.me,{x:f.x,y:f.y,face:f.f},2.9,0,t,1);c.globalAlpha=1}});
  ents.sort((a,b2)=>b2.y-a.y).forEach(e=>e.d());
  // 特效
  c.globalCompositeOperation="lighter";for(const f of DU.fx){const k=f.l/(f.L||1);if(f.k=="slash"){const[x,y]=duP(V,f.x,f.y,1.1),r=f.r*DUK*V.s;c.save();c.translate(x,y);c.scale(1,.75);c.rotate(f.a+(f.f?-.4:.4));c.strokeStyle=f.c;c.globalAlpha=1-k;c.lineWidth=(10-8*k)*V.dpr;c.beginPath();c.arc(0,0,r,-1.2+k*.6,1.2+k*.6);c.stroke();c.strokeStyle="#fff";c.lineWidth=3*V.dpr;c.beginPath();c.arc(0,0,r*.92,-1.0+k*.6,1.0+k*.6);c.stroke();c.restore()}
   else if(f.k=="ring"){c.strokeStyle=f.c;c.globalAlpha=1-k;c.lineWidth=4*V.dpr;duEllS(c,V,f.x,f.y,f.r0+(f.r1-f.r0)*k)}
   else if(f.k=="burst"){c.globalAlpha=1-k;const[x,y]=duP(V,f.x,f.y,.4),r=f.r*DUK*V.s*(.4+k*.8),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"#fff");g.addColorStop(.3,f.c);g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.8,0,0,6.283);c.fill();for(let i=0;i<10;i++){const a=i/10*6.283+f.x;c.strokeStyle=f.c;c.lineWidth=3*V.dpr;c.beginPath();c.moveTo(x+Math.cos(a)*r*.3,y+Math.sin(a)*r*.25);c.lineTo(x+Math.cos(a)*r*(.6+k),y+Math.sin(a)*r*(.5+k));c.stroke()}}
   else if(f.k=="beam"){c.globalAlpha=1-k;const[x1,y1]=duP(V,f.x,f.y,1),[x2,y2]=duP(V,f.x+Math.cos(f.a)*f.len,f.y+Math.sin(f.a)*f.len,1);c.strokeStyle=f.c;c.lineCap="round";c.lineWidth=f.w*DUK*V.s*(1-k*.6);c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.strokeStyle="#fff";c.lineWidth*=.35;c.stroke()}}
  for(const q of DU.pt){const[x,y]=duP(V,q.x,q.y,q.z);c.globalAlpha=1-q.l/q.L;c.fillStyle=q.c;c.fillRect(x-q.s*V.dpr/2,y-q.s*V.dpr/2,q.s*V.dpr,q.s*V.dpr)}c.globalAlpha=1;c.globalCompositeOperation="source-over";
  // 天氣
  if(B2.th=="dungeon"){c.strokeStyle="rgba(170,190,255,.35)";c.lineWidth=1.2*V.dpr;c.beginPath();for(let i=0;i<90;i++){const x=((i*97+t*160)%(V.w+80))-40,y=((i*61+t*900)%(V.h+60))-30;c.moveTo(x,y);c.lineTo(x-4*V.dpr,y+16*V.dpr)}c.stroke()}
  else if(B2.th=="crimson"){for(let i=0;i<40;i++){const x=(i*137+Math.sin(t+i)*30)%V.w,y=V.h-((i*71+t*40)%V.h);c.fillStyle=`rgba(255,${120+i%5*20},40,.7)`;c.fillRect(x,y,3*V.dpr,3*V.dpr)}}
  else{for(let i=0;i<50;i++){const x=(i*113)%V.w,y=(i*67+t*12)%V.h;c.fillStyle=`rgba(220,200,255,${.4+.4*Math.sin(t*3+i)})`;c.fillRect(x,y,2*V.dpr,2*V.dpr)}}
  if(DU.dark>0){c.fillStyle=`rgba(0,0,0,${Math.min(.55,DU.dark*.5)})`;c.fillRect(0,0,V.w,V.h)}
  if(DU.flashR>0){c.fillStyle=`rgba(255,40,40,${DU.flashR*.6})`;c.fillRect(0,0,V.w,V.h)}
  // 傷害數字
  c.textAlign="center";for(const q of DU.tx){const[x,y]=duP(V,q.x,q.y,q.z+q.l*1.6),sz=(q.big?30:20)*V.dpr*(q.l<.1?1.4:1);c.font=`900 ${sz}px "DotGothic16",sans-serif`;c.globalAlpha=1-Math.max(0,q.l-.6)/.3;c.lineWidth=4*V.dpr;c.strokeStyle="#000";c.strokeText(q.t,x,y);c.fillStyle=q.c;c.fillText(q.t,x,y)}c.globalAlpha=1;
  c.restore();duHud(c,V,t)}
function duShape(c,V,g,k){c.beginPath();if(g.k=="circle"){const[x,y]=duP(V,g.x,g.y,0);c.ellipse(x,y,g.r*k*DUK*V.s,g.r*k*DUK*V.s*DUCY,0,0,6.283)}
  else if(g.k=="ring"){const[x,y]=duP(V,g.x,g.y,0),r=(g.r0+(g.r-g.r0)*k)*DUK*V.s,r0=g.r0*DUK*V.s;c.ellipse(x,y,r,r*DUCY,0,0,6.283);c.moveTo(x+r0,y);c.ellipse(x,y,r0,r0*DUCY,0,0,6.283,true)}
  else if(g.k=="nova"){const[x,y]=duP(V,0,0,0),r=g.r*DUK*V.s,[sx,sy]=duP(V,g.sx,g.sy,0),sr=g.sr*DUK*V.s;c.ellipse(x,y,r*k,r*k*DUCY,0,0,6.283);c.moveTo(sx+sr,sy);c.ellipse(sx,sy,sr,sr*DUCY,0,0,6.283,true)}
  else if(g.k=="line"){const cs=Math.cos(g.a),sn=Math.sin(g.a),L=g.len*k,h=g.w/2,P=[[g.x-sn*h,g.y+cs*h],[g.x+cs*L-sn*h,g.y+sn*L+cs*h],[g.x+cs*L+sn*h,g.y+sn*L-cs*h],[g.x+sn*h,g.y-cs*h]];P.forEach((q,i)=>{const[x,y]=duP(V,q[0],q[1],0);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath()}
  else if(g.k=="cone"){const[x,y]=duP(V,g.x,g.y,0);c.moveTo(x,y);for(let i=0;i<=16;i++){const a=g.a-g.w+i/16*g.w*2,[px,py]=duP(V,g.x+Math.cos(a)*g.r*k,g.y+Math.sin(a)*g.r*k,0);c.lineTo(px,py)}c.closePath()}}
function duEll(c,V,x,y,r,col,fill){const[px,py]=duP(V,x,y,0);c.fillStyle=col;c.beginPath();c.ellipse(px,py,r*DUK*V.s,r*DUK*V.s*DUCY,0,0,6.283);c.fill()}
function duEllS(c,V,x,y,r){const[px,py]=duP(V,x,y,0);c.beginPath();c.ellipse(px,py,r*DUK*V.s,r*DUK*V.s*DUCY,0,0,6.283);c.stroke()}
function duMon(c,V,m,o,h,isB,t,ghost){const im=owIm(m.id,m.s?1:0,m.fm||0);const[x,y]=duP(V,o.x,o.y,0);
  if(!ghost){c.fillStyle="rgba(0,0,0,.45)";c.beginPath();c.ellipse(x,y,h*.38*DUK*V.s,h*.38*DUK*V.s*DUCY*.6,0,0,6.283);c.fill()}
  if(!im||!im.complete||!im.naturalWidth)return;const st=isB?DU.b:DU.p,bob=Math.sin(t*(isB?2.2:3.2)+(isB?1:0))*.05,mv=!isB&&st.mv?Math.sin(t*16)*.06:0;
  let H=h*DUK*V.s*.95,W=H*im.naturalWidth/im.naturalHeight;const sq=(st.atkT>0?1+st.atkT*.6:1),lean=(isB?0:(st.mv?.08*o.face:0));
  c.save();c.translate(x,y-(bob+Math.abs(mv))*H);c.rotate(lean);c.scale((o.face>0?-1:1)*sq,1/sq);
  if(m.fm&&FM[m.fm-1]&&FM[m.fm-1].img){c.beginPath();c.ellipse(0,-H/2,W*.48,H*.5,0,0,6.283);c.clip()}
  c.drawImage(im,-W/2,-H,W,H);if(st.flash>0&&!ghost){c.globalCompositeOperation="lighter";c.globalAlpha=Math.min(1,st.flash*6);c.drawImage(im,-W/2,-H,W,H);c.drawImage(im,-W/2,-H,W,H);c.globalCompositeOperation="source-over";c.globalAlpha=1}
  c.restore();
  if(isB&&DU.b.stag>0){c.font=`${18*V.dpr}px serif`;c.textAlign="center";for(let i=0;i<3;i++){const a=t*4+i*2.1;c.fillText("💫",x+Math.cos(a)*30*V.dpr,y-H-6*V.dpr+Math.sin(a)*8*V.dpr)}}
  if(isB&&DU.b.ph==2){c.globalCompositeOperation="lighter";const g=c.createRadialGradient(x,y-H*.5,0,x,y-H*.5,H*.7);g.addColorStop(0,"rgba(255,40,80,.18)");g.addColorStop(1,"rgba(255,40,80,0)");c.fillStyle=g;c.fillRect(x-H,y-H*1.2,H*2,H*1.4);c.globalCompositeOperation="source-over"}
  if(!isB&&DU.p.par>0){c.strokeStyle="rgba(255,226,122,.95)";c.lineWidth=3*V.dpr;c.beginPath();c.ellipse(x,y-H*.5,W*.6,H*.6,0,0,6.283);c.stroke()}}
function duHud(c,V,t){const B2=DU.boss,p=DU.p,d=V.dpr,W=V.w;c.save();
  // 魔王血條
  const bw=Math.min(W*.7,520*d),bx=(W-bw)/2,by=18*d;c.font=`${13*d}px "DotGothic16",serif`;c.textAlign="center";c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=3*d;const nm2=`${B2.n}　Lv${B2.L}${DU.b.ph==2?"　🔥狂暴":""}`;c.strokeText(nm2,W/2,by);c.fillText(nm2,W/2,by);
  c.fillStyle="#0009";c.fillRect(bx-2*d,by+6*d,bw+4*d,10*d);const k=B2.hp/B2.max;DU.hpS=DU.hpS==null?k:DU.hpS+(k-DU.hpS)*.06;c.fillStyle="#fff8";c.fillRect(bx,by+8*d,bw*DU.hpS,6*d);const g=c.createLinearGradient(bx,0,bx+bw,0);g.addColorStop(0,"#ff2a4a");g.addColorStop(1,B2.col);c.fillStyle=g;c.fillRect(bx,by+8*d,bw*k,6*d);c.fillStyle="#fff";c.fillRect(bx+bw*.5-1*d,by+6*d,2*d,10*d);
  // 玩家面板
  const px=14*d,py=V.h-58*d;c.fillStyle="rgba(10,14,30,.75)";c.beginPath();c.roundRect(px,py,190*d,46*d,10*d);c.fill();c.textAlign="left";c.fillStyle="#fff";c.font=`${12*d}px "DotGothic16",sans-serif`;c.fillText(`${nm(DU.me)} Lv${DU.me.L}`,px+8*d,py+16*d);
  c.fillStyle="#0008";c.fillRect(px+8*d,py+22*d,150*d,8*d);c.fillStyle=p.hp/p.max>.3?"#4adf6a":"#ff4a4a";c.fillRect(px+8*d,py+22*d,150*d*p.hp/p.max,8*d);c.fillStyle="#ff9ad8";c.font=`${11*d}px sans-serif`;c.fillText("♥".repeat(p.rev)+"♡".repeat(Math.max(0,(DU.z?1:2)+(duHas("rev")?1:0)-p.rev)),px+8*d,py+42*d);
  c.fillStyle="#0008";c.fillRect(px+70*d,py+36*d,88*d,5*d);c.fillStyle=p.ult>=100?`hsl(${t*200%360},90%,65%)`:"#ff7ad8";c.fillRect(px+70*d,py+36*d,88*d*p.ult/100,5*d);
  [["b1",p.s1,5],["b2",p.s2,9]].forEach(([k,cdv,mx],i)=>{const el=DU.root.querySelector("."+k);if(!el)return;const f=cdv>0?cdv/(mx*(duHas("cd")?.75:1)):0,col=TC[DU.sk[i][1]];el.style.background=f>0?`conic-gradient(rgba(0,0,0,.7) ${f*360}deg,${col} 0)`:`radial-gradient(circle at 40% 35%,${col},#1a1f3a)`;el.textContent=f>0?Math.ceil(cdv)+"s":DU.sk[i][0].slice(0,3)});
  {const el=DU.root.querySelector(".bD");if(el)el.style.opacity=p.dcd>0?.45:1;const e2=DU.root.querySelector(".bP");if(e2)e2.style.opacity=p.pcd>0?.45:1}
  // 彈出字
  DU.pops.forEach((q,i)=>{const a=q.l<.12?q.l/.12:Math.max(0,1-(q.l-.6)/.5),sc=q.l<.1?1.8-q.l*8:1;c.globalAlpha=a;c.font=`italic 900 ${(q.big?34:22)*d*sc}px "DotGothic16",serif`;c.textAlign="center";c.lineWidth=6*d;c.strokeStyle="#000";const y=V.h*.32-i*30*d-q.l*20*d;c.strokeText(q.t,W/2,y);c.fillStyle=q.c;c.fillText(q.t,W/2,y)});c.globalAlpha=1;
  // 招式名大字（NIGHT SLASH 風格）
  const sp=DU.splash;if(sp){const k2=sp.l,a=k2<.1?k2/.1:Math.max(0,1-(k2-.9)/.4),sl=k2<.12?(1-k2/.12)*80*d:0;c.globalAlpha=a;const sz=(sp.big?44:32)*d;c.font=`italic 900 ${sz}px "DotGothic16",serif`;c.textAlign="center";const y=V.h*.2;c.fillStyle="rgba(0,0,0,.45)";c.fillRect(0,y-sz*.95,W,sz*1.25);c.lineWidth=7*d;c.strokeStyle="#111";c.strokeText(sp.t,W/2+sl,y);const g2=c.createLinearGradient(0,y-sz,0,y);g2.addColorStop(0,"#fff");g2.addColorStop(1,sp.c);c.fillStyle=g2;c.fillText(sp.t,W/2+sl,y);c.globalAlpha=1}
  // 搖桿
  const j=DU.joy;if(j){const rc=DU.cv.getBoundingClientRect(),ox=(j.ox-rc.left)*d,oy=(j.oy-rc.top)*d;c.strokeStyle="rgba(255,255,255,.4)";c.lineWidth=3*d;c.beginPath();c.arc(ox,oy,55*d,0,6.283);c.stroke();c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.arc(ox+j.x*55*d,oy+j.y*55*d,22*d,0,6.283);c.fill()}
  c.restore();const u=DU.root.querySelector(".bU");if(u)u.className="bU"+(p.ult>=100?"":" off")}
// ---------- 結算 ----------
function duEnd(won,retreat){if(!DU||DU.res)return;DU.res=won?"win":"lose";const B2=DU.boss,pct=Math.max(0,Math.min(1,1-B2.hp/B2.max)),z=DU.z,me=DU.me,tm=Math.round(DU.t);let lines=[],extra="";
  if(z){const o=G.ow;o.czb=o.czb||{};o.czm=o.czm||{};if(pct>(o.czb[z.k]||0))o.czb[z.k]=pct;const got=o.czm[z.k]=o.czm[z.k]||[];CZMS.forEach(([q,n,fn],i)=>{if(pct>=q&&!got.includes(i)){got.push(i);fn();lines.push(`🎖️ ${Math.round(q*100)}% 里程碑：${n}`)}});
   if(won){const g=czG();g.w[z.k]=(g.w[z.k]||0)+1;o.czw=o.czw||{};o.czw[z.k]=(o.czw[z.k]||0)+1;o.czb[z.k]=1;o.czp=(o.czp||0)+3;G.money+=2000000;if(G.ss)G.ss.sd+=5000;o.wf=Math.round(((o.wf||0)+1)*10)/10;lines.push("💰 $2,000,000・✨ 星之砂 5000・🌟 祈願碎片 +1・🎖️ 神域之證 +3")}}
  else{const g=duG();if(won){const bk="b"+B2.id+"_"+B2.tier;if(!g.best[bk]||tm<g.best[bk])g.best[bk]=tm;if(g.wins<5){g.wins++;const r=B2.rw;G.money+=Math.round(250000*r);if(G.ss)G.ss.sd+=Math.round(1200*r);G.ow.wf=Math.round(((G.ow.wf||0)+.2*r)*10)/10;lines.push(`💰 $${Math.round(250000*r).toLocaleString()}・✨ 星之砂 ${Math.round(1200*r)}・🌟 祈願碎片 +${(.2*r).toFixed(1)}（今日獎勵 ${g.wins}/5）`)}else lines.push("今日 5 場獎勵已領完（仍可練習）");try{const lg=[];addXp(me,Math.round(B2.L*60*r2()),lg);lines.push(...lg.slice(0,2))}catch(e){}}}
  function r2(){return B2.rw||1}
  try{ssEv&&ssEv(won?"win":"x")}catch(e){}save();
  const ov=document.createElement("div");ov.className="duRes";ov.style.setProperty("--c",won?"#ffd84a":"#ff5a7a");ov.innerHTML=`<h2>${won?"VICTORY":retreat?"RETREAT":"DEFEATED"}</h2><div>${B2.n}　造成 ${Math.round(pct*100)}% 傷害・${Math.floor(tm/60)}:${String(tm%60).padStart(2,"0")}</div><div style="font-size:14px;line-height:1.7;max-width:420px">${lines.join("<br>")||"再接再厲！"}</div><div>${won&&z?"":`<button id=duBack>返回</button>`}${!z?`<button id=duAgain>再戰一次</button>`:""}</div>`;
  DU.root.appendChild(ov);const back=()=>{const r=document.getElementById("duRoot");if(r)r.remove();DU=null;go("colossus")};const bb=ov.querySelector("#duBack");if(bb)bb.onclick=back;const ag=ov.querySelector("#duAgain");if(ag)ag.onclick=()=>{const o2=DU.o;const r=document.getElementById("duRoot");if(r)r.remove();DU=null;duelStart(o2)};
  if(won&&z)setTimeout(()=>{const r=document.getElementById("duRoot");if(r)r.remove();const L=B2.L;DU=null;S="colossus";draw();czCatch(z,L)},2600)}
// 離開頁面時清掉
{const _g=go;go=function(s){if(s!="duel"){const r=document.getElementById("duRoot");if(r)r.remove();if(DU)DU.run=0}return _g.apply(this,arguments)}}
// ---------- 入口：巨像改用動作戰；頁面加上今日一般魔王 ----------
czFight=function(k){const z=czBy(k);if(!czOpen(z)){M=`🔒 ${z.n} 今天沒有開放（開放日：週${z.days.map(d=>CZ_WD[d]).join("、")}）`;return draw()}if(czLeft(z)<=0){M=`⛔ ${z.n} 今天的挑戰次數用完了，門已關閉。`;return draw()}duelStart({cz:k})};
function duFightD(i){duelStart({d:duDaily()[i]})}
{const _u=colUi;colUi=function(){let h=_u.apply(this,arguments);try{const me=duLead(),g=duG(),D=duDaily();
  const sec=`<div class=card style="border-color:#ff8a5a;background:linear-gradient(135deg,#3a1a14,#0e1222)"><b style="font-size:17px">⚔️ 今日魔王對決</b><br><small>一對一即時動作戰：左半邊拖曳移動，右下按鈕「攻／技1／技2／閃／擋／極」（電腦：WASD・J 攻・K/L 技能・空白鍵閃避・F 格擋・U 終極）。看地上的紅色範圍閃開，抓準時機格擋會讓魔王硬直。出戰：<b>${me?nm(me)+" Lv"+me.L:"（隊伍都倒下了）"}</b>（隊伍第一隻）。今日獎勵 ${g.wins||0}/5。</small>
   <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">${D.map((d,i)=>{const u=typeof pxURL=="function"?pxURL(d.id,0,0):null,bk="b"+d.id+"_"+d.tier;return`<div style="text-align:center;padding:6px;border-radius:12px;background:#141c34;border:1px solid ${["#6ad0ff","#ffb04a","#ff4a6a"][i]}"><div style="font-size:11px;color:${["#6ad0ff","#ffb04a","#ff4a6a"][i]}">${d.tier}</div>${u?`<img src="${u}" style="width:64px;height:64px;image-rendering:pixelated;background:none;border:none">`:""}<div style="font-size:12px;font-weight:bold">${N[d.id-1]}</div><small>Lv${d.L}${g.best[bk]?"・🏆"+g.best[bk]+"s":""}</small><div>${bt("挑戰",`duFightD(${i})`,!me,"pri")}</div></div>`}).join("")}</div></div>`;
  const i=h.indexOf('<div class=card style="background:linear-gradient(135deg,#2a1a5a');if(i>=0)h=h.slice(0,i)+sec+h.slice(i)}catch(e){console.error(e)}return h}}
