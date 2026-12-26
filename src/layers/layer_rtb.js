// ===== v331 野外即時戰鬥（弱的野生寶可夢不切畫面，夥伴直接在原野上打）=====
// 規則 rtbWeak：一般野生（非影化／色違／傳說／擬王種／事件頭目／機關／訓練家），等級 ≤ 出戰夥伴 −3 → 走舊有即時野戰 O3.fb（layer_o3d／fb2／fb4 的邏輯：招式、敵方 AI、範圍預警、投射物、傷害、獎勵全部沿用）。
// 其餘（強的、稀有的、劇情）照舊進橫向回合制。G.ow.rtb===0 可關（新欄位，預設開）。
// 畫面：舊的 2D 畫布 HUD（左上敵方框、右上招式列、地上 2D 預警圈、2D 傷害數字）在 3D 世界裡又小又和地圖資訊疊在一起 →
//   o3Hud／fbDraw 呼叫時暫時拿掉那些資料，改成 DOM 介面 #rtbUi（上方敵方血條、左下夥伴卡、右側 2×2 招式鈕＋冷卻環、可捕捉提示）、
//   3D 地面預警圈（紅色填滿＝即將打中）、3D 命中特效（vxImpact，exE 世界特效引擎）、出招／受擊動作（mvPlay）、大字傷害數字、勝利字卡。
// 設定：🎥 鏡頭設定面板多一列「野外即時戰鬥」（存在 G.ow.cam.rtb，0＝關）。
const RTB={ui:null,tl:new Map(),fx:new WeakSet(),fl:[],bar:1,lastHp:null,ring:null,win:0};
function rtbOn(){return!(G.ow&&((G.ow.cam&&G.ow.cam.rtb===0)||G.ow.rtb===0))}
function rtbWeak(w){try{if(!w||w.tr||w.king||!w.f)return false;const f=w.f,cm=o3CM();if(!cm)return false;
 if(f.sh||f.s||f.evb||f.gm||w.gm||w.ev||f.king||LG.includes(f.id))return false;if(typeof B!="undefined"&&B&&B.gmode)return false;
 return f.L<=cm.L-3}catch(e){return false}}
{const _fs=fbStart;fbStart=function(w){if(rtbOn()&&!O3.fb&&S=="world"&&typeof W3!="undefined"&&W3.on&&rtbWeak(w)){const o=SV.on;SV.on=()=>false;let r;try{r=_fs.apply(this,arguments)}finally{SV.on=o}if(O3.fb)rtbBegin();return r}return _fs.apply(this,arguments)}}
// ---- 舊 2D 介面：暫時拿掉 fb 資料（o3Hud 內的敵方框／招式列、fbDraw 的預警圈與數字）----
{const _h=o3Hud;o3Hud=function(c,t){const b=O3.fb;if(b&&RTB.ui){const tg=O3.tg;O3.fb=null;O3.tg=null;try{return _h.apply(this,arguments)}finally{O3.fb=b;O3.tg=tg}}return _h.apply(this,arguments)}}
{const _d=fbDraw;fbDraw=function(c,t){const b=O3.fb;if(!b||!RTB.ui)return _d.apply(this,arguments);for(const q of b.fl)if(!q._r){q._r=1;rtbNum(q)}const tl=b.tl,fl=b.fl;b.tl=[];b.fl=[];try{return _d.apply(this,arguments)}finally{b.tl=tl;b.fl=fl}}}
// ---- DOM 介面 ----
function rtbCss(){if(document.getElementById("rtbCss"))return;const s=document.createElement("style");s.id="rtbCss";s.textContent=`
#rtbUi{position:fixed;inset:0;pointer-events:none;z-index:46;font-family:"Noto Serif TC",serif;color:#fff}
#rtbUi .fo{position:absolute;transform:translateX(-50%);text-align:center;filter:drop-shadow(0 2px 4px #0008)}
#rtbUi .fo .nm{font-size:13px;white-space:nowrap;font-weight:700;letter-spacing:.06em;text-shadow:0 1px 3px #000}
#rtbUi .fo .nm b{color:#ffd76a;font-weight:700;margin-left:.4em}
#rtbUi .fo .ty{display:inline-block;font-size:10px;padding:1px 6px;border-radius:8px;margin:0 2px;vertical-align:2px}
#rtbUi .hb{position:relative;height:9px;margin-top:4px;background:#0009;border:1px solid #fff5;border-radius:5px;overflow:hidden}
#rtbUi .hb i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;transition:width .15s}
#rtbUi .hb .tr{background:#ffe0a0;transition:width .9s .25s}
#rtbUi .hb .cu{background:linear-gradient(#ff7a6a,#d8323a)}
#rtbUi .fo .ct{font-size:11px;margin-top:3px;color:#9ff;opacity:0;transition:opacity .3s;white-space:nowrap;text-shadow:0 1px 3px #000;font-weight:700}
#rtbUi .fo .ct.on{opacity:1;animation:rtbP 1s infinite}
@keyframes rtbP{50%{color:#fff}}
#rtbUi .me{position:absolute;display:flex;gap:8px;align-items:center;background:linear-gradient(90deg,#0b1424dd,#0b142400);padding:5px 14px 5px 5px;border-radius:30px}
#rtbUi .me img{width:44px;height:44px;object-fit:contain;border-radius:50%;background:#ffffff18;border:2px solid #ffd76a88}
#rtbUi .me .t{font-size:12px;font-weight:700}#rtbUi .me .hb{width:120px;height:7px}#rtbUi .me .hb .cu{background:linear-gradient(#8ef08a,#3caa4a)}
#rtbUi .me .v{font-size:10px;opacity:.8}
#rtbUi .mv{position:absolute;display:grid;grid-template-columns:1fr 1fr;gap:7px;pointer-events:auto}
#rtbUi .mv button{position:relative;width:108px;height:50px;border-radius:12px;border:1.5px solid #fff8;background:#0c1628e0;color:#fff;font:700 13px "Noto Serif TC",serif;padding:0 6px 0 10px;text-align:left;overflow:hidden;box-shadow:0 3px 10px #0007;touch-action:manipulation}
#rtbUi .mv button:active{transform:scale(.95)}
#rtbUi .mv button .s{position:absolute;left:0;top:0;bottom:0;width:5px}
#rtbUi .mv button small{display:block;font:400 10px sans-serif;opacity:.8}
#rtbUi .mv button .cd{position:absolute;inset:0;background:conic-gradient(#000b var(--a),#0004 0);display:flex;align-items:center;justify-content:flex-end;padding-right:8px;font:700 14px sans-serif;color:#cfe6ff}
#rtbUi .mv button.off{opacity:.55}
#rtbUi .mv button kbd{position:absolute;right:5px;top:3px;font:9px sans-serif;opacity:.6}
#rtbUi .ban{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-size:34px;font-weight:700;letter-spacing:.3em;color:#ffe9a8;text-shadow:0 0 18px #ffb84a,0 2px 4px #000;opacity:0;transition:opacity .4s,transform .6s}
#rtbUi .ban.on{opacity:1;transform:translate(-50%,-50%) scale(1.08)}
.rtbN{position:fixed;z-index:47;pointer-events:none;font:900 22px "Noto Serif TC",serif;text-shadow:0 2px 0 #000,0 0 6px #000;transform:translate(-50%,-50%);white-space:nowrap;animation:rtbN 1s ease-out forwards}
.rtbN.big{font-size:30px}.rtbN small{font-size:13px;margin-left:4px}
@keyframes rtbN{0%{transform:translate(-50%,-30%) scale(.6);opacity:0}15%{transform:translate(-50%,-60%) scale(1.25);opacity:1}30%{transform:translate(-50%,-70%) scale(1)}100%{transform:translate(-50%,-160%);opacity:0}}
@media (max-width:560px){#rtbUi .mv button{width:92px;height:44px;font-size:12px}#rtbUi .mv{gap:5px}#rtbUi .me .hb{width:84px}#rtbUi .me img{width:38px;height:38px}#rtbUi .me .t{font-size:11px}}
body.rtbFight #sxQ,body.rtbFight #evQ,body.rtbFight #sqQ{opacity:.25}body.rtbFight #n12J,body.rtbFight #actW,body.rtbFight #n12Tg{opacity:0!important;pointer-events:none!important}`;document.head.appendChild(s)}
function rtbBegin(){rtbCss();rtbEnd(1);const d=document.createElement("div");d.id="rtbUi";d.innerHTML=`<div class="fo"><div class="nm"></div><div class="hb"><i class="tr"></i><i class="cu"></i></div><div class="ct">◎ 現在丟精靈球更容易收服！</div></div>
 <div class="me"><img alt=""><div><div class="t"></div><div class="hb"><i class="tr"></i><i class="cu"></i></div><div class="v"></div></div></div><div class="mv"></div><div class="ban"></div>`;
 document.body.appendChild(d);RTB.ui=d;RTB.win=0;RTB.mvk="";RTB.fu=null;RTB.mu=null;document.body.classList.add("rtbFight");
 try{const b=O3.fb;gnQuest&&0}catch(e){}}
