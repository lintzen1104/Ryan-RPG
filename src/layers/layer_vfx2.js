// ===== v177 彩色特效層：Painted Spells／Craftpix 斬擊／VFX Free Pack／SovDigital／Ashen Wilds 素材（vfx/fx2.webp，RGBA，已加泛光）=====
// 接在 layer_vfxq 後。素材依屬性做「色相旋轉」變成 18 屬性色（per-pixel，不用 ctx.filter：iOS 不支援），並疊在原本的 Blender 零件與粒子之上。
// 另有 招式名大字卡（slide-in 斜字＋速度線）與 全螢幕放射速度線，供 3D 競技場與橫向對戰使用（魔王對決本來就有 duSplash）。
const VXB2={ok:0,img:null};
(function(){try{for(const k in VXB)VXA[k]=Object.assign({rgba:1,im:2},VXB[k]);const i=new Image();i.onload=()=>{VXB2.ok=1};VXB2.src="vfx/fx2.webp";VXB2.img=i}catch(e){}})();
function vxHue(col){const[r,g,b]=vxRGB(col).map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return[0,0];let h=mx==r?((g-b)/d)%6:mx==g?(b-r)/d+2:(r-g)/d+4;return[(h*60+360)%360,d/Math.max(mx,.001)]}
{const _t=vxTint;
 vxTint=function(p,col,mode){const a=VXA[p];if(!a||!a.rgba)return _t.apply(this,arguments);
  const k=p+col+(mode||"");if(VX.C[k])return VX.C[k];if(!VXB2.ok)return null;
  const rows=Math.ceil(a.n/a.c),w=a.c*a.w,h=rows*a.h,cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");x.drawImage(VXB2.img,a.x,a.y,w,h,0,0,w,h);
  try{const[th,ts]=vxHue(col);if(col!="raw"&&a.hu>=0&&ts>.25){const rot=(th-a.hu)*Math.PI/180,c=Math.cos(rot),s=Math.sin(rot),
    m=[.299+.701*c+.168*s,.587-.587*c+.330*s,.114-.114*c-.497*s,.299-.299*c-.328*s,.587+.413*c+.035*s,.114-.114*c+.292*s,.299-.3*c+1.25*s,.587-.588*c-1.05*s,.114+.886*c-.203*s];
    const d=x.getImageData(0,0,w,h),D=d.data;for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const r=D[i],g=D[i+1],b=D[i+2];D[i]=Math.max(0,Math.min(255,r*m[0]+g*m[1]+b*m[2]));D[i+1]=Math.max(0,Math.min(255,r*m[3]+g*m[4]+b*m[5]));D[i+2]=Math.max(0,Math.min(255,r*m[6]+g*m[7]+b*m[8]))}x.putImageData(d,0,0)}}catch(e){}
  const o={cv,w,h,a};VX.C[k]=o;return o}}
// 彩色零件：t 屬性、G 位置、sz 高度公尺
// 手繪／卡通素材本身有正確的 alpha，用一般混合保留原色（加法混合在亮場景會整片洗白）；光環／速度線類才用加法
const VXADD={vf_hyper:1,vf_eshield:1,vf_wheel:1,vf_elden:1,vf_vortex:1,vf_charged:1};
function vxB(E,p,t,G,sz,o){const a=VXA[p];if(!a||!VXB2.ok||!E)return null;o=o||{};const al=(E.ad&&E.ad.al)||1,add=VXADD[p]&&!o.n;
 return vxS(E,Object.assign({p,c:vxC(t)[0],g:G,sz,L:a.n/28},o,{n:add?0:1,a:Math.min(1.6,(o.a==null?1:o.a)*(add?.85:1/al))}))}
const VXIM={0:"vf_smallhit",1:"vf_explosion",2:"vf_explosion",3:"pt_verdant",4:"vf_charged",5:"pt_frost_hit",6:"vf_bighit",7:"sv_shadow",8:"vf_explosion2",9:"vf_impact",10:"aw_magic",11:"vf_smallhit",12:"vf_explosion2",13:"sv_shadow",14:"vf_explosion2",15:"sv_shadow",16:"pt_gild_hit",17:"aw_holy"};
const VXSL={0:"cr_double_wind",1:"cr_fire",2:"cr_water",3:"cr_double_wind",4:"cr_lightning",5:"cr_water",6:"cr_ultimate",7:"cr_poisonous",8:"cr_ultimate",9:"cr_double_wind",10:"cr_poisonous",11:"cr_double_wind",12:"cr_ultimate",13:"cr_poisonous",14:"cr_ultimate",15:"cr_poisonous",16:"cr_ultimate",17:"cr_double_wind"};
{const _i=vxImpact;vxImpact=function(E,t,G,R,big,o){const r=_i.apply(this,arguments);try{R=(R||1.2)*((o&&o.pw)||1);const h=G[2]!=null?G[2]:1,p=VXIM[t]||"vf_smallhit",hit=big||t==5||t==16||t==3;
  vxB(E,p,t,[G[0],G[1],h],R*(big?3:2.3)*(t==5||t==16?1.1:1),{b:0,fo:.25});
  if(big){vxB(E,"vf_bighit",t,[G[0],G[1],h],R*3.2,{a:.75});vxB(E,"vf_impact",t,[G[0],G[1],h],R*2,{L:.35})}
  else if(hit)vxB(E,"vf_smallhit",t,[G[0],G[1],h],R*1.6,{a:.7})}catch(e){}return r}}
{const _s=vxSlash;vxSlash=function(E,t,C,a,R,claw){const r=_s.apply(this,arguments);try{vxB(E,claw?"cr_ultimate":VXSL[t]||"cr_ultimate",t,C,R*(claw?3.4:2.9),{rot:a,L:.42,fo:.35})}catch(e){}return r}}
{const _c=vxCast;vxCast=function(E,t,G,R){const r=_c.apply(this,arguments);try{R=R||1.2;vxB(E,"vf_elden",t,[G[0],G[1],0],R*3,{gnd:1,L:.85,spin:1.2,fi:.1,a:.9});if(t==3||t==17)vxB(E,"pt_verdant",t,[G[0],G[1],0],R*2.6,{b:1,L:1,a:.8});if(t==4||t==9)vxB(E,"vf_eshield",t,[G[0],G[1],.8],R*1.8,{L:.7})}catch(e){}return r}}
{const _u=vxUlt;vxUlt=function(E,t,G,R){const r=_u.apply(this,arguments);try{R=R||3;vxB(E,"vf_vortex",t,[G[0],G[1],0],R*3.2,{gnd:1,L:1.1,spin:-2,fi:.15,a:.9});vxB(E,"vf_wheel",t,[G[0],G[1],0],R*4,{gnd:1,L:1.2,spin:1.4,a:.8});vxB(E,"vf_hyper",t,[G[0],G[1],2],R*3.4,{L:.9,a:.7});
  vxAt(E,.5,()=>{vxB(E,VXIM[t]||"vf_explosion",t,[G[0],G[1],1.4],R*3.2,{});vxB(E,"vf_bighit",t,[G[0],G[1],1.4],R*3.8,{a:.9})})}catch(e){}return r}}
