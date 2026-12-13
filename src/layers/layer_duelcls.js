// ===== v188 魔王對決：租借寶可夢（魂系劍士／法師系寶可夢，像極巨大冒險一樣不用自己的隊伍）=====
// 玩家四選一 DUC（G.ow.duc）；魔王 DUBC 依難度（每日 rw 1/2/3）／遺跡輪替；神域巨像維持原本設計圖。
// 動作：艾路雷朵、沙奈朵原模型沒有動作 → src/tools/duelchar/pkanim.py 在 Blender K 了 16 個戰鬥動作（duelc/p*.glb）；
//       超夢、仆刀將軍原模型就有遊戲原版動作（attack01/02、rangeattack01/02、roar01、damage、down…），直接對應到攻擊／技能／終極。
const DUC={
 gallade:{id:475,n:"艾路雷朵",tag:"魂系劍士",col:"#7fe0a0",glb:"pgallade",d:"肘刃近戰・格擋窗口 ×1.5・體力高",sk:[["聖劍居合",6,105],["精神利刃",10,110]],ult:"近身戰",hp:1.25,atk:1,par:1.5,a:{s1:"skill",s2:"atk3"}},
 kingambit:{id:983,n:"仆刀將軍",tag:"魂系將軍",col:"#ff6a5a",d:"重斬・攻擊高・原版遊戲動作",sk:[["仆刀斬",15,115],["暗襲要害",15,110]],ult:"奪命一擊",hp:1.15,atk:1.1,clip:{atk1:"attack01",atk2:"attack02",atk3:"attack01",s1:"attack02",s2:"rangeattack01",ult:"roar01"}},
 gardevoir:{id:282,n:"沙奈朵",tag:"法師",col:"#9ad8ff",glb:"pgardevoir",d:"念力法術・遠程爆發・體力較低",sk:[["月亮之力",17,115],["精神強念",10,110]],ult:"魔法閃耀",hp:.85,atk:1.2,a:{s1:"cast",s2:"cast"}},
 mewtwo:{id:150,n:"超夢",tag:"法師",col:"#c8a0ff",d:"超能力光束・冷卻 ×0.8・原版遊戲動作",sk:[["念力光束",10,110],["暗影球",13,105]],ult:"精神擊破",hp:.95,atk:1.15,cd:.8,clip:{atk1:"attack01",atk2:"attack02",atk3:"attack01",s1:"rangeattack01",s2:"rangeattack02",ult:"roar01"}}};
const DUBC={1:681,2:983,3:487},DUBR=[681,983,487];
const DCL={C:{},on:1};
function dcLoad(k){return DCL.C[k]||(DCL.C[k]=new Promise((ok,no)=>new THREE.GLTFLoader().load("duelc/"+k+".glb",ok,undefined,no)))}
function dcBossId(o){if(o.cz)return null;const d=o.d||{};if(d.tier=="擬王種")return DUBR[Math.abs((o.ruin|0)+(d.L|0))%3];const r=Math.round(d.rw||1);return DUBC[Math.max(1,Math.min(3,r))]}
function dcPick(o){const ov=document.createElement("div");ov.id="dcPick";const bid=dcBossId(o);
 ov.innerHTML=`<div class=dcT>選擇租借寶可夢</div><div class=dcS>魔王對決和極巨大冒險一樣使用租借寶可夢（不用自己的隊伍）${bid?`<br>對手：<b>${N[bid-1]}</b>`:""}</div><div class=dcR>${Object.entries(DUC).map(([k,c])=>`<div class="dcC${(G.ow.duc||"gallade")==k?" on":""}" data-k=${k}><img src="${typeof m3u=="function"?m3u(c.id,0,0):""}" onerror="this.style.visibility='hidden'"><b style="color:${c.col}">${c.n}</b><em>${c.tag}</em><small>${c.d}</small><i>技1 ${c.sk[0][0]}・技2 ${c.sk[1][0]}<br>極 ${c.ult}</i></div>`).join("")}</div><button class=dcX>取消</button>`;
 document.body.appendChild(ov);ov.querySelectorAll(".dcC").forEach(e=>e.onclick=()=>{G.ow.duc=e.dataset.k;ov.remove();try{save&&save()}catch(x){}duelStart(Object.assign({},o,{_cls:1}))});ov.querySelector(".dcX").onclick=()=>ov.remove()}
