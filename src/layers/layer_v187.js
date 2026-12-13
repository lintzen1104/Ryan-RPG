// ===== v187 修正：打完對戰畫面變黑（WebGL 環境遺失）、騎乘時角色變回舊版 =====
// 黑畫面原因：每場魔王對決／3D 競技場／3D 檢視都 new 一個 WebGLRenderer，結束時只 dispose()，GPU 環境（context）沒有真的釋放；
// 手機瀏覽器同時可用的環境數量很少，累積幾場後最舊的「大世界」環境會被系統收回 → 回到地圖整片黑。
// 修正：①結束時 forceContextLoss() 立刻釋放；②大世界／橫向對戰畫布監看 context lost，遺失就換新 renderer（場景、模型沿用，資源自動重新上傳）。
function glFree(R){try{R&&R.dispose()}catch(e){}try{R&&R.forceContextLoss()}catch(e){}}
{const _k=d3Kill;d3Kill=function(){const R=typeof D3!="undefined"&&D3&&D3.R;const r=_k.apply(this,arguments);if(R)glFree(R);return r}}
{const _k=atKill;atKill=function(){const R=typeof AT!="undefined"&&AT&&AT.R;const r=_k.apply(this,arguments);if(R)glFree(R);return r}}
function w3Renew(){try{const o=W3.R,old=W3.cv;if(!o||!old)return;const R=new THREE.WebGLRenderer({antialias:!W3LO,powerPreference:"high-performance"});
 R.setPixelRatio(Math.min(devicePixelRatio||1,W3Q.dpr));R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=o.toneMapping;R.toneMappingExposure=o.toneMappingExposure;R._hq=1;
 const cv=R.domElement;cv.id="w3cv";cv.style.cssText=old.style.cssText;if(old.parentNode)old.parentNode.replaceChild(cv,old);W3.R=R;W3.cv=cv;W3.w=0;W3.h=0;W3.lastC="";
 glw(cv);try{o.dispose()}catch(e){}console.warn("w3: renderer renewed")}catch(e){console.error("w3Renew",e);W3.on=0}}
function glw(cv){if(!cv||cv._glw)return;cv._glw=1;cv.addEventListener("webglcontextlost",e=>{e.preventDefault();cv._lost=performance.now()});cv.addEventListener("webglcontextrestored",()=>{cv._lost=0})}
setInterval(()=>{try{if(window.W3&&W3.R&&W3.cv){glw(W3.cv);const L=W3.R.getContext().isContextLost();if(L&&(!W3.cv._lost||performance.now()-W3.cv._lost>700))w3Renew()}
 if(typeof SV3!="undefined"&&SV3.R&&SV3.R.getContext().isContextLost()){const c=SV3.cv;SV3.R=null;if(c)c.remove();SV3.cv=null}}catch(e){}},600);
// ---- 騎乘：永遠用新角色（3D），不再退回舊版 2D 騎乘圖 ----
{const _p=o3Player;o3Player=function(c,t){try{if(window.W3&&W3.on&&typeof heroSel=="function"&&heroSel()&&!(typeof akOn=="function"&&akOn()))return}catch(e){}return _p.apply(this,arguments)}}
// 坐騎模型還沒載好或沒有 3D 模型時：坐騎用 3D 渲染圖立牌暫代，主角照樣坐上去
const MFB={m:null,id:0};
function mfbStep(){const rd=G.ow.m||0;if(!(rd&&heroSel()&&!W3O.mountOk)){if(MFB.m)MFB.m.visible=false;return null}
 const mt=MT.find(x=>x[0]==G.ow.ma);if(!mt){if(MFB.m)MFB.m.visible=false;return null}
 if(!MFB.m){const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);MFB.m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({transparent:true,alphaTest:.3,side:THREE.DoubleSide}));W3.sc.add(MFB.m)}
 if(MFB.id!==mt[0]){const im=owIm(mt[0],0,0);if(im&&im.complete&&im.naturalWidth){const t=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;MFB.m.material.map=t;MFB.m.material.needsUpdate=true;MFB.id=mt[0];MFB.ar=im.naturalWidth/im.naturalHeight}else return null}
 const H=rd==2?2:1.7,lift=rd==2?1.5+(O3.alt||0):0,px=OW.px,py=OW.py,gy=o3G(px,py),c=W3.cam.position;MFB.m.scale.set(H*(MFB.ar||1),H,1);MFB.m.position.set(px,gy+lift,py);MFB.m.rotation.set(0,Math.atan2(c.x-px,c.z-py),0);MFB.m.visible=true;return gy+lift+H*.62}
{const _s=h3Step;h3Step=function(tm){const r=_s.apply(this,arguments);try{const seat=mfbStep();const R=H3.R;if(seat!=null&&R&&String(G.ow.hr)==R.k.split("_")[0]){R.g.visible=true;const Hh=1.75*.92;R.g.position.set(OW.px,seat-.44*Hh+.05,OW.py);R.g.scale.setScalar(Hh);R.g.rotation.set(0,Math.atan2(O3.fx||0,O3.fy||1),0);if(R.cur!="ride")h3Play(R,"ride",.15);R.mx.update(1/60)}}catch(e){}return r}}
