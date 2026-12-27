// ===== v334 劇情呈現：全螢幕電影畫面、說話者一定入鏡、聽者反應、角色打光、小孩體型 =====
// 1) 全螢幕：劇情演出時 3D 畫面（#wc）撐滿整個螢幕（桌機原本被限制在 720 px 寬的直條、手機直拿下方被按鈕列吃掉 150 px）。
//    w3Frame 每幀依 OW.cv 的大小重設 renderer、wideDims 依長寬比延伸 2D 畫布，所以只要改 #wc 的 CSS 即可。
// 2) 說話者一定入鏡：每句台詞（劇本沒指定鏡頭時）先算「這一句的目標構圖」裡說話者頭部的投影：
//    不在畫面內、太小（身高投影 < 畫面 22–30%）、或被牆／樹擋住 → 自動切到說話者的過肩鏡頭（有聽者時）或近景。
//    左右邊輪流換，像正反打；旁白、畫外音（沒有演員）不動。
// 3) 聽者反應：演出中所有人形演員的頭會轉向正在說話的人（限制 ±0.65 rad、平滑），說話者看向他講話的對象。
// 4) 角色打光：鏡頭方向的柔和主光（view space 左上方、半卡通分階），只在演出中開，夜晚更強
//    → 逆光、雨天、夜戲時臉不再黑成一片。CRIM.uCamK（layer_num12 定義、chars3d／num12 兩種材質都吃）。
// 5) 小孩：劇本 k 為 kid／child（或 o.child）且沒指定 s 的演員縮成 0.68 倍，鏡頭高度（sxActH）跟著改。
const CINE={full:0,lastK:"",side:1,hy:{}};
try{const st=document.createElement("style");st.textContent=`
body.sxFull #wc{position:fixed!important;left:0!important;top:0!important;right:0!important;bottom:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0!important;z-index:400!important}
body.sxFull #w3cv{position:fixed!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;border-radius:0!important;z-index:399!important}
body.sxOn #sxOv.on .sxBar{height:6vh}body.sxOn #sxBox{bottom:6vh;padding:30px 7vw 16px;min-height:96px;background:linear-gradient(transparent,rgba(6,8,18,.62) 34%,rgba(6,8,18,.86))}body.sxOn #sxTop{top:calc(6vh + 10px)}
@media (min-aspect-ratio:1/1){body.sxOn #sxBox{min-height:74px;padding:26px 12vw 12px}body.sxOn #sxTx{min-height:50px;max-width:none}}
body.sxFull .dock,body.sxFull #wm,body.sxFull .chips{visibility:hidden!important}`;document.head.appendChild(st)}catch(e){}
setInterval(()=>{try{const on=!!(typeof SXR!="undefined"&&SXR.on&&S=="world"&&window.W3&&W3.on&&!(G.ow&&G.ow.cam&&G.ow.cam.sxfull===0));if(on!=CINE.full){CINE.full=on;document.body.classList.toggle("sxFull",on);try{dispatchEvent(new Event("resize"))}catch(e){}}}catch(e){}},150);

// ---- 5) 小孩體型 ----
{const _s=sxSpawn;sxSpawn=function(o){try{if(o&&!o.pk&&o.s==null&&(o.child||/^(kid|child)\d*$/.test(o.k||""))){o=Object.assign({},o,{s:1.7*.68,_hs:1.7*.68/1.7})}}catch(e){}
  const r=_s.call(this,o);try{if(o&&o._hs){const key=o.k||o.who;const A=SXR.act[key];if(A)A.hs=o._hs}}catch(e){}return r}}
{const _h=sxActH;sxActH=function(k){const A=k&&k!="pc"&&SXR.act&&SXR.act[k];if(A&&A.hs)return 1.7*A.hs;return _h.apply(this,arguments)}}
// 近景鏡頭假設 1.58 m 的頭高：小孩用比例縮
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{const who=c&&(c.shot=="close"?c.who:c.shot=="over"?c.b:null),A=who&&SXR.act[who];if(A&&A.hs&&r&&r.p&&r.t){const a=sxPos(who),dy=(1-A.hs)*1.5;r.t.y-=dy;r.p.y-=dy*.85}}catch(e){}return r}}

