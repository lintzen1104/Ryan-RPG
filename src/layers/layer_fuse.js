// ===== v131：寶可夢合體頁（酋雷姆 + 捷克羅姆／萊希拉姆；可分離）=====
function fuseUi(){const cr=G.cr||0,ks=Object.values(G.mons).filter(m=>m.id==646).sort((a,b)=>b.L-a.L);
  const head=`<h3>🧬 寶可夢合體</h3><div class=card><b>結合晶體 ×${cr}</b><br><small>酋雷姆＋捷克羅姆＝暗黑酋雷姆；酋雷姆＋萊希拉姆＝焰白酋雷姆。<br>合體消耗 1 個結合晶體與 1 隻夥伴（夥伴不可在出戰隊伍／道館放置中）；合體後可隨時「分離」，夥伴與晶體都會歸還。<br>取得晶體：擊敗 Boss（捷克羅姆／萊希拉姆／酋雷姆），或在大世界擊敗擬王種（30%）。</small></div>`;
  if(!ks.length)return head+`<div class=card><small>你還沒有酋雷姆。</small></div>`+bt("返回","go('home')");
  const rows=ks.map(m=>{if(m.fm&&FM[m.fm-1]&&FM[m.fm-1].k=="u"){const f=FM[m.fm-1];return card(m,`<div class=btns><small>目前形態：${f.n}</small>`+bt("🔓 分離（歸還"+N[f.p-1]+"與結合晶體）",`owSplit(${m.u})`)+`</div>`)}
    if(m.fm)return card(m,`<small>已是其他形態</small>`);
    return card(m,`<div class=btns>`+FM.map((f,i)=>{if(f.id!=646||f.k!="u")return"";const q=fuseP(m.u,f.p);return bt(`${f.n}（＋${N[f.p-1]}${q?" Lv"+q.L:"：缺"}）`,`evoForm(${m.u},${i})`,!cr||!q,"pri")}).join("")+`</div>`)}).join("");
  return head+rows+bt("返回","go('home')")}
function owSplit(u){const m=G.mons[u],f=m&&m.fm&&FM[m.fm-1];if(!f||f.k!="u")return;const o=mh(m);m.fm=0;m.hp=Math.min(m.hp,mh(m));newMon(f.p,m.L);G.cr=(G.cr||0)+1;M=`${f.n}分離了！${N[f.p-1]}回到寄放區，並取回結合晶體。`;draw()}
{const _w=fbWin;fbWin=function(b){const k=b&&b.w&&b.w.king;_w.apply(this,arguments);if(k&&Math.random()<.3){G.cr=(G.cr||0)+1;try{owMsg("💎 獲得結合晶體！（可到 ☰→隊伍與補給→寶可夢合體 使用）")}catch(e){}}}}
