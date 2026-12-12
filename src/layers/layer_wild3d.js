// ===== v182 大世界野生寶可夢改用 3D 模型（與魔王對決／競技場同一套：d3Model＋d3Fit＋程序化骨架＋動作庫）＋丟球姿勢與特效 =====
// 真 3D 開著時，玩家周圍 40 格內的野生寶可夢用 GLB 模型（最多 16 隻同時載入，其餘維持 2D 立牌），
// 走路／待機／警戒衝過來／受擊的動作都交給 atPose（與 3D 競技場一致：動作片段或程序化骨架、走路擺動、攻擊前撲）。
// 2D 只畫名牌（Lv、色違、警戒 ❗）。模型身高：一般 1.15、傳說 1.7、擬王種 ×5（與 2D 立牌一致）。
const WD={m:new Map(),n:0,lt:0};
function wdActor(w){let A=WD.m.get(w);if(A)return A;if(WD.n>=16||!W3.sc||typeof d3Model!="function")return null;const f=w.f,lg=LG.includes(f.id),h=(lg?1.7:1.15)*(w.king?5:1)*1.1;
 if(typeof d3HasM=="function"&&!d3HasM(f.id))return null;A={id:f.id,h,root:new THREE.Group(),mats:[],yaw:0,fl:0,o:{},ok:0};W3.sc.add(A.root);WD.m.set(w,A);WD.n++;
 d3Model(f.id,!!f.s).then(g=>{if(WD.m.get(w)!==A)return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.receiveShadow=false;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);d3Fit(A,q,g.animations,h);A.ok=1}).catch(()=>{A.bad=1});return A}
function wdDrop(w){const A=WD.m.get(w);if(!A)return;A.root.parent&&A.root.parent.remove(A.root);WD.m.delete(w);WD.n--}
function wdStep(tm){if(!(window.W3&&W3.on&&W3.sc)){if(WD.m.size)for(const w of[...WD.m.keys()])wdDrop(w);return}const t=tm/1000,dt=Math.min(.05,t-(WD.lt||t));WD.lt=t;
 for(const w of[...WD.m.keys()])if(!OW.W.includes(w)||Math.hypot(w.x-OW.px,w.y-OW.py)>46||S!="world")wdDrop(w);
 const L=OW.W.filter(w=>Math.hypot(w.x-OW.px,w.y-OW.py)<40).sort((a,b)=>Math.hypot(a.x-OW.px,a.y-OW.py)-Math.hypot(b.x-OW.px,b.y-OW.py));
 for(const w of L){const A=wdActor(w);if(!A||!A.ok)continue;const gy=o3G(w.x,w.y),mv=Math.hypot(w.vx||0,w.vy||0)>.05;let tx=w.x+(w.vx||0),tz=w.y+(w.vy||0);if(w.al||!mv){tx=OW.px;tz=OW.py}
  const st={hf:w.hf>0,atk:0};try{atPose(A,w.x,gy,w.y,tx,tz,dt,t,st)}catch(e){A.root.position.set(w.x,gy,w.y)}
  const fl=!!w.f.s||LG.includes(w.f.id);if(fl!=A.gl){A.gl=fl;for(const m of A.mats)if(m.emissive)m.emissive.setRGB(fl?.12:0,fl?.1:0,fl?.04:0)}}}
{const _w=w3Frame;w3Frame=function(tm){try{wdStep(tm)}catch(e){}return _w.apply(this,arguments)}}
// 2D：已有 3D 模型的野生寶可夢只畫名牌
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){if(k==6&&window.W3&&W3.on){const A=WD.m.get(a);if(A&&A.ok){try{const w=a,f=w.f,o={};o3P(w.x,o3G(w.x,w.y)+A.h+.35,w.y,o);if(o.z>0){c.font="bold "+Math.max(8,.3*o.k)+"px sans-serif";c.textAlign="center";c.lineWidth=2.5;c.strokeStyle="#000";const tx="Lv"+f.L+(f.s?"✨":"")+(w.al?" ❗":"");c.strokeText(tx,o.x,o.y);c.fillStyle=w.al?"#ff6a5a":f.s?"#ffe27a":"#fff";c.fillText(tx,o.x,o.y)}}catch(e){}return}}return _o.apply(this,arguments)}}
// ---- 丟球：主角投擲姿勢＋球的拖尾＋命中特效 ----
const TH={t:0};
{const _l=o3Launch;o3Launch=function(sx,sy){const had=!!O3.ball;const r=_l.apply(this,arguments);try{if(!had&&O3.ball){TH.t=performance.now();const b=O3.ball,E=typeof exE=="function"?exE():null;
  if(E){const g=()=>O3.ball===b&&b.pos?[b.pos[0],b.pos[2],b.pos[1]-o3G(b.pos[0],b.pos[2])]:null;vxTrail(E,g,1.2,{c:"#ffffff",e:"#ff5a5a",w:.35,a:.85});vxS(E,{p:"spark",c:"#fff2c0",g:[OW.px,OW.py,1.4],sz:1.2,L:.25})}}}catch(e){}return r}}
{const _e=o3BallEnd;o3BallEnd=function(b){try{const E=typeof exE=="function"?exE():null,w=b.w;if(E&&w){const P=[w.x,w.y,.8];if(b.ok){vxImpact(E,17,P,1.3,1,{sig:0});vxPuff(E,17,[w.x,w.y,.4],1.2,{n:7});vxRays(E,P,{n:14,c:"#ffe27a",r1:2.6})}else{vxImpact(E,0,P,1,0,{sig:0});vxS(E,{p:"smoke",c:"#d8d0c0",n:1,g:P,sz:1.4,L:.6,a:.5,gr:[.5,1.3]})}}}catch(e){}return _e.apply(this,arguments)}}
// 投擲姿勢：0–0.45 秒，向後蓄力→往前甩（套在 heroDraw 的畫布變換上）
{const _h=heroDraw;heroDraw=function(c,t){const k=(performance.now()-TH.t)/450;if(k<0||k>1)return _h.apply(this,arguments);const a=k<.35?-k/.35*.22:-.22+(k-.35)/.65*.5*(1-Math.max(0,(k-.7)/.3)),s=1+Math.sin(Math.PI*k)*.06,o={};o3P(OW.px,o3G(OW.px,OW.py),OW.py,o);
 c.save();if(o.z>0){c.translate(o.x,o.y);c.rotate(a*(HV.fl?-1:1));c.scale(s,1/s);c.translate(-o.x,-o.y)}const r=_h.apply(this,arguments);c.restore();return r}}
