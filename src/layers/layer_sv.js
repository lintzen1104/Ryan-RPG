// ===== 橫向對戰：野外撞見野生寶可夢 → 切到橫向舞台的回合制戰鬥（直拿＝縮小框，橫拿＝全螢幕） =====
const SV={on:()=>{try{return !sessionStorage.getItem("svoff")}catch(e){return true}}};window.svOff=()=>{try{sessionStorage.setItem("svoff",1)}catch(e){}try{owMsg("下次遇到野生寶可夢改用即時戰鬥（重新開啟遊戲後會恢復橫向對戰）")}catch(e){}draw()};
{const _s=start;start=function(k,f,meta){
  if((k=="wild"||k=="trainer")&&S=="world"&&SV.on()&&G.team.some(u=>G.mons[u].hp>0)){const s0=S;S="svx";try{return _s.call(this,k,f,meta)}finally{if(S=="svx")S=s0}}
  return _s.apply(this,arguments)}}
{const st=document.createElement("style");st.textContent=`
.svw{position:relative;border-radius:14px;overflow:hidden;border:2px solid #1d2b4a;background:#06101e;box-shadow:0 6px 22px rgba(0,0,0,.55);font-family:ui-monospace,Menlo,"Courier New",monospace}
.svS{position:relative;width:100%;aspect-ratio:3/2.6;overflow:hidden;image-rendering:pixelated}
.svS .sky,.svS .hz,.svS .gr,.svS .dec{position:absolute;left:0;right:0}
.svS .sky{inset:0}.svS .hz{top:28%;height:22%}.svS .gr{top:45%;bottom:0}
.svS .dec{font-size:min(15vw,90px);line-height:1;filter:drop-shadow(0 4px 2px rgba(0,0,0,.35))}
.svS .sun{position:absolute;right:16%;top:8%;width:12%;aspect-ratio:1;border-radius:50%;filter:blur(1px)}
.svS .cl{position:absolute;height:5%;border-radius:20px;background:rgba(255,255,255,.7);box-shadow:20px 4px 0 rgba(255,255,255,.55),-18px 5px 0 rgba(255,255,255,.5);animation:svC 40s linear infinite}
@keyframes svC{from{transform:translateX(-30vw)}to{transform:translateX(110vw)}}
.svS .sh{position:absolute;border-radius:50%;background:radial-gradient(ellipse,rgba(0,0,0,.42),rgba(0,0,0,0) 70%)}
.svS .spr{position:absolute;display:flex;align-items:flex-end;justify-content:center;animation:svB 2.4s ease-in-out infinite}
@keyframes svB{50%{transform:translateY(-2.5%)}}
.svS .spr .im{width:100%;height:100%;position:relative}
.svS .spr img{width:100%;height:100%;object-fit:contain;background:none!important;border:none!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important;filter:drop-shadow(0 5px 3px rgba(0,0,0,.4))}
.svS .me img{transform:scaleX(-1)}
.svS img.px{image-rendering:pixelated;image-rendering:crisp-edges;object-position:50% 100%}.svS .pxm.me img{transform:none}
.svS .fxw{position:absolute;left:50%;top:48%;width:64px;height:64px;transform:scale(2.2);pointer-events:none;z-index:7}
.svS .fxw .vfx{left:-64px;top:-64px}
.svS .hurt .im{animation:svH .5s}@keyframes svH{0%,100%{transform:translateX(0);filter:none}12%{filter:brightness(3) saturate(0);transform:translateX(-10px)}30%{transform:translateX(9px)}50%{transform:translateX(-6px)}70%{transform:translateX(3px)}}
.svS .crit .im{animation:svH .7s,svK .7s}@keyframes svK{50%{transform:scale(1.12)}}
.svS .atkM .im{animation:svAM .55s}@keyframes svAM{30%{transform:translate(32%,-10%) scale(1.06)}45%{transform:translate(38%,-12%) scale(1.1)}100%{transform:none}}
.svS .atkF .im{animation:svAF .55s}@keyframes svAF{30%{transform:translate(-34%,14%) scale(1.06)}45%{transform:translate(-40%,16%) scale(1.1)}100%{transform:none}}
.svS .faint .im{animation:svF .9s forwards}@keyframes svF{to{transform:translateY(60%) scale(.8);opacity:0;filter:brightness(2)}}
.svS .enter .im{animation:svE .7s}@keyframes svE{0%{transform:scale(.1);filter:brightness(6);opacity:0}60%{transform:scale(1.15);filter:brightness(2.5);opacity:1}100%{transform:none;filter:none}}
.svS .fenter .im{animation:svEF .7s}@keyframes svEF{from{transform:translateX(70%);opacity:0}}
.svS .plate{position:absolute;padding:5px 12px 6px;background:linear-gradient(#2a3140,#161b27);border:2px solid #0a0d14;color:#fff;border-radius:6px 16px 6px 16px;box-shadow:0 3px 0 #0006,inset 0 0 0 1px #fff2;text-shadow:1px 1px 0 #000}
.svS .plate .nm{display:flex;justify-content:space-between;gap:10px;font-size:min(3.8vw,17px);font-weight:900;letter-spacing:.5px}
.svS .plate .nm small{font-size:.8em;color:#ffe27a}
.svS .hr{display:flex;align-items:center;gap:6px;margin-top:3px;font-size:11px}
.svS .hr b{background:#e8c93a;color:#222;border-radius:4px;padding:0 4px;font-size:10px;text-shadow:none}
.svS .hb{flex:1;height:9px;background:#0a0d14;border:1px solid #fff4;border-radius:5px;overflow:hidden}.svS .hb i{display:block;height:100%;transition:width .6s}
.svS .xb{height:4px;background:#0a0d14;border-radius:2px;margin-top:3px;overflow:hidden}.svS .xb i{display:block;height:100%;background:#3a8cff}
.svS .hn{text-align:right;font-size:12px;margin-top:2px}
.svS .balls{position:absolute;display:flex;gap:3px}.svS .balls i{width:12px;height:12px;border-radius:50%;border:2px solid #111;background:linear-gradient(#e33 48%,#111 48% 56%,#fff 56%)}.svS .balls i.x{background:#556;opacity:.6}
.svS .dm{position:absolute;color:#fff;font-weight:900;font-size:min(7vw,32px);text-shadow:0 3px 0 #000,0 0 10px #f33;animation:svD 1.1s forwards;pointer-events:none;z-index:9}
@keyframes svD{0%{transform:translateY(10px) scale(.5);opacity:0}18%{transform:translateY(-8px) scale(1.3);opacity:1}100%{transform:translateY(-46px);opacity:0}}
.svS .lg{position:absolute;left:0;right:0;bottom:0;padding:6px 10px;min-height:2.7em;background:linear-gradient(#10141f,#080a10);border-top:3px solid #6a1a1a;color:#fff;font-size:min(3.4vw,15px);line-height:1.45;text-shadow:1px 1px 0 #000;z-index:8}
.svS .tag{position:absolute;left:50%;top:26%;transform:translateX(-50%);font-size:min(9vw,40px);font-weight:900;color:#ffd84a;text-shadow:0 3px 0 #000,0 0 14px #f80;animation:svT 1s forwards;z-index:9;letter-spacing:2px}
@keyframes svT{0%{transform:translateX(-50%) scale(2);opacity:0}20%{transform:translateX(-50%) scale(1);opacity:1}80%{opacity:1}100%{transform:translateX(-50%) translateY(-20px);opacity:0}}
.svS .shk{animation:svSK .35s}@keyframes svSK{25%{transform:translate(-4px,3px)}50%{transform:translate(4px,-3px)}75%{transform:translate(-2px,2px)}}
.svS>button{padding:2px 8px!important;font-size:10px!important;min-height:0!important;width:auto!important}
.svP{padding:8px;background:#0b1424}
.svP .log{display:none}
@media (orientation:landscape) and (max-height:600px){
 .svw.full{position:fixed;inset:0;z-index:80;border-radius:0;border:none;display:grid;grid-template-columns:minmax(0,1fr) min(40vw,380px)}
 .svw.full .svS{aspect-ratio:auto;height:100%}
 .svw.full .svS .plate .nm{font-size:15px}.svw.full .svS .lg{font-size:14px}
 .svw.full .svP{overflow:auto;max-height:100vh}
 .svw.full .mvgrid{grid-template-columns:1fr 1fr;gap:4px}
 .svw.full .svP button{padding:5px 8px;font-size:12px;margin:2px}
}`;document.head.appendChild(st)}
// 生態區舞台：[天空上,天空下,地平線,地面上,地面下,裝飾emoji,太陽色]
const SVB=[["#6ec3ff","#d6f1ff","#3b9bd9","#e8d9a0","#c9b46a","🌴",".7"],["#e9a36a","#ffd9a8","#c8793a","#a56a38","#7a4a22","🍁","#ffd27a"],["#f0c878","#fff0c0","#e8b868","#e8cf8a","#c8a95a","🌵","#fff4b0"],["#b9d8f2","#f4fbff","#cfe6f7","#f4f8ff","#cfdcec","🌲","#fff"],["#3a1a1a","#c8502a","#5a2a22","#4a3c3c","#2a2020","🌋","#ff9a4a"],["#5a7a5a","#b0c8a0","#6a8a5a","#4a6a3a","#2f4a2a","🌿","#dde8c0"],["#f5b6d0","#ffe4ef","#e8a8c0","#8fcf8a","#5fae60","🌸","#fff"],["#4a68b8","#bcd0ff","#7aa8d8","#9ac0e8","#5a88b8","💎","#e8f0ff"]];
let svPrev={},svSeen=null,svTag=null;
function svPlate(m,foe){const H=mh(m),pct=Math.max(0,Math.min(100,m.hp/H*100)),col=pct>50?"#3ddc5a":pct>25?"#f0c93a":"#e84a4a";
  return`<div class=nm><span>${nm(m)}</span><small>Lv${m.dl||m.L}${m.s?" ✨":""}</small></div><div class=hr><b>HP</b><div class=hb><i style="width:${pct}%;background:${col}"></i></div></div>${foe?"":`<div class=hn>${Math.max(0,m.hp)} / ${H}</div><div class=xb><i style="width:${Math.min(100,(m.xp||0)/need(m.L)*100)}%"></i></div>`}`}