function rtbEnd(silent){if(RTB.ui){RTB.ui.remove();RTB.ui=null}document.body.classList.remove("rtbFight");for(const[T,m]of RTB.tl){m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose()}RTB.tl.clear()}
function rtbRect(){const cv=document.getElementById("wc");const r=cv?cv.getBoundingClientRect():{left:0,top:0,width:innerWidth,height:innerHeight};return r}
function rtbMvBtns(b){const box=RTB.ui.querySelector(".mv"),m=G.mons[b.u],key=b.u+"|"+b.mv.map(x=>x[0]).join(",");if(RTB.mvk===key)return;RTB.mvk=key;box.innerHTML="";
 b.mv.forEach((mv,i)=>{const bt=document.createElement("button");bt.innerHTML=`<span class="s" style="background:${TC[mv[1]]||"#888"}"></span>${mv[0].slice(0,6)}<small>${TCN[mv[1]]||""}・威力 ${mv[2]}</small><kbd>${i+1}</kbd><span class="cd" style="display:none"></span>`;
  bt.onpointerdown=e=>{e.preventDefault();e.stopPropagation();try{fbUse(i)}catch(er){console.error(er)}};box.appendChild(bt)})}
function rtbProj(x,y,z){const v=RTB.pv||(RTB.pv=new THREE.Vector3());v.set(x,y,z).project(W3.cam);if(v.z>1)return null;const c=W3.R.domElement.getBoundingClientRect();return{x:c.left+(v.x+1)/2*c.width,y:c.top+(1-v.y)/2*c.height}}
function rtbNum(q){try{const s=rtbProj(q.x,q.y+.3,q.z);if(!s)return;const e=document.createElement("div");const big=/▲/.test(q.txt)||/^-\d{3,}/.test(q.txt);e.className="rtbN"+(big?" big":"");
 const m=String(q.txt).match(/^(-?\d+)\s*(.*)$/);e.innerHTML=m?`${m[1]}<small>${m[2]}</small>`:q.txt;e.style.color=q.c||"#fff";e.style.left=(s.x+(Math.random()-.5)*24)+"px";e.style.top=s.y+"px";document.body.appendChild(e);setTimeout(()=>e.remove(),1050)}catch(e){}}