// ---- 2) 說話者一定入鏡 ----
function cineHead(who){const a=sxPos(who),H=sxActH(who);return{h:new THREE.Vector3(a.x,a.y+H*.92,a.z),f:new THREE.Vector3(a.x,a.y+.05,a.z),a}}
function cineScore(ct,who){try{const s=sxShot(ct);if(!s||!s.p||!s.t)return 0;const C=CINE.cam||(CINE.cam=new THREE.PerspectiveCamera());const W=W3.cam;
  C.fov=W.fov;C.aspect=W.aspect;C.near=.1;C.far=900;C.position.copy(s.p);C.lookAt(s.t);C.updateMatrixWorld(true);C.updateProjectionMatrix();
  const q=cineHead(who),h=q.h.clone().project(C),f=q.f.clone().project(C);if(h.z>1||h.z<-1)return 0;
  if(Math.abs(h.x)>(W.aspect<1?.7:.84)||h.y>.9-cineLift(ct)||h.y<-.16-cineLift(ct)*.6)return 0;const A0=who!="pc"&&SXR.act[who],hsK=A0&&A0.hs?A0.hs:1;const port=W.aspect<1,need=(port?.29:.31)*hsK,ht=(h.y-f.y)/2;
  if(s.p.distanceTo(q.h)>16)return .2;if(ht<need*.55)return .25;let k=1;if(ht<need)k=.6;
  const ob=Math.min(sxRayK(s.p,q.h),1);if(ob<.9)return Math.min(k,.3);return k}catch(e){return 1}}
function cineIsActor(who){if(!who)return false;if(who=="pc")return true;const A=SXR.act&&SXR.act[who];return !!(A&&(A.I||A.P||A.g))}
function cineListener(st){const sp=st.say;if(st.to&&st.to!=sp&&cineIsActor(st.to))return st.to;const a=sxPos(sp);let best=null,bd=6.5;
  const cand=["pc"].concat(Object.keys(SXR.act||{}));for(const k of cand){if(k==sp)continue;const A=k=="pc"?1:SXR.act[k];if(!A||(k!="pc"&&!A.I))continue;if(k!="pc"&&A.g&&A.g.visible===false)continue;const b=sxPos(k),d=Math.hypot(b.x-a.x,b.z-a.z);if(d>.5&&d<bd){bd=d;best=k}}return best}
