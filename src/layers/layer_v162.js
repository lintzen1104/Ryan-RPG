// ===== v162：Blender 野外對戰場景、飛行高度（浮島要飛高才能降落）、神域巨像進度系統 =====
// ---------- 1. 橫向對戰：Blender 3D 場景（bio/<kind>.webp），夜晚用濾鏡 ----------
const BIOL={};function bioOk(k){const v=BIOL[k];if(v===1)return true;if(v===undefined){BIOL[k]=0;const i=new Image();i.onload=()=>{BIOL[k]=1;try{if(S=="battle"&&B&&B.sv)draw()}catch(e){}};i.onerror=()=>{BIOL[k]=-1};i.src=BIOB+k+".webp"}return false}
const BIOK=["grass","autumn","desert","snow","volcano","swamp","sakura","crystal","beach"],BIOB=location.pathname.replace(/[^/]*$/,"")+"bio/";
{const st=document.createElement("style");st.textContent=`.svS .b3d{position:absolute;inset:0;background:center/cover no-repeat;z-index:0}
.svS.has3d>div[style*="pixelated"]{display:none}
.svS.has3d>div[style*="z-index:5"]{display:none}
.svS.has3d .spr img.px{filter:drop-shadow(0 4px 2px rgba(0,0,0,.35)) drop-shadow(0 0 1px rgba(0,0,0,.6))}`;document.head.appendChild(st)}
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.sv||B.cz||h.indexOf("svS")<0)return h;try{const k=BIOK[B.svb||0]||"grass",n=(OW.dk||0)>.08;if(!bioOk(k))return h;let i=h.indexOf('<div class="svS');if(i<0)i=h.indexOf("<div class=svS");if(i<0)return h;const j=h.indexOf(">",i);
  const open=h.slice(i,j).replace("svS","svS has3d");return h.slice(0,i)+open+`><div class=b3d style="background-image:url(${BIOB}${k}.webp);${n?"filter:brightness(.6) saturate(.75)":""}"></div>${n?`<div class=b3d style="background:linear-gradient(rgba(10,20,70,.45),rgba(10,20,60,.25));mix-blend-mode:multiply"></div>`:""}`+h.slice(j+1)}catch(e){return h}}}
// ---------- 2. 飛行高度 ----------
O3.alt=0;let altV=0;
{const st=document.createElement("style");st.textContent=`#altW{position:fixed;z-index:61;display:flex;flex-direction:column;gap:6px;align-items:center}
#altW button{width:46px;height:46px;border-radius:50%;margin:0;padding:0;font-size:20px;border:2px solid #9ae8ff;background:radial-gradient(circle at 40% 35%,#6ad0ff,#1a5a9a);color:#fff;box-shadow:0 3px 10px #0008}
#altW b{font:bold 11px sans-serif;color:#fff;text-shadow:0 1px 2px #000;background:#0008;border-radius:8px;padding:2px 6px}`;document.head.appendChild(st)}
let altW=null;const ALT_MAX=260;
setInterval(()=>{try{const fly=S=="world"&&G.ow&&G.ow.m==2&&!document.querySelector(".mnp")&&!document.getElementById("gimOv");if(!(G.ow&&G.ow.m==2)){O3.alt=Math.max(0,(O3.alt||0)-.4);O3.fA=null}
  if(!fly){if(altW){altW.remove();altW=null}return}
  if(!altW){altW=document.createElement("div");altW.id="altW";altW.innerHTML='<button id=altU>⬆</button><b id=altT></b><button id=altD>⬇</button>';document.body.appendChild(altW);
   const hold=(id,v)=>{const b=altW.querySelector(id);b.addEventListener("pointerdown",e=>{e.preventDefault();altV=v});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>altV=0))};hold("#altU",1);hold("#altD",-1)}
  {const g=o3G(OW.px,OW.py);if(O3.fA==null||O3.alt!==O3._la)O3.fA=g+(O3.alt||0);O3.fA+=altV*.6;O3.fA=Math.max(g,Math.min(ALT_MAX,O3.fA));O3.alt=O3.fA-g;O3._la=O3.alt}const q=o3Scr(14,118);if(q){let X=q.x,Y=q.y,bt=0,rt=0;for(const id of["sxQ","sqQ","evQ"]){const e=document.getElementById(id);if(e&&e.style.display!="none"){const r=e.getBoundingClientRect();if(r.height){bt=Math.max(bt,r.bottom);rt=Math.max(rt,r.right)}}}if(bt>Y){const ab=document.getElementById("actB"),lim=ab?ab.getBoundingClientRect().top:innerHeight;if(bt+8+altW.offsetHeight<lim)Y=bt+8;else X=rt+8}altW.style.left=X+"px";altW.style.top=Y+"px"}
  altW.querySelector("#altT").textContent="海拔 "+Math.round((O3.fA||0)-O3WL)+"m"}catch(e){}},50);
