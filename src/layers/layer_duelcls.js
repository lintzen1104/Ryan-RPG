// ===== v187 魔王對決：魂系／法師角色（像極巨大冒險一樣用租借角色，不用自己的寶可夢）=====
// 模型：duelc/<key>.glb（src/tools/duelchar/build.py，Blender 程序化建模：盔甲／長袍／武器零件綁骨頭，16 個動作）
// 玩家職業 DUC（開打前三選一，記在 G.ow.duc）；魔王 DUBC（每日魔王依難度、遺跡王依遺跡；神域巨像維持原本設計圖）。
const DUC={
 knight:{n:"誓約騎士",ic:"🛡️",ty:16,col:"#9fd0ff",d:"長劍＋鳶盾・近戰重擊・格擋窗口加長",sk:[["盾牌衝撞",16,100],["聖光十字斬",17,115]],ult:"聖劍裁決",hp:1.3,atk:1,par:1.5,a:{s1:"thrust",s2:"skill"}},
 mage:{n:"星詠法師",ic:"🔮",ty:10,col:"#b8a0ff",d:"法杖・全遠程法術・爆發最高、體力較低",sk:[["爆炎火球",1,105],["冰霜新星",5,115]],ult:"星墜天殞",hp:.85,atk:1.2,a:{s1:"cast",s2:"cast"}},
 rogue:{n:"影刃獵人",ic:"🗡️",ty:15,col:"#9affd8",d:"雙短刀・高速連斬・閃避距離長、冷卻短",sk:[["影縛連斬",15,100],["毒霧侵蝕",7,105]],ult:"千影亂舞",hp:1,atk:1.05,cd:.8,a:{s1:"skill",s2:"cast"}}};
const DUBC={
 reaper:{n:"血月死神",ty:[15,7],col:"#ff3a5a",mag:0,mv:[["血月迴斬",15,115],["死神突進",15,110],["收割橫掃",7,110],["血月新星",15,135]]},
 lich:{n:"虛空巫妖",ty:[13,10],col:"#5aff9a",mag:1,mv:[["虛空隕星",13,120],["死靈冰霜",5,110],["靈魂鎖鏈",13,105],["冥界新星",10,140]]},
 ashen:{n:"灰燼王 艾瑟倫",ty:[15,13],col:"#ff6a2a",mag:0,mv:[["灰燼大劈斬",15,125],["焚城突刺",1,115],["王之橫掃",13,115],["黑焰新星",15,145]]}};
const DCL={C:{},on:1};
function dcLoad(k){return DCL.C[k]||(DCL.C[k]=new Promise((ok,no)=>new THREE.GLTFLoader().load("duelc/"+k+".glb",ok,undefined,no)))}
// ---- 開打前選職業 ----
function dcPick(o){const ov=document.createElement("div");ov.id="dcPick";const bk=o.cz?null:dcBossKey(o),B=bk?DUBC[bk]:null;
 ov.innerHTML=`<div class=dcT>選擇你的職業</div><div class=dcS>魔王對決使用租借角色（不使用自己的寶可夢）${B?`<br>對手：<b style="color:${B.col}">${B.n}</b>`:""}</div><div class=dcR>${Object.entries(DUC).map(([k,c])=>`<div class="dcC${(G.ow.duc||"knight")==k?" on":""}" data-k=${k}><div class=dcI>${c.ic}</div><b style="color:${c.col}">${c.n}</b><small>${c.d}</small><i>技1 ${c.sk[0][0]}・技2 ${c.sk[1][0]}<br>極 ${c.ult}</i></div>`).join("")}</div><button class=dcX>取消</button>`;
 document.body.appendChild(ov);ov.querySelectorAll(".dcC").forEach(e=>e.onclick=()=>{G.ow.duc=e.dataset.k;ov.remove();try{save&&save()}catch(x){}duelStart(Object.assign({},o,{_cls:1}))});ov.querySelector(".dcX").onclick=()=>ov.remove()}