// 3D 地面預警圈
function rtbRingMat(){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uK:{value:0},uT:{value:0},uC:{value:new THREE.Color(1,.25,.15)}},
 vertexShader:"varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform float uK,uT;uniform vec3 uC;varying vec2 vU;void main(){float r=length(vU);if(r>1.)discard;float edge=smoothstep(.9,.97,r)*(1.-smoothstep(.985,1.,r));float fill=step(r,uK)*(.22+.2*uK);float pul=.15*(.5+.5*sin(uT*18.));float a=edge*(.75+pul)+fill+smoothstep(uK-.04,uK,r)*(1.-step(uK,r))*.6;gl_FragColor=vec4(mix(uC,vec3(1.,.85,.5),edge*.4),a*.85);}"})}
function rtbRings(b,dt){const live=new Set(b.tl);for(const[T,m]of RTB.tl)if(!live.has(T)){m.parent&&m.parent.remove(m);m.geometry.dispose();m.material.dispose();RTB.tl.delete(T)}
 for(const T of b.tl){let m=RTB.tl.get(T);if(!m){const n=10,g=new THREE.PlaneGeometry(2,2,n,n);g.rotateX(-Math.PI/2);m=new THREE.Mesh(g,rtbRingMat());m.renderOrder=3;m.frustumCulled=false;W3.sc.add(m);RTB.tl.set(T,m)}
  const r=T.r,k=Math.max(0,Math.min(1,T.t/T.dur));m.position.set(T.x,0,T.y);m.scale.set(r,1,r);const P=m.geometry.attributes.position,a=P.array;
  for(let i=0;i<P.count;i++){const lx=a[i*3]*r+T.x,lz=a[i*3+2]*r+T.y;a[i*3+1]=o3G(lx,lz)+.06}P.needsUpdate=true;m.material.uniforms.uK.value=T.t<0?0:k;m.material.uniforms.uT.value=performance.now()/1000;m.visible=T.t>=0}}
