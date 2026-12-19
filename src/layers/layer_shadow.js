// ===== v199 影子寶可夢（規範 Phase 3）：野外出現、外觀、戰鬥、淨化捕捉 =====
// 野生寶可夢 w.f.sh=1（新欄位，只在野生／劇情對戰的敵方物件上）＝影化。主線第一章結束後開始出現（約 7%）。
// 淨化之力（G.ow.sx.f.purify，主線第十二章取得）之前：精靈球會被黑火彈開（不消耗）。取得後：捕捉成功即淨化，m.pur=1（新欄位）。
const SHD={rate:.07,pend:null};
function shdOn(){try{return sxG().c>=2}catch(e){return false}}
function shdPur(){try{return!!sxG().f.purify}catch(e){return false}}
// 生成：包裝 owSpawn，對新出現的野生寶可夢擲骰
{const _s=owSpawn;owSpawn=function(){const r=_s.apply(this,arguments);try{if(shdOn())for(const w of OW.W){if(w._sh!=null)continue;w._sh=0;const f=w.f;if(!f||w.king||f.s||LG.includes(f.id))continue;if(Math.random()<SHD.rate){w._sh=1;f.sh=1;f.hb=(f.hb||1)*1.4;f.hp=mh(f);w.al=1}}}catch(e){}return r}}
// 劇情對戰：shadow:1 的敵方也標記影化（外觀一致）
{const _b=sxBattle;sxBattle=async function(b){if(b&&b.shadow){const _st=start;start=function(k,foes){try{(foes||[]).forEach(f=>f.sh=1)}catch(e){}start=_st;return _st.apply(this,arguments)}}return _b.apply(this,arguments)}}
// 捕捉：未取得淨化之力 → 彈開；已取得 → 捕捉成功的那隻標記為淨化
{const _b=ball;ball=function(k){let f=null;try{f=B&&B.foes&&B.foes[B.fi];if(f&&f.sh&&B.gmode!=-3){if(!shdPur()){B.log.push("黑紫色的火焰把精靈球彈開了！影子寶可夢需要「淨化之力」才能收服。");try{draw()}catch(e){}return}
  const nu=G.nu,id=f.id,t0=performance.now();const chk=()=>{const m=Object.values(G.mons).find(x=>x.u>nu&&x.id==id&&!x.pur);if(m){m.pur=1;try{B&&B.log.push("✧ 黑火褪去了——"+N[id-1]+" 被淨化了！");draw()}catch(e){}setTimeout(()=>{try{gnQuest("✧ 淨化成功　"+N[id-1])}catch(e){}},300);try{save()}catch(e){}return}if(performance.now()-t0<6000)setTimeout(chk,250)};setTimeout(chk,250)}else f=null}catch(e){}
  return _b.apply(this,arguments)}}