// 挑鏡頭：現在的構圖不合格才換。過肩 → 近景 → 繞說話者一圈的自由機位（正面優先）。recheck：台詞開始 0.7 秒後再看一次（有人走進畫面、鏡頭被帶偏）
const sd0=()=>CINE.side||1;
// v338：寶可夢「心聲」的說話者代號（heart 等）不是演員 → 對到場上最大的非夥伴寶可夢，鏡頭才會拍牠
function cineAlias(st){if(!st||!st.say||cineIsActor(st.say)||!/heart/.test(st.say+(st.style||""))||/num/.test(st.say))return st;let b=null,h=0;for(const k in SXR.act){const A=SXR.act[k];if(A&&A.pk&&k!="partner"&&(A.h||1)>h&&!(A.g&&A.g.visible===false)){h=A.h||1;b=k}}return b?Object.assign({},st,{say:b}):st}
function cinePick(st,re){st=cineAlias(st);if(typeof DIR!="undefined"&&DIR.on===0)return;if(SXR.skip||!st||!st.say||(st.close&&!re)||(st.cam&&(st.cam.shot=="sky"||!re&&!/close|two|over/.test(st.cam.shot||"")))||!SXR.ct||SXR.ct._est||!cineIsActor(st.say)||!W3||!W3.cam)return;
 const em=re||st.cam||typeof FCL=="undefined"?"":((FCL.F||{})[st.say]||{}).k||"";
 // 臉部特寫：情緒重的台詞推到肩膀以上（同一人連續兩句不重複切，中間至少隔一句）
 CINE.ln=(CINE.ln||0)+(re?0:1);if(/[tTbJapw]/.test(em)&&CINE.ln-(CINE.tl||-9)>=2&&(st.say=="pc"||SXR.act[st.say]&&SXR.act[st.say].I)){let b=null,bk=.85;for(const c of[{side:sd0()},{side:-1},{side:1,_vr:2},{side:1,_vr:3}]){Object.assign(c,{shot:"close",who:st.say,d:1.05,_tight:1});const k=cineScore(c,st.say);if(k>bk){bk=k;b=c;break}}
  if(b){b._auto=1;b.sp=2.6;if(typeof DIR!="undefined")DIR.auto=1;try{sxCam(b,1)}finally{if(typeof DIR!="undefined")DIR.auto=0}CINE.lastK=st.say;CINE.tl=CINE.ln;return}}
 const sc=cineScore(SXR.ct,st.say);if(sc>=(st.cam&&!st.cam.shot?.01:st.cam||re?.4:.7))return;const L=cineListener(st),cands=[];CINE.side=-CINE.side;const sd=CINE.side,w=st.say;
 const kidS=w!="pc"&&SXR.act[w]&&SXR.act[w].hs;if(L&&!kidS)cands.push({shot:"over",a:L,b:w,side:sd},{shot:"over",a:L,b:w,side:-sd});
 cands.push({shot:"close",who:w,side:sd},{shot:"close",who:w,side:-sd},{shot:"close",who:w,side:1,d:2.6},{shot:"close",who:w,side:sd,d:1.3},{shot:"close",who:w,side:-sd,d:1.3},{shot:"close",who:w,side:1,_vr:2},{shot:"close",who:w,side:1,_vr:3});
 let best=null,bs=sc;const go=C=>{for(const c of C){const k=cineScore(c,w);if(k>bs+.05){bs=k;best=c;if(k>=1)return 1}}return 0};
 if(!go(cands)&&bs<.6){const H=sxActH(w),yw=sxPos(w).yaw,F=[];for(const d of[2.7,1.9,3.8])for(const a of[.35,-.35,.8,-.8,1.25,-1.25,1.6,-1.6])F.push({at:w,yaw:yw+a*sd,dist:d*Math.max(.8,H/1.7)*(w!="pc"&&SXR.act[w]&&SXR.act[w].pk?1.4:1),h:H*(d>3?1.15:.95),th:H*.8});go(F)}
 if(best){best._auto=1;best.sp=3.2;if(typeof DIR!="undefined")DIR.auto=1;try{sxCam(best,1)}finally{if(typeof DIR!="undefined")DIR.auto=0}CINE.lastK=w}}
{const _s=sxSay;sxSay=function(st){const r=_s.apply(this,arguments);try{cinePick(st);const id=CINE.sid=(CINE.sid||0)+1;setTimeout(()=>{try{if(CINE.sid==id&&SXR.on&&SXR.tap)cinePick(st,1)}catch(e){}},700)}catch(e){}
  try{CINE.spk=st&&st.say;CINE.to=st&&(st.to||null)}catch(e){}return r}}

