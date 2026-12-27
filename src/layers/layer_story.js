// ===== v196 劇情系統《星脈紀》（規範 9.2 對話、9.3 演出、9.5／9.6 任務、Phase 5-5／5-6）=====
// 存檔：G.ow.sx = {c:章索引, s:步驟索引, f:{旗標}, nm:玩家名, seen:{場景:1}, dn:{章id:1}}（新欄位；G.st 是舊支線，不能用）
// 內容在 layer_story_data.js：SXC（章：步驟）、SXS（場景：演出步驟）、SXA（地點）。
const SXR={on:0,skip:0,auto:0,cc:null,ct:null,act:{},br:null,log:[],busy:0,lt:0,mk:null,tg:null,shake:0,crack:null,pulse:0};
function sxG(){G.ow=G.ow||{};const s=G.ow.sx||(G.ow.sx={c:0,s:0,f:{},nm:"",seen:{},dn:{}});s.f=s.f||{};s.seen=s.seen||{};s.dn=s.dn||{};return s}
function sxName(){return sxG().nm||"旅人"}
function sxTx(t){return String(t).replace(/\{P\}/g,sxName())}
const sxSleep=ms=>new Promise(r=>setTimeout(r,SXR.skip?0:ms));
function sxSave(){try{save()}catch(e){}}
// 舊主線：不再自動播放序章、地圖上不畫舊章節目標（頁面仍保留為「前傳」）
setInterval(()=>{try{if(G&&G.ow){G.ow.sg=G.ow.sg||{c:{}};G.ow.sg.p0=1}}catch(e){}},1500);
{const _h=owHud;owHud=function(c,tm){if(SXR.on)return;const sg=G.ow&&G.ow.sg;try{if(G.ow)G.ow.sg=null;return _h.apply(this,arguments)}finally{if(G.ow)G.ow.sg=sg}}}
// ---------- 地點 ----------
function sxFree(x,y){const wp=(a,b)=>{try{if(typeof WPT=="undefined"||!WPT)return false;for(const w of WPT)if(Math.hypot(w.x-a,w.y-b)<2.6)return true}catch(e){}return false},ok=(a,b)=>{try{return owFree(a,b)&&owT(Math.floor(a),Math.floor(b))!=7&&!wp(a,b)}catch(e){return false}};if(ok(x,y))return{x,y};
 for(let r=1;r<14;r++)for(let k=0;k<24;k++){const a=k/24*6.283,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(ok(X,Y))return{x:Math.floor(X)+.5,y:Math.floor(Y)+.5}}return{x,y}}
function sxAt(a){if(!a)return{x:OW.px,y:OW.py};if(typeof a=="string"){if(a=="pc")return{x:OW.px,y:OW.py};if(SXR.act[a])return{x:SXR.act[a].x,y:SXR.act[a].y};const f=SXA[a];return f?f():{x:OW.px,y:OW.py}}
 if(typeof a=="function")return a();if(a.rel){const b=sxAt(a.rel);return sxFree(b.x+(a.dx||0),b.y+(a.dy||0))}return a}
// ---------- 演員 ----------
const SXM={npcboy:"npcboy",npcgirl:"npcgirl"};
const SXN={num19:"天朗",num21:"司辰",num6:"翡月",num9:"墨鴉",num10:"玄焰",num2:"瑟拉",num16:"霜燼",num5:"？？？",num13:"？？？",num3:"桃夜",num14:"紅蓮",num20:"朱音",num17:"澄汐",num18:"金曜",num11:"白葦",num15:"赤縛",num1:"緋鴉",num8:"霜璃",num4:"夜鈴",num7:"銀紗"};
const SXCOL={pc:"#9fd0ff",num19:"#ffd75e",num21:"#e8d4ff",num6:"#9be3a6",num9:"#c9c9d8",num10:"#ff8a6a",num2:"#cfe6ff",num16:"#a9c6ff",num5:"#ffe9a8",num13:"#ff9ad8"};
function sxSpawnPk(o,key){if(o.pk=="starter")o=Object.assign({},o,{pk:sxG().f.starter||252});const p=sxAt(o.at),A=SXR.act[key]={key,pk:o.pk,x:p.x,y:p.y,yaw:o.yaw||0,face:o.face||null,P:null,sh:!!o.shadow,h:o.h||1.6};
 if(typeof d3Model!="function")return Promise.resolve(A);const P={id:o.pk,h:A.h,root:new THREE.Group(),mats:[],yaw:A.yaw,fl:0,o:{},ok:0};W3.sc.add(P.root);A.P=P;
 return d3Model(o.pk,0).then(g=>{if(SXR.act[key]!==A)return A;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;c.userData.c0=c.color?c.color.clone():null;P.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  P.body=new THREE.Group();P.body.add(q);P.root.add(P.body);d3Fit(P,q,g.animations,A.h);try{pkVis&&pkVis(P.root,A.h)}catch(e){}P.ok=1;sxShadowMat(A);return A}).catch(e=>{console.warn("sx pk",o.pk,e);return A})}
function sxShadowMat(A){if(!A.P)return;for(const c of A.P.mats){if(!c.userData.c0)continue;if(A.sh){c.color.copy(c.userData.c0).multiplyScalar(.3).lerp(new THREE.Color(.16,.04,.24),.4);if(c.emissive){c.emissive.setRGB(.12,.02,.18)}}else{c.color.copy(c.userData.c0);if(c.emissive)c.emissive.setRGB(0,0,0)}}}
function sxSpawn(o){if(o.pk){const key=o.k||("pk"+o.pk);if(SXR.act[key]){const A=SXR.act[key],p=sxAt(o.at);A.x=p.x;A.y=p.y;if(o.shadow!=null){A.sh=!!o.shadow;sxShadowMat(A)}return Promise.resolve(A)}return sxSpawnPk(o,key)}const key=o.k||o.who,model=SXM[o.m||o.who]||o.m||o.who,p=sxAt(o.at);if(SXR.act[key]&&SXR.act[key].I){const A=SXR.act[key];A.x=p.x;A.y=p.y;if(o.face)A.face=o.face;A.g&&(A.g.visible=true);return Promise.resolve(A)}
 const A=SXR.act[key]={key,model,x:p.x,y:p.y,yaw:o.yaw||0,face:o.face||null,I:null,mv:null,mark:!!o.mark};
 return crLoad(model).then(R=>{if(SXR.act[key]!==A)return A;const I=crInst(R);I.g.scale.setScalar(o.s||1.7);A.I=I;W3.sc.add(I.g);crPlay(I,"Idle",0);I.act.Idle.time=Math.random()*3;return A}).catch(e=>{console.warn("sx spawn",model,e);return A})}