// 命中／出招 → 3D 特效＋動作
function rtbFx(b){const E=typeof exE=="function"?exE():null,comp=typeof W3A!="undefined"&&W3A.comp,foeA=typeof WD!="undefined"&&WD.m&&WD.m.get(b.w);
 for(const f of b.fx){if(RTB.fx.has(f))continue;RTB.fx.add(f);try{if(f.k=="hit"){if(E){if(f.foe)vxImpact(E,f.ty,[f.x,f.z,.9],f.big?.8:.6,0,{sig:0});else vxImpact(E,f.ty,[f.x,f.z,1],f.big?1.3:.9,f.big?1:0,{sig:f.big?1:0})}
   if(f.foe){if(comp&&comp.ok)mvPlay(comp,"recoil",{pri:1})}else if(foeA&&foeA.ok)mvPlay(foeA,"recoil",{pri:1})}
  else if(f.k=="cast"){const st=b.mv.find(x=>x[1]==f.ty);let k="cast";try{const s=fbStyle(st||[" ",f.ty,60],0);k={beam:"charge",strike:"leap",rain:"cast",spin:"spin",slash:"swipeR",melee:"dash",bomb:"stomp",volley:"cast",orb:"cast"}[s]||"cast"}catch(e){}
   if(comp&&comp.ok)mvPlay(comp,k,{pri:2,d:.5})}}catch(e){}}}
