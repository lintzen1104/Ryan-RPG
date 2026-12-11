// ===== v136：大世界搖桿放在畫面下方（固定式）；橫向模式放大遊玩畫面 =====
{const st=document.createElement("style");st.textContent=`
#jpad{display:flex;justify-content:center;align-items:center;padding:10px 0 4px;user-select:none;-webkit-user-select:none}
#jbase{width:152px;height:152px;border-radius:50%;position:relative;touch-action:none;background:radial-gradient(circle at 50% 45%,rgba(60,90,150,.55),rgba(14,22,48,.8) 70%);border:2px solid rgba(140,180,255,.45);box-shadow:0 4px 18px rgba(0,0,0,.45),inset 0 0 22px rgba(120,170,255,.18)}
#jbase:before,#jbase:after{content:"";position:absolute;background:rgba(160,190,255,.18)}
#jbase:before{left:50%;top:10px;bottom:10px;width:2px;margin-left:-1px}#jbase:after{top:50%;left:10px;right:10px;height:2px;margin-top:-1px}
#jknob{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#bcd4ff,#5b7fd0 65%,#34508f);border:2px solid rgba(255,255,255,.55);box-shadow:0 3px 10px rgba(0,0,0,.5);pointer-events:none;transition:transform .08s}
#jbase.on #jknob{transition:none}
@media (orientation:landscape) and (max-height:600px){
 .wv{max-width:calc(100vh - 18px);margin:0 auto}
 #jpad{position:fixed;left:max(16px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));z-index:30;padding:0}
 #jbase{width:132px;height:132px;opacity:.88}#jknob{width:54px;height:54px;margin:-27px 0 0 -27px}
}`;document.head.appendChild(st)}
{const _w=world;world=function(){return _w.apply(this,arguments).replace('<div class=log id=wm','<div id=jpad><div id=jbase><div id=jknob></div></div></div><div class=log id=wm')}}
let JP=null;
function jMove(e){const r=JP.b.getBoundingClientRect(),R=r.width/2;let dx=(e.clientX-(r.left+R))/R,dy=(e.clientY-(r.top+R))/R;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}
 if(m<.12){dx=dy=0}O3.joy={x:dx,y:dy};const k=JP.b.firstChild;if(k)k.style.transform=`translate(${dx*R*.62}px,${dy*R*.62}px)`}
document.addEventListener("pointerdown",e=>{const b=e.target&&e.target.closest&&e.target.closest("#jbase");if(!b||typeof O3=="undefined")return;JP={id:e.pointerId,b};b.classList.add("on");try{b.setPointerCapture(e.pointerId)}catch(_){}jMove(e);e.preventDefault()},{passive:false});
document.addEventListener("pointermove",e=>{if(JP&&e.pointerId==JP.id)jMove(e)});
const jEnd=e=>{if(JP&&e.pointerId==JP.id){const b=document.getElementById("jbase");if(b){b.classList.remove("on");b.firstChild.style.transform=""}JP=null;O3.joy=null}};
document.addEventListener("pointerup",jEnd);document.addEventListener("pointercancel",jEnd);
