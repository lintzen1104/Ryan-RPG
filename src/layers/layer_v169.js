// ===== v169：戰鬥卡死保護／搖桿不再被重繪打斷／派出預覽重做／派出的寶可夢就是上場的那隻／全部對戰橫向化 =====
// 1) win/lose 任何包裝層丟例外都會讓 B.menu 停在戰鬥中、沒有任何按鈕 → 外層 try/catch，保證進到結束畫面
{const _w=win;win=function(){try{return _w.apply(this,arguments)}catch(e){console.error("win",e);try{if(B){B.menu="end";B.log&&B.log.push("戰鬥結束！");draw()}}catch(_){}}}}
{const _l=lose;lose=function(){try{return _l.apply(this,arguments)}catch(e){console.error("lose",e);try{if(B){B.menu="end";draw()}}catch(_){}}}}
{const _r=run;run=function(){try{return _r.apply(this,arguments)}catch(e){console.error("run",e);try{if(B){B.menu="end";draw()}}catch(_){}}}}
// 2) 監看：卡在中繼狀態或沒有任何可按的按鈕太久 → 顯示「回到地圖」緊急鈕
const V9={st:0};
function v9Btns(){return[...document.querySelectorAll("#app button,.svw button")].filter(b=>!b.disabled&&b.offsetParent&&!b.closest("#btAux")&&!b.closest("#v9Esc")).length}
function v9Esc(on){let e=document.getElementById("v9Esc");if(!on){if(e)e.remove();return}if(e)return;e=document.createElement("button");e.id="v9Esc";e.textContent="🗺️ 回到地圖";
 e.style.cssText="position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9800;padding:10px 22px;border-radius:24px;border:1px solid #ffd27a;background:#1b2236;color:#fff;font-weight:900;font-size:15px";
 e.onclick=()=>{try{if(B&&B.kind=="wild"&&B.menu!="end")B.log&&B.log.push("離開了戰鬥");}catch(_){}B=null;v9Esc(0);V9.st=0;try{go("world")}catch(_){location.reload()}};document.body.appendChild(e)}
setInterval(()=>{try{if(S=="svx"){S="world";draw();return}
 if(S=="battle"&&!B){go("world");return}
 const busy=S=="battle"&&B&&!B.anim&&v9Btns()==0;V9.st=busy?V9.st+1:0;v9Esc(V9.st>=7);if(S!="battle")v9Esc(0)}catch(e){}},1000);
