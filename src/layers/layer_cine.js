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
  if(Math.abs(h.x)>.86||h.y>.9||h.y<-.45)return 0;const A0=who!="pc"&&SXR.act[who],hsK=A0&&A0.hs?A0.hs:1;const port=W.aspect<1,need=(port?.2:.27)*hsK,ht=(h.y-f.y)/2;
  if(s.p.distanceTo(q.h)>16)return .2;if(ht<need*.55)return .25;let k=1;if(ht<need)k=.6;
  const ob=Math.min(sxRayK(s.p,q.h),1);if(ob<.9)return Math.min(k,.3);return k}catch(e){return 1}}
function cineIsActor(who){if(!who)return false;if(who=="pc")return true;const A=SXR.act&&SXR.act[who];return !!(A&&(A.I||A.P||A.g))}
function cineListener(st){const sp=st.say;if(st.to&&st.to!=sp&&cineIsActor(st.to))return st.to;const a=sxPos(sp);let best=null,bd=6.5;
  const cand=["pc"].concat(Object.keys(SXR.act||{}));for(const k of cand){if(k==sp)continue;const A=k=="pc"?1:SXR.act[k];if(!A||(k!="pc"&&!A.I))continue;if(k!="pc"&&A.g&&A.g.visible===false)continue;const b=sxPos(k),d=Math.hypot(b.x-a.x,b.z-a.z);if(d>.5&&d<bd){bd=d;best=k}}return best}
{const _s=sxSay;sxSay=function(st){const r=_s.apply(this,arguments);try{if(typeof DIR!="undefined"&&DIR.on===0){}else if(!SXR.skip&&st&&st.say&&!st.cam&&!st.close&&SXR.ct&&!SXR.ct._est&&cineIsActor(st.say)&&W3&&W3.cam){
   const sc=cineScore(SXR.ct,st.say);if(sc<.7){const L=cineListener(st);const cands=[];CINE.side=-CINE.side;
    const kidS=st.say!="pc"&&SXR.act[st.say]&&SXR.act[st.say].hs;if(L&&!kidS)cands.push({shot:"over",a:L,b:st.say,side:CINE.side},{shot:"over",a:L,b:st.say,side:-CINE.side});
    cands.push({shot:"close",who:st.say,side:CINE.side},{shot:"close",who:st.say,side:-CINE.side},{shot:"close",who:st.say,side:1,d:2.6},{shot:"close",who:st.say,side:CINE.side,d:1.3},{shot:"close",who:st.say,side:-CINE.side,d:1.3},{shot:"close",who:st.say,side:1,_vr:2},{shot:"close",who:st.say,side:1,_vr:3});
    let best=null,bs=sc;for(const c of cands){const k=cineScore(c,st.say);if(k>bs+.05){bs=k;best=c;if(k>=1)break}}
    if(best){best._auto=1;best.sp=3.2;if(typeof DIR!="undefined"){DIR.auto=1}try{sxCam(best,1)}finally{if(typeof DIR!="undefined")DIR.auto=0}CINE.lastK=st.say}}}}catch(e){}
  try{CINE.spk=st&&st.say;CINE.to=st&&(st.to||null)}catch(e){}return r}}

// ---- 3) 聽者反應：頭轉向說話者 ----
{const _a=sxActStep;sxActStep=function(dt){_a.apply(this,arguments);try{if(!SXR.on||!CINE.spk)return;const sp=CINE.spk;const P=sp&&cineIsActor(sp)?sxPos(sp):null;if(!P)return;
  for(const k in SXR.act){const A=SXR.act[k];if(!A.I||!A.I.bone||!A.I.bone.Head||!A.I.g)continue;let tx,tz;
   if(k==sp){const tw=CINE.to&&cineIsActor(CINE.to)?CINE.to:null;if(!tw){CINE.hy[k]=(CINE.hy[k]||0)*(1-Math.min(1,dt*3));A.I.bone.Head.rotateY(CINE.hy[k]);continue}const q=sxPos(tw);tx=q.x;tz=q.z}else{tx=P.x;tz=P.z}
   const yaw=A.I.g.rotation.y;let a=Math.atan2(tx-A.x,tz-A.y)-yaw;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)>2.2)a=0;a=Math.max(-.65,Math.min(.65,a));
   const cur=CINE.hy[k]||0;CINE.hy[k]=cur+(a-cur)*Math.min(1,dt*3.2);A.I.bone.Head.rotateY(CINE.hy[k])}}catch(e){}}}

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
const CZM={z:1,tz:1};
{const _s=sxShot;sxShot=function(c){const s=_s.apply(this,arguments);try{if(s&&s.p&&s.t&&SXR.on&&c&&(c.shot=="close"||c.shot=="over"||c.shot=="two")&&!SXR.skip){const k=c.shot=="two"?1.08:1.14;s.p.sub(s.t).multiplyScalar(k).add(s.t);const g=o3G(s.p.x,s.p.z);if(s.p.y<g+1.1)s.p.y=g+1.1}}catch(e){}return s}}
function czWrap(){try{if(!window.W3||!W3.R||W3.R.render._cz)return;const R=W3.R,_r=R.render;const f=function(sc,cam){if(cam===W3.cam&&CZM.z>1.002&&!(typeof SVL!="undefined"&&SVL.shoot)){const e=cam.projectionMatrix.elements,a=e[0],b=e[5],c8=e[8],c9=e[9];e[0]*=CZM.z;e[5]*=CZM.z;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();try{return _r.apply(this,arguments)}finally{e[0]=a;e[5]=b;e[8]=c8;e[9]=c9;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}}return _r.apply(this,arguments)};f._cz=1;R.render=f}catch(e){}}
setInterval(czWrap,1000);
(function czLoop(){requestAnimationFrame(czLoop);try{const c=SXR.on&&SXR.ct;CZM.tz=c&&!SXR.skip&&(c.shot=="close"||c.shot=="over")?1.28:c&&c.shot=="two"?1.12:1;CZM.z+=(CZM.tz-CZM.z)*.08;if(Math.abs(CZM.z-CZM.tz)<.002)CZM.z=CZM.tz}catch(e){}})();
// 直拿手機的近景：側移減半（原本 .42 m 側移在窄畫面會把人推到邊緣切掉）、距離 ×.88（胸上半身）
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{if(c&&c.shot=="close"&&r&&r.p&&r.t&&W3.cam&&W3.cam.aspect<1){const a=sxPos(c.who);const cx=a.x,cz=a.z;
  const dx=r.p.x-cx,dz=r.p.z-cz,L=Math.hypot(dx,dz)||1,f=[Math.sin(a.yaw),Math.cos(a.yaw)];const along=dx*f[0]+dz*f[1];const lat=[dx-along*f[0],dz-along*f[1]];
  const nx=cx+f[0]*along*.88+lat[0]*.5,nz=cz+f[1]*along*.88+lat[1]*.5;r.p.x=nx;r.p.z=nz;r.t.x=cx+(r.t.x-cx)*.4;r.t.z=cz+(r.t.z-cz)*.4}}catch(e){}return r}}