(function(){const s=document.createElement("style");s.textContent=`#dcPick{position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 30%,#1c1a30,#05060c);color:#eee;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:'Noto Serif TC',serif;padding:12px;overflow:auto}
#dcPick .dcT{font:700 22px Cinzel,'Noto Serif TC',serif;letter-spacing:.2em;color:#f0dca8;text-shadow:0 0 12px #c9a24a}#dcPick .dcS{font-size:13px;opacity:.85;text-align:center}
#dcPick .dcR{display:grid;grid-template-columns:repeat(2,minmax(0,170px));gap:8px;justify-content:center}#dcPick .dcC{border:1px solid #6a5a3a;border-radius:10px;padding:8px;background:linear-gradient(170deg,#24223a,#0e0e1a);display:flex;flex-direction:column;gap:3px;align-items:center;text-align:center;cursor:pointer;box-shadow:0 6px 16px #000a}
#dcPick .dcC.on{border-color:#f0d080;box-shadow:0 0 16px #c9a24a88}#dcPick img{width:84px;height:84px;object-fit:contain;background:none!important}#dcPick em{font-size:11px;color:#f0d080;font-style:normal}#dcPick small{font-size:11px;opacity:.8}#dcPick i{font-size:10.5px;color:#cfc4a0;font-style:normal}
#dcPick .dcX{margin-top:6px;background:#2a2a36;color:#ddd;border:1px solid #555;border-radius:8px;padding:6px 18px}`;document.head.appendChild(s)})();
// DU.me 換成 Proxy：id／色違／形態換成租借的，其他欄位與寫入都是本體；結算前換回本體（經驗、進化不受影響）
function dcProxy(me,C){return new Proxy(me,{get:(t,p)=>p==="id"?C.id:(p==="fm"||p==="s"||p==="sh"||p==="dx"||p==="rb"||p==="al")?0:t[p],set:(t,p,v)=>{t[p]=v;return true}})}
{const _s=duelStart;duelStart=function(o){o=o||{};if(!o._cls&&DCL.on&&!window.DC_AUTO){dcPick(o);return}
 const bid=dcBossId(o);if(bid&&o.d)o=Object.assign({},o,{d:Object.assign({},o.d,{id:bid})});
 const r=_s.call(this,o);try{if(!DU)return r;const k=DUC[G.ow.duc]?G.ow.duc:"gallade",C=DUC[k];DU.cls=Object.assign({k},C);DU.meR=DU.me;DU.me=dcProxy(DU.me,C);
  DU.sk=[C.sk[0].slice(),C.sk[1].slice(),C.sk[0].slice()];const p=DU.p;if(p&&p.max){p.max=Math.round(p.max*C.hp);p.hp=p.max}}catch(e){console.error("dc",e)}return r}}
{const _e=duEnd;duEnd=function(){try{if(DU&&DU.meR)DU.me=DU.meR}catch(e){}return _e.apply(this,arguments)}}
{const _h=duHitB;duHitB=function(d,t,big,ult){if(DU&&DU.cls)d*=DU.cls.atk||1;return _h.call(this,d,t,big,ult)}}
// ---- Blender 動作版（艾路雷朵／沙奈朵）----
{const _a=d3Actor;d3Actor=function(m,h,isB){const C=!isB&&DU.cls;if(!C||!C.glb)return _a.apply(this,arguments);
 const A={m,h,isB,root:new THREE.Group(),ready:0,mats:[],yaw:0,cur:null,fl:0,hov:0,cls:C.k};D3.scene.add(A.root);
 dcLoad(C.glb).then(g=>{if(!D3||D3.A[0]!==A)return;const o=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  o.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const c=n.material.clone();A.mats.push(c);n.material=c}});
  A.body=new THREE.Group();A.body.add(o);A.root.add(A.body);A.cm=new THREE.AnimationMixer(o);A.ca={};for(const c of g.animations)A.ca[c.name]=A.cm.clipAction(c);
  dcPlay(A,"idle",0);A.cm.update(.01);o.updateMatrixWorld(true);const b=d3BBox(o),hh=Math.max(.3,b.max.y-b.min.y),sc=h/hh;o.scale.setScalar(sc);o.position.y=-b.min.y*sc;A.H=h;A.ready=1})
  .catch(e=>{console.warn("dc",e);if(D3&&D3.A[0]===A){D3.scene.remove(A.root);D3.A[0]=_a(m,h,isB)}});return A}}
const DC_ONCE={atk1:1,atk2:1,atk3:1,cast:1,skill:1,ult:1,dodge:1,block:1,dmg:1,die:1,slam:1,sweep:1,thrust:1};
function dcPlay(A,k,fade,sp){const a=A.ca&&A.ca[k];if(!a)return;if(A.ck===k&&!DC_ONCE[k])return;const p=A.ca[A.ck];a.reset();a.enabled=true;a.setEffectiveWeight(1);a.timeScale=sp||1;
 if(DC_ONCE[k]){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;A.busy=a.getClip().duration/(sp||1)}else{a.setLoop(THREE.LoopRepeat);A.busy=0}a.play();if(p&&p!==a)p.crossFadeTo(a,fade==null?.1:fade,false);A.ck=k}
