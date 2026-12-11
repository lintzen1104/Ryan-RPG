// ===== 寶可夢合體頁（酋雷姆 + 捷克羅姆／萊希拉姆；可分離）。條件只看等級：酋雷姆 Lv150 以上，不需要結合晶體 =====
const FUSE_LV=150;
{const _e=evoForm;evoForm=function(u,i){const m=G.mons[u],f=FM[i],c0=G.cr||0;if(f&&f.k=="u"){if(!m||m.L<FUSE_LV)return;G.cr=c0+1;try{_e.call(this,u,i)}finally{G.cr=c0}}else _e.apply(this,arguments)}}
{const _b=fmBtns;fmBtns=function(m){const c0=G.cr||0;G.cr=c0+1;try{return _b.call(this,m)}finally{G.cr=c0}}}
{const _d=draw;draw=function(){G.cr=0;return _d.apply(this,arguments)}}
function fuseUi(){const ks=Object.values(G.mons).filter(m=>m.id==646).sort((a,b)=>b.L-a.L);
  const head=`<h3>🧬 寶可夢合體</h3><div class=card><small>酋雷姆＋捷克羅姆＝暗黑酋雷姆；酋雷姆＋萊希拉姆＝焰白酋雷姆。<br>條件只看等級：酋雷姆 Lv${FUSE_LV} 以上，並提供 1 隻夥伴（不可在出戰隊伍／道館放置中）。合體後可隨時「分離」，夥伴會回到寄放區。</small></div>`;
  if(!ks.length)return head+`<div class=card><small>你還沒有酋雷姆。</small></div>`+bt("返回","go('home')");
  const rows=ks.map(m=>{if(m.fm&&FM[m.fm-1]&&FM[m.fm-1].k=="u"){const f=FM[m.fm-1];return card(m,`<div class=btns><small>目前形態：${f.n}</small>`+bt("🔓 分離（歸還"+N[f.p-1]+"）",`owSplit(${m.u})`)+`</div>`)}
    if(m.fm)return card(m,`<small>已是其他形態</small>`);
    return card(m,`<div class=btns>`+(m.L<FUSE_LV?`<small>需要 Lv${FUSE_LV}（目前 Lv${m.L}）</small>`:"")+FM.map((f,i)=>{if(f.id!=646||f.k!="u")return"";const q=fuseP(m.u,f.p);return bt(`${f.n}（＋${N[f.p-1]}${q?" Lv"+q.L:"：缺"}）`,`evoForm(${m.u},${i})`,m.L<FUSE_LV||!q,"pri")}).join("")+`</div>`)}).join("");
  return head+rows+bt("返回","go('home')")}
function owSplit(u){const m=G.mons[u],f=m&&m.fm&&FM[m.fm-1];if(!f||f.k!="u")return;m.fm=0;m.hp=Math.min(m.hp,mh(m));newMon(f.p,m.L);M=`${f.n}分離了！${N[f.p-1]}回到寄放區。`;draw()}
// 暗黑／焰白酋雷姆：附帶「交錯閃電」(電)與「交錯火焰」(火)
{const _m=mvs;mvs=function(m){const r=_m.apply(this,arguments);if(m&&m.fm&&FM[m.fm-1]&&FM[m.fm-1].k=="u"&&m.id==646){r.push(["交錯閃電",4,120,null,1]);r.push(["交錯火焰",1,120,null,1])}return r}}
// 地圖／戰鬥／競技場的寶可夢圖片也要依型態（fm）切換
owIm=function(id,s,fm){fm=fm||0;const k=id+"_"+s+(fm?"_f"+fm:"");if(!OWIM[k]){const im=new Image();im.onerror=()=>ie(im,id,fm,s);ie(im,id,fm,s);OWIM[k]=im}return OWIM[k]};
{const _a=a3Start;a3Start=function(mode,m){_a.apply(this,arguments);const r=A3&&A3.run;if(r){r.fm=m&&m.fm||0;if(r.p2&&r.pid){const q=(G.team||[]).map(u=>G.mons[u]).find(x=>x&&x.id==r.pid);r.pfm=q&&q.fm||0}}}}
a3Img=function(id,s){try{const r=A3&&A3.run,fm=r&&r.id==id?(r.fm||0):(r&&r.pid==id?(r.pfm||0):0),im=owIm(id,s?1:0,fm);return im&&im.complete&&im.naturalWidth>0?im:null}catch(e){return null}};