// 打倒影子寶可夢：額外獎勵
{const _w=win;win=function(){try{const f=B&&B.foes&&B.foes.find(x=>x.sh);if(f&&!B.sxq&&!B.shR){B.shR=1;const m=Math.round(800+f.L*60);G.money+=m;B.log&&B.log.push("影子寶可夢身上的黑火散去了。（＋$"+m.toLocaleString()+"）")}}catch(e){}return _w.apply(this,arguments)}}
// ---------- 外觀：大世界 3D ----------
function shdTint(mats,on){for(const c of mats){if(!c.userData.sh0)c.userData.sh0=c.color?c.color.clone():null;if(!c.userData.sh0)continue;if(on){c.color.copy(c.userData.sh0).multiplyScalar(.3).lerp(new THREE.Color(.16,.04,.24),.4)}else c.color.copy(c.userData.sh0)}}
function shdAura(A,h){const g=new THREE.Group();const mk=(r,o,c)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}));return m};
 const a=mk(.5,.16,0x7a2cff),b=mk(.38,.22,0xc040ff);a.scale.set(1,1.5,1);b.scale.set(1,1.3,1);g.add(a);g.add(b);
 const ring=new THREE.Mesh(new THREE.RingGeometry(.35,.6,32),new THREE.MeshBasicMaterial({color:0x9a3cff,transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);
 // 往上飄的黑火粒子
 const n=18,geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute("position",new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0xb050ff,size:.09*Math.max(1,h),transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(pts);
 g.userData={a,b,ring,pts,ph:new Float32Array(n).map(()=>Math.random())};g.scale.setScalar(h);g.position.y=0;A.root.add(g);A.shA=g;return g}
function shdStep(t){if(typeof WD=="undefined"||!WD.m)return;for(const[w,A]of WD.m){if(!A.ok)continue;const sh=!!(w.f&&w.f.sh);if(sh!==!!A.shd){A.shd=sh;shdTint(A.mats,sh);if(sh&&!A.shA)shdAura(A,A.h||1.2);if(A.shA)A.shA.visible=sh}
  if(!sh||!A.shA)continue;const k=.5+Math.sin(t*5+(A.h||1)*3)*.5;for(const c of A.mats)if(c.emissive)c.emissive.setRGB(.08+.14*k,.02,.14+.16*k);
  const u=A.shA.userData;u.a.material.opacity=.1+.08*k;u.b.material.opacity=.14+.1*k;u.ring.material.opacity=.3+.2*k;u.ring.scale.setScalar(1+.15*Math.sin(t*3));
  const p=u.pts.geometry.attributes.position;for(let i=0;i<u.ph.length;i++){const q=(u.ph[i]+t*.45)%1,a=i*2.4;p.array[i*3]=Math.cos(a)*.32*(1-q*.5);p.array[i*3+1]=q*1.25;p.array[i*3+2]=Math.sin(a)*.32*(1-q*.5)}p.needsUpdate=true;u.pts.material.opacity=.85*(1-((t*.45)%1)*.2)}}
{const _w=w3Frame;w3Frame=function(tm){try{shdStep(tm/1000)}catch(e){}return _w.apply(this,arguments)}}
// 名牌：在 Lv 上方加「影化」
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){const r=_o.apply(this,arguments);try{if(k==6&&a&&a.f&&a.f.sh&&window.W3&&W3.on&&WD.m.get(a)&&WD.m.get(a).ok){const A=WD.m.get(a),o={};o3P(a.x,o3G(a.x,a.y)+A.h+.75,a.y,o);if(o.z>0){c.font="bold "+Math.max(8,.28*o.k)+"px 'Noto Serif TC',serif";c.textAlign="center";c.lineWidth=2.5;c.strokeStyle="#000";c.strokeText("◆ 影化",o.x,o.y);c.fillStyle="#d08cff";c.fillText("◆ 影化",o.x,o.y)}}}catch(e){}return r}}
// ---------- 外觀：橫向對戰 ----------
{const _a=sv3Act;sv3Act=function(side,m){const A=_a.apply(this,arguments);try{if(A&&A.ok){const sh=side=="foe"&&!!(m&&m.sh);if(sh!==!!A.shd){A.shd=sh;shdTint(A.mats,sh)}if(sh){const k=.5+Math.sin(performance.now()/200)*.5;for(const c of A.mats)if(c.emissive)c.emissive.setRGB(.08+.14*k,.02,.14+.16*k)}}}catch(e){}return A}}
function shdSvCss(){if(document.getElementById("shdCss"))return;const s=document.createElement("style");s.id="shdCss";s.textContent=`.spr.shd img{filter:brightness(.5) saturate(.5) hue-rotate(250deg) drop-shadow(0 0 10px #a040ff)!important}
.shdAu{position:absolute;inset:-12%;pointer-events:none;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,rgba(150,40,255,.38),rgba(60,0,120,0) 65%);animation:shdP 1.1s ease-in-out infinite;mix-blend-mode:screen}
@keyframes shdP{50%{transform:scale(1.08);opacity:.65}}.shdTag{position:absolute;right:6%;top:4%;padding:2px 9px;border-radius:10px;background:rgba(40,0,70,.85);border:1px solid #b060ff;color:#e6c8ff;font:700 11.5px 'Noto Serif TC',serif;letter-spacing:1px;z-index:6;pointer-events:none}`;document.head.appendChild(s)}
setInterval(()=>{try{if(typeof B=="undefined"||!B||!B.foes||S=="world")return;const st=document.querySelector(".svS");if(!st)return;const f=B.foes[B.fi],el=st.querySelector('.spr[style*="right:"]');if(!el)return;shdSvCss();const sh=!!(f&&f.sh);el.classList.toggle("shd",sh);
 let au=el.querySelector(".shdAu");if(sh&&!au){au=document.createElement("div");au.className="shdAu";el.appendChild(au)}else if(!sh&&au)au.remove();
 let tg=st.querySelector(".shdTag");if(sh&&!tg){tg=document.createElement("div");tg.className="shdTag";tg.textContent=shdPur()?"◆ 影化　可淨化":"◆ 影化";st.appendChild(tg)}else if(!sh&&tg)tg.remove()}catch(e){}},250);