function sxDespawn(key){const A=SXR.act[key];if(!A)return;if(A.P)W3.sc.remove(A.P.root);if(A.I)W3.sc.remove(A.I.g);if(A.tag)W3.sc.remove(A.tag);delete SXR.act[key]}
function sxClearActs(keep){for(const k in SXR.act)if(!keep||!keep.includes(k))sxDespawn(k)}
const SXAN={talk:"Talk",talk2:"Talk2",wave:"Wave",nod:"Nod",shrug:"Shrug",angry:"Angry",look:"LookAround",cast:"Cast",hit:"Hit",victory:"Victory",think:"LookAround",punch:"Punch",throw:"Throw",idle:"Idle",walk:"Walk",run:"Run",land:"HardLand",dodge:"Dodge"};
function sxAnim(who,a){if(!a)return;const n=SXAN[a]||a;if(who=="pc"){try{if(n!="Idle")n12One(n,1)}catch(e){}return}const A=SXR.act[who];if(!A||!A.I)return;const loop=/Talk|Idle|Walk|Run/.test(n);crPlay(A.I,n,.25,!loop);A.back=loop?0:performance.now()+((A.I.R.clip[n]||{duration:1.5}).duration*1000)}
function sxActStep(dt){const tt=performance.now()/1000;for(const k in SXR.act){const A=SXR.act[k],I=A.I;
  if(A.P){if(!A.P.ok)continue;const gy=o3G(A.x,A.y),f=A.face?sxAt(A.face):{x:A.x+Math.sin(A.yaw),y:A.y+Math.cos(A.yaw)};try{atPose(A.P,A.x,gy,A.y,f.x,f.y,dt,tt,{hf:A.hf>0,atk:A.atk>0})}catch(e){A.P.root.position.set(A.x,gy,A.y)}if(A.hf>0)A.hf-=dt;if(A.atk>0)A.atk-=dt;
   if(A.sh){const k2=.5+Math.sin(tt*6)*.5;for(const c of A.P.mats)if(c.emissive)c.emissive.setRGB(.1+.16*k2,.02,.16+.18*k2)}continue}
  if(!I)continue;
  if(A.mv){const dx=A.mv.x-A.x,dy=A.mv.y-A.y,l=Math.hypot(dx,dy),sp=A.mv.sp||1.4;if(l<.08){A.mv=null;crPlay(I,"Idle",.3)}else{const s=Math.min(l,sp*dt);A.x+=dx/l*s;A.y+=dy/l*s;A.yaw=sxTurn(A.yaw,Math.atan2(dx,dy),dt*6);if(I.cur!="Walk"&&I.cur!="Run")crPlay(I,sp>2.6?"Run":"Walk",.25)}}
  else if(A.face){const t=sxAt(A.face);if(Math.hypot(t.x-A.x,t.y-A.y)>.2)A.yaw=sxTurn(A.yaw,Math.atan2(t.x-A.x,t.y-A.y),dt*3)}
  if(A.back&&performance.now()>A.back){A.back=0;crPlay(I,"Idle",.35)}
  I.g.position.set(A.x,o3G(A.x,A.y),A.y);I.g.rotation.y=A.yaw;I.mx.update(dt);
  // 頭看向說話對象
  const hb=I.bone.Head,_tg=SXR.on&&SXR.spk&&SXR.spk!="narr"?(k==SXR.spk?SXR.talkTo:SXR.spk):null,lt=_tg&&(SXR.act[_tg]||_tg=="pc")?sxAt(_tg):null;// v243：說話者看聽者，其餘所有人看說話者
  if(lt&&!A.mv&&!A.face&&k!=SXR.spk){let a2=Math.atan2(lt.x-A.x,lt.y-A.y)-A.yaw;a2=Math.atan2(Math.sin(a2),Math.cos(a2));if(Math.abs(a2)>1.05)A.yaw=sxTurn(A.yaw,A.yaw+a2*.55,dt*1.6)}
  if(hb&&lt&&Math.hypot(lt.x-A.x,lt.y-A.y)>.3){let a=Math.atan2(lt.x-A.x,lt.y-A.y)-A.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));a=Math.max(-.8,Math.min(.8,a));A.hy=(A.hy||0)+(a-(A.hy||0))*Math.min(1,dt*5)}else A.hy=(A.hy||0)*Math.max(0,1-dt*4);if(hb&&Math.abs(A.hy||0)>.002)hb.rotateY(A.hy);
  try{const nn=W3.U.uNight.value,kc=1-nn*.45;if(I.R.U){I.R.U.uTint.value.setRGB(kc,kc,kc*(1+nn*.2));I.R.U.SW.uSwT.value+=dt*.5}}catch(e){}
  // 任務標記（!）
  if(A.mark&&!SXR.on){if(!A.tag){A.tag=npcTag("！","#ffd75e");A.tag.scale.set(.75,.75,1);W3.sc.add(A.tag)}A.tag.visible=true;A.tag.position.set(A.x,I.g.position.y+2.15+Math.sin(performance.now()/300)*.06,A.y)}else if(A.tag)A.tag.visible=false}}
