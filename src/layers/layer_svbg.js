// ===== 橫向對戰：像素風場景（低解析 canvas 畫好後放大，生態區各一套，含戰鬥台座） =====
const SVBG={};
function svBgUrl(bio,night){const key=bio+"_"+(night?1:0);if(SVBG[key])return SVBG[key];const W=240,H=172,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.imageSmoothingEnabled=false;
 let sd=bio*977+13;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const P=[ // sky0,sky1,far,mid,ground0,ground1,ground2,accent,kind
  ["#79c6ff","#d8f2ff","#9fc7a0","#5fa04a","#7cc65a","#5aa844","#3f8a36","#e9f7c0","grass"],
  ["#f2a868","#ffe1b0","#c68a5a","#a8582e","#c98a46","#a86a30","#7a4a20","#ffcf6a","autumn"],
  ["#ffcf7a","#fff3c8","#e8c48a","#d6a860","#f0d898","#e2c27a","#c8a258","#fff4c8","desert"],
  ["#a9cdf0","#f2f8ff","#d8e6f4","#b8cce0","#f6faff","#e2ecf6","#c4d4e6","#ffffff","snow"],
  ["#2a1018","#a83a22","#4a2a28","#3a2020","#5a4440","#463432","#2e2220","#ff7a2a","volcano"],
  ["#5e7a62","#b6c8a8","#5a7a52","#43603e","#5e7c46","#4a6838","#33502a","#a8c870","swamp"],
  ["#ffb8d4","#fff0f6","#e8a8c8","#a8d890","#9ad888","#7cc670","#5aa858","#ffd0e4","sakura"],
  ["#3a4ea8","#a8c0ff","#6a7ec8","#4a5aa0","#9ab8e0","#7a98c8","#5a78a8","#c8f0ff","crystal"]][bio]||null;if(!P)return svBgUrl(0,night);
 const p=P;const [s0,s1,far,mid,g0,g1,g2,ac,kind]=p;
 // 天空：分段色帶（像素感）
 const lerp=(a,b,t)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const r=((A>>16)+(((B>>16)-(A>>16))*t))|0,g=(((A>>8)&255)+((((B>>8)&255)-((A>>8)&255))*t))|0,bl=((A&255)+(((B&255)-(A&255))*t))|0;return`rgb(${r},${g},${bl})`};
 const hz=Math.floor(H*.44);for(let i=0;i<8;i++){x.fillStyle=lerp(s0,s1,i/7);x.fillRect(0,Math.floor(hz*i/8),W,Math.ceil(hz/8)+1)}
 // 太陽／月亮與雲
 if(kind!="volcano"){x.fillStyle=night?"#f4f0d0":"#fffbe0";x.beginPath();x.arc(W*.78,22,9,0,6.283);x.fill();x.fillStyle=night?"rgba(244,240,208,.25)":"rgba(255,251,224,.35)";x.beginPath();x.arc(W*.78,22,14,0,6.283);x.fill()}
 for(let k=0;k<5;k++){const cx=R()*W,cy=8+R()*hz*.5,w=18+R()*26;x.fillStyle=kind=="volcano"?"rgba(60,30,30,.8)":"rgba(255,255,255,.92)";for(let j=0;j<4;j++){x.fillRect(Math.floor(cx+j*w/4-w/2),Math.floor(cy-(j==1||j==2?4:2)),Math.ceil(w/3),j==1||j==2?7:5)}x.fillStyle=kind=="volcano"?"rgba(30,10,10,.6)":"rgba(190,215,240,.9)";x.fillRect(Math.floor(cx-w/2),Math.floor(cy+3),Math.floor(w),2)}
 // 遠景山脈
 const ridge=(base,amp,col,step)=>{x.fillStyle=col;let y=base;for(let i=0;i<W;i+=step){y+= (R()-.5)*amp;y=Math.max(base-amp*2,Math.min(base+amp,y));x.fillRect(i,Math.floor(y),step,H)}};
 if(kind=="volcano"){x.fillStyle="#3a2224";x.beginPath();x.moveTo(W*.35,hz);x.lineTo(W*.52,hz-46);x.lineTo(W*.6,hz-46);x.lineTo(W*.8,hz);x.fill();x.fillStyle="#ff6a1a";x.fillRect(Math.floor(W*.52),hz-48,Math.floor(W*.08),3);for(let i=0;i<6;i++){x.fillStyle="#ff9a3a";x.fillRect(Math.floor(W*.53+R()*W*.06),Math.floor(hz-46+R()*30),2,4)}}
 ridge(hz-6,4,far,4);
 // 水平線：草原／花海／沼澤看得到湖；沙漠是沙丘；雪原冰面
 if(kind=="grass"||kind=="sakura"){x.fillStyle="#4fa8d8";x.fillRect(0,hz,W,10);for(let i=0;i<30;i++){x.fillStyle="#bfe6ff";x.fillRect(Math.floor(R()*W),hz+1+Math.floor(R()*8),3+Math.floor(R()*5),1)}}
 ridge(hz+8,3,mid,3);
 // 地面：三色帶＋顆粒
 const gy=hz+12;x.fillStyle=g0;x.fillRect(0,gy,W,H-gy);x.fillStyle=g1;for(let y=gy+18;y<H;y+=2)for(let i=0;i<W;i+=2)if(R()<.18+(y-gy)/H*.4)x.fillRect(i,y,2,1);
 x.fillStyle=g2;for(let i=0;i<260;i++)x.fillRect(Math.floor(R()*W),gy+4+Math.floor(R()*(H-gy-4)),1+Math.floor(R()*2),1);
 x.fillStyle=ac;for(let i=0;i<90;i++)x.fillRect(Math.floor(R()*W),gy+2+Math.floor(R()*(H-gy)),1,1);
 // 台座（敵方右上、我方左下）
 const pad=(cx,cy,rx,ry)=>{x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(cx,cy+2,rx,ry,0,0,6.283);x.fill();x.fillStyle=g2;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.fill();x.fillStyle=g1;x.beginPath();x.ellipse(cx,cy-1,rx-3,ry-2,0,0,6.283);x.fill();x.fillStyle="rgba(255,255,255,.18)";x.beginPath();x.ellipse(cx-rx*.2,cy-ry*.3,rx*.5,ry*.35,0,0,6.283);x.fill()};
 pad(W*.75,H*.53,40,9);pad(W*.27,H*.80,62,13);
 // 前景裝飾
 const tree=(tx,ty,s)=>{if(kind=="desert"){x.fillStyle="#3f8a3a";x.fillRect(tx,ty-22*s,6*s,22*s);x.fillRect(tx-6*s,ty-16*s,5*s,4*s);x.fillRect(tx-6*s,ty-22*s,4*s,8*s);x.fillRect(tx+7*s,ty-13*s,5*s,4*s);x.fillRect(tx+8*s,ty-19*s,4*s,8*s);x.fillStyle="#5fae4a";x.fillRect(tx+1*s,ty-21*s,2*s,20*s);return}
   if(kind=="crystal"){for(let k=0;k<3;k++){const h=(12+k*6)*s,w=4*s;x.fillStyle=k%2?"#8ae0ff":"#c8a8ff";x.beginPath();x.moveTo(tx+k*5*s,ty);x.lineTo(tx+k*5*s+w/2,ty-h);x.lineTo(tx+k*5*s+w,ty);x.fill();x.fillStyle="rgba(255,255,255,.6)";x.fillRect(tx+k*5*s+1,ty-h*.7,1,h*.5)}return}
   if(kind=="volcano"){x.fillStyle="#2a1e1c";x.fillRect(tx,ty-8*s,12*s,8*s);x.fillStyle="#4a3634";x.fillRect(tx+2*s,ty-10*s,7*s,3*s);x.fillStyle="#ff6a1a";x.fillRect(tx+3*s,ty-3*s,2*s,1*s);return}
   x.fillStyle="#5a3a22";x.fillRect(tx+3*s,ty-12*s,3*s,12*s);
   const leaf=kind=="autumn"?["#d8581e","#f09a3a"]:kind=="sakura"?["#f088b0","#ffc8dc"]:kind=="snow"?["#3a6a5a","#f4faff"]:kind=="swamp"?["#2f4f2a","#4a6e3a"]:["#2f7a36","#4fae4a"];
   if(kind=="snow"||kind=="grass"&&R()<.5){for(let k=0;k<4;k++){x.fillStyle=leaf[0];x.fillRect(tx+4.5*s-(8-k*2)*s,ty-12*s-k*6*s,(16-k*4)*s,6*s);x.fillStyle=leaf[1];x.fillRect(tx+4.5*s-(8-k*2)*s,ty-12*s-k*6*s,(16-k*4)*s,2*s)}}
   else{x.fillStyle=leaf[0];x.fillRect(tx-6*s,ty-24*s,21*s,13*s);x.fillRect(tx-3*s,ty-29*s,15*s,6*s);x.fillStyle=leaf[1];x.fillRect(tx-4*s,ty-27*s,8*s,4*s);x.fillRect(tx+5*s,ty-22*s,7*s,4*s)}};
 tree(4,hz+30,1.2);tree(W-26,hz+24,1);tree(W*.42,hz+14,.6);tree(W*.92,H*.82,1.4);
 // 草叢／花
 for(let i=0;i<26;i++){const gx=Math.floor(R()*W),gyy=gy+6+Math.floor(R()*(H-gy-8));x.fillStyle=g2;x.fillRect(gx,gyy-3,1,3);x.fillRect(gx+2,gyy-4,1,4);x.fillRect(gx+4,gyy-2,1,2);if(kind=="sakura"||kind=="grass"){x.fillStyle=["#fff","#ffd23c","#ff84b0"][i%3];x.fillRect(gx+2,gyy-5,1,1)}}
 if(kind=="snow")for(let i=0;i<60;i++){x.fillStyle="#fff";x.fillRect(Math.floor(R()*W),Math.floor(R()*H*.8),1,1)}
 if(night){x.fillStyle="rgba(10,20,60,.38)";x.fillRect(0,0,W,H)}
 return SVBG[key]=c.toDataURL()}
