// ===== v204 同伴專屬任務（支線）系統 =====
// 任務表 SQKL（layer_sidequest_data.js）：{id,t 標題,who 委託人,at 委託地點,un:()=>是否解鎖,steps:[...],rw:()=>{}}
// 步驟與主線相同：talk／go／fight／scene／ruin（引擎共用 sxScene、sxBattle、sxSpawn、sxAt）。第一步固定是 talk（接任務）。
// 存檔：G.ow.sx.q[id]={s 步驟,d 完成}；G.ow.sx.aq＝追蹤中的支線。演員鍵一律加前綴「q_」，不和主線演員衝突。
const SQK={tk:0,act:{},talkOk:null,cool:0,mk:null};
function sqG(){const s=sxG();s.q=s.q||{};return s}
function sqList(){return typeof SQKL!="undefined"?SQKL:[]}
function sqState(id){const s=sqG();return s.q[id]||null}
function sqAvail(Q){try{return!sqState(Q.id)&&Q.un()}catch(e){return false}}
function sqCur(){const s=sqG();const Q=sqList().find(x=>x.id==s.aq);if(!Q)return null;const st=s.q[Q.id];if(!st||st.d)return null;return{Q,st,step:Q.steps[st.s]}}
function sqKey(Q,who){return"q_"+Q.id+"_"+who}
function sqAdv(Q){const s=sqG(),st=s.q[Q.id];st.s++;SQK.talkOk=null;if(st.s>=Q.steps.length){st.d=1;if(s.aq==Q.id)s.aq=null;try{Q.rw&&Q.rw()}catch(e){}try{gnQuest("◆ "+Q.t+"　完成")}catch(e){}for(const k in SXR.act)if(k.startsWith("q_"+Q.id+"_"))sxDespawn(k);
  const nx=sqList().find(x=>s.q[x.id]&&!s.q[x.id].d);if(nx)s.aq=nx.id}sxSave()}
// 委託人：未接的可接任務，委託人站在委託地點（玩家 45 格內才生成），頭上藍色「？」
function sqGivers(){const near=(p,r)=>Math.hypot(p.x-OW.px,p.y-OW.py)<r;
 for(const Q of sqList()){const k=sqKey(Q,Q.who),av=sqAvail(Q)||(sqCur()&&sqCur().Q==Q&&sqCur().step.k=="talk");let p=null;try{const step=sqCur()&&sqCur().Q==Q?sqCur().step:Q.steps[0];p=sxAt(step.at||Q.at)}catch(e){}
  const cs=sqCur()&&sqCur().Q==Q&&sqCur().step.k=="talk"?sqCur().step:null,wantWho=cs?cs.who:Q.who,wk=sqKey(Q,wantWho),wm=(cs&&cs.m)||(wantWho==Q.who?Q.m:null);
  if(av&&p&&near(p,45)){if(!SXR.act[wk])sxSpawn(wm?{who:wantWho,m:wm,k:wk,at:p,face:"pc"}:{who:wantWho,k:wk,at:p,face:"pc"});else{SXR.act[wk].face="pc"}}
  else{for(const kk in SXR.act)if(kk.startsWith("q_"+Q.id+"_")&&!SXR.busy){const A=SXR.act[kk];if(!av||Math.hypot(A.x-OW.px,A.y-OW.py)>60)sxDespawn(kk)}}}}