function sxTurn(a,b,k){let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*Math.min(1,k)}
// ---------- 鏡頭 ----------
function sxPos(who){if(who=="pc"){const y=o3G(OW.px,OW.py);return{x:OW.px,y,z:OW.py,yaw:(typeof N12!="undefined"&&N12.yaw)||0}}const A=SXR.act[who];if(A)return{x:A.x,y:o3G(A.x,A.y),z:A.y,yaw:A.yaw};const p=sxAt(who);return{x:p.x,y:o3G(p.x,p.y),z:p.y,yaw:0}}
function sxShot0(c,vr){const V=(x,y,z)=>new THREE.Vector3(x,y,z);let p,t;vr=vr||0;
 if(c.shot=="close"){const a=sxPos(c.who),f=V(Math.sin(a.yaw),0,Math.cos(a.yaw)),r=V(f.z,0,-f.x),sd=c.side||1;p=V(a.x,a.y+1.58,a.z).addScaledVector(f,c.d||1.75).addScaledVector(r,.42*sd*(vr&1?-1:1));if(vr>=2){const q=f.clone().applyAxisAngle(V(0,1,0),vr==2?.7:-.7);p=V(a.x,a.y+1.58,a.z).addScaledVector(q,c.d||1.75)}t=V(a.x,a.y+1.47,a.z).addScaledVector(r,-.08*sd)}
 else if(c.shot=="two"){const a=sxPos(c.a),b=sxPos(c.b),m=V((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2),d=V(b.x-a.x,0,b.z-a.z),L=Math.max(.6,d.length());d.normalize();let n=V(-d.z,0,d.x);if(c.side)n.multiplyScalar(c.side);else if(SXR.cc){const q=SXR.cc.p.clone().sub(m);if(q.dot(n)<0)n.multiplyScalar(-1)}if(vr&1)n.multiplyScalar(-1);if(vr>=2)n.applyAxisAngle(V(0,1,0),vr==2?.6:-.6);p=m.clone().addScaledVector(n,Math.max(2.4,L*1.35)+(c.d||0)).add(V(0,1.45,0));t=m.clone().add(V(0,1.25,0))}
 else if(c.shot=="over"){const a=sxPos(c.a),b=sxPos(c.b),d=V(b.x-a.x,0,b.z-a.z).normalize(),r=V(d.z,0,-d.x).multiplyScalar(c.side||1);p=V(a.x,a.y+1.68,a.z).addScaledVector(d,-1.05).addScaledVector(r,.5);t=V(b.x,b.y+1.4,b.z)}
 else if(c.shot=="sky"){const a=sxPos(c.at||"pc"),yw=c.yaw!=null?c.yaw:a.yaw+Math.PI;p=V(a.x,a.y+1.5,a.z).add(V(Math.sin(yw)*2.6,0,Math.cos(yw)*2.6));t=V(a.x,a.y+1.5,a.z).add(V(-Math.sin(yw)*6,9,-Math.cos(yw)*6))}
 else{const a=sxPos(c.at||"pc"),yw=c.yaw!=null?c.yaw+(c.orb?(performance.now()/1000-SXR.orb0)*c.orb:0):.6,d=c.dist||12,h=c.h||6;p=V(a.x+Math.sin(yw)*d,a.y+h,a.z+Math.cos(yw)*d);t=V(a.x,a.y+(c.th||1.2),a.z)}
 return{p,t}}
function sxObst(p,t){try{{let gm=-99;for(let i=0;i<8;i++){const an=i*.785;for(const r of[.5,1.1])gm=Math.max(gm,o3G(p.x+Math.cos(an)*r,p.z+Math.sin(an)*r))}if(p.y<gm+.45)return .35}const B={11:1,13:1,15:1,19:1},d=p.clone().sub(t),L=d.length();for(let k=.4;k<L+1.2;k+=.25){const q=t.clone().addScaledVector(d,k/L);const tx=Math.floor(q.x),tz=Math.floor(q.z);if((B[owT(tx,tz)]&&q.y<o3G(q.x,q.z)+3.4)||q.y<o3G(q.x,q.z)+.25)return k/L}}catch(e){}return 9}
function sxShot(c){let best=null,bk=-1,bv=0;const n=c._v!=null?1:(c.shot=="close"||c.shot=="two"||c.shot=="over")?4:1;
 for(let i=0;i<n;i++){const v=c._v!=null?c._v:((c.vr||0)^i);const s=sxRot(sxShot0(c,v),c._rot);if(c._up)s.p.y+=c._up;const k=sxObst(s.p,s.t);if(k>=9){best=s;bk=k;bv=v;break}if(k>bk){bk=k;best=s;bv=v}}best.v=bv;
 const p=best.p,t=best.t;if(c._k){p.copy(t.clone().addScaledVector(p.clone().sub(t),c._k))}if(bk<9){const d=p.clone().sub(t);p.copy(t.clone().addScaledVector(d,Math.max(.3,bk-.12)))}
 try{p.y=Math.max(p.y,o3G(p.x,p.z)+.45)}catch(e){}return{p,t,v:bv}}
function sxRayK(p,t){try{if(!window.W3||!W3.sc)return 1;const d=p.clone().sub(t),L=d.length();if(L<.3)return 1;const R=SXR.rc||(SXR.rc=new THREE.Raycaster());R.set(t,d.normalize());R.far=L+.4;R.camera=W3.cam;
 const L2=[];W3.sc.children.forEach(o=>{if(o.visible&&!o.isPoints&&!o.isSprite&&!o.isInstancedMesh&&o!==W3.tg&&o!==W3.wp&&o!==W3.sky&&o!==W3.gi&&!(o.userData&&o.userData.base)){if(o.userData._sk==null||o.userData._skn!==o.children.length){let k=0;o.traverse(m=>{if(m.isSkinnedMesh)k=1});o.userData._sk=k;o.userData._skn=o.children.length}if(!o.userData._sk)L2.push(o)}});
 const hit=R.intersectObjects(L2,true).find(h=>h.object.isMesh&&h.distance>.6&&h.point.y>o3G(h.point.x,h.point.z)+.9&&!h.object.isSkinnedMesh&&h.object.visible&&!(h.object.material&&((h.object.material.transparent&&(h.object.material.opacity==null||h.object.material.opacity<.45))||h.object.material.side===THREE.BackSide||h.object.material.blending===THREE.AdditiveBlending))&&!(h.object.geometry&&h.object.geometry.boundingSphere&&h.object.geometry.boundingSphere.radius>400));
 return hit?Math.max(.15,(hit.distance-.35)/L):1}catch(e){return 1}}
function sxTreeK(p,t){try{if(!window.W3||!W3.PM)return 1;const d=p.clone().sub(t),L=d.length();if(L<.3)return 1;let best=1;const x0=Math.min(p.x,t.x)-3,x1=Math.max(p.x,t.x)+3,z0=Math.min(p.z,t.z)-3,z1=Math.max(p.z,t.z)+3;
 for(const n in W3.PM){if(!/tree|pine|autumn|sakura|swamp|snow|cactus|crystal|volc|pillar/.test(n))continue;const m=W3.PM[n].m;if(!m||!m.visible)continue;const a=m.instanceMatrix.array;
  for(let i=0;i<m.count;i++){const o=i*16,x=a[o+12],y=a[o+13],z=a[o+14];if(x<x0||x>x1||z<z0||z>z1)continue;const w=Math.hypot(a[o],a[o+1],a[o+2]),h=Math.hypot(a[o+4],a[o+5],a[o+6]),r=w*.36;
   for(let k=.08;k<=1.02;k+=.04){const qx=t.x+d.x*k,qy=t.y+d.y*k,qz=t.z+d.z*k;if(qy<y+h*.12||qy>y+h*.98)continue;if(Math.hypot(qx-x,qz-z)<r+.25){if(k<best)best=k;break}}}}
 return best<1?Math.max(.12,best-.08):1}catch(e){return 1}}
function sxRot(q,a){if(!a)return q;const dx=q.p.x-q.t.x,dz=q.p.z-q.t.z,c=Math.cos(a),s=Math.sin(a);q.p.x=q.t.x+dx*c-dz*s;q.p.z=q.t.z+dx*s+dz*c;return q}
function sxCam(c,cut){c=Object.assign({},c);c._v=null;SXR.ct=c;SXR.orb0=performance.now()/1000;
 if(!c.orb){const n=(c.shot=="close"||c.shot=="two"||c.shot=="over")?4:1;let bv=0,bk=-1;for(let i=0;i<n;i++){const v=(c.vr||0)^i,q=sxShot0(c,v),k=Math.min(sxRayK(q.p,q.t),sxObst(q.p,q.t)>=9?1:sxObst(q.p,q.t));if(k>bk+.05){bk=k;bv=v}if(k>=1)break}c._v=bv;c._k=bk<1?bk:null;
  {const q=sxShot0(c,bv),L=q.p.distanceTo(q.t);if(bk<1&&(bk*L<1.3||n==1)){let bu=0,bk2=bk;for(const up of(n==1?[2,4,7]:[1.2,2.4])){for(let i=0;i<n;i++){const v=(c.vr||0)^i,q2=sxShot0(c,v);q2.p.y+=up;const L2=q2.p.distanceTo(q2.t),k=Math.min(sxRayK(q2.p,q2.t),sxObst(q2.p,q2.t)>=9?1:sxObst(q2.p,q2.t));if(k*L2>bk2*L+.4){bk2=k;bu=up;c._v=v;if(k>=1)break}}if(bk2>=1)break}
   if(bu){c._up=bu;c._k=bk2<1?bk2:null}
   if(n==1&&!c.shot&&(c._k||0)<1&&bk2<1){let best=null;for(const dy of[.8,-.8,1.6,-1.6,2.4,-2.4,3.14])for(const up of[0,3]){const c2=Object.assign({},c,{yaw:(c.yaw||0)+dy,_k:null,_up:0}),q2=sxShot0(c2,0);q2.p.y+=up;const k=Math.min(sxRayK(q2.p,q2.t),sxObst(q2.p,q2.t)>=9?1:sxObst(q2.p,q2.t));if(!best||k>best.k+.05)best={k,dy,up};if(k>=1)break}
    if(best&&best.k>bk2+.1){c.yaw=(c.yaw||0)+best.dy;c._up=best.up;c._k=best.k<1?best.k:null}}const q3=sxShot0(c,c._v);q3.p.y+=c._up||0;const L3=q3.p.distanceTo(q3.t);if(n>1&&c._k&&c._k*L3<2){const q4=sxShot0(c,c._v);q4.p.y+=4.5;const k4=sxObst(q4.p,q4.t);if(k4>=9||k4>c._k+.2){c._up=4.5;c._k=k4>=9?null:k4}}if(c._k!=null&&c._k<.8){let best=null;for(const dy of[.7,-.7,1.4,-1.4,2.1,-2.1,3.14]){for(const up of[0,1.5,3]){const q5=sxRot(sxShot0(c,c._v),dy);q5.p.y+=up;const o5=sxObst(q5.p,q5.t),k=Math.min(sxRayK(q5.p,q5.t),o5>=9?1:o5);if(!best||k>best.k+.05)best={k,dy,up};if(k>=1)break}if(best&&best.k>=1)break}
   if(best&&best.k>c._k+.15){c._rot=best.dy;c._up=best.up;c._k=best.k<1?best.k:null}}
  if(c._k&&c._k*L3<1.1)c._k=Math.min(1,1.1/L3)}}}
 const s=sxShot(c);if(c._v==null)c._v=s.v;if(cut||!SXR.cc||SXR.skip)SXR.cc={p:s.p.clone(),t:s.t.clone()}}
function sxCamStep(dt){if(!SXR.ct||!SXR.cc)return;const s=sxShot(SXR.ct),k=Math.min(1,dt*(SXR.ct.sp||2.6));SXR.cc.p.lerp(s.p,k);SXR.cc.t.lerp(s.t,k)}
{const _c=o3Cam;o3Cam=function(){_c.apply(this,arguments);if(!SXR.on||!SXR.cc)return;const p=SXR.cc.p.clone(),t=SXR.cc.t;if(SXR.shake>0){const a=SXR.shake*.12;p.x+=(Math.random()-.5)*a;p.y+=(Math.random()-.5)*a;p.z+=(Math.random()-.5)*a}
 let fx=t.x-p.x,fy=t.y-p.y,fz=t.z-p.z;const l=Math.hypot(fx,fy,fz)||1;fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx;const rl=Math.hypot(rx,rz)||1;rx/=rl;rz/=rl;
 O3.cam={x:p.x,y:p.y,z:p.z,fx,fy,fz,rx,rz,ux:-rz*fy,uy:rz*fx-rx*fz,uz:rx*fy}}}
// ---------- 畫面元件 ----------
function sxCss(){if(document.getElementById("sxCss"))return;const s=document.createElement("style");s.id="sxCss";s.textContent=`
#sxOv{position:fixed;inset:0;z-index:420;pointer-events:none;font-family:'Noto Serif TC',serif}
body.sxOn #camUi,body.sxOn #h3Stk,body.sxOn #n12J,body.sxOn #exUi,body.sxOn #actW,body.sxOn .mnb,body.sxOn .dock,body.sxOn #wm,body.sxOn #altW,body.sxOn .psbB,body.sxOn #sxQ,body.sxOn #sxTalk,body.sxOn .gnL,body.sxOn #gnBox{display:none!important}
body.sxOn.sx3 #wc{opacity:0!important}
#sxOv.on{pointer-events:auto}
.sxBar{position:absolute;left:0;right:0;height:0;background:#000;transition:height .7s cubic-bezier(.4,0,.2,1)}#sxOv.on .sxBar{height:10.5vh}.sxBar.t{top:0}.sxBar.b{bottom:0}
#sxFade{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .6s}
#sxBox{position:absolute;left:0;right:0;bottom:10.5vh;padding:26px 7vw 22px;background:linear-gradient(transparent,rgba(6,8,18,.82) 38%,rgba(6,8,18,.92));opacity:0;transform:translateY(12px);transition:opacity .25s,transform .25s;min-height:112px}
#sxBox.on{opacity:1;transform:none}
#sxNm{font-size:17px;font-weight:700;letter-spacing:2px;margin-bottom:7px;display:flex;align-items:center;gap:10px}#sxNm::before,#sxNm::after{content:'';height:1px;width:34px;background:linear-gradient(90deg,transparent,currentColor)}#sxNm::after{transform:scaleX(-1)}
#sxTx{color:#f6f1e6;font-size:16.5px;line-height:1.75;text-shadow:0 1px 3px #000;min-height:58px;max-width:860px}
#sxTx.inner{color:#c9dcff;font-style:italic}#sxTx.heart{color:#ff9ab0;font-style:italic;letter-spacing:1px}#sxTx.dream{color:#fff1c8;font-style:italic}#sxTx.roar{color:#ff7070;font-size:22px;font-weight:700;letter-spacing:4px}
#sxNx{position:absolute;right:7vw;bottom:16px;color:#e8c87a;font-size:14px;animation:sxB 1s infinite}@keyframes sxB{50%{transform:translateY(4px);opacity:.5}}
#sxTop{position:absolute;top:calc(10.5vh + 10px);right:14px;display:flex;gap:8px;opacity:0;transition:opacity .4s}#sxOv.on #sxTop{opacity:1}
.sxB{padding:5px 12px;border-radius:14px;border:1px solid rgba(232,200,122,.6);background:rgba(10,12,24,.6);color:#f3e6c4;font:600 12.5px 'Noto Serif TC',serif;cursor:pointer}.sxB.on{background:rgba(232,200,122,.35)}
#sxNr{position:absolute;left:8vw;right:8vw;top:50%;transform:translateY(-50%);text-align:center;color:#f4ecd8;font-size:19px;line-height:1.9;letter-spacing:1.5px;text-shadow:0 2px 8px #000;opacity:0;transition:opacity .9s}
#sxTi{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;transition:opacity 1s;pointer-events:none}
#sxTi .a{color:#e8c87a;font-size:15px;letter-spacing:8px}#sxTi .b{color:#fff;font-size:34px;font-weight:700;letter-spacing:10px;margin-top:8px;text-shadow:0 0 18px rgba(232,200,122,.6)}#sxTi .l{width:260px;height:1px;background:linear-gradient(90deg,transparent,#e8c87a,transparent);margin:12px}
#sxPulse{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(160,20,60,.55));opacity:0}
#sxLog{position:absolute;inset:8vh 10vw;background:rgba(8,10,20,.95);border:1px solid #e8c87a;border-radius:12px;padding:18px;overflow:auto;color:#eee;display:none;font-size:14px;line-height:1.8}#sxLog b{color:#e8c87a}
#sxIn{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(10,12,26,.96);border:1px solid #e8c87a;border-radius:14px;padding:22px 26px;text-align:center;color:#f3e6c4;display:none;min-width:280px}
#sxIn input{font:600 18px 'Noto Serif TC',serif;padding:8px 12px;border-radius:8px;border:1px solid #8a7a50;background:#141828;color:#fff;text-align:center;width:200px;margin:12px 0}
.sxCards{display:flex;gap:12px;justify-content:center;margin-top:12px;flex-wrap:wrap}.sxCard{width:118px;padding:10px;border-radius:12px;border:1px solid rgba(232,200,122,.6);background:linear-gradient(#1c2240,#10142a);cursor:pointer}.sxCard img{width:96px;height:96px;object-fit:contain}.sxCard:hover{transform:translateY(-3px);border-color:#ffe39a}
#sxQ{position:fixed;left:10px;top:184px;z-index:30;max-width:230px;padding:8px 12px 9px 12px;border-left:3px solid #e8c87a;background:linear-gradient(90deg,rgba(8,10,22,.78),rgba(8,10,22,0));color:#f3e6c4;font:600 12.5px 'Noto Serif TC',serif;pointer-events:auto;cursor:pointer;display:none}
#sxQ .c{color:#e8c87a;font-size:11px;letter-spacing:1px}#sxQ .g{margin-top:3px;line-height:1.45}#sxQ .d{color:#b9c3dd;font-size:11px;margin-top:2px}
#sxTalk{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:31;padding:9px 22px;border-radius:22px;border:1.5px solid #e8c87a;background:rgba(14,16,32,.88);color:#fff3d6;font:700 15px 'Noto Serif TC',serif;display:none;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.4)}
#sxRv{position:fixed;inset:8vh 8vw;z-index:430;background:rgba(8,10,22,.96);border:1px solid #e8c87a;border-radius:14px;padding:18px;color:#f3e6c4;overflow:auto;display:none;font-family:'Noto Serif TC',serif}
#sxRv .it{padding:9px 12px;margin:6px 0;border-radius:10px;background:rgba(255,255,255,.05);cursor:pointer}#sxRv .it:hover{background:rgba(232,200,122,.18)}`;document.head.appendChild(s)}
function sxUi(){sxCss();let o=document.getElementById("sxOv");if(o)return o;o=document.createElement("div");o.id="sxOv";o.innerHTML=`<div id="sxTint" style="position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity 1.6s;background:radial-gradient(ellipse at center,rgba(90,20,120,.35),rgba(20,0,40,.85));mix-blend-mode:multiply"></div><div id="sxFade"></div><div id="sxPulse"></div><div class="sxBar t"></div><div class="sxBar b"></div><div id="sxNr"></div><div id="sxTi"><div class="a"></div><div class="l"></div><div class="b"></div><div class="l"></div></div><div id="sxBox"><div id="sxNm"></div><div id="sxTx"></div><div id="sxNx">▼</div></div><div id="sxTop"><span class="sxB" id="sxAu">自動</span><span class="sxB" id="sxLg">紀錄</span><span class="sxB" id="sxSk">略過</span></div><div id="sxLog"></div><div id="sxIn"></div>`;document.body.appendChild(o);
 o.addEventListener("pointerdown",e=>{if(e.target.closest(".sxB,#sxIn,#sxLog"))return;SXR.tap&&SXR.tap()});
 document.getElementById("sxAu").onclick=e=>{SXR.auto=!SXR.auto;e.target.classList.toggle("on",SXR.auto);SXR.tap&&SXR.auto&&SXR.tap(1)};
 document.getElementById("sxSk").onclick=()=>{SXR.skip=1;SXR.tap&&SXR.tap(1)};
 document.getElementById("sxLg").onclick=()=>{const L=document.getElementById("sxLog");if(L.style.display=="block"){L.style.display="none";return}L.innerHTML=SXR.log.map(l=>`<div><b>${l[0]}</b>　${l[1]}</div>`).join("")||"（尚無對話）";L.style.display="block";L.scrollTop=1e9};
 document.getElementById("sxLog").onclick=e=>{e.currentTarget.style.display="none"};return o}
addEventListener("keydown",e=>{if(!SXR.on)return;if(e.key==" "||e.key=="Enter"){SXR.tap&&SXR.tap();e.preventDefault()}e.stopImmediatePropagation()},true);
// 對白：打字機，點一下補完、再點下一句
function sxSay(st){return new Promise(res=>{const box=document.getElementById("sxBox"),nm=document.getElementById("sxNm"),tx=document.getElementById("sxTx"),who=st.say,name=st.nm||(who=="pc"?sxName():SXN[who]||who),txt=sxTx(st.t);
 SXR.log.push([name,txt]);if(SXR.skip)return res();SXR.spk=who;SXR.talkTo=st.to||null;
 try{const tgt=who=="pc"?(st.to||SXR.lastSpk):(st.to=="pc"&&SXR.act[who]?who:null);if(tgt&&tgt!="pc"){const t=sxAt(tgt);if(Math.hypot(t.x-OW.px,t.y-OW.py)>.3){O3.fx=t.x-OW.px;O3.fy=t.y-OW.py}}}catch(e){}if(who!="pc"&&SXR.act[who])SXR.lastSpk=who;
 if(st.cam)sxCam(st.cam,st.cut);else if(st.close&&who!="narr")sxCam({shot:"close",who},0);
 if(who!="pc"&&!st.anim&&SXR.act[who]&&SXR.act[who].I&&SXR.act[who].I.cur=="Idle")sxAnim(who,"talk");else if(st.anim)sxAnim(who,st.anim);
 nm.textContent=name;nm.style.color=st.col||SXCOL[who]||"#e8c87a";tx.className=st.style||"";box.classList.add("on");tx.textContent="";let i=0,done=false;
 const tick=setInterval(()=>{i+=1;tx.textContent=txt.slice(0,i);if(i>=txt.length){clearInterval(tick);done=true;if(SXR.auto)setTimeout(()=>{if(SXR.tap===fn)fn(1)},900+txt.length*45)}},28);
 const fn=f=>{if(!done&&!f){clearInterval(tick);tx.textContent=txt;done=true;return}clearInterval(tick);SXR.tap=null;if(SXR.act[who]&&SXR.act[who].I&&SXR.act[who].I.cur=="Talk")crPlay(SXR.act[who].I,"Idle",.4);res()};SXR.tap=fn})}
function sxNarr(t,ms){return new Promise(res=>{const n=document.getElementById("sxNr");SXR.log.push(["",sxTx(t)]);if(SXR.skip)return res();document.getElementById("sxBox").classList.remove("on");n.textContent=sxTx(t);n.style.opacity=1;
 const fn=()=>{SXR.tap=null;n.style.opacity=0;setTimeout(res,450)};SXR.tap=fn;setTimeout(()=>{if(SXR.tap===fn&&SXR.auto)fn()},ms||3200)})}
function sxTitle(a,b,ms){return new Promise(res=>{const T=document.getElementById("sxTi");if(SXR.skip)return res();document.getElementById("sxBox").classList.remove("on");T.querySelector(".a").textContent=a;T.querySelector(".b").textContent=b||"";T.style.opacity=1;setTimeout(()=>{T.style.opacity=0;setTimeout(res,900)},ms||2600)})}
function sxFade(v,d){const f=document.getElementById("sxFade");f.style.transition=`opacity ${SXR.skip?0:(d==null?.6:d)}s`;f.style.opacity=v;return sxSleep((d==null?.6:d)*1000)}
// 輸入名字／選擇夥伴
function sxAskName(){return new Promise(res=>{const p=document.getElementById("sxIn");if(sxG().nm&&SXR.skip)return res();document.getElementById("sxBox").classList.remove("on");
 p.innerHTML=`<div style="font-size:14px;color:#e8c87a;letter-spacing:2px">你的名字是？</div><input id="sxNmI" maxlength="8" value="${sxG().nm||""}" placeholder="旅人"><div><span class="sxB" id="sxNmOk">決定</span></div>`;p.style.display="block";const I=document.getElementById("sxNmI");setTimeout(()=>I.focus(),50);
 const ok=()=>{sxG().nm=(I.value||"").trim().slice(0,8)||"旅人";p.style.display="none";sxSave();res()};document.getElementById("sxNmOk").onclick=ok;I.onkeydown=e=>{e.stopPropagation();if(e.key=="Enter")ok()}})}
function sxStarter(L){return new Promise(res=>{const S0=[[252,"木守宮","草"],[255,"火稚雞","火"],[258,"水躍魚","水"]],p=document.getElementById("sxIn");if(sxG().f.starter||SXR.skip)return res();document.getElementById("sxBox").classList.remove("on");
 p.innerHTML=`<div style="font-size:14px;color:#e8c87a;letter-spacing:2px">和誰一起站上去？</div><div class="sxCards">${S0.map(([id,n,t])=>`<div class="sxCard" data-id="${id}"><img src="${typeof m3u=="function"?m3u(id,0,0):""}" onerror="this.style.opacity=.2"><div style="font-weight:700">${n}</div><div style="font-size:11px;color:#b9c3dd">${t}屬性</div></div>`).join("")}</div>`;p.style.display="block";
 p.querySelectorAll(".sxCard").forEach(c=>c.onclick=()=>{const id=+c.dataset.id;try{const m=gainMon(id,L);if(m){const i=G.team.indexOf(m.u);if(i>0){G.team.splice(i,1);G.team.unshift(m.u)}}}catch(e){}sxG().f.starter=id;p.style.display="none";sxSave();res()})})}
// 劇情戰鬥（浮島試煉的方式：禁止捕捉）；回傳 win／lose／none
function sxFoe(id,L,hb){const f=mk(id,Math.max(2,Math.min(LM,L)));bst(f,1);if(hb)f.hb=hb;f.hp=mh(f);return f}
function sxLv(d){let a=5;try{a=avgL()}catch(e){}return Math.max(5,a+(d||0))}
async function sxBattle(b){if(SXR.skip&&b.replay)return"win";if(!G.team.some(u=>G.mons[u]&&G.mons[u].hp>0)){G.team.forEach(u=>{const m=G.mons[u];if(m){m.hp=mh(m);m.st=null}})}
 SXR.skip=0;const foes=b.foes.map(([id,d,hb])=>sxFoe(id,sxLv(d),hb));SXR.br=null;const ov=document.getElementById("sxOv");ov.style.display="none";document.body.classList.remove("sxOn");
 try{STX={ow:1};start("wild",foes,"");if(B){B.gmode=-3;B.sxq=1;if(b.shadow)B.sxShadow=1;if(b.msg)B.log=[b.msg];try{draw()}catch(e){}}}catch(e){console.error(e)}
 await new Promise(r=>setTimeout(r,60));if(!B||!B.sxq||S=="world"){ov.style.display="";if(SXR.on)document.body.classList.add("sxOn");return"none"}
 while(S!="world")await new Promise(r=>setTimeout(r,300));ov.style.display="";if(SXR.on)document.body.classList.add("sxOn");document.body.classList.toggle("sx3",!!(window.W3&&W3.on));return SXR.br||"lose"}
{const _w=win;win=function(){if(B&&B.sxq)SXR.br="win";return _w.apply(this,arguments)}}
{const _l=lose;lose=function(){if(B&&B.sxq){SXR.br="lose";try{const m=G.money;const r=_l.apply(this,arguments);G.money=m;return r}catch(e){}}return _l.apply(this,arguments)}}
// 特效
function sxCrack(){if(SXR.crack||!window.W3||!W3.sc)return;const g=new THREE.Group(),pts=[];let x=-60,y=0;for(let i=0;i<34;i++){pts.push(new THREE.Vector3(x,y,0));x+=3.6+Math.random()*1.4;y+=(Math.random()-.5)*7}
 const mk2=(w,c,o,nb)=>{const sh=new THREE.Shape(),up=pts.map(p=>[p.x,p.y+w*(.4+Math.random()*.8)]),dn=pts.map(p=>[p.x,p.y-w*(.4+Math.random()*.8)]).reverse();sh.moveTo(up[0][0],up[0][1]);up.forEach(p=>sh.lineTo(p[0],p[1]));dn.forEach(p=>sh.lineTo(p[0],p[1]));
  const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,fog:false,blending:nb?THREE.NormalBlending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.renderOrder=nb?0:-1;return m};
 g.add(mk2(6.5,0x6a3cff,.32));g.add(mk2(3.2,0xd0b8ff,.6));g.add(mk2(1.7,0x0b0318,.96,1));g.userData.base=1;SXR.crack=g;W3.sc.add(g)}
function sxCrackStep(){const g=SXR.crack;if(!g)return;const f=sxG().f;g.visible=!!f.crack&&!f.crackClosed;if(!g.visible)return;const p=W3.cam.position;g.position.set(p.x-20,p.y+55,p.z-150);g.lookAt(p.x,p.y+20,p.z);
 const k=.85+Math.sin(performance.now()/900)*.15;g.children.forEach((m,i)=>m.material.opacity=[.28,.55,.95][i]*k)}
function sxPulse(n){const P=document.getElementById("sxPulse");if(!P||SXR.skip)return;let c=0;const go=()=>{P.style.transition="opacity .18s";P.style.opacity=.9;setTimeout(()=>{P.style.transition="opacity .5s";P.style.opacity=0;if(++c<(n||2))setTimeout(go,520)},200)};go();try{navigator.vibrate&&navigator.vibrate([60,80,60])}catch(e){}}
function sxLight(at){try{const p=sxAt(at),y=o3G(p.x,p.y),g=new THREE.Mesh(new THREE.CylinderGeometry(.5,.9,60,24,1,true),new THREE.MeshBasicMaterial({color:0x9fe8ff,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));g.position.set(p.x,y+30,p.y);W3.sc.add(g);const t0=performance.now();
 const step=()=>{const t=(performance.now()-t0)/1000;g.material.opacity=t<1?t*.55:Math.max(0,.55-(t-4)*.2);g.scale.set(1+t*.08,1,1+t*.08);if(t<7)requestAnimationFrame(step);else W3.sc.remove(g)};step();if(typeof vxImpact=="function"&&window.VXE&&VXE.ow)vxImpact(VXE.ow,{x:p.x,y:p.y,h:1},"water",1.6)}catch(e){}}
// ---------- 場景執行 ----------
async function sxScene(id,opt){const steps=SXS[id];if(!steps||SXR.busy)return false;opt=opt||{};SXR.busy=1;SXR.on=1;SXR.skip=0;SXR.log=[];const ov=sxUi();ov.classList.add("on");ov.style.display="";document.body.classList.add("sxOn");
 try{O3.joy={x:0,y:0};O3.js=null}catch(e){}let ok=true;
 try{for(const st of steps){if(!SXR.on)break;ok=await sxStep(st,opt);if(ok===false)break}}catch(e){console.error("sx scene",id,e)}
 document.getElementById("sxBox").classList.remove("on");document.getElementById("sxNr").style.opacity=0;SXR.skip=0;
 if(Object.keys(SXR.act).length){await sxFade(1,.35);const cs=sxStepNow(),keep=cs&&cs.k=="talk"&&!(ok!==false&&!opt.replay&&cs.scene==id)?[cs.k2||cs.who]:[];sxClearActs(keep)}
 await sxFade(0,.5);
 ov.classList.remove("on");document.body.classList.remove("sxOn");try{document.getElementById("sxTint").style.opacity=0}catch(e){}SXR.on=0;SXR.cc=null;SXR.ct=null;SXR.talkTo=null;SXR.busy=0;SXR.skip=0;if(ok!==false)sxG().seen[id]=1;sxSave();return ok!==false}
async function sxStep(st,opt){
 if(st.if&&!st.if())return;
 if(st.spawn){const L=Array.isArray(st.spawn)?st.spawn:[st.spawn];await Promise.all(L.map(sxSpawn));return}
 if(st.despawn){[].concat(st.despawn).forEach(sxDespawn);return}
 if(st.place){for(const k in st.place){const p=sxAt(st.place[k]);if(k=="pc"){OW.px=p.x;OW.py=p.y;try{N12.lp=null;N12.yaw=null}catch(e){}}else if(SXR.act[k]){SXR.act[k].x=p.x;SXR.act[k].y=p.y}}if(st.facepc){const t=sxAt(st.facepc);O3.fx=t.x-OW.px;O3.fy=t.y-OW.py}return}
 if(st.face){for(const k in st.face){if(k=="pc"){const t=sxAt(st.face[k]);O3.fx=t.x-OW.px;O3.fy=t.y-OW.py}else if(SXR.act[k])SXR.act[k].face=st.face[k]}return}
 if(st.move){const L=[].concat(st.move);for(const m of L){const p=sxAt(m.to);if(m.who=="pc"){if(SXR.skip){OW.px=p.x;OW.py=p.y}else{const sx=OW.px,sy=OW.py,d=Math.hypot(p.x-sx,p.y-sy),T=d/(m.sp||1.6)*1000,t0=performance.now();await new Promise(r=>{const f=()=>{const u=Math.min(1,(performance.now()-t0)/T);OW.px=sx+(p.x-sx)*u;OW.py=sy+(p.y-sy)*u;O3.fx=p.x-sx;O3.fy=p.y-sy;OW.moving=u<1;if(u<1)requestAnimationFrame(f);else r()};f()})}}else if(SXR.act[m.who]){const A=SXR.act[m.who];if(SXR.skip){A.x=p.x;A.y=p.y}else A.mv={x:p.x,y:p.y,sp:m.sp||1.4}}}
  if(st.wait&&!SXR.skip)await new Promise(r=>{const f=()=>{if(L.every(m=>m.who=="pc"||!SXR.act[m.who]||!SXR.act[m.who].mv))r();else setTimeout(f,100)};f()});return}
 if(st.cam){sxCam(st.cam,st.cut);if(st.d)await sxSleep(st.d*1000);return}
 if(st.anim){for(const k in st.anim)sxAnim(k,st.anim[k]);if(st.d)await sxSleep(st.d*1000);return}
 if(st.say)return sxSay(st);
 if(st.narr)return sxNarr(st.narr,st.ms);
 if(st.title)return sxTitle(st.title,st.sub,st.ms);
 if(st.fade!=null)return sxFade(st.fade,st.d);
 if(st.wait)return sxSleep(st.wait*1000);
 if(st.shake){SXR.shake=st.shake;setTimeout(()=>SXR.shake=0,(st.d||1)*1000);return}
 if(st.fx){if(st.fx=="crack"){sxG().f.crack=1;sxCrack();try{if(window.W3)W3.flash=1}catch(e){}const f=document.getElementById("sxFade");if(!SXR.skip){f.style.transition="opacity .08s";f.style.background="#fff";f.style.opacity=.85;await sxSleep(120);f.style.transition="opacity 1.2s";f.style.opacity=0;await sxSleep(600);f.style.background="#000"}}
  else if(st.fx=="pulse")sxPulse(st.n);else if(st.fx=="light")sxLight(st.at);else if(st.fx=="flash"){const f=document.getElementById("sxFade");f.style.background="#fff";f.style.transition="opacity .1s";f.style.opacity=.8;await sxSleep(110);f.style.transition="opacity .8s";f.style.opacity=0;await sxSleep(300);f.style.background="#000"}
  else if(st.fx=="impact"){try{const p=sxAt(st.at);vxImpact(VXE.ow,{x:p.x,y:p.y,h:1},st.ty||"ghost",st.pw||1.4)}catch(e){}}return}
 if(st.name)return sxAskName();
 if(st.starter)return sxStarter(sxLv(st.d||-3));
 if(st.battle){if(opt.replay)return;const r=await sxBattle(st.battle);if(st.battle.any){sxG().f["b_"+(st.battle.key||"x")]=r;return}if(r!="win"){owMsg&&owMsg(r=="none"?"隊伍狀態不佳，先回寶可夢中心整理一下吧。":"這一戰沒能撐住……整理好隊伍再來挑戰。");return false}return}
 if(st.tint!=null){const t=document.getElementById("sxTint");if(t)t.style.opacity=st.tint?1:0;return}
 if(st.flag){Object.assign(sxG().f,st.flag);return}
 if(st.unshadow){const A=SXR.act[st.unshadow];if(A){A.sh=false;sxShadowMat(A)}return}
 if(st.pkhit){const A=SXR.act[st.pkhit];if(A)A.hf=.5;return}
 if(st.pkatk){const A=SXR.act[st.pkatk];if(A){A.atk=.8;try{mvPlay(A.P,st.mv||"charge",{d:.8})}catch(e){}}return}
 if(st.give){if(opt.replay)return;try{st.give()}catch(e){console.error(e)}return}
 if(st.run){try{await st.run(opt)}catch(e){console.error(e)}return}}
// ---------- 任務（章 → 步驟）----------
function sxCh(){const s=sxG();return SXC[s.c]}
function sxStepNow(){const C=sxCh();return C&&C.steps[sxG().s]}
function sxAdvance(){const s=sxG(),C=sxCh();s.s++;if(s.s>=C.steps.length){s.dn[C.id]=1;s.c++;s.s=0;try{C.rw&&C.rw()}catch(e){}if(typeof gnQuest=="function")gnQuest("✦ "+C.t+"　完成");}sxSave();SXR.tg=null;SXR.talkOk=null}
function sxGoal(){const st=sxStepNow();if(!st)return null;if(st.k=="talk")return{at:st.at,g:st.g||("與"+(SXN[st.who]||"")+"談話"),who:st.who,r:2.4};if(st.k=="go")return{at:st.at,g:st.g,r:st.r||3};if(st.k=="fight")return{at:st.at,g:st.g,r:st.r||3};if(st.k=="ruin")return{at:st.at,g:st.g,r:0};return null}
async function sxTick(){if(SXR.tk||SXR.busy||SXR.on||S!="world")return;SXR.tk=1;try{await sxTick0()}finally{SXR.tk=0}}
async function sxTick0(){const st=sxStepNow();if(!st)return;
 if(st.k=="scene"){if(await sxScene(st.id))sxAdvance();else SXR.cool=performance.now()+8000;return}
 if(st.k=="talk"){if(!SXR.act[st.k2||st.who]){await sxSpawn({who:st.who,k:st.k2,at:st.at,face:"pc",mark:1})}const A=SXR.act[st.k2||st.who];A.mark=1;A.face="pc";}
 if(st.k=="ruin"){try{const r=RU[st.ruin];if(r&&ruG().c&&ruG().c[r.id]){if(!st.done||await sxScene(st.done))sxAdvance()}}catch(e){}return}
 const g=sxGoal();if(!g||!g.at)return;const p=sxAt(g.at),d=Math.hypot(p.x-OW.px,p.y-OW.py);
 if(st.k=="talk"){SXR.talkOk=d<g.r?st:null;return}
 if(d<g.r){if(st.k=="go"){if(!st.scene||await sxScene(st.scene))sxAdvance();else SXR.cool=performance.now()+8000}else if(st.k=="fight"){if(st.pre&&!sxG().seen[st.pre])await sxScene(st.pre);const r=await sxBattle(st);if(r=="win"){if(st.post)await sxScene(st.post);sxAdvance()}else{owMsg&&owMsg("這一戰沒能撐住……整理好隊伍再來。");SXR.cool=performance.now()+8000}}}}
setInterval(()=>{try{if(SXR.cool&&performance.now()<SXR.cool)return;if(typeof OW!="undefined"&&OW.T&&window.W3&&W3.sc&&typeof SXC!="undefined")sxTick()}catch(e){console.error("sx",e)}},400);
// 對話鈕
function sxTalkBtn(){let b=document.getElementById("sxTalk");if(!b){sxCss();b=document.createElement("div");b.id="sxTalk";document.body.appendChild(b);b.onclick=async()=>{const st=SXR.talkOk;if(!st||st!==sxStepNow()||SXR.busy||SXR.tk)return;SXR.tk=1;try{await sxTalkDo(st,b)}finally{SXR.tk=0}};async function sxTalkDo(st,b){b.style.display="none";const A=SXR.act[st.k2||st.who];if(A)A.mark=0;if(await sxScene(st.scene))sxAdvance();else if(A)A.mark=1}}
 const st=SXR.talkOk&&SXR.talkOk===sxStepNow()?SXR.talkOk:null;b.style.display=st&&!SXR.on&&S=="world"&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv")?"block":"none";if(st)b.textContent="💬 "+(SXN[st.who]||"對話")}
// 任務追蹤（左側）＋世界中的目標光柱
function sxHud(){sxCss();let q=document.getElementById("sxQ");if(!q){q=document.createElement("div");q.id="sxQ";document.body.appendChild(q);q.onclick=sxReview}
 const C=sxCh(),g=sxGoal(),show=S=="world"&&!SXR.on&&C&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv,#migOv");q.style.display=show?"block":"none";if(!show)return;
 let dist="";if(g&&g.at){const p=sxAt(g.at),d=Math.hypot(p.x-OW.px,p.y-OW.py);const a=Math.atan2(p.x-OW.px,p.y-OW.py)-(O3.yaw||0)+Math.PI;const arr=["↑","↗","→","↘","↓","↙","←","↖"][((Math.round(-a/(Math.PI/4))%8)+8)%8];dist=`${arr} ${Math.round(d)} m`}
 q.innerHTML=`<div class="c">✦ ${C.t}</div><div class="g">${sxTx(g?g.g:(C.steps[sxG().s]||{}).g||"")}</div>${dist?`<div class="d">${dist}</div>`:""}`}
function sxMark(){if(!window.W3||!W3.sc)return;const g=sxGoal(),st=sxStepNow();let M=SXR.mk;if(!M){M=SXR.mk=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,26,20,1,true),new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.position.y=13;M.add(c);
  const d=new THREE.Mesh(new THREE.OctahedronGeometry(.32),new THREE.MeshBasicMaterial({color:0xffe9a8}));d.position.y=2.6;M.add(d);M.userData.d=d;W3.sc.add(M)}
 const vis=!!(g&&g.at&&!SXR.on&&S=="world"&&st&&st.k!="talk");M.visible=vis;if(!vis)return;const p=sxAt(g.at);M.position.set(p.x,o3G(p.x,p.y),p.y);M.userData.d.rotation.y+=.03;M.userData.d.position.y=2.6+Math.sin(performance.now()/400)*.15}
// 每幀（掛在 np3Step 上：大世界每幀都會呼叫）
{const _n=np3Step;np3Step=function(dt){_n.apply(this,arguments);try{if(S!="world")return;sxActStep(dt);if(SXR.on){document.body.classList.toggle("sx3",!!(window.W3&&W3.on));sxCamStep(dt);O3.joy={x:0,y:0};O3.js=null}sxCrack();sxCrackStep();sxMark()}catch(e){console.error("sxf",e)}}}
setInterval(()=>{try{if(typeof SXC=="undefined")return;sxHud();sxTalkBtn()}catch(e){}},250);
// 劇情回顧（點任務追蹤開啟）：已看過的場景可重播（戰鬥略過）
function sxReview(){sxCss();let r=document.getElementById("sxRv");if(!r){r=document.createElement("div");r.id="sxRv";document.body.appendChild(r)}const s=sxG();let h=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px;color:#e8c87a;letter-spacing:3px">✦ 星脈紀・劇情回顧</b><span class="sxB" id="sxRvX">關閉</span></div>`;
 SXC.forEach((C,i)=>{const cur=i==s.c,dn=s.dn[C.id];if(i>s.c)return;h+=`<div style="margin-top:12px;color:${dn?"#9be3a6":"#ffd75e"}">${C.t}${dn?"　✔":"　（進行中）"}</div>`;(C.sc||[]).forEach(([id,n])=>{if(s.seen[id])h+=`<div class="it" data-id="${id}">▶ ${n}</div>`})});
 r.innerHTML=h;r.style.display="block";document.getElementById("sxRvX").onclick=()=>r.style.display="none";r.querySelectorAll(".it").forEach(e=>e.onclick=()=>{r.style.display="none";const P=[OW.px,OW.py];sxScene(e.dataset.id,{replay:1}).then(()=>{OW.px=P[0];OW.py=P[1]})})}

window.mGo2=function(){try{if(S!="world")go("world")}catch(e){}setTimeout(()=>{try{sxReview()}catch(e){}},200)};

// 演出時：鏡頭與拍攝目標之間的樹整棵隱藏（範圍加寬、含鏡頭正後方），平常恢復成玩家周圍的半透明
{const _p=w3Props;w3Props=function(){try{const U=W3.U;if(U.uDw){if(SXR.on&&SXR.cc){const t=SXR.cc.t;U.uPl.value.set(t.x,t.z);U.uDw.value=3.8;U.uDk.value=-.35;U.uDf.value=1}else{U.uDw.value=1.3;U.uDk.value=.02;U.uDf.value=0}}}catch(e){}return _p.apply(this,arguments)}}
