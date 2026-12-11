// ===== 橫拿手機：大世界畫面變寬（3D 場景左右延伸，HUD 留在中間的正方形區） =====
{const st=document.createElement("style");st.textContent=`@media (orientation:landscape) and (max-height:600px){
 .wv{max-width:none!important;width:100%!important;margin:0!important}
 #wc{height:calc(100vh - 14px)!important;width:100%!important}
}`;document.head.appendChild(st)}
function wideA(){const cv=OW.cv;if(!cv||!matchMedia("(orientation:landscape) and (max-height:600px)").matches)return 1;const a=cv.clientWidth/Math.max(1,cv.clientHeight);return Math.max(1,Math.min(2.4,a))}
{const _d=o3Draw;o3Draw=function(tm){try{const cv=OW.cv;if(cv&&OW.cx){const a=wideA(),w=Math.round(704*a);if(cv.width!=w){cv.width=w;cv.height=704}O3X=(352*a-352)/2;OW.cx.setTransform(2,0,0,2,2*O3X,0);
   const mb=document.querySelector(".mnb");if(mb){const r=cv.getBoundingClientRect(),k=r.height/352;mb.style.left=(8+O3X*k)+"px"}}}catch(e){}return _d.apply(this,arguments)}}