function rtbStep(){const b=O3.fb;if(!b||!RTB.ui){if(RTB.ui&&!RTB.win)rtbEnd();return}
 const w=b.w,f=w.f,m=G.mons[b.u],r=rtbRect(),ui=RTB.ui;
 const fo=ui.querySelector(".fo");{const A=typeof WD!="undefined"&&WD.m&&WD.m.get(w);let hy=1.6;try{if(A&&A.ok){if(A._hh==null||A._hs!==A.root.scale.x){A._hs=A.root.scale.x;const bb=d3BBox(A.root);A._hh=bb.max.y-A.root.position.y}hy=A._hh}}catch(e){}
 const gp=A&&A.root?A.root.position:{x:w.x,y:o3G(w.x,w.y),z:w.y},sp=rtbProj(gp.x,gp.y+hy+.45,gp.z);let X=r.left+r.width/2,Y=r.top+r.height*.3;if(sp){X=Math.max(r.left+90,Math.min(r.left+r.width-90,sp.x));Y=Math.max(r.top+r.height*.2,Math.min(r.top+r.height*.62,sp.y-52))}
 RTB.fx0=RTB.fx0==null?X:RTB.fx0+(X-RTB.fx0)*.35;RTB.fy0=RTB.fy0==null?Y:RTB.fy0+(Y-RTB.fy0)*.35;fo.style.left=RTB.fx0+"px";fo.style.top=RTB.fy0+"px";fo.style.width="170px"}
 const fk=f.id+"|"+f.L;if(RTB.fu!==fk){RTB.fu=fk;const t=(typeof ty=="function"?ty(f.id):[]).map(x=>`<span class="ty" style="background:${TC[x]}">${TCN[x]}</span>`).join("");fo.querySelector(".nm").innerHTML=`${N[f.id-1]}<b>Lv${f.L}</b> ${t}`}
 const fr=Math.max(0,f.hp/mh(f));fo.querySelector(".cu").style.width=(fr*100)+"%";fo.querySelector(".tr").style.width=(fr*100)+"%";fo.querySelector(".ct").classList.toggle("on",fr<.35&&fr>0);
 const me=ui.querySelector(".me");me.style.left=(r.left+r.width*.03)+"px";me.style.top=(r.top+r.height*(r.width<560?.76:.7))+"px";
 if(RTB.mu!==b.u){RTB.mu=b.u;const u=(typeof m3u=="function"&&m3u(m.id,m.s))||"";me.querySelector("img").src=u||"";me.querySelector("img").style.visibility=u?"visible":"hidden";me.querySelector(".t").textContent=`${nm(m)}  Lv${m.L}`}
 const mr=Math.max(0,m.hp/mh(m));me.querySelector(".cu").style.width=(mr*100)+"%";me.querySelector(".tr").style.width=(mr*100)+"%";me.querySelector(".v").textContent=`${Math.ceil(m.hp)} / ${mh(m)}`;
 const mv=ui.querySelector(".mv");const nar=r.width<560;mv.style.right=(innerWidth-(r.left+r.width)+(nar?8:Math.max(150,r.width*.3)))+"px";mv.style.bottom=(innerHeight-(r.top+r.height)+r.height*(nar?.19:.13))+"px";mv.style.top="auto";rtbMvBtns(b);
 const bts=mv.querySelectorAll("button");b.mv.forEach((x,i)=>{const bt=bts[i];if(!bt)return;const cd=b.cd[i]||0,mx=b.mx[i]||1,c=bt.querySelector(".cd");let pp=1;try{if(!o3Dm(m))pp=pl(m,x)}catch(e){}
  if(cd>0){c.style.display="flex";c.style.setProperty("--a",(cd/mx*360)+"deg");c.textContent=cd.toFixed(1)}else c.style.display="none";bt.classList.toggle("off",pp<=0)});
 try{rtbRings(b)}catch(e){}try{rtbFx(b)}catch(e){}}
{const _w=w3Frame;w3Frame=function(tm){const r=_w.apply(this,arguments);try{rtbStep()}catch(e){}return r}}
// 數字鍵 1–4 出招（電腦）
addEventListener("keydown",e=>{if(!O3.fb||!RTB.ui)return;const n=+e.key;if(n>=1&&n<=4){try{fbUse(n-1)}catch(er){}}});
// 勝利字卡、結束時收起介面
{const _w=fbWin;fbWin=function(b){const isR=!!RTB.ui&&!b.tr;const r=_w.apply(this,arguments);if(isR){RTB.win=1;try{const bn=RTB.ui&&RTB.ui.querySelector(".ban");if(bn){bn.textContent="勝 利";requestAnimationFrame(()=>bn.classList.add("on"))}
 const E=typeof exE=="function"?exE():null;if(E&&b.w){vxImpact(E,b.mv[0]?b.mv[0][1]:0,[b.w.x,b.w.y,1],1.8,1,{sig:1})}}catch(e){}setTimeout(()=>{RTB.win=0;rtbEnd()},1400)}return r}}
{const _e=fbEnd;fbEnd=function(why){const r=_e.apply(this,arguments);if(!RTB.win)rtbEnd();return r}}
// 野外即時戰鬥中，生態行為（閒晃／逃跑／睡覺，layer_eco）不再接管對手的移動（原本會蓋掉 fbPre 的戰鬥 AI，甚至跑出 22 m 讓戰鬥直接結束）
{const _e=ecoStep;ecoStep=function(dt){if(O3.fb)return;return _e.apply(this,arguments)}}
{const _c=camSet;camSet=function(){const r=_c.apply(this,arguments);try{const ov=document.getElementById("camSetOv"),p=ov&&ov.querySelector(".cs p");if(p){const o=G.ow.cam||{};const l=document.createElement("label");l.innerHTML=`<input type=checkbox data-k=rtb ${o.rtb!==0?"checked":""}> <b>野外即時戰鬥</b><br><small>比夥伴低 3 級以上的一般野生寶可夢，直接在原野上即時對戰（關閉＝全部進回合制）</small>`;p.parentNode.insertBefore(l,p)}}catch(e){}return r}}
// ===== v332 序章影化鎮守風速狗：一定打得贏（使用者：皮卡丘一定能打倒）=====
// 原本 foes:[[59,+2,2.2]]（隊伍平均 +2 級、血量 ×2.2），初始夥伴很容易輸。改成平均 −3 級（最低 5）、血量 ×1.0；
// 這場對方的傷害 ×0.45，我方寶可夢血量不會低於 25%（不會輸）。只影響這一場（foes 第一隻是 59 且 shadow 的序章戰）。
const SXSAFE={on:0};
{const _b=sxBattle;sxBattle=async function(b){if(b&&b.shadow&&b.foes&&b.foes.length==1&&b.foes[0][0]==59){const b2=Object.assign({},b,{foes:[[59,-3,1.0]]});SXSAFE.on=1;try{return await _b.call(this,b2)}finally{SXSAFE.on=0}}return _b.apply(this,arguments)}}
{const _h=hit1;hit1=function(a,d,mv){if(!SXSAFE.on||!B||!B.sxq)return _h.apply(this,arguments);const mine=G.team.some(u=>G.mons[u]===d);if(!mine)return _h.apply(this,arguments);
 const h0=d.hp;const r=_h.apply(this,arguments);try{if(d.hp<h0){const lost=h0-d.hp;d.hp=Math.round(h0-lost*.45);d.hp=Math.max(d.hp,Math.ceil(mh(d)*.25))}}catch(e){}return r}}
// v332：即時戰鬥時，被打的那隻不再畫舊的 2D「LvXX」字（已有新名牌），右側選單（角色／地圖／燒草）收起避免蓋住名牌
{const _o=o3Obj;o3Obj=function(c,k,a){if(k==6&&O3.fb&&a===O3.fb.w&&document.body.classList.contains("rtbFight"))return;return _o.apply(this,arguments)}}
try{const st=document.createElement("style");st.textContent="body.rtbFight #exUi{opacity:0!important;pointer-events:none!important;transition:opacity .25s}";document.head.appendChild(st)}catch(e){}
// v332：即時戰鬥中丟球的預設瞄準點固定在對手身上（原本瞄準跟著 O3.tg，可能是別隻）
{const _t=o3Throw;o3Throw=function(){try{if(O3.fb&&O3.fb.w&&OW.W.includes(O3.fb.w))O3.tg=O3.fb.w}catch(e){}return _t.apply(this,arguments)}}