// ---- 大字卡＋放射速度線（DOM）----
(function(){const st=document.createElement("style");st.textContent=`
#vxBn{position:fixed;left:0;right:0;top:19%;z-index:9000;pointer-events:none;display:none;overflow:hidden;height:92px}
#vxBn .bd{position:absolute;left:-10%;right:-10%;top:20px;height:52px;background:linear-gradient(90deg,transparent,rgba(8,6,14,.78) 20%,rgba(8,6,14,.78) 80%,transparent);transform:skewX(-14deg);border-top:2px solid var(--bk);border-bottom:2px solid var(--bk);box-shadow:0 0 18px var(--bc)}
#vxBn .tx{position:absolute;left:0;right:0;top:8px;text-align:center;font:italic 900 40px/76px Cinzel,'Noto Serif TC',serif;letter-spacing:.08em;color:#fff;-webkit-text-stroke:1px var(--bk,#5a2aff);text-shadow:0 0 14px var(--bk,#8a5aff),0 0 30px var(--bk,#8a5aff),3px 3px 0 rgba(0,0,0,.55);transform:skewX(-10deg);white-space:nowrap}
#vxBn.on{display:block;animation:vxBn 1.05s cubic-bezier(.2,.8,.2,1) both}
@keyframes vxBn{0%{opacity:0;transform:translateX(-60%)}14%{opacity:1;transform:translateX(0)}78%{opacity:1;transform:translateX(2%)}100%{opacity:0;transform:translateX(22%)}}
#vxSp{position:fixed;inset:0;z-index:8990;pointer-events:none;display:none;background:repeating-conic-gradient(from 0deg at 50% 52%,rgba(255,255,255,.0) 0 3deg,rgba(255,255,255,.55) 3.4deg 3.9deg,rgba(255,255,255,0) 4.3deg 9deg);-webkit-mask:radial-gradient(circle at 50% 52%,transparent 20%,#000 75%);mask:radial-gradient(circle at 50% 52%,transparent 20%,#000 75%)}
#vxSp.on{display:block;animation:vxSp .38s ease-out both}
@keyframes vxSp{0%{opacity:0;transform:scale(1.35)}20%{opacity:.9}100%{opacity:0;transform:scale(1)}}`;document.head.appendChild(st)})();
function vxBanner(name,t,big){try{let b=document.getElementById("vxBn");if(!b){b=document.createElement("div");b.id="vxBn";b.innerHTML='<div class="bd"></div><div class="tx"></div>';document.body.appendChild(b)}
 const[c,c2]=vxC(t||0);b.style.setProperty("--bc",c+"99");b.style.setProperty("--bk",c);b.querySelector(".tx").textContent=String(name||"").toUpperCase();b.classList.remove("on");void b.offsetWidth;b.classList.add("on");
 clearTimeout(vxBanner.t);vxBanner.t=setTimeout(()=>b.classList.remove("on"),1100);if(big)vxLines()}catch(e){}}
function vxLines(){try{let s=document.getElementById("vxSp");if(!s){s=document.createElement("div");s.id="vxSp";document.body.appendChild(s)}s.classList.remove("on");void s.offsetWidth;s.classList.add("on");clearTimeout(vxLines.t);vxLines.t=setTimeout(()=>s.classList.remove("on"),420)}catch(e){}}
// 競技場：技能出手時顯示招式名（同一招 1.5 秒內不重播）
{const _f=vxA3Fire;vxA3Fire=function(s,t){try{const k=s&&s.n;if(k&&(vxA3Fire.l!==k||Date.now()-vxA3Fire.d>1500)){vxA3Fire.l=k;vxA3Fire.d=Date.now();vxBanner(k,s.ty,s.lv>=3)}}catch(e){}return _f.apply(this,arguments)}}
// 橫向對戰：我方／敵方出招
{const _p=vxSvPlay;vxSvPlay=function(mv,mine){try{if(mv&&mv[0]){vxBanner(mv[0],mv[1]||0,(mv[2]||0)>=100)}}catch(e){}return _p.apply(this,arguments)}}