// 換掉 layer_sv 的漸層背景
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.sv||h.indexOf("svS")<0)return h;
  try{const u=svBgUrl(B.svb||0,(OW.dk||0)>.08);const i=h.indexOf("<div class=sky"),j=h.indexOf("<div class=sh ");if(i<0||j<0)return h;
   return h.slice(0,i)+`<div style="position:absolute;inset:0;background:url(${u}) center/100% 100% no-repeat;image-rendering:pixelated"></div>`+h.slice(j)}catch(e){console.error(e);return h}}}
// ===== 進場轉場＋丟球動畫 =====
{const st=document.createElement("style");st.textContent=`
#svTr{position:fixed;inset:0;z-index:200;pointer-events:none;overflow:hidden}
#svTr i{position:absolute;left:0;right:0;height:12.5%;background:#05070f;transform:scaleX(0);animation:svTrI .45s ease-in forwards,svTrO .35s .75s ease-out forwards}
#svTr i:nth-child(odd){transform-origin:left}#svTr i:nth-child(even){transform-origin:right}
@keyframes svTrI{to{transform:scaleX(1)}}@keyframes svTrO{to{transform:scaleX(0)}}
#svTr b{position:absolute;inset:0;background:#fff;opacity:0;animation:svTrF .5s forwards}@keyframes svTrF{0%,60%{opacity:0}10%,30%{opacity:.9}20%,40%{opacity:0}}
.svS .tball{position:absolute;width:6%;aspect-ratio:1;border-radius:50%;border:2px solid #111;z-index:8;left:22%;top:66%;animation:svTB .7s cubic-bezier(.3,.6,.6,1) forwards}
@keyframes svTB{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(260%,-620%) rotate(540deg)}100%{left:72%;top:42%;transform:rotate(1080deg)}}
.svS .tball.shk{left:72%;top:42%;animation:svTS .5s 3 ease-in-out}
@keyframes svTS{25%{transform:rotate(-25deg)}75%{transform:rotate(25deg)}}`;document.head.appendChild(st)}
function svTrans(){const d=document.createElement("div");d.id="svTr";d.innerHTML="<b></b>"+Array.from({length:8},(_,k)=>`<i style="top:${k*12.5}%;animation-delay:${k*.03}s,${.75+k*.03}s"></i>`).join("");document.body.appendChild(d);setTimeout(()=>d.remove(),1300)}
{const _fs=fbStart;fbStart=function(w){const before=S;const r=_fs.apply(this,arguments);if(before=="world"&&S=="battle"&&B&&B.sv)svTrans();return r}}
const SVBC={b:"linear-gradient(#e33 46%,#111 46% 54%,#fff 54%)",g:"linear-gradient(#36f 46%,#111 46% 54%,#fff 54%)",u:"linear-gradient(#222 46%,#111 46% 54%,#fff 54%)",m:"linear-gradient(#a3f 46%,#111 46% 54%,#fff 54%)"};
{const _bl=ball;ball=function(k){if(B&&B.sv&&B.gmode==null&&G.balls[k]>0&&!B.svBusy){B.svBusy=1;const st=document.querySelector(".svS");if(st){const e=document.createElement("div");e.className="tball";e.style.background=SVBC[k]||SVBC.b;st.appendChild(e);const fs=st.querySelector(".spr:not(.pxm.me)");setTimeout(()=>{if(fs)fs.style.transition="transform .25s,opacity .25s",fs.style.transform="scale(.1)",fs.style.opacity="0";e.classList.add("shk")},700);
      setTimeout(()=>{B.svBusy=0;_bl.call(this,k)},2200);return}B.svBusy=0}return _bl.apply(this,arguments)}}