// ---- 3) 聽者反應：頭轉向說話者 ----
// v337：layer_story 的頭部轉向（A.hy，±.8）和這裡的（±.65）原本相加最多 83°，臉整個側掉 → 改成「合計」上限 ±.6；
// 近景主角的臉再偏向鏡頭（電影的 cheat：30% 看對象、70% 看鏡頭，±.45）
function cineHeadYaw(k,x,z,yaw){const sp=CINE.spk,wr=a=>Math.atan2(Math.sin(a),Math.cos(a));let tg=k==sp?(CINE.to&&cineIsActor(CINE.to)&&CINE.to!=k?CINE.to:null):(sp&&cineIsActor(sp)?sp:null),a=0;
 if(tg){const q=sxPos(tg);a=wr(Math.atan2(q.x-x,q.z-z)-yaw);if(Math.abs(a)>2.2)a=0;a=Math.max(-.6,Math.min(.6,a))}
 const c=SXR.ct;if(c&&c.shot=="close"&&c.who==k&&SXR.cc){let b=wr(Math.atan2(SXR.cc.p.x-x,SXR.cc.p.z-z)-yaw);if(Math.abs(b)<1.5)a=Math.max(-.45,Math.min(.45,a*.3+b*.7))}return a}
{const _a=sxActStep;sxActStep=function(dt){_a.apply(this,arguments);try{if(!SXR.on)return;for(const k in SXR.act){const A=SXR.act[k];if(!A.I||!A.I.bone||!A.I.bone.Head||!A.I.g)continue;
  const a=cineHeadYaw(k,A.x,A.y,A.I.g.rotation.y),cur=CINE.hy[k]||0;CINE.hy[k]=cur+(a-cur)*Math.min(1,dt*3.2);A.I.bone.Head.rotateY(CINE.hy[k]-(A.hy||0))}}catch(e){}}}

// ---- 4) 角色打光（鏡頭主光）----
{const _l=dirLightStep;dirLightStep=function(dt){_l.apply(this,arguments);try{if(!CRIM.uCamK)return;const k=DIR.lk||0;let nt=0;try{nt=Math.max(0,Math.min(1,1-W3.sun.intensity/1.1))}catch(e){}
  CRIM.uCamK.value=k*(.17+.2*nt)}catch(e){}}}
// ---- 過肩鏡頭重新構圖（人對人）：前景肩膀退後、拉開側移，說話者落在另一側三分線，前景頭不再佔掉三分之一畫面 ----
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{if(c&&c.shot=="over"&&r&&r.p&&r.t){const isH=k=>k=="pc"||(SXR.act[k]&&SXR.act[k].I);if(isH(c.a)&&isH(c.b)){
  const a=sxPos(c.a),b=sxPos(c.b),V=THREE.Vector3,d=new V(b.x-a.x,0,b.z-a.z);const L=d.length();if(L>.3){d.normalize();const rr=new V(d.z,0,-d.x).multiplyScalar(c.side||1);
   const ha=sxActH(c.a)/1.7,hb=sxActH(c.b)/1.7;const back=1.55+Math.min(.6,Math.max(0,(L-2)*.15));
   r.p.set(a.x,a.y+1.6*ha,a.z).addScaledVector(d,-back).addScaledVector(rr,.8);r.t.set(b.x,b.y+1.47*hb,b.z).addScaledVector(rr,-.32)}}}}catch(e){}return r}}
// ---- 樹冠遮擋（劇情）：樹木在遠景代理（ILD）時 shader 的視線隱藏不一定生效，鏡頭也可能整個在樹冠裡 ----
// 每 1.5 秒把 70 m 內的樹（FLR.mesh 實例：位置、大小）收集成清單；評分時把鏡頭→頭部線段被樹冠圓柱擋住算進去；
// 最後一層 sxShot 包裝：鏡頭在樹冠裡 → 沿往焦點方向推出樹冠（離焦點至少 1.4 m）。
const CTR={L:[],t:0};
function cineTrees(){const now=performance.now();if(now-CTR.t<1500)return CTR.L;CTR.t=now;CTR.L=[];try{if(typeof FLR=="undefined"||!FLR.mesh)return CTR.L;const c=(SXR.cc&&SXR.cc.t)||{x:OW.px,z:OW.py};const M=new THREE.Matrix4();
  for(const k in FLR.mesh){const m=FLR.mesh[k].m;if(!m)continue;const e=m.instanceMatrix.array;for(let i=0;i<m.count;i++){const o=i*16,x=e[o+12],y=e[o+13],z=e[o+14];if(Math.abs(x-c.x)>70||Math.abs(z-c.z)>70)continue;const s=Math.hypot(e[o+4],e[o+5],e[o+6]);CTR.L.push([x,y,z,s])}}}catch(e){}return CTR.L}