// 3) 大世界畫面重繪（訊息、任務進度…）會重建 canvas 並把搖桿清掉 → 走路走到一半突然停下。保留按住中的搖桿／視角／拖曳狀態
{const _s=o3Setup;o3Setup=function(){const k={js:O3.js,joy:O3.joy,cm:O3.cm,pl:O3.pl};const r=_s.apply(this,arguments);if(k.js){O3.js=k.js;O3.joy=k.joy}if(k.cm)O3.cm=k.cm;if(k.pl)O3.pl=k.pl;return r}}
// 4) 拖曳派出：預覽改畫在 3D 場景裡（直拿時 HUD 被切成上下兩段，原本畫在 HUD 上的圈會錯位）
{const _h=o3Hud;o3Hud=function(){const P=O3.pl;O3.pl=null;try{return _h.apply(this,arguments)}finally{O3.pl=P}}}
const V9G=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.25,"rgba(255,255,255,.6)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return c})();
{const _fx=o3Fx;o3Fx=function(c,dt,t){_fx.apply(this,arguments);try{const P=O3.pl;if(!P||!P.mv||!P.g)return;const g=P.g,gy=o3G(g.x,g.y),o={},m=o3CM();
 // 地面光圈（兩圈旋轉虛線＋內圈）
 c.save();c.lineCap="round";for(let ring=0;ring<2;ring++){const R=ring?1.25:.85,n=32;c.strokeStyle=ring?"rgba(255,226,122,.9)":"rgba(255,255,255,.75)";c.lineWidth=ring?2.2:1.4;c.setLineDash(ring?[6,5]:[]);c.lineDashOffset=-t*30*(ring?1:-1);c.beginPath();let f=1;for(let i=0;i<=n;i++){const a=i/n*6.283;o3P(g.x+Math.cos(a)*R,gy+.05,g.y+Math.sin(a)*R,o);if(o.z<0){f=1;continue}if(f){c.moveTo(o.x,o.y);f=0}else c.lineTo(o.x,o.y)}c.stroke()}c.setLineDash([]);
 // 從玩家到落點的拋物線
 c.strokeStyle="rgba(255,226,122,.55)";c.lineWidth=1.5;c.setLineDash([3,4]);c.beginPath();let f=1;for(let i=0;i<=16;i++){const s=i/16,x=OW.px+(g.x-OW.px)*s,z=OW.py+(g.y-OW.py)*s,y=o3G(x,z)+.5+Math.sin(s*Math.PI)*1.6;o3P(x,y,z,o);if(o.z<0)continue;if(f){c.moveTo(o.x,o.y);f=0}else c.lineTo(o.x,o.y)}c.stroke();c.setLineDash([]);
 // 寶可夢預覽（半透明＋上下浮動）
 o3P(g.x,gy+.05,g.y,o);if(o.z>0&&m){c.globalCompositeOperation="lighter";c.globalAlpha=.7;const r=1.4*o.k;c.drawImage(V9G,o.x-r,o.y-r*.45,r*2,r*.9);c.globalCompositeOperation="source-over";const im=owIm(m.id,m.s?1:0,m.fm);if(im&&im.complete&&im.naturalWidth){const h=1.5*o.k,w=h*im.naturalWidth/im.naturalHeight,bob=Math.sin(t*4)*.08*o.k;c.globalAlpha=.62;c.drawImage(im,o.x-w/2,o.y-h-bob,w,h)}c.globalAlpha=1;
  const fs=Math.max(10,.3*o.k);c.font="900 "+fs+"px system-ui,sans-serif";c.textAlign="center";const tx="放開派出 "+nm(m),tw=c.measureText(tx).width+16,ty=o.y-1.75*o.k-10;c.fillStyle="rgba(12,16,28,.78)";c.beginPath();c.roundRect?c.roundRect(o.x-tw/2,ty-fs,tw,fs*1.6,fs*.8):c.rect(o.x-tw/2,ty-fs,tw,fs*1.6);c.fill();c.fillStyle="#ffe27a";c.fillText(tx,o.x,ty+fs*.25)}c.restore()}catch(e){}}}
// 5) 上場的是你選中／派出的那隻（原本從隊伍隨機挑）
{const _s=start;start=function(k,f,meta){const u=typeof O3!="undefined"?O3.cu:null,X=STX;const r=_s.apply(this,arguments);try{if(B&&S=="battle"&&!(X&&X.solo)&&u!=null&&G.team.includes(u)&&G.mons[u]&&G.mons[u].hp>0&&B.act!=u){B.act=u;svPrev={};draw()}}catch(e){}return r}}
// 6) 橫向對戰角色：待機呼吸、敵方輕微晃動（3D 渲染圖）
(function(){const st=document.createElement("style");st.textContent=`
.svS .spr img{transform-origin:50% 100%;animation:v9br 2.6s ease-in-out infinite}
.svS .spr.me img{animation-duration:2.2s;animation-delay:-.7s}
@keyframes v9br{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-1.5%) scale(1.015,.985)}}
.svS .spr:not(.me) img{animation-name:v9br2}
@keyframes v9br2{0%,100%{transform:translateY(0) rotate(0) scale(1,1)}30%{transform:translateY(-2%) rotate(-1deg) scale(1.01,.99)}70%{transform:translateY(-1%) rotate(1deg) scale(.995,1.01)}}`;document.head.appendChild(st)})();
// 7) 環境粒子改用預先畫好的光點（每幀少建 30 個漸層）
function pbAmb2(){}
setTimeout(()=>{try{BIOK.forEach(bioOk)}catch(e){}},4000);