(function(){const s=document.createElement("style");s.textContent=`#dcPick{position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 30%,#1c1a30,#05060c);color:#eee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:'Noto Serif TC',serif;padding:12px}
#dcPick .dcT{font:700 24px Cinzel,'Noto Serif TC',serif;letter-spacing:.2em;color:#f0dca8;text-shadow:0 0 12px #c9a24a}#dcPick .dcS{font-size:13px;opacity:.85;text-align:center}
#dcPick .dcR{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#dcPick .dcC{width:min(30vw,170px);border:1px solid #6a5a3a;border-radius:10px;padding:10px 8px;background:linear-gradient(170deg,#24223a,#0e0e1a);display:flex;flex-direction:column;gap:5px;align-items:center;text-align:center;cursor:pointer;box-shadow:0 6px 16px #000a}
#dcPick .dcC.on{border-color:#f0d080;box-shadow:0 0 16px #c9a24a88}#dcPick .dcI{font-size:34px}#dcPick small{font-size:11px;opacity:.8}#dcPick i{font-size:10.5px;color:#cfc4a0;font-style:normal}
#dcPick .dcX{margin-top:6px;background:#2a2a36;color:#ddd;border:1px solid #555;border-radius:8px;padding:6px 18px}`;document.head.appendChild(s)})();
function dcBossKey(o){if(o.cz)return null;const d=o.d||{};if(d.tier=="擬王種"){const L=["reaper","lich","ashen"];return L[Math.abs((o.ruin|0)+(d.id|0))%3]}const r=d.rw||1;return r>=3?"ashen":r>=2?"lich":"reaper"}
{const _s=duelStart;duelStart=function(o){o=o||{};if(!o._cls&&DCL.on&&!window.DC_AUTO){dcPick(o);return}
 const r=_s.apply(this,arguments);try{if(!DU)return r;const k=G.ow.duc||"knight",C=DUC[k];DU.cls=Object.assign({k},C);DU.meR=DU.me;DU.me=dcProxy(DU.me,k);
  DU.sk=[C.sk[0].slice(),C.sk[1].slice(),C.sk[0].slice()];const p=DU.p;if(p&&p.max){p.max=Math.round(p.max*C.hp);p.hp=p.max}
  const bk=dcBossKey(o);if(bk){const B=DUBC[bk],b=DU.boss;b.cls=bk;b.n=B.n;b.ty=B.ty.slice();b.col=B.col;b.mv=B.mv.map(m=>m.slice());b.img=null;b.fm=0;b.size=Math.max(b.size,4.4)}}catch(e){console.error("dc",e)}return r}}
// 名字／屬性改成職業：DU.me 換成 Proxy（id→同屬性的代表編號、fm→職業名的形態），寫入照樣寫回真正的寶可夢；結算前換回本體
const DCF={};function dcFid(t){if(DCF[t])return DCF[t];const c=t.toString(36);for(let i=1;i<=TS.length;i++)if(TS[i-1]===c)return DCF[t]=i;for(let i=1;i<=TS.length;i++)if(TS[i-1][0]===c)return DCF[t]=i;return 1}
function dcFm(k){const C=DUC[k];if(C.fmi)return C.fmi;FM.push({id:dcFid(C.ty),k:"dc",n:C.n,img:null});return C.fmi=FM.length}
function dcProxy(me,k){const C=DUC[k],fid=dcFid(C.ty),fmi=dcFm(k);return new Proxy(me,{get:(t,p)=>p==="id"?fid:p==="fm"?fmi:(p==="s"||p==="sh"||p==="dx"||p==="rb"||p==="al")?0:p==="__real"?t:t[p],set:(t,p,v)=>{t[p]=v;return true}})}
{const _e=duEnd;duEnd=function(){try{if(DU&&DU.meR)DU.me=DU.meR}catch(e){}return _e.apply(this,arguments)}}
const DCI={};function dcIcon(k){if(DCI[k])return DCI[k];const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d"),C=DUC[k];const g=x.createRadialGradient(48,40,6,48,48,48);g.addColorStop(0,"#3a3456");g.addColorStop(1,"#0c0b16");x.fillStyle=g;x.fillRect(0,0,96,96);x.font="56px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(C.ic,48,52);c.naturalWidth=96;c.naturalHeight=96;c.complete=true;return DCI[k]=c}
{const _o=owIm;owIm=function(id,s,fm){if(fm&&FM[fm-1]&&FM[fm-1].k=="dc"){const k=Object.keys(DUC).find(x=>DUC[x].fmi==fm);if(k)return dcIcon(k)}return _o.apply(this,arguments)}}
// 職業數值：攻擊倍率、冷卻、格擋窗口
{const _h=duHitB;duHitB=function(d,t,big,ult){if(DU&&DU.cls)d*=DU.cls.atk||1;return _h.call(this,d,t,big,ult)}}
// ---- 3D 角色 ----
{const _a=d3Actor;d3Actor=function(m,h,isB){const k=isB?(DU.boss&&DU.boss.cls):(DU.cls&&DU.cls.k);if(!k)return _a.apply(this,arguments);
 const A={m,h:isB?h:2.15,isB,root:new THREE.Group(),ready:0,mats:[],yaw:isB?Math.PI:0,cur:null,fl:0,hov:0,cls:k};D3.scene.add(A.root);
 dcLoad(k).then(g=>{if(!D3||D3.A[isB?1:0]!==A)return;const o=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=false;n.frustumCulled=false;const c=n.material.clone();c.envMapIntensity=.8;A.mats.push(c);n.material=c}});
  const bb=new THREE.Box3().setFromObject(o),hh=Math.max(.5,bb.max.y-Math.min(0,bb.min.y)),sc=A.h/hh;o.scale.setScalar(sc);
  A.body=new THREE.Group();A.body.add(o);A.root.add(A.body);A.H=A.h;A.cm=new THREE.AnimationMixer(o);A.ca={};
  for(const c of g.animations){const a=A.cm.clipAction(c);A.ca[c.name]=a}dcPlay(A,"idle",0);A.ready=1}).catch(e=>{console.warn("dc",e);if(D3&&D3.A[isB?1:0]===A){D3.scene.remove(A.root);const B=_a(m,isB?h:2.6,isB);D3.A[isB?1:0]=B}});
 return A}}