function cineTreeHit(p,h){const L=cineTrees();let hit=0;const n=10;for(const [x,y,z,s] of L){const r=s*.3;const minx=Math.min(p.x,h.x)-r,maxx=Math.max(p.x,h.x)+r,minz=Math.min(p.z,h.z)-r,maxz=Math.max(p.z,h.z)+r;if(x<minx||x>maxx||z<minz||z>maxz)continue;
  for(let i=0;i<=n;i++){const u=i/n;if(u>.93)break;const qx=p.x+(h.x-p.x)*u,qy=p.y+(h.y-p.y)*u,qz=p.z+(h.z-p.z)*u;if(qy<y+s*.12||qy>y+s*1.02)continue;const rr=r*(1.15-Math.max(0,(qy-y)/s-.25)*.7);if(Math.hypot(qx-x,qz-z)<rr){hit=Math.max(hit,1-u*.5);break}}}return hit}
{const _c=cineScore;cineScore=function(ct,who){let k=_c(ct,who);if(k<=0)return k;try{const s=sxShot(ct),q=cineHead(who);const th=cineTreeHit(s.p,q.h);if(th>0)k=Math.min(k,.3)}catch(e){}return k}}
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(!s||!s.p||!s.t||!SXR.on)return s;const L=cineTrees();for(let it=0;it<3;it++){let inside=null;for(const [x,y,z,sc] of L){const r=sc*.3*1.1;if(s.p.y>y+sc*.1&&s.p.y<y+sc*1.05&&Math.hypot(s.p.x-x,s.p.z-z)<r){inside=[x,z,r];break}}if(!inside)break;
   const d=s.t.clone().sub(s.p),Ld=d.length();if(Ld<1.5)break;d.normalize();let moved=false;for(let a=.4;a<Ld-1.4;a+=.4){const q=s.p.clone().addScaledVector(d,a);if(Math.hypot(q.x-inside[0],q.z-inside[1])>inside[2]){s.p.copy(q);moved=true;break}}if(!moved)break}}catch(e){}return s}}
