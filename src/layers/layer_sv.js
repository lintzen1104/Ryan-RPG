// ===== 橫向對戰：野外撞見野生寶可夢 → 切到橫向舞台的回合制戰鬥（直拿＝縮小框，橫拿＝全螢幕） =====
const SV={on:()=>{try{return !sessionStorage.getItem("svoff")}catch(e){return true}}};window.svOff=()=>{try{sessionStorage.setItem("svoff",1)}catch(e){}try{owMsg("下次遇到野生寶可夢改用即時戰鬥（重新開啟遊戲後會恢復橫向對戰）")}catch(e){}draw()};
{const _s=start;start=function(k,f,meta){
  if(k=="wild"&&STX&&STX.ow&&S=="world"&&SV.on()&&G.team.some(u=>G.mons[u].hp>0)){const s0=S;S="svx";try{return _s.call(this,k,f,meta)}finally{if(S=="svx")S=s0}}
  return _s.apply(this,arguments)}}
{const st=document.createElement("style");st.textContent=`
.svw{position:relative;border-radius:16px;overflow:hidden;border:2px solid #2d4a7a;background:#0b1224;box-shadow:0 6px 22px rgba(0,0,0,.5)}
.svS{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden}
.svS .sky{position:absolute;inset:0}.svS .gr{position:absolute;left:0;right:0;bottom:0;height:46%}
.svS .pf{position:absolute;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.28),rgba(0,0,0,.28));}
.svS .spr{position:absolute;display:flex;align-items:flex-end;justify-content:center;filter:drop-shadow(0 6px 4px rgba(0,0,0,.45))}
.svS .spr img{width:100%;height:100%;object-fit:contain}
.svS .me img{transform:scaleX(-1)}
.svS .plate{position:absolute;min-width:36%;padding:5px 9px;border-radius:10px;background:rgba(10,16,34,.82);border:1px solid #fff3;color:#fff;font-size:12px;line-height:1.35}
.svS .plate b{font-size:13px}.svS .hp{height:7px;border-radius:4px;background:#222c;margin-top:3px;overflow:hidden}.svS .hp i{display:block;height:100%}
.svS .hurt{animation:svH .45s}@keyframes svH{0%,100%{transform:translateX(0);filter:brightness(1)}15%{transform:translateX(-9px);filter:brightness(2.2)}35%{transform:translateX(8px)}55%{transform:translateX(-5px)}}
.svS .me.hurt{animation:svH2 .45s}@keyframes svH2{0%,100%{transform:translateX(0)}15%{transform:translateX(-9px);filter:brightness(2.2)}35%{transform:translateX(8px)}55%{transform:translateX(-5px)}}
.svS .dm{position:absolute;color:#fff;font-weight:900;font-size:22px;text-shadow:0 2px 0 #000,0 0 8px #f44;animation:svD 1s forwards;pointer-events:none}
@keyframes svD{0%{transform:translateY(8px) scale(.6);opacity:0}20%{transform:translateY(-6px) scale(1.2);opacity:1}100%{transform:translateY(-34px);opacity:0}}
.svS .enter{animation:svE .6s}@keyframes svE{from{transform:translateX(60px);opacity:0}}
.svS img{background:none!important;border:none!important;box-shadow:none!important;border-radius:0!important;padding:0!important;margin:0!important}
.svP{padding:8px}
.svP .log{margin:0 0 6px;max-height:84px;overflow:auto}
@media (orientation:landscape) and (max-height:600px){
 .svw.full{position:fixed;inset:0;z-index:80;border-radius:0;border:none;display:grid;grid-template-columns:minmax(0,1fr) min(44vw,400px)}
 .svw.full .svS{aspect-ratio:auto;height:100%}
 .svw.full .svP{overflow:auto;max-height:100vh;background:#0e1730}
 .svw.full .mvgrid{grid-template-columns:1fr 1fr;gap:4px}
 .svw.full .svP button{padding:5px 8px;font-size:12px;margin:2px}
 .svw.full .svP .log{max-height:46px;font-size:12px}
}`;document.head.appendChild(st)}
const SVB=[["#7ec8ff","#cfeeff","#5fae4a","#3d8a3a"],["#e9a36a","#ffd9a8","#b8793a","#8a5522"],["#f0c878","#ffe9b0","#e3cc8a","#c8a95a"],["#b9d8f2","#f4fbff","#eef4ff","#cfdcec"],["#4a2a2a","#a8452a","#4a3c3c","#2a2020"],["#6a8a6a","#aac0a0","#4a6a3a","#2f4a2a"],["#f5b6d0","#ffe4ef","#8fcf8a","#5fae60"],["#5a78c8","#bcd0ff","#7aa8d8","#4a78b0"]];
let svPrev={};
function svSide(m,o,side){const pct=Math.max(0,Math.min(100,m.hp/mh(m)*100)),col=pct>50?"#4adf6a":pct>20?"#e8c93a":"#e84a4a";const key=side+m.u;const prev=svPrev[key];const hurt=prev!=null&&m.hp<prev&&prev>0;svPrev[key]=m.hp;
  const d=hurt?`<div class=dm style="${side=="f"?"right:22%;top:30%":"left:24%;top:52%"}">-${prev-m.hp}</div>`:"";return{pct,col,hurt,d}}
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.sv||B.kind!="wild")return h;
  try{const f=B.foes[B.fi],me=G.mons[B.act],bi=SVB[B.svb||0]||SVB[0];f.u=f.u||"foe";const a=svSide(f,0,"f"),b=svSide(me,0,"m"),i=h.indexOf("<div class=log>");if(i<0)return h;
   const nmF=nm(f),nmM=nm(me);const ex=me.xp!=null&&me.need?"":"";
   const stage=`<div class=svS><div class=sky style="background:linear-gradient(${bi[0]},${bi[1]})"></div><div class=gr style="background:linear-gradient(${bi[2]},${bi[3]})"></div>
    <div class=pf style="right:8%;top:46%;width:34%;height:12%"></div><div class=pf style="left:6%;bottom:2%;width:44%;height:15%"></div>
    <div class="spr ${a.hurt?"hurt":""} ${B.svn?"":"enter"}" style="right:11%;top:16%;width:28%;height:38%">${igx(f,"")}</div>
    <div class="spr me ${b.hurt?"hurt":""}" style="left:10%;bottom:6%;width:36%;height:50%">${igx(me,"")}</div>
    <div class=plate style="left:3%;top:5%"><b>${nmF}</b> Lv${f.L}${f.s?" ✨":""}<div class=hp><i style="width:${a.pct}%;background:${a.col}"></i></div><small>${Math.max(0,f.hp)}/${mh(f)}</small></div>
    <div class=plate style="right:3%;bottom:6%"><b>${nmM}</b> Lv${me.L}<div class=hp><i style="width:${b.pct}%;background:${b.col}"></i></div><small>${Math.max(0,me.hp)}/${mh(me)}</small></div>${a.d}${b.d}<button onclick="svOff()" style="position:absolute;right:6px;top:6px;margin:0;padding:3px 8px;font-size:11px;background:#0008;border:1px solid #fff4;border-radius:8px;color:#fff">⚡ 改即時戰</button></div>`;
   B.svn=1;return`<div class="svw full">${stage}<div class=svP>${h.slice(i)}</div></div>`}catch(e){console.error(e);return h}}}
{const _s=start;start=function(k,f,meta){const w=k=="wild"&&STX&&STX.ow&&S=="world"&&SV.on()&&G.team.some(u=>G.mons[u].hp>0);let bio=0;try{bio=o3BioId(OW.px|0,OW.py|0)}catch(e){}svPrev={};const r=_s.apply(this,arguments);if(w&&B&&S=="battle"){B.sv=1;B.svb=bio;draw()}return r}}
