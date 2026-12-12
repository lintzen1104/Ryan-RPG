// ===== v181 主角立繪（使用者提供的 10 張角色設定圖）＋原神式劍盾視角 =====
// 圖：hero/h<i>_{f 正面,s 側面(朝左),b 背面,i 頭像}.webp（src/tools/hero/cut.py 只取設定圖上排的著裝三視圖）。
// 大世界步行時（G.ow.hero 有值且沒騎乘）用真人比例立繪取代 Q 版：依「面向 vs 鏡頭」切換正／側／背，往畫面前方跑就是看背面（人在鏡頭前跑）；
// 跑步上下彈跳＋前傾＋擠壓、待機呼吸。身高約 1.75，樹放大 1.3 倍，人比樹小。
// 鏡頭：選了主角後預設改成低角度、近距離的劍盾視角（pit .3、dist 7），移動時更積極地轉到背後。
const HERO=[["緋夜","🔥","#d33a4a"],["紫霜","❄️","#9a7ad8"],["蒼雫","💧","#3a6ad8"],["櫻華","🌸","#f07aa8"],["墨羽","⚡","#c89a3a"],["夜堇","🌙","#7a5ab8"],["翠銀","🍃","#3a9a7a"],["霜琥","✨","#c8b070"],["綠芽","🌿","#6a9a3a"],["星淵","⭐","#3a4a9a"]];
const HB=location.pathname.replace(/[^/]*$/,"")+"hero/",HIM={};
function heroImg(i,v){const k=i+v;let im=HIM[k];if(!im){im=HIM[k]=new Image();im.src=HB+"h"+i+"_"+v+".webp"}return im.complete&&im.naturalWidth?im:null}
function heroOn(){try{const h=G.ow.hero;return h!=null&&h>=0&&h<HERO.length&&!G.ow.m}catch(e){return false}}
const HV={v:"b",fl:0};
{const _p=o3Player;o3Player=function(c,t){if(!heroOn())return _p.apply(this,arguments);try{if(heroDraw(c,t))return}catch(e){}return _p.apply(this,arguments)}}
function heroDraw(c,t){const i=G.ow.hero,px=OW.px,py=OW.py,gy=o3G(px,py)+(O3.gl||0)+(O3.clb||0),cam=O3.cam,mv=OW.moving;
 // 面向 → 視圖（遲滯避免來回閃）
 let fx=O3.fx||0,fy=O3.fy||1;const fl=Math.hypot(cam.fx,cam.fz)||1,a=(fx*cam.fx+fy*cam.fz)/fl,s=fx*cam.rx+fy*cam.rz;
 let v=HV.v;if(a>.5||(v=="b"&&a>.3))v="b";else if(a<-.5||(v=="f"&&a<-.3))v="f";else v="s";if(EX&&EX.gl)v="b";HV.v=v;HV.fl=s>0?1:0;
 const im=heroImg(i,v)||heroImg(i,"f");if(!im)return false;
 o3Shadow(c,px,py,.42,.3);const o={};o3P(px,gy,py,o);if(o.z<=0)return true;
 const H=1.75*(EX&&EX.gl?.96:1),hh=H*o.k,ww=hh*im.naturalWidth/im.naturalHeight,run=mv?(typeof CAM!="undefined"&&CAM.run?1.35:1):0,ph=OW.an/1000*(run>1?13:10);
 const bob=mv?Math.abs(Math.sin(ph))*.045*H*o.k:0,sq=mv?1+Math.sin(ph*2)*.025:1+Math.sin(t*2.1)*.012,lean=mv?(v=="s"?.1*(HV.fl?1:-1):0)*run:0,sw=mv&&v!="s"?Math.sin(ph)*.035:0;
 c.save();c.translate(o.x,o.y-bob);c.transform(1,0,-lean+sw,1,0,0);c.scale(v=="s"&&HV.fl?-1:1,1);c.scale(1/Math.sqrt(sq),sq);c.imageSmoothingEnabled=true;
 const near=O3.dist<4.2;if(near)c.globalAlpha=.55;c.drawImage(im,-ww/2,-hh,ww,hh);c.restore();c.globalAlpha=1;return true}
