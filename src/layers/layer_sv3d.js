// ===== v184 橫向對戰改用可動的 3D 模型 =====
// 在 .svS 舞台上方放一張透明 three.js 畫布 #sv3cv；我方／敵方各用自己的剪裁區（剛好是原本兩張圖 .spr 的位置），
// 模型（d3Model＋d3Fit，與魔王對決同一套）在裡面待機（動作片段或程序化骨架）、出招時播動作庫（mvPlay，打法同 vxSvPlay）、
// 受擊後仰、倒下沉下去。模型載好之前／沒有模型的寶可夢仍顯示原本的圖。
const SV3={R:null,cv:null,A:{},raf:0,lt:0};
function sv3Init(){if(SV3.R||SV3.bad)return;if(typeof THREE=="undefined"||typeof d3Model!="function"){try{d3Lib().then(()=>{},()=>{SV3.bad=1})}catch(e){SV3.bad=1}return}
 const R=new THREE.WebGLRenderer({alpha:true,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=THREE.sRGBEncoding;R.setClearColor(0,0);R.autoClear=false;
 const cv=R.domElement;cv.id="sv3cv";cv.style.cssText="position:fixed;pointer-events:none;z-index:45;display:none";document.body.appendChild(cv);SV3.R=R;SV3.cv=cv}
function sv3Scene(){const sc=new THREE.Scene();const hl=new THREE.HemisphereLight(0xf0f4ff,0x5a5040,.95);sc.add(hl);const dl=new THREE.DirectionalLight(0xfff2dc,.95);dl.position.set(-2,4,3);sc.add(dl);sc.add(new THREE.AmbientLight(0xffffff,.18));return sc}
function sv3Act(side,m){let A=SV3.A[side];const id=m.id,s=!!m.s;if(A&&A.id==id&&A.s==s)return A;if(A&&A.sc)A.sc.remove(A.root);if(typeof d3HasM=="function"&&!d3HasM(id)){SV3.A[side]=null;return null}
 A=SV3.A[side]={id,s,h:1.6,root:new THREE.Group(),mats:[],yaw:0,o:{},ok:0,sc:sv3Scene(),cam:new THREE.PerspectiveCamera(26,1,.05,100),hp:null};A.sc.add(A.root);
 d3Model(id,s).then(g=>{if(SV3.A[side]!==A)return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);q.traverse(n=>{if(n.isMesh){n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);A.H=d3Fit(A,q,g.animations,1.6);A.ok=1;A.t0=performance.now()}).catch(()=>{A.bad=1});return A}
function sv3Loop(){SV3.raf=0;const st=document.querySelector(".svS");if(!st||typeof B=="undefined"||!B||!B.foes||S=="world"){if(SV3.cv)SV3.cv.style.display="none";for(const k in SV3.A){const A=SV3.A[k];if(A&&A.sc)A.sc.remove(A.root)}SV3.A={};return}
 SV3.raf=requestAnimationFrame(sv3Loop);sv3Init();if(!SV3.R)return;const now=performance.now(),dt=Math.min(.05,(now-(SV3.lt||now))/1000);SV3.lt=now;
 const r=st.getBoundingClientRect(),cv=SV3.cv,R=SV3.R;cv.style.display="block";cv.style.left=r.left+"px";cv.style.top=r.top+"px";cv.style.width=r.width+"px";cv.style.height=r.height+"px";if(SV3.w!=r.width||SV3.h!=r.height){SV3.w=r.width;SV3.h=r.height;R.setSize(r.width,r.height,false)}
 R.setScissorTest(false);R.clear();R.setScissorTest(true);let any=0;
 const sides=[["me",G.mons[B.act],'.spr[style*="left:"]',1],["foe",B.foes[B.fi],'.spr[style*="right:"]',0]];
 for(const[side,m,sel,mine]of sides){const el=st.querySelector(sel);if(!m||!el)continue;const A=sv3Act(side,m);if(!A||!A.ok){el.classList.remove("s3");continue}el.classList.add("s3");any=1;
  const e0=el.getBoundingClientRect(),mx=e0.width*.22,my=e0.height*.15,x=e0.left-r.left-mx,y=e0.top-r.top-my,w=e0.width+2*mx,h=e0.height+2*my;
  // 受擊／倒下／出招（看 2D 元素的 class，和原本的 2D 演出同步）
  const hurt=el.classList.contains("hurt")||el.classList.contains("crit"),faint=el.classList.contains("faint")||(m.hp<=0);if(hurt&&!A.hw)mvPlay(A,"recoil",{sc:1,d:.35});A.hw=hurt;
  A.fade=faint?Math.min(1,(A.fade||0)+dt*1.6):0;
  const H=A.H||1.6,cam=A.cam;cam.aspect=w/h;cam.fov=26;cam.updateProjectionMatrix();const dist=(H*.62*(mine?2.1:1.3))/Math.tan(13*Math.PI/180);
  A.root.rotation.y=mine?Math.PI-.45:-.62;A.root.position.y=-(A.fade||0)*H*.8;A.root.scale.setScalar(1-(A.fade||0)*.25);
  cam.position.set(0,H*.62,dist);cam.lookAt(0,H*.46,0);
  try{if(A.mix&&A.cur)A.mix.update(dt);else if(A.rig&&typeof rgStep=="function")rgStep(A.rig,dt,{mv:0,atk:A.mv&&/dash|bite|swipe|spin|leap|stomp|uppercut/.test(A.mv.k)?1:0});mvApply(A,dt)}catch(x){}
  R.setViewport(x,r.height-y-h,w,h);R.setScissor(x,r.height-y-h,w,h);R.render(A.sc,cam)}
 st.classList.toggle("s3",!!any)}
(function(){const s=document.createElement("style");s.textContent=".svS .spr.s3 .im>img,.svS .spr.s3 .im>canvas{opacity:0!important}";document.head.appendChild(s)})();
// 啟動：每次 battle() 重畫後
{const _b=battle;battle=function(){const r=_b.apply(this,arguments);try{if(!SV3.raf&&document.querySelector(".svS"))SV3.raf=requestAnimationFrame(sv3Loop)}catch(e){}return r}}
// 出招動作：與 2D 的 mvSv 同一個打法表
{const _p=vxSvPlay;vxSvPlay=function(mv,mine){try{const A=SV3.A[mine?"me":"foe"];if(A&&A.ok&&mv&&mv[0])mvPlay(A,MV_ARCH[vxArch(mv[0],mv[1]||0)]||"cast",{pri:1,sc:.9})}catch(e){}return _p.apply(this,arguments)}}