// 劇情鏡頭離地太低（在草叢／蕨類裡）→ 抬到離地 1.25 m
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(s&&s.p&&SXR.on&&!(c&&c.shot=="sky")){const g=o3G(s.p.x,s.p.z);if(s.p.y<g+1.25)s.p.y=g+1.25}}catch(e){}return s}}
// ---- 對話長焦：近景／過肩／雙人鏡頭時視角收窄（×1.28，像 50–85 mm 鏡頭），鏡頭同時往後退 ×1.14，
//      人物稍大、背景壓縮變近、透視變形變小（廣角近拍會讓臉和身體變形）。只改這一幀的投影，畫完還原。
const CZM={z:1,tz:1,y:0,ty:0};// y：對話時整個畫面往上移（NDC），人物不被字幕框壓住
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(s&&s.p&&s.t&&SXR.on&&c&&(c.shot=="close"||c.shot=="over"||c.shot=="two")&&!SXR.skip){const k=c.shot=="two"?1.08:1.14;s.p.sub(s.t).multiplyScalar(k).add(s.t);const g=o3G(s.p.x,s.p.z);if(s.p.y<g+1.1)s.p.y=g+1.1}}catch(e){}return s}}
function cineLift(c){if(!c||SXR.skip||c.shot=="sky")return 0;const b=document.getElementById("sxBox");if(!b||!b.classList.contains("on"))return 0;const po=W3.cam&&W3.cam.aspect<1;return c.shot=="close"||c.shot=="over"||c.shot=="two"?(po?.16:.24):(po?.1:.14)}
function czWrap(){try{if(!window.W3||!W3.R||W3.R.render._cz)return;const R=W3.R,_r=R.render;const f=function(sc,cam){if(cam===W3.cam&&(CZM.z>1.002||CZM.y>.002)&&!(typeof SVL!="undefined"&&SVL.shoot)){const e=cam.projectionMatrix.elements,a=e[0],b=e[5],c8=e[8],c9=e[9];e[0]*=CZM.z;e[5]*=CZM.z;e[9]=c9-CZM.y;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();try{return _r.apply(this,arguments)}finally{e[0]=a;e[5]=b;e[8]=c8;e[9]=c9;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}}return _r.apply(this,arguments)};f._cz=1;R.render=f}catch(e){}}
setInterval(czWrap,1000);
(function czLoop(){requestAnimationFrame(czLoop);try{const c=SXR.on&&SXR.ct;CZM.tz=c&&!SXR.skip&&(c.shot=="close"||c.shot=="over")?(W3.cam.aspect<1?(c._tight?2.35:c.shot=="close"?1.75:1.42):(c._tight?2.05:c.shot=="close"&&!c.d?1.42:1.28)):c&&c.shot=="two"?1.12:1;CZM.ty=cineLift(c);CZM.y+=(CZM.ty-CZM.y)*.1;if(Math.abs(CZM.y-CZM.ty)<.002)CZM.y=CZM.ty;if(c!==CZM.c){CZM.c=c;if(c&&c._tight)CZM.z=CZM.tz*.94}CZM.z+=(CZM.tz-CZM.z)*(c&&c._tight?.03:.08);if(Math.abs(CZM.z-CZM.tz)<.002)CZM.z=CZM.tz}catch(e){}})();
// 直拿手機的近景：側移減半（原本 .42 m 側移在窄畫面會把人推到邊緣切掉）、距離 ×.88（胸上半身）
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{if(c&&c.shot=="close"&&r&&r.p&&r.t&&W3.cam&&W3.cam.aspect<1){const a=sxPos(c.who);const cx=a.x,cz=a.z;
  const dx=r.p.x-cx,dz=r.p.z-cz,L=Math.hypot(dx,dz)||1,f=[Math.sin(a.yaw),Math.cos(a.yaw)];const along=dx*f[0]+dz*f[1];const lat=[dx-along*f[0],dz-along*f[1]];
  const nx=cx+f[0]*along*.88+lat[0]*.5,nz=cz+f[1]*along*.88+lat[1]*.5;r.p.x=nx;r.p.z=nz;r.t.x=cx+(r.t.x-cx)*.4;r.t.z=cz+(r.t.z-cz)*.4}}catch(e){}return r}}

// v336 直拿手機的雙人鏡頭：兩人左右站開時會被切在畫面兩邊 → 鏡頭轉到斜側（兩人一前一後疊起來）並退到剛好裝得下
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{if(c&&c.shot=="two"&&r&&r.p&&r.t&&W3.cam&&W3.cam.aspect<1){const a=sxPos(c.a),b=sxPos(c.b),L=Math.hypot(b.x-a.x,b.z-a.z);if(L>.9){
  const an=.85*((vr&2)?-1:1),dx=r.p.x-r.t.x,dz=r.p.z-r.t.z,co=Math.cos(an),si=Math.sin(an);let nx=dx*co-dz*si,nz=dx*si+dz*co;const l=Math.hypot(nx,nz)||1,ux=(b.x-a.x)/L,uz=(b.z-a.z)/L,w=Math.abs(ux*-nz/l+uz*nx/l)*L/2+.5;
  const th=Math.tan(W3.cam.fov*Math.PI/360)*W3.cam.aspect,D=Math.min(8.5,Math.max(2.6,w/th*1.04+Math.abs(ux*nx/l+uz*nz/l)*L*.35));r.p.x=r.t.x+nx/l*D;r.p.z=r.t.z+nz/l*D}}}catch(e){}return r}}