// ---- 鏡頭：劍盾視角 ----
function heroCam(first){if(first){O3.pit=.3;O3.dist=7}}
{const _p=o3Pre;o3Pre=function(dt){const r=_p.apply(this,arguments);try{if(heroOn()&&OW.j&&!O3.cm&&typeof CAM!="undefined"&&!CAM.lk&&performance.now()-(CAM.man||0)>1400&&camOn&&camOn("auto")){const s=dt/1000,want=Math.atan2(-(O3.fx||0),-(O3.fy||1));let d=want-O3.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(d)<2.4)O3.yaw+=Math.sign(d)*Math.min(Math.abs(d),s*.9)}}catch(e){}return r}}
// ---- 角色選擇 ----
(function(){const st=document.createElement("style");st.textContent=`#heroOv{position:fixed;inset:0;z-index:320;background:radial-gradient(circle at 50% 30%,rgba(40,30,60,.92),rgba(6,6,14,.96));display:flex;flex-direction:column;align-items:center;overflow:auto;padding:14px 8px 30px;font-family:"Noto Serif TC",serif;color:#f4ead2}
#heroOv h3{margin:6px 0 2px;letter-spacing:.2em;font-weight:700;color:#ffe0a0;text-shadow:0 0 10px #c89a3a}#heroOv .sub{font-size:12px;opacity:.75;margin-bottom:10px}
#heroOv .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:9px;width:min(560px,100%)}
#heroOv .c{position:relative;border-radius:12px;overflow:hidden;border:1.5px solid rgba(255,224,160,.35);background:#14101c;cursor:pointer;aspect-ratio:3/5;box-shadow:0 4px 14px rgba(0,0,0,.5)}
#heroOv img{background:none!important;border:0!important;box-shadow:none!important}#heroOv .c img{position:absolute;left:50%;bottom:16%;height:84%;transform:translateX(-50%);filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))}
#heroOv .c b{position:absolute;left:0;right:0;bottom:0;padding:5px 2px 6px;text-align:center;font-size:13px;background:linear-gradient(transparent,rgba(0,0,0,.85))}
#heroOv .c.on{border-color:#ffd25a;box-shadow:0 0 16px #ffb020}#heroOv .c .el{position:absolute;top:5px;left:6px;font-size:15px}
#heroOv .pv{display:flex;gap:4px;height:min(42vh,300px);margin:6px 0 10px}#heroOv .pv img{height:100%;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))}
#heroOv .bt{margin:12px 6px 0;padding:9px 18px;border-radius:20px;border:1px solid #c8a060;background:#2a2030;color:#ffe8b8;font-size:14px}`;document.head.appendChild(st)})();
function heroUi(){const o=G.ow;let sel=o.hero!=null?o.hero:0;const ov=document.createElement("div");ov.id="heroOv";
 const pv=()=>`<div class=pv>${["f","s","b"].map(v=>`<img src="${HB}h${sel}_${v}.webp">`).join("")}</div>`;
 const render=()=>{ov.innerHTML=`<h3>✦ 選擇角色 ✦</h3><div class=sub>大世界步行時的主角立繪（騎乘時仍顯示坐騎）</div>${pv()}<div style="font-size:18px;margin-bottom:8px">${HERO[sel][1]} <b style="color:${HERO[sel][2]}">${HERO[sel][0]}</b></div>
  <div class=g>${HERO.map((h,i)=>`<div class="c${i==sel?" on":""}" data-i=${i}><span class=el>${h[1]}</span><img src="${HB}h${i}_f.webp" loading=lazy><b>${h[0]}</b></div>`).join("")}</div>
  <div><button class=bt data-a=ok>使用這個角色</button><button class=bt data-a=off>原本的 Q 版角色</button><button class=bt data-a=x>關閉</button></div>`};
 render();ov.onclick=e=>{const c=e.target.closest(".c");if(c){sel=+c.dataset.i;render();return}const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
  if(a=="ok"){const first=o.hero==null||o.hero<0;o.hero=sel;heroCam(first);try{o3Toast("👤 角色："+HERO[sel][0])}catch(x){}}else if(a=="off")o.hero=-1;try{save()}catch(x){}ov.remove()};document.body.appendChild(ov)}
// 按鈕：放在 🪂／✨ 那一排最上面
setInterval(()=>{try{const u=document.getElementById("exUi");if(u&&!document.getElementById("exHero")){const b=document.createElement("button");b.id="exHero";b.innerHTML='👤<small>角色</small>';b.onclick=heroUi;u.insertBefore(b,u.firstChild)}
 if(S=="world"&&G.ow&&G.ow.hero==null&&!G.ow.heroAsk&&!window.HERO_NOASK&&!document.getElementById("gimOv")&&!document.getElementById("migOv")){G.ow.heroAsk=1;setTimeout(heroUi,800)}}catch(e){}},700);
setTimeout(()=>{for(let i=0;i<HERO.length;i++)["f","s","b"].forEach(v=>heroImg(i,v))},2500);
