// ===== v181/v182 主角立繪（使用者提供的角色設定圖；v182 改為 8 人＋泳裝第二套＋角色祈願）＋原神式劍盾視角 =====
// 圖：hero/h<i>_{f 正面,s 側面(朝左),b 背面,i 頭像}.webp（src/tools/hero/cut.py 只取設定圖上排的著裝三視圖）。
// 大世界步行時（G.ow.hero 有值且沒騎乘）用真人比例立繪取代 Q 版：依「面向 vs 鏡頭」切換正／側／背，往畫面前方跑就是看背面（人在鏡頭前跑）；
// 跑步上下彈跳＋前傾＋擠壓、待機呼吸。身高約 1.75，樹放大 1.3 倍，人比樹小。
// 鏡頭：選了主角後預設改成低角度、近距離的劍盾視角（pit .3、dist 7），移動時更積極地轉到背後。
const HERO=[["銀雪","❄️","#8aa8e8",1],["紫霜","🔮","#9a7ad8",0],["緋夜","🔥","#d33a4a",1],["夜堇","🌙","#7a5ab8",1],["墨羽","⚡","#c89a3a",1],["翠銀","🍃","#3a9a7a",1],["蒼雫","💧","#3a6ad8",0],["櫻華","🌸","#f07aa8",1]];// [名,屬性圖示,主色,有泳裝]
const HB=location.pathname.replace(/[^/]*$/,"")+"hero/",HIM={};
function heroImg(i,v){const k=i+v;let im=HIM[k];if(!im){im=HIM[k]=new Image();im.src=HB+"h"+i+"_"+v+".webp"}return im.complete&&im.naturalWidth?im:null}
function heroOn(){try{const h=G.ow.hr;return h!=null&&h>=0&&h<HERO.length&&(G.ow.hrs||[]).includes(h)&&!G.ow.m}catch(e){return false}}
function heroSw(i){try{return HERO[i][3]&&G.ow.hro&&G.ow.hro[i]==1}catch(e){return false}}
const HV={v:"b",fl:0};
{const _p=o3Player;o3Player=function(c,t){if(!heroOn())return _p.apply(this,arguments);try{if(heroDraw(c,t))return}catch(e){}return _p.apply(this,arguments)}}
function heroDraw(c,t){const i=G.ow.hr,px=OW.px,py=OW.py,gy=o3G(px,py)+(O3.gl||0)+(O3.clb||0),cam=O3.cam,mv=OW.moving;
 // 面向 → 視圖（遲滯避免來回閃）
 let fx=O3.fx||0,fy=O3.fy||1;const fl=Math.hypot(cam.fx,cam.fz)||1,a=(fx*cam.fx+fy*cam.fz)/fl,s=fx*cam.rx+fy*cam.rz;
 let v=HV.v;if(a>.5||(v=="b"&&a>.3))v="b";else if(a<-.5||(v=="f"&&a<-.3))v="f";else v="s";if(EX&&EX.gl)v="b";HV.v=v;HV.fl=s>0?1:0;
 const sw=heroSw(i),pre=sw?"w":"",im=heroImg(i,pre+v)||(sw&&v=="b"?heroImg(i,"ws"):null)||heroImg(i,pre+"f")||heroImg(i,"f");if(sw&&v=="b"&&!heroImg(i,"wb"))HV.fl=0;if(!im)return false;
 o3Shadow(c,px,py,.42,.3);const o={};o3P(px,gy,py,o);if(o.z<=0)return true;
 const H=1.75*(EX&&EX.gl?.96:1),hh=H*o.k,ww=hh*im.naturalWidth/im.naturalHeight,run=mv?(typeof CAM!="undefined"&&CAM.run?1.35:1):0,ph=OW.an/1000*(run>1?13:10);
 const bob=mv?Math.abs(Math.sin(ph))*.045*H*o.k:0,sq=mv?1+Math.sin(ph*2)*.025:1+Math.sin(t*2.1)*.012,lean=mv?(v=="s"?.1*(HV.fl?1:-1):0)*run:0,swy=mv&&v!="s"?Math.sin(ph)*.035:0;
 c.save();c.translate(o.x,o.y-bob);c.transform(1,0,-lean+swy,1,0,0);c.scale(v=="s"&&HV.fl?-1:1,1);c.scale(1/Math.sqrt(sq),sq);c.imageSmoothingEnabled=true;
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
function heroUi(){const o=G.ow;o.hrs=o.hrs||[];o.hro=o.hro||{};let sel=o.hr!=null&&o.hr>=0?o.hr:(o.hrs[0]||0);const ov=document.createElement("div");ov.id="heroOv";
 const own=i=>o.hrs.includes(i),sw=i=>HERO[i][3]&&o.hro[i]==1;
 const pv=()=>{const p=sw(sel)?"w":"";const vs=p?["wf","ws",HERO[sel][3]&&HAS_WB[sel]?"wb":null].filter(Boolean):["f","s","b"];return`<div class=pv style="${own(sel)?"":"filter:brightness(0) drop-shadow(0 0 6px #8a6aff);opacity:.75"}">${vs.map(v=>`<img src="${HB}h${sel}_${v}.webp">`).join("")}</div>`};
 const render=()=>{const h=HERO[sel];ov.innerHTML=`<h3>✦ 角色 ✦</h3><div class=sub>已擁有 ${o.hrs.length}/${HERO.length}・祈願卷 ${o.wt||0} 張・🪙 $${(G.money||0).toLocaleString()}</div>${pv()}
  <div style="font-size:18px;margin-bottom:6px">${h[1]} <b style="color:${h[2]}">${own(sel)?h[0]:"？？？"}</b></div>
  ${own(sel)&&h[3]?`<div style="margin-bottom:6px"><button class="bt${sw(sel)?"":" on"}" data-a=o0>👗 著裝</button><button class="bt${sw(sel)?" on":""}" data-a=o1>👙 泳裝</button></div>`:""}
  <div class=g>${HERO.map((x,i)=>`<div class="c${i==sel?" on":""}${own(i)?"":" lk"}" data-i=${i}><span class=el>${x[1]}</span><img src="${HB}h${i}_f.webp" loading=lazy><b>${own(i)?x[0]:"未解鎖"}</b></div>`).join("")}</div>
  <div style="text-align:center">${own(sel)?`<button class=bt data-a=ok>使用這個角色</button>`:""}<button class=bt data-a=pull>🌟 角色祈願（祈願卷×1 或 $300,000）</button><button class=bt data-a=off>原本的 Q 版</button><button class=bt data-a=x>關閉</button></div>`};
 render();ov.onclick=e=>{const c=e.target.closest(".c");if(c){sel=+c.dataset.i;render();return}const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
  if(a=="o0"||a=="o1"){o.hro[sel]=a=="o1"?1:0;try{save()}catch(x){}render();return}
  if(a=="pull"){const left=HERO.map((_,i)=>i).filter(i=>!own(i));if(!left.length){try{o3Toast("已擁有全部角色")}catch(x){}return}
   if((o.wt||0)>=1)o.wt--;else if((G.money||0)>=300000)G.money-=300000;else{try{o3Toast("需要祈願卷 1 張或 $300,000")}catch(x){}return}
   const k=left[Math.floor(Math.random()*left.length)];o.hrs.push(k);sel=k;try{save()}catch(x){}heroReveal(k,()=>render());return}
  if(a=="ok"){const first=o.hr==null||o.hr<0;o.hr=sel;heroCam(first);try{o3Toast("👤 角色："+HERO[sel][0])}catch(x){}}else if(a=="off")o.hr=-1;try{save()}catch(x){}ov.remove()};document.body.appendChild(ov)}
const HAS_WB={0:1,2:1,3:1,5:1};
// 抽到角色的演出：光柱＋卡片翻開
function heroReveal(k,cb){const d=document.createElement("div");d.id="heroRv";d.innerHTML=`<div class=bm></div><div class=cd><img src="${HB}h${k}_f.webp"><b>${HERO[k][1]} ${HERO[k][0]}</b><i>NEW!</i></div>`;document.body.appendChild(d);d.onclick=()=>{d.remove();cb&&cb()};setTimeout(()=>{if(d.parentNode){d.remove();cb&&cb()}},3800)}
(function(){const st=document.createElement("style");st.textContent=`#heroOv .c.lk img{filter:brightness(0) drop-shadow(0 0 4px #8a6aff);opacity:.7}#heroOv .bt.on{border-color:#ffd25a;box-shadow:0 0 10px #ffb020;background:#4a3420}
#heroRv{position:fixed;inset:0;z-index:330;background:radial-gradient(circle,rgba(60,40,90,.9),rgba(0,0,0,.96));display:flex;align-items:center;justify-content:center;overflow:hidden}
#heroRv .bm{position:absolute;left:50%;top:-10%;width:120px;height:120%;transform:translateX(-50%);background:linear-gradient(90deg,transparent,rgba(255,230,150,.85),transparent);filter:blur(6px);animation:hrB 1s ease-out both}
#heroRv .cd{position:relative;width:min(62vw,260px);aspect-ratio:3/5;border-radius:16px;border:2px solid #ffd25a;background:linear-gradient(#2a1a40,#120a1c);box-shadow:0 0 40px #ffb020;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;animation:hrC 1.1s .5s cubic-bezier(.2,.8,.2,1) both}
#heroRv img{height:86%;position:absolute;bottom:12%;background:none!important}#heroRv b{position:relative;color:#fff3c8;font:700 20px "Noto Serif TC",serif;margin-bottom:10px;text-shadow:0 0 10px #c89a3a}#heroRv i{position:absolute;top:8px;right:10px;color:#ffd25a;font-weight:900;font-style:normal}
@keyframes hrB{0%{opacity:0;width:10px}40%{opacity:1}100%{opacity:.25;width:220px}}@keyframes hrC{0%{transform:rotateY(90deg) scale(.6);opacity:0}100%{transform:none;opacity:1}}`;document.head.appendChild(st)})();
// 按鈕：放在 🪂／✨ 那一排最上面
setInterval(()=>{try{const u=document.getElementById("exUi");if(u&&!document.getElementById("exHero")){const b=document.createElement("button");b.id="exHero";b.innerHTML='👤<small>角色</small>';b.onclick=heroUi;u.insertBefore(b,u.firstChild)}
 if(S=="world"&&G.ow&&!(G.ow.hrs&&G.ow.hrs.length)&&!window.HERO_NOASK&&!document.getElementById("gimOv")&&!document.getElementById("migOv")){const k=Math.floor(Math.random()*HERO.length);G.ow.hrs=[k];G.ow.hr=k;G.ow.hro={};heroCam(true);try{save()}catch(x){}heroReveal(k,()=>{try{o3Toast("👤 初始角色："+HERO[k][0]+"（👤 可抽更多角色、切換泳裝）")}catch(x){}})}}catch(e){}},700);
setTimeout(()=>{for(let i=0;i<HERO.length;i++)["f","s","b","wf","ws","wb"].forEach(v=>{if(v[0]!="w"||HERO[i][3])heroImg(i,v)})},2500);