const DC_ONCE={atk1:1,atk2:1,atk3:1,cast:1,skill:1,ult:1,dodge:1,block:1,dmg:1,die:1,slam:1,sweep:1,thrust:1};
function dcPlay(A,k,fade,sp){const a=A.ca&&A.ca[k];if(!a)return;if(A.ck===k&&!DC_ONCE[k])return;const p=A.ca[A.ck];a.reset();a.enabled=true;a.setEffectiveWeight(1);a.timeScale=sp||1;
 if(DC_ONCE[k]){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;A.busy=a.getClip().duration/(sp||1)}else{a.setLoop(THREE.LoopRepeat);A.busy=0}a.play();if(p&&p!==a)p.crossFadeTo(a,fade==null?.1:fade,false);A.ck=k}
function dcReq(i,k,sp){try{const A=D3&&D3.A[i];if(A&&A.cls&&A.ready)dcPlay(A,k,.06,sp)}catch(e){}}
// 招式動作
{const _f=duAtk;duAtk=function(){const p=DU.p,c0=p.acd;const r=_f.apply(this,arguments);if(p.acd>0&&c0<=0)dcReq(0,["atk1","atk2","atk3"][p.combo]||"atk1",1.25);return r}}
{const _f=duSkill;duSkill=function(i){const p=DU.p,c0=p["s"+i];const r=_f.apply(this,arguments);if(p["s"+i]>0&&!(c0>0))dcReq(0,(DU.cls&&DU.cls.a["s"+i])||"cast",1.1);return r}}
{const _f=duUlt;duUlt=function(){const u=DU.p.ult;const r=_f.apply(this,arguments);if(u>=100&&DU.p.ult<100)dcReq(0,"ult",.9);return r}}
{const _f=duDash;duDash=function(){const c=DU.p.dcd;const r=_f.apply(this,arguments);if(DU.p.dcd>0&&!(c>0))dcReq(0,"dodge",1.3);return r}}
{const _f=duParry;duParry=function(){const c=DU.p.pcd;const r=_f.apply(this,arguments);if(DU.p.pcd>0&&!(c>0)){dcReq(0,"block",1);if(DU.cls&&DU.cls.par)DU.p.par*=DU.cls.par}return r}}
// 冷卻：影刃獵人技能冷卻 ×0.8
{const _f=duSkill;duSkill=function(i){const r=_f.apply(this,arguments);try{if(DU.cls&&DU.cls.cd&&DU.p["s"+i]>0&&!DU.p["_cd"+i]){DU.p["s"+i]*=DU.cls.cd;DU.p["_cd"+i]=1;setTimeout(()=>{if(DU&&DU.p)DU.p["_cd"+i]=0},400)}}catch(e){}return r}}
// 身體動作庫（整隻翻滾／旋轉）不套在人形角色上，改由骨架動作負責
if(typeof mvPlay=="function"){const _m=mvPlay;mvPlay=function(A){if(A&&A.cls)return null;return _m.apply(this,arguments)}}
// 每幀：依狀態切換動作
{const _st=d3ActorStep;d3ActorStep=function(A,o,dt,t,isB){const r=_st.apply(this,arguments);try{if(!A||!A.cls||!A.ready)return r;
  if(A.body){A.body.scale.set(1,1,1);A.body.position.z=0;A.body.rotation.x*=.3}
  const hs=DU.hs>0?.1:1;A.cm.update(dt*hs);if(A.busy>0){A.busy-=dt*hs;if(A.busy>0)return r}
  let k="idle";
  if(isB){const b=DU.b,B2=DU.boss;if(B2.hp<=0)k="die";else if(b.st=="tele")k="wind";else if(b.st=="stag")k="dmg";else if(b.st=="chase"&&Math.hypot(DU.p.x-b.x,DU.p.y-b.y)>3.2)k="run";
   if(b.st!==A.lst){if(A.lst=="tele"&&b.st=="rec"){const sh=b.atk&&b.atk.sh,mag=DUBC[A.cls]&&DUBC[A.cls].mag;k=mag?(sh=="nova"?"ult":"cast"):(sh=="line"||sh=="charge")?"thrust":(sh=="cone"||sh=="ring")?"sweep":sh=="nova"?"ult":"slam";A.lst=b.st;dcPlay(A,k,.05);return r}A.lst=b.st}
   if(b.flash>.1&&k=="run"&&!A.busy){}}
  else{const p=DU.p;if(p.hp<=0)k="die";else if(p.hurt>.2&&A.ck!="dmg"){dcPlay(A,"dmg",.05,1.2);return r}else if(p.mv&&p.dash<=0)k="run"}
  if(k=="die"){if(A.ck!="die")dcPlay(A,"die",.1);return r}
  if(A.ck!==k)dcPlay(A,k,.15)}catch(e){}return r}}
// 2D 立牌備援：職業角色用圖示
