// ===== v200 不能滑翔：從高處落下改由飛行坐騎接住（規範：No gliding）=====
// - 取消 v179 的滑翔翼（🪂／X）。上升氣流（飛行／龍屬性的 ✨）改成直接呼叫飛行坐騎起飛。
// - 步行走下斷崖（腳下地面一幀內落差 >1.4）→ 模型從原本高度自由落下（FallLoop）；落差 >3 或在空中再按一次「跳」→ 飛行坐騎從下方衝上來接住，直接進入飛行（O3.alt 保留高度）。
// - 沒有飛行坐騎：照樣落下，重落地。
const FALL={g0:null,t:0,h0:0,cd:0};
function fallFlyId(){try{const o=owMo();if(!o.mt||!o.mt.length)return 0;o.pk=o.pk||{};let id=o.pk[2];if(!(id&&o.mt.includes(id)&&MT.find(x=>x[0]==id&&x[1]==2))){const m=MT.find(x=>x[1]==2&&o.mt.includes(x[0]));id=m?m[0]:0}return id}catch(e){return 0}}
function fallCatch(why){if(S!="world"||G.ow.m||performance.now()<FALL.cd)return false;const id=fallFlyId();if(!id){if(why=="btn")try{owMsg("🪽 還沒有飛行坐騎，沒有誰能接住你……")}catch(e){}return false}
 FALL.cd=performance.now()+1500;const hNow=((typeof N12!="undefined")&&N12.jy)||0;
 try{const E=typeof exE=="function"?exE():null;if(E){vxS(E,{p:"tornado",c:"#dff4ff",g:[OW.px,OW.py,0],sz:4,L:.9,b:1,a:.65,gr:[.6,1.2]});vxS(E,{p:"shock",c:"#ffffff",g:[OW.px,OW.py,Math.max(0,hNow-.5)],sz:3.4,L:.5})}}catch(e){}
 try{owMount(id)}catch(e){return false}
 try{O3.alt=Math.max(O3.alt||0,Math.min(7,1.5+hNow*.6))}catch(e){}
 if((typeof N12!="undefined")){N12.air=0;N12.jy=0;N12.jv=0;N12.js=0}
 try{gnItem("🪽 "+N[id-1]+" 接住了你！")}catch(e){try{owMsg("🪽 "+N[id-1]+" 接住了你！")}catch(e2){}}
 try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}return true}
// 取消滑翔
exCanGlide=function(){return false};
{const _g=exGlide;exGlide=function(up){if(up){fallCatch("draft");return}return}}
// 空中再按一次跳 → 呼叫飛行坐騎
{const _j=n12Jump;n12Jump=function(){if((typeof N12!="undefined")&&N12.air&&N12.jy>1.1&&!G.ow.m){fallCatch("btn");return}return _j.apply(this,arguments)}}
// 每幀：偵測走下斷崖
function fallStep(){if(S!="world"||typeof OW=="undefined"||!(typeof N12!="undefined")||!N12.R){FALL.g0=null;return}
 if(G.ow.m||SXR&&SXR.on||(window.EX&&EX.gl)){FALL.g0=null;return}
 const g=o3G(OW.px,OW.py);
 if(FALL.g0!=null&&!N12.cl){const dg=FALL.g0-g;if(dg>1.4){if(!N12.air){N12.air=1;N12.jy=dg;N12.jv=0;N12.js=0;FALL.t=performance.now();FALL.h0=dg}else{N12.jy+=dg;FALL.h0=Math.max(FALL.h0,N12.jy);if(!FALL.t)FALL.t=performance.now()}}}
 if(N12.air&&FALL.t&&FALL.h0>3&&performance.now()-FALL.t>380&&N12.jy>1.2){FALL.t=0;fallCatch("fall")}
 if(!N12.air)FALL.t=0;
 FALL.g0=g}
{const _w=w3Frame;w3Frame=function(tm){try{fallStep()}catch(e){}return _w.apply(this,arguments)}}
// 教學／提示文字：把「滑翔」換成「飛行坐騎」
setInterval(()=>{try{const b=document.getElementById("exGl");if(b)b.style.display="none"}catch(e){}},1000);