addEventListener("keydown",e=>{if(S=="world"&&G.ow&&G.ow.m==2){if(e.key=="r"||e.key=="R")altV=1;if(e.key=="f"||e.key=="F")altV=-1}});addEventListener("keyup",e=>{if("rRfF".includes(e.key))altV=0});
// 高空雲層
{const _h=owHud;owHud=function(c,tm){try{const a=O3.alt||0;if(S=="world"&&a>2.5){const t=performance.now()/1000,k=Math.min(1,(a-2.5)/3);c.save();for(let i=0;i<7;i++){const x=((i*97+t*22)%(420))-40-O3X,y=40+((i*53)%260);c.fillStyle=`rgba(255,255,255,${.18*k})`;c.beginPath();c.ellipse(x,y,60,14,0,0,6.283);c.fill()}c.restore()}}catch(e){}_h.apply(this,arguments)}}
// 浮島：高度要夠才能降落
{const need=s=>Math.max(1.5,s.h-2.6);let tk=0;setInterval(()=>{try{const b=document.getElementById("isleGo");if(!b||typeof ISL=="undefined")return;const s=ISL.find(q=>q.x!=null&&Math.hypot(q.x-OW.px,q.y-OW.py)<4);if(!s||G.ow.m!=2||PL()<s.lv)return;
  if((O3.alt||0)<need(s)){b.textContent=`☁️ ${s.n} 在上空——按 ⬆ 爬升到離地 ${Math.round(need(s))}m 才能降落（目前離地 ${Math.round(O3.alt||0)}m）`;b.style.opacity=.6;b.onclick=()=>owMsg(`☁️ 再飛高一點！需要離地 ${Math.round(need(s))}m`)}}catch(e){}},120)}
// ---------- 3. 神域巨像：最佳戰績、傷害里程碑、神域之證（保底收服） ----------
const CZMS=[[.25,"星之砂 ×3000",()=>{if(G.ss)G.ss.sd+=3000}],[.5,"祈願碎片 +0.5、神域之證 +1",()=>{G.ow.wf=Math.round(((G.ow.wf||0)+.5)*10)/10;G.ow.czp=(G.ow.czp||0)+1}],[.75,"$1,000,000、神域之證 +2",()=>{G.money+=1e6;G.ow.czp=(G.ow.czp||0)+2}]],CZP_NEED=10;
function czRec(k,f){try{const pct=Math.max(0,Math.min(1,1-Math.max(0,f.hp)/mh(f))),o=G.ow;o.czb=o.czb||{};o.czm=o.czm||{};const prev=o.czb[k]||0;if(pct>prev)o.czb[k]=pct;const got=o.czm[k]=o.czm[k]||[],msg=[];
  CZMS.forEach(([p,n,fn],i)=>{if(pct>=p&&!got.includes(i)){got.push(i);fn();msg.push(`${Math.round(p*100)}%：${n}`)}});save();
  const t=`📊 本次對巨像造成 ${Math.round(pct*100)}% 傷害（最佳 ${Math.round(o.czb[k]*100)}%）`+(msg.length?`　🎖️ 里程碑獎勵：${msg.join("；")}`:"");if(B&&B.log)B.log.push(t)}catch(e){}}
{const _l=lose;lose=function(){if(B&&B.cz&&!B.czr){B.czr=1;czRec(B.cz,B.foes[0])}return _l.apply(this,arguments)}}
{const _r=run;run=function(){if(B&&B.cz&&!B.czr){B.czr=1;czRec(B.cz,B.foes[0])}return _r.apply(this,arguments)}}
{const _w=win;win=function(){if(B&&B.cz&&!B.czr){B.czr=1;const f=B.foes[0];f.hp=0;czRec(B.cz,f);G.ow.czp=(G.ow.czp||0)+3}return _w.apply(this,arguments)}}
function czPity(k){const z=czBy(k),o=G.ow;if((o.czp||0)<CZP_NEED){M=`神域之證不足（需要 ${CZP_NEED}，目前 ${o.czp||0}）`;return draw()}if(!((czG().w||{})[k]>0)&&!(o.czb&&o.czb[k]>=1)){M="必須至少擊敗過這隻巨像一次";return draw()}
  o.czp-=CZP_NEED;const mm=newMon(z.id,Math.min(LM,Math.max(60,topL())));mm.fm=z.fm;mm.cz=z.k;mm.hp=mh(mm);save();M=`🌌 以神域之證締結契約：${z.n} 成為你的夥伴！`;draw()}
{const _u=colUi;colUi=function(){let h=_u.apply(this,arguments);try{const o=G.ow;o.czb=o.czb||{};const head=`<div class=card style="border-color:#ffd34a"><b>🎖️ 神域之證 ${o.czp||0}／${CZP_NEED}</b><br><small>打倒巨像 +3；單場傷害達 50%／75% 里程碑各給 1／2 枚（每隻各一次）。集滿 ${CZP_NEED} 枚可以和「曾擊敗過」的巨像締結契約，必定收服。<br>每隻巨像的傷害里程碑：25% 星之砂 3000・50% 祈願碎片 +0.5・75% $1,000,000。</small></div>`;
  h=h.replace('</small></div>',"</small></div>"+head);
  for(const z of CZ){const b=o.czb[z.k]||0,won=(czG().w||{})[z.k]>0||b>=1,i=h.indexOf(`<b style="color:${z.c};font-size:16px">${z.n}</b>`);if(i<0)continue;const j=h.indexOf("<div class=czdays>",i);if(j<0)continue;
   h=h.slice(0,j)+`<div style="margin:4px 0"><div style="height:6px;border-radius:3px;background:#0008;overflow:hidden"><i style="display:block;height:100%;width:${b*100}%;background:linear-gradient(90deg,${z.c},#fff)"></i></div><small>最佳戰績 ${Math.round(b*100)}%${won?" ・🏆 已擊敗":""}</small>${won&&(o.czp||0)>=CZP_NEED?bt("📜 締結契約（神域之證 ×"+CZP_NEED+"）",`czPity('${z.k}')`,0,"pri"):""}</div>`+h.slice(j)}}catch(e){}return h}}
// 擊敗紀錄要永久保存（czG 每日重設的 w 改存到 G.ow.czw）
{const _w=win;win=function(){const k=B&&B.cz;const r=_w.apply(this,arguments);if(k){G.ow.czw=G.ow.czw||{};G.ow.czw[k]=(G.ow.czw[k]||0)+1;G.ow.czb=G.ow.czb||{};G.ow.czb[k]=1}return r}}