// ---- 訓練家 NPC：像素小人換成插畫全身圖（造型系統的 bf_ 立繪，依 NPC id 固定挑一張；身高 1.7）----
const NPCI={L:null,C:{}};
function npcArt(e){if(!NPCI.L)NPCI.L=Object.keys(OWIMG).filter(k=>k.startsWith("bf_")&&typeof OWIMG[k]=="string");if(!NPCI.L.length)return null;const k=NPCI.L[Math.abs((e.id|0)*2654435761>>>0)%NPCI.L.length];let im=NPCI.C[k];if(!im){im=NPCI.C[k]=new Image();im.src=OWIMG[k]}return im.complete&&im.naturalWidth?im:null}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){if(k==5&&!a.rare){try{const e=a,im=npcArt(e);if(im){const gy=o3G(e.x,e.y),q={};o3Shadow(c,e.x,e.y,.42,.3);o3P(e.x,gy,e.y,q);if(q.z>0){const mv=e.st==2,h=1.7*q.k*(1+(mv?Math.abs(Math.sin(t*9))*.02:Math.sin(t*2+e.x)*.01)),w=h*im.naturalWidth/im.naturalHeight,fl=mv?(OW.px<e.x):(e.dir==3);c.imageSmoothingEnabled=true;c.save();c.translate(q.x,q.y-(mv?Math.abs(Math.sin(t*9))*.05*q.k:0));if(fl)c.scale(-1,1);c.drawImage(im,-w/2,-h,w,h);c.restore();
 if(e.st==1){const o={};o3P(e.x,gy+1.95,e.y,o);if(o.z>0){c.font=Math.max(10,.7*o.k)+"px serif";c.textAlign="center";c.fillText("❗",o.x,o.y)}}}return}}catch(x){}}return _o.apply(this,arguments)}}