// ---- 原版動作片段版（超夢／仆刀將軍／魔王）----
{const _f=d3Fit;d3Fit=function(A,q,an){A.an=an||[];return _f.apply(this,arguments)}}
function dcClip(A,pat,sp){if(!A||!A.mix||!A.an||!A.an.length)return 0;const c=A.an.find(c=>c.name.includes(pat)&&!/end|start/.test(c.name))||A.an.find(c=>c.name.includes(pat));if(!c)return 0;
 const ac=A.mix.clipAction(c);ac.reset();ac.setLoop(THREE.LoopOnce);ac.clampWhenFinished=true;ac.timeScale=sp||1.2;if(A.cur&&A.cur!==ac)A.cur.crossFadeTo(ac,.08,false);ac.play();A.cur=ac;A.once=c.duration/(sp||1.2)*.92;return 1}
function dcEv(ev,sp){try{const A=D3&&D3.A[0];if(!A||!A.ready)return;const C=DU.cls;if(A.cls)dcPlay(A,ev=="s1"||ev=="s2"?(C.a&&C.a[ev])||"cast":ev,.06,sp);else if(C&&C.clip&&C.clip[ev])dcClip(A,C.clip[ev],sp)}catch(e){}}
{const _f=duAtk;duAtk=function(){const p=DU.p,c0=p.acd;const r=_f.apply(this,arguments);if(p.acd>0&&c0<=0)dcEv(["atk1","atk2","atk3"][p.combo]||"atk1",1.3);return r}}
{const _f=duSkill;duSkill=function(i){const p=DU.p,c0=p["s"+i];const r=_f.apply(this,arguments);if(p["s"+i]>0&&!(c0>0)){dcEv("s"+i,1.15);if(DU.cls&&DU.cls.cd)p["s"+i]*=DU.cls.cd}return r}}
{const _f=duUlt;duUlt=function(){const u=DU.p.ult;const r=_f.apply(this,arguments);if(u>=100&&DU.p.ult<100)dcEv("ult",.9);return r}}
{const _f=duDash;duDash=function(){const c=DU.p.dcd;const r=_f.apply(this,arguments);if(DU.p.dcd>0&&!(c>0)){const A=D3&&D3.A[0];if(A&&A.cls)dcPlay(A,"dodge",.05,1.3)}return r}}
{const _f=duParry;duParry=function(){const c=DU.p.pcd;const r=_f.apply(this,arguments);if(DU.p.pcd>0&&!(c>0)){const A=D3&&D3.A[0];if(A&&A.cls)dcPlay(A,"block",.05);if(DU.cls&&DU.cls.par)DU.p.par*=DU.cls.par}return r}}
// 魔王：預警時咆哮、出招依範圍形狀播原版攻擊片段
{const _t=duTele;duTele=function(a){const r=_t.apply(this,arguments);try{const A=D3&&D3.A[1];if(A&&A.mix)dcClip(A,"roar01",1.4)}catch(e){}return r}}
{const _x=duExec;duExec=function(a){const r=_x.apply(this,arguments);try{const A=D3&&D3.A[1],sh=a&&a.sh;if(A&&A.mix){const p=sh=="nova"?"roar01":(sh=="line"||sh=="ring"||sh=="multi")?"rangeattack0"+(Math.random()<.5?1:2):"attack0"+(Math.random()<.5?1:2);dcClip(A,p,1.25)}}catch(e){}return r}}
if(typeof mvPlay=="function"){const _m=mvPlay;mvPlay=function(A){if(A&&A.cls)return null;return _m.apply(this,arguments)}}
{const _st=d3ActorStep;d3ActorStep=function(A,o,dt,t,isB){const r=_st.apply(this,arguments);try{if(!A||!A.cls||!A.ready)return r;
  if(A.body){A.body.scale.set(1,1,1);A.body.position.z=0;A.body.rotation.x*=.3}
  const hs=DU.hs>0?.1:1;A.cm.update(dt*hs);if(A.busy>0){A.busy-=dt*hs;if(A.busy>0)return r}
  const p=DU.p;let k="idle";if(p.hp<=0)k="die";else if(p.hurt>.2&&A.ck!="dmg"){dcPlay(A,"dmg",.05,1.2);return r}else if(p.mv&&p.dash<=0)k="run";
  if(k=="die"){if(A.ck!="die")dcPlay(A,"die",.1);return r}if(A.ck!==k)dcPlay(A,k,.15)}catch(e){}return r}}