// v336 評分再加兩項：說話者不能背對鏡頭；頭和胸口不能被其他演員（含過肩的前景人）擋住
function cineBody(p,q,skip){let k=1;const ks=["pc"].concat(Object.keys(SXR.act));const dx=q.x-p.x,dz=q.z-p.z,L2=dx*dx+dz*dz||1;for(const n of ks){if(n==skip)continue;const A=n!="pc"&&SXR.act[n];if(A&&A.g&&A.g.visible===false)continue;const a=sxPos(n),H=sxActH(n),r=A&&A.pk?Math.max(.25,H*.35):.27;
  const u=((a.x-p.x)*dx+(a.z-p.z)*dz)/L2;if(u<.02||u>.97)continue;const d=Math.hypot(p.x+dx*u-a.x,p.z+dz*u-a.z);if(d<r&&p.y+(q.y-p.y)*u<a.y+H+.03)return .3}return k}
{const _c=cineScore;cineScore=function(ct,who){let k=_c(ct,who);if(k<=.3)return k;try{const s=sxShot(ct),q=cineHead(who),a=q.a,pk0=who!="pc"&&SXR.act[who]&&SXR.act[who].pk;if(pk0&&Math.hypot(s.p.x-a.x,s.p.z-a.z)<sxActH(who)*1.5)return .3;const vx=s.p.x-a.x,vz=s.p.z-a.z,l=Math.hypot(vx,vz)||1,A=who!="pc"&&SXR.act[who];let yw=a.yaw;if(A&&A.face){const t=sxAt(A.face);yw=Math.atan2(t.x-a.x,t.y-a.z)}
  const f=(Math.sin(yw)*vx+Math.cos(yw)*vz)/l;if(f<-.15)k=Math.min(k,.35);const c=q.h.clone();k=Math.min(k,cineBody(s.p,c,who));c.y-=.35;if(k>.6&&cineBody(s.p,c,who)<1)k=.6}catch(e){}return k}}

// v336 被高牆包住的場景（火山口神殿、峽谷）：四周 10 m 高出 5 m 以上的方向越多，天光補得越多（原本岩壁全黑，人浮在黑底上）；火山區地面反光偏橘
{const _l=w3Light;let t=0,e=0,lava=0;w3Light=function(){const r=_l.apply(this,arguments);try{if(SXR.on&&SXR.cc&&W3.hemi){const n=performance.now();if(n-t>900){t=n;const f=SXR.cc.t,g=o3G(f.x,f.z);let k=0;for(let i=0;i<12;i++){const a=i*.5236;let m=0;for(const R of[7,11,16])m=Math.max(m,o3G(f.x+Math.cos(a)*R,f.z+Math.sin(a)*R)-g);k+=Math.min(1,Math.max(0,(m-3)/6))}e=k/12;lava=0;try{lava=/volc|lava/.test(WPR[WP.reg[(f.z|0)*OWN+(f.x|0)]][5])?1:0}catch(q){}}
  const b=Math.min(1,e*1.5);if(b>.1){W3.hemi.intensity*=1+(lava?2.6:1.3)*b;if(lava){W3.hemi.groundColor.lerp(CINE.lv||(CINE.lv=new THREE.Color(1,.42,.16)),.55*b)}}}}catch(q){}return r}}

// v337 修正：w3Frame 每幀直接寫 projectionMatrix（F、2D 畫布延伸），W3.cam.fov／aspect 一直停在建立時的 50／1
//   → 構圖評分、直拿判斷（aspect<1）、ILD 視錐（layer_ilod 用 fov／aspect 重算）全都用錯值。每幀由矩陣反推回寫。
{const _f=w3Frame;w3Frame=function(){const r=_f.apply(this,arguments);try{const c=W3.cam,e=c&&c.projectionMatrix.elements;if(e&&e[5]>.1&&e[0]>.1){c.fov=2*Math.atan(1/e[5])*180/Math.PI;c.aspect=e[5]/e[0]}}catch(x){}return r}}