function sqTag(){if(!window.W3||!W3.sc)return;const t=performance.now()/300;for(const k in SXR.act){if(!k.startsWith("q_"))continue;const A=SXR.act[k];if(!A.I)continue;if(!A.qt){A.qt=npcTag("◆","#8fd3ff");A.qt.scale.set(.75,.75,1);W3.sc.add(A.qt);const _d=sxDespawn}A.qt.visible=!SXR.on;A.qt.position.set(A.x,A.I.g.position.y+2.15+Math.sin(t)*.06,A.y)}}
{const _d=sxDespawn;sxDespawn=function(key){const A=SXR.act[key];if(A&&A.qt)W3.sc.remove(A.qt);return _d.apply(this,arguments)}}
// 每 400ms：處理追蹤中的支線（主線忙碌時不動）
async function sqTick(){if(SQK.tk||SXR.tk||SXR.busy||SXR.on||S!="world"||performance.now()<SQK.cool)return;SQK.tk=1;try{await sqTick0()}finally{SQK.tk=0}}
async function sqTick0(){sqGivers();
 // 接任務：靠近任何可接任務的委託人
 SQK.talkOk=null;for(const Q of sqList()){if(!sqAvail(Q))continue;const A=SXR.act[sqKey(Q,Q.who)];if(A&&Math.hypot(A.x-OW.px,A.y-OW.py)<2.4){SQK.talkOk={Q,step:Q.steps[0],start:1};break}}
 const c=sqCur();if(!c)return;const{Q,step}=c;if(!step)return;
 if(step.k=="scene"){if(await sxScene(step.id))sqAdv(Q);else SQK.cool=performance.now()+8000;return}
 if(step.k=="ruin"){try{const r=RU[step.ruin];if(r&&ruG().c&&ruG().c[r.id]){if(!step.done||await sxScene(step.done))sqAdv(Q)}}catch(e){}return}
 if(step.k=="talk"){const A=SXR.act[sqKey(Q,step.who)];if(A&&Math.hypot(A.x-OW.px,A.y-OW.py)<2.4&&!SQK.talkOk){let ok=true;try{ok=!step.need||step.need()}catch(e){}if(ok)SQK.talkOk={Q,step};else if(performance.now()>(SQK.ncool||0)){SQK.ncool=performance.now()+9000;try{owMsg("◆ "+(SXN[step.who]||"")+"："+(step.ng||"準備好了再來找我吧。"))}catch(e){}}}return}
 const p=sxAt(step.at),d=Math.hypot(p.x-OW.px,p.y-OW.py);if(d>(step.r||3))return;
 if(step.k=="go"){if(!step.scene||await sxScene(step.scene))sqAdv(Q);else SQK.cool=performance.now()+8000}
 else if(step.k=="fight"){if(step.pre&&!sxG().seen[step.pre])await sxScene(step.pre);const r=await sxBattle(step);if(r=="win"){if(step.post)await sxScene(step.post);sqAdv(Q)}else{try{owMsg("這一戰沒能撐住……整理好隊伍再來。")}catch(e){}SQK.cool=performance.now()+8000}}}
