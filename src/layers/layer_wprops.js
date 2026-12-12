// ===== 大世界：Blender 算繪的樹木／仙人掌／岩石／草叢立牌（wp/*.webp，src/tools/world/props.py） =====
// 取代 o3Tree 的平塗圓形樹冠；霧氣與夜晚用預先染色的快取版本，風吹用斜切變形。圖還沒載入前沿用原本的畫法。
const WP_B=location.pathname.replace(/[^/]*$/,"")+"wp/",WP_M={flower0:[1.4,1,.2],flower1:[1.4,1,.2],mush0:[1.4,1,.2],stump0:[1.4,1,.2],log0:[2.2,1.1,.25],pillar0:[1.6,3.2,.25],lantern0:[1,1.8,.2],tree0:[3.6,4.6,.3],tree1:[3.6,4.6,.3],tree2:[3.6,4.6,.3],pine0:[3,5,.3],pine1:[3,5,.3],snow0:[3,5,.3],snow1:[3,5,.3],autumn0:[3.6,4.6,.3],autumn1:[3.6,4.6,.3],sakura0:[3.6,4.6,.3],sakura1:[3.6,4.6,.3],swamp0:[3.6,4.6,.3],crystal0:[3.6,4.6,.3],volc0:[3.6,4.6,.3],cactus0:[2.4,3.2,.25],cactus1:[2.4,3.2,.25],rock0:[1.6,1.4,.2],rock1:[1.6,1.4,.2],bush0:[1.6,1.3,.2],bush1:[1.6,1.3,.2]},WP_I={},WP_T={};
function wpImg(n){let i=WP_I[n];if(!i){i=WP_I[n]=new Image();i.src=WP_B+n+".webp"}return i.complete&&i.naturalWidth?i:null}
// 染色快取：霧 4 階 × 夜 3 階
function wpTint(n,fq,nq,fog){const k=n+"|"+fq+"|"+nq;let c=WP_T[k];if(c)return c;const im=wpImg(n);if(!im)return null;if(!fq&&!nq)return im;c=document.createElement("canvas");c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext("2d");x.drawImage(im,0,0);x.globalCompositeOperation="source-atop";
 if(nq){x.fillStyle=`rgba(10,16,40,${nq*.24})`;x.fillRect(0,0,c.width,c.height)}if(fq){x.fillStyle=`rgba(${fog[0]|0},${fog[1]|0},${fog[2]|0},${fq*.22})`;x.fillRect(0,0,c.width,c.height)}WP_T[k]=c;return c}
function wpName(kind,h1){if(kind=="snow")return"snow"+(h1>.5?1:0);if(kind=="cactus")return"cactus"+(h1>.5?1:0);if(kind=="autumn")return"autumn"+(h1>.5?1:0);if(kind=="sakura")return"sakura"+(h1>.5?1:0);if(kind=="swamp")return"swamp0";if(kind=="crystal")return"crystal0";if(kind=="volc")return"volc0";
 return h1>.55?"pine"+(h1>.78?1:0):"tree"+Math.floor(h1/.1834)%3}
function wpDraw(c,n,x,z,sc,t,night,fog,sway){const o={},gy=o3G(x,z);o3P(x,gy,z,o);if(o.z<0)return 0;const M=WP_M[n],dd=o3Fd(o.z),fq=Math.min(3,Math.round(dd*dd*3)),nq=Math.min(2,Math.round(night*2.4)),im=wpTint(n,fq,nq,fog);if(!im)return 0;
 const k=o.k*sc,w=M[0]*k,h=M[1]*k,sw=sway?Math.sin(t*1.3+x*.7+z*.3)*.05:0;c.save();c.translate(o.x,o.y+M[2]*k);c.transform(1,0,-sw,1,0,0);c.drawImage(im,-w/2,-h,w,h);c.restore();return 1}
{const _t=o3Tree;o3Tree=function(c,x,z,t,night,fog,sc,kind,h1){const n=wpName(kind,h1);if(!wpImg(n))return _t.apply(this,arguments);const o={};o3P(x,o3G(x,z),z,o);if(o.z<0)return;
  o3Shadow(c,x+.15,z+.1,.75*sc,.3);const near=o.z<O3.pz-.8&&Math.abs(o.x-O3.psx)<.9*sc*o.k+30&&o.y>O3.psy-30;if(near)c.globalAlpha=.32;
  wpDraw(c,n,x,z,sc*(kind=="cactus"?.9:.82),t,night,fog,kind!="cactus"&&kind!="crystal");c.globalAlpha=1}}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){try{
  if(k==12){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,44),x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6,n="rock"+(h1>.5?1:0);if(wpImg(n)){o3Shadow(c,x,z,.45*(.5+h1),.22);if(wpDraw(c,n,x,z,.45+h1*.7,t,night,sky.fog,0))return}}
  else if(k==2){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,41);if(h1<.06&&OW.T[ty*OWN+tx]==0){const n="bush"+(owh(tx,ty,45)>.5?1:0);if(wpImg(n)){const x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6;o3Shadow(c,x,z,.4,.2);if(wpDraw(c,n,x,z,.62,t,night,sky.fog,1))return}}}}catch(e){}
  return _o.apply(this,arguments)}}
// 預先載入
setTimeout(()=>{for(const n in WP_M)wpImg(n)},1500);