const SDG="https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/showdown/",SDBAD={};
function svGifFail(e,id,back,s){SDBAD[(back?"b":"f")+(s?"s":"")+id]=1;e.onerror=null;e.classList.remove("gif");const u=typeof pxURL=="function"?pxURL(id,back,s):null;if(u)e.src=u;else{e.onerror=()=>{e.onerror=null;e.src=spx(id,0)};e.src=spr(id,0,s)}}
function svSprite(m,cls,pos,fx,back){const anim=!m.fm&&m.id<=1009&&navigator.onLine!==false&&!SDBAD[(back?"b":"f")+(m.s?"s":"")+m.id];const u=!m.fm&&typeof pxURL=="function"?pxURL(m.id,back,m.s):null;
  const img=anim?`<img class="px gif" src="${SDG+(back?"back/":"")+(m.s?"shiny/":"")+m.id}.gif" onerror="svGifFail(this,${m.id},${back?1:0},${m.s?1:0})">`:u?`<img class=px src="${u}">`:igx(m,"");return`<div class="spr ${cls}${u||anim?" pxm":""}" style="${pos}"><div class=im>${img}${fx&&fx.mv?`<div class=fxw>${mfx(fx)}</div>`:""}</div></div>`}
{const _b=battle;battle=function(){let fxF=null,fxM=null;if(B&&B.sv){try{const f0=B.foes[B.fi],m0=G.mons[B.act];fxF=FXQ.get(f0)||null;fxM=FXQ.get(m0)||null;if(fxF)fxF=Object.assign({},fxF);if(fxM)fxM=Object.assign({},fxM)}catch(e){}}
  const h=_b.apply(this,arguments);if(!B||!B.sv||(B.kind!="wild"&&B.kind!="trainer"))return h;
  try{const f=B.foes[B.fi],me=G.mons[B.act],bi=SVB[B.svb||0]||SVB[0],i=h.indexOf("<div class=log>");if(i<0)return h;
   const pf=svPrev["f"+B.fi],pm=svPrev["m"+B.act];svPrev["f"+B.fi]=f.hp;svPrev["m"+B.act]=me.hp;
   const hurtF=pf!=null&&f.hp<pf,hurtM=pm!=null&&me.hp<pm,first=!B.svn;B.svn=1;
   const clsF=(f.hp<=0?"faint ":"")+(hurtF?(fxF&&fxF.k=="crit"?"crit ":"hurt "):"")+(first?"fenter ":"")+(!hurtF&&fxM&&fxM.mv?"":"")+(hurtM&&fxF===null&&false?"":""),
         clsM=(me.hp<=0?"faint ":"")+(hurtM?(fxM&&fxM.k=="crit"?"crit ":"hurt "):"")+(first?"enter ":"");
   // 攻擊方動作：特效掛在「被打的人」身上；打到敵人＝我方衝刺
   const atkM=fxF&&fxF.mv?"atkM":"",atkF=fxM&&fxM.mv?"atkF":"";
   const alive=G.team.filter(u=>G.mons[u].hp>0).length,tot=Math.min(6,G.team.length);
   const lg=B.log.slice(-2).map((x,k,a)=>k==a.length-1?x:x).join("<br>");
   const dmF=hurtF?`<div class=dm style="right:20%;top:30%">-${pf-f.hp}</div>`:"",dmM=hurtM?`<div class=dm style="left:20%;top:52%">-${pm-me.hp}</div>`:"";
   const crit=(fxF&&fxF.k=="crit")||(fxM&&fxM.k=="crit")?`<div class=tag>CRITICAL!</div>`:"";
   const fxMon=hurtM||fxM&&fxM.mv?fxM:null,fxFoe=fxF&&fxF.mv?fxF:null;
   const stage=`<div class="svS${hurtF||hurtM?" shk":""}"><div class=sky style="background:linear-gradient(${bi[0]},${bi[1]})"></div><div class=sun style="background:radial-gradient(circle,${bi[6]=="1"||bi[6]==".7"?"#fffbe0":bi[6]},rgba(255,255,255,0) 70%)"></div><div class=cl style="top:9%"></div><div class=cl style="top:19%;animation-delay:-18s;transform:scale(.7)"></div>
    <div class=hz style="background:linear-gradient(${bi[2]}cc,${bi[2]})"></div><div class=gr style="background:linear-gradient(${bi[3]},${bi[4]})"></div>
    <div class=dec style="left:-2%;top:12%">${bi[5]}</div><div class=dec style="right:-1%;top:8%;font-size:min(12vw,70px)">${bi[5]}</div>
    <div class=sh style="right:6%;top:45%;width:34%;height:8%"></div><div class=sh style="left:1%;bottom:21%;width:48%;height:10%"></div>
    ${svSprite(f,clsF+" "+atkF,"right:9%;top:11%;width:32%;height:36%",fxFoe)}
    ${svSprite(me,clsM+" "+atkM,"left:2%;bottom:18%;width:50%;height:52%",fxMon,1)}
    <div class=plate style="left:0;top:5%;min-width:42%;border-radius:0 16px 6px 0">${svPlate(f,1)}</div>
    <div class=balls style="right:3%;top:2%">${Array.from({length:tot},(_,k)=>`<i class="${k<alive?"":"x"}"></i>`).join("")}</div>
    <div class=plate style="right:0;bottom:22%;min-width:46%;border-radius:16px 0 0 6px">${svPlate(me,0)}</div>
    ${dmF}${dmM}${crit}<div class=lg>${lg}</div>
    </div>`;
   return`<div class="svw full">${stage}<div class=svP>${h.slice(i)}</div></div>`}catch(e){console.error(e);return h}}}
{const _s=start;start=function(k,f,meta){const w=(S=="world"?(k=="wild"||k=="trainer"):k!="raid")&&SV.on()&&G.team.some(u=>G.mons[u].hp>0);let bio=0;try{if(OW&&OW.px!=null)bio=o3BioId(OW.px|0,OW.py|0)}catch(e){}svPrev={};const r=_s.apply(this,arguments);if(w&&B&&S=="battle"){B.sv=1;B.svb=bio;draw()}return r}}
// v148：所有野生遭遇（碰撞、警戒追擊、派出寶可夢、⚔️）都改走橫向對戰；訓練家維持即時戰
{const _fs=fbStart;fbStart=function(w){try{if(SV.on()&&S=="world"&&w&&!w.tr&&!O3.fb&&OW.W.includes(w)&&G.team.some(u=>G.mons[u].hp>0)){stm();if(G.sta<1){owMsg("⚡體力不足，野生寶可夢不想理你（每10分鐘恢復1點）");OW.cd=5;return}
   const i=OW.W.indexOf(w);OW.W.splice(i,1);STX={ow:1};start("wild",[w.f],"");if(B){B.svw={king:!!w.king,f:w.f};if(w.king)B.log.push("👑 擬王種！血量是一般的 10 倍，打贏可得祈願碎片 +0.5");try{if(AR[w.a]&&AR[w.a][2])B.hid=1}catch(e){}draw()}return}}catch(e){console.error(e)}return _fs.apply(this,arguments)}}
{const _w=win;win=function(){const v=B&&B.svw;const r=_w.apply(this,arguments);if(v){try{if(v.king){G.ow.kq=(G.ow.kq||0)+1;G.ow.wf=Math.round(((G.ow.wf||0)+.5)*10)/10;B.log.push(`👑 擊敗擬王種！🌟 祈願碎片 +0.5（累計 ${G.ow.wf.toFixed(1)}）`)}if(typeof gm2Won=="function")gm2Won(v.f);draw()}catch(e){console.error(e)}}return r}}

// v159：野外訓練家也走橫向對戰（原本 layer_fb3 會攔成即時戰）
{const _t=trainer;trainer=function(){if(S=="world"&&SV.on()&&G.team.some(u=>G.mons[u].hp>0)&&!O3.fb){let bio=0;try{bio=o3BioId(OW.px|0,OW.py|0)}catch(e){}svPrev={};S="svx";STX={ow:1};try{_t.apply(this,arguments)}finally{if(S=="svx")S="world"}if(B&&S=="battle"){B.sv=1;B.svb=bio;try{svTrans()}catch(e){}draw()}return}return _t.apply(this,arguments)}}
// 舊版本按過「改即時戰」的人：清掉設定
try{sessionStorage.removeItem("svoff")}catch(e){}