setInterval(()=>{try{if(typeof OW!="undefined"&&OW.T&&window.W3&&W3.sc&&typeof SQKL!="undefined")sqTick()}catch(e){console.error("sq",e)}},400);
// 對話鈕（主線的💬優先；支線用藍色鈕）
function sqTalkBtn(){sxCss();let b=document.getElementById("sqTalk");if(!b){b=document.createElement("div");b.id="sqTalk";b.style.cssText="position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:31;padding:9px 22px;border-radius:22px;border:1.5px solid #8fd3ff;background:rgba(10,20,36,.9);color:#e6f5ff;font:700 15px 'Noto Serif TC',serif;display:none;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)";document.body.appendChild(b);
  b.onclick=async()=>{const o=SQK.talkOk;if(!o||S!="world"||SXR.on||SQK.tk||SXR.busy||SXR.tk)return;SQK.tk=1;b.style.display="none";try{const s=sqG();if(o.start){s.q[o.Q.id]={s:0};s.aq=o.Q.id;try{gnQuest("◆ 接受委託　"+o.Q.t)}catch(e){}}
   if(await sxScene(o.step.scene))sqAdv(o.Q);else if(o.start){delete s.q[o.Q.id];if(s.aq==o.Q.id)s.aq=null}}finally{SQK.tk=0;SQK.talkOk=null}}}
 const mainBusy=document.getElementById("sxTalk")&&document.getElementById("sxTalk").style.display=="block";const o=SQK.talkOk;
 b.style.display=o&&!mainBusy&&!SXR.on&&S=="world"&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv,#sqJ")?"block":"none";if(o)b.textContent="◆ "+(SXN[o.step.who]||"對話")+(o.start?"（委託）":"")}
// 任務追蹤：主線框下方加一行支線目標
function sqGoalTxt(){const c=sqCur();if(!c||!c.step)return null;const st=c.step;let g=st.g||"";if(st.k=="talk"&&!g)g="與"+(SXN[st.who]||"")+"談話";let dist="";try{const p=sxAt(st.at);if(p){const d=Math.hypot(p.x-OW.px,p.y-OW.py);dist=Math.round(d)+" m"}}catch(e){}return{t:c.Q.t,g,dist}}
function sqHud(){let q=document.getElementById("sqQ");if(!q){q=document.createElement("div");q.id="sqQ";q.style.cssText="position:fixed;left:10px;z-index:30;max-width:230px;padding:6px 12px 7px;border-left:3px solid #8fd3ff;background:linear-gradient(90deg,rgba(8,14,26,.78),rgba(8,14,26,0));color:#e6f5ff;font:600 12px 'Noto Serif TC',serif;cursor:pointer;display:none";document.body.appendChild(q);q.onclick=sqJournal}
 const m=document.getElementById("sxQ"),g=sqGoalTxt(),av=sqList().filter(sqAvail).length,show=S=="world"&&!SXR.on&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv,#migOv,#sqJ")&&(g||av);q.style.display=show?"block":"none";if(!show)return;
 const top=m&&m.style.display=="block"?m.getBoundingClientRect().bottom+6:184;q.style.top=top+"px";
 q.innerHTML=g?`<div style="color:#8fd3ff;font-size:10.5px;letter-spacing:1px">◆ ${g.t}</div><div style="margin-top:2px;line-height:1.4">${sxTx(g.g)}</div>${g.dist?`<div style="color:#b9c3dd;font-size:10.5px">${g.dist}</div>`:""}`:`<div style="color:#8fd3ff;font-size:11px">◆ 有 ${av} 個同伴委託可以接</div>`}
setInterval(()=>{try{if(typeof SQKL=="undefined")return;sqHud();sqTalkBtn();sqTag()}catch(e){}},250);
// 支線目標光柱（藍色，主線光柱是金色）
function sqMark(){if(!window.W3||!W3.sc)return;const c=sqCur();let M=SQK.mk;if(!M){M=SQK.mk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.5,22,16,1,true),new THREE.MeshBasicMaterial({color:0x8fd3ff,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));W3.sc.add(M)}
 const vis=!!(c&&c.step&&c.step.k!="talk"&&c.step.at&&!SXR.on&&S=="world");M.visible=vis;if(!vis)return;const p=sxAt(c.step.at);M.position.set(p.x,o3G(p.x,p.y)+11,p.y)}
{const _n=np3Step;np3Step=function(dt){const r=_n.apply(this,arguments);try{if(S=="world")sqMark()}catch(e){}return r}}
// 委託手冊
function sqJournal(){sxCss();let r=document.getElementById("sqJ");if(r){r.remove();return}r=document.createElement("div");r.id="sqJ";r.style.cssText="position:fixed;inset:8vh 7vw;z-index:430;background:rgba(8,12,24,.96);border:1px solid #8fd3ff;border-radius:14px;padding:18px;color:#e6f5ff;overflow:auto;font-family:'Noto Serif TC',serif";
 const s=sqG();let h=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px;color:#8fd3ff;letter-spacing:3px">◆ 委託（同伴・地區）</b><span class="sxB" id="sqJX">關閉</span></div>`;
 const row=(Q,state,extra)=>`<div class="it" data-id="${Q.id}" style="padding:9px 12px;margin:6px 0;border-radius:10px;background:${s.aq==Q.id?"rgba(143,211,255,.18)":"rgba(255,255,255,.05)"};cursor:pointer"><b>${Q.t}</b>　<span style="font-size:11px;color:#b9c3dd">${state}</span>${extra||""}</div>`;
 const L=sqList(),prog=L.filter(Q=>s.q[Q.id]&&!s.q[Q.id].d),av=L.filter(sqAvail),dn=L.filter(Q=>s.q[Q.id]&&s.q[Q.id].d),lock=L.filter(Q=>!s.q[Q.id]&&!sqAvail(Q));
 if(prog.length)h+=`<div style="margin-top:12px;color:#ffd75e">進行中（點一下切換追蹤）</div>`+prog.map(Q=>row(Q,s.aq==Q.id?"追蹤中":"",`<div style="font-size:12px;margin-top:3px;color:#cfe3f5">${sxTx(Q.steps[s.q[Q.id].s].g||("與"+(SXN[Q.steps[s.q[Q.id].s].who]||"")+"談話"))}</div>`)).join("");
 if(av.length)h+=`<div style="margin-top:12px;color:#8fd3ff">可以接（去找委託人）</div>`+av.map(Q=>row(Q,"委託人："+(SXN[Q.who]||""))).join("");
 if(dn.length)h+=`<div style="margin-top:12px;color:#9be3a6">已完成</div>`+dn.map(Q=>row(Q,"✔")).join("");
 if(lock.length)h+=`<div style="margin-top:12px;color:#7d8699">尚未解鎖：${lock.length} 個（隨主線推進解鎖）</div>`;
 r.innerHTML=h;document.body.appendChild(r);document.getElementById("sqJX").onclick=()=>r.remove();
 r.querySelectorAll(".it").forEach(e=>e.onclick=()=>{const id=e.dataset.id;if(s.q[id]&&!s.q[id].d){s.aq=id;sxSave();r.remove();sqJournal()}})}
// ☰ 選單：「主線：星脈紀」旁加入委託手冊（掛在劇情回顧的標題列）
{const _r=sxReview;sxReview=function(){_r.apply(this,arguments);try{const r=document.getElementById("sxRv"),x=document.getElementById("sxRvX");if(r&&x&&!document.getElementById("sxRvQ")){const b=document.createElement("span");b.className="sxB";b.id="sxRvQ";b.textContent="◆ 委託";b.style.marginRight="8px";b.onclick=()=>{r.style.display="none";sqJournal()};x.parentNode.insertBefore(b,x)}}catch(e){}}}
