// ===== 大世界畫面放大：橫拿往左右延伸（O3X）、直拿往上下延伸（O3Y）；HUD 永遠是 352 正方形，直拿時上半貼頂、下半貼底 =====
{const st=document.createElement("style");st.textContent=`
body.inw .wv{max-width:none!important;width:100%!important;margin:0!important}
@media (orientation:landscape) and (max-height:600px){body.inw #wc{height:calc(100vh - 14px)!important;width:100%!important}}
@media (orientation:portrait){
 body.inw #app{padding-bottom:60px!important}
 body.inw #wc{width:100%!important;height:calc(100vh - 152px)!important;height:calc(100dvh - 152px)!important;border-radius:10px}
 body.inw #wm{max-height:30px;min-height:0;overflow:hidden;font-size:12px;padding:4px 8px!important;margin:4px 0!important;line-height:1.4}
 body.inw .chips{flex-wrap:nowrap!important;overflow-x:auto;margin:0 0 2px!important;gap:4px!important;scrollbar-width:none}body.inw .chips .chip{font-size:11.5px!important;padding:2px 7px!important}
 body.inw .dock{position:fixed;left:0;right:0;bottom:0;margin:0!important;padding:6px 8px calc(6px + env(safe-area-inset-bottom));background:linear-gradient(#0b1020cc,#060a16f5);z-index:50;gap:5px!important;backdrop-filter:blur(6px)}
 body.inw .dock button{flex-direction:row!important;justify-content:center;gap:4px!important;padding:8px 2px!important;font-size:11px!important;border-radius:11px!important;white-space:nowrap;overflow:hidden}
}`;document.head.appendChild(st)}
setInterval(()=>{try{document.body.classList.toggle("inw",S=="world")}catch(e){}},200);
var O3S=152;
// HUD 座標 → 螢幕 CSS 座標（給 DOM 疊層用）
function o3Scr(x,y){const c=document.getElementById("wc");if(!c)return null;const r=c.getBoundingClientRect(),k=r.width/(352+2*O3X);let yy=y;if(O3Y>0&&y>=O3S)yy=y+2*O3Y;return{x:r.left+(x+O3X)*k,y:r.top+yy*k,k}}
window.o3Scr=o3Scr;
function wideDims(){const cv=OW.cv;const cw=cv.clientWidth,ch=Math.max(1,cv.clientHeight),a=cw/ch;let w=704,h=704;O3X=0;O3Y=0;
  if(a>1.02){const ax=Math.min(2.4,a);w=Math.round(704*ax);O3X=(352*ax-352)/2}else if(a<.98){const ay=Math.min(2.4,1/a);h=Math.round(704*ay);O3Y=(352*ay-352)/2}
  if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}}
let o3HudC=null,o3Main=null;
function o3HudX(c,t){if(O3Y<=0){o3Hud(c,t);return}if(!o3HudC){o3HudC=document.createElement("canvas")}const H=o3HudC;if(H.width!=704||H.height!=704){H.width=704;H.height=704}
  const hc=H.getContext("2d");hc.setTransform(1,0,0,1,0,0);hc.clearRect(0,0,704,704);hc.setTransform(2,0,0,2,0,0);o3Hud(hc,t);o3Main=OW.cx}
{const _d=o3Draw;o3Draw=function(tm){o3Main=null;try{const cv=OW.cv;if(cv&&OW.cx){wideDims();OW.cx.setTransform(2,0,0,2,2*O3X,2*O3Y);
   const mb=document.querySelector(".mnb");if(mb){const q=o3Scr(8,8),r=cv.getBoundingClientRect();if(q)mb.style.left=(q.x-r.left)+"px"}}}catch(e){}
  const res=_d.apply(this,arguments);if(o3Main&&o3HudC){OW.cx=o3HudC.getContext("2d")}return res}}
