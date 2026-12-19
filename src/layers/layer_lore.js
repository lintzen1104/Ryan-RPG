// ===== v204 歷史碎片：機關、觀景點是艾瑟倫的星脈節點與記錄裝置，第一次解開就讀到一段古代記錄 =====
// 存檔 G.ow.lore={n:已取得數,seen:{gm:數,vp:數}}（新欄位）。碎片依序取得；內容依主線進度分級，未到的顯示「記憶太模糊」。
const LORE=[
 [0,"星脈","大地底下流著看不見的河，古人稱之為星脈。草木、風、寶可夢的心跳，都從這條河裡汲水。"],
 [0,"巡禮者","最早的巡禮者不帶武器，只帶一支筆與一盞燈。他們的工作是把每一個節點的聲音記下來。"],
 [0,"星燈","星燈的燈芯是曬乾的燈草，浸過節點旁的泉水。點燈不是為了照明，而是讓星脈知道「這裡有人」。"],
 [0,"兩張王座","艾瑟倫的議事廳有兩張王座，一張給人，一張給寶可夢。兩張王座的扶手刻著同一句話：「先聽，再開口。」","king_mark"],
 [0,"共鳴","古籍記載：能聽見星核的人，百人之中不到一個。王族的血裡帶著這份力量，但並非每一代都會醒。"],
 [1,"守人一族","森林守人與艾瑟倫訂約：人替寶可夢記住名字，寶可夢替人記住森林。違約的那一年，森林會變得很安靜。"],
 [1,"縛心之楔","楔子是黑曜石磨成的，裡面封著一點點影界之火。古王國的法典把製楔列為最重的罪，與弒王同等。"],
 [1,"翠苔古殿","古殿的壁畫裡，有一位女子手持銀針，針尾牽著一條光做的線。畫的旁邊寫著：「縫補者」。"],
 [2,"熔心之火","火山下的火據說從未熄滅。巫女每年把一朵紅蓮投進火裡，那不是祭品，是回信。"],
 [2,"沉潮聖堂","聖堂在漲潮時沉入海中，退潮時浮起。祭司們相信，海浪每一次退去，都會帶走一點悲傷。"],
 [2,"祭典舞","各村的祭典舞看起來不同，但都有「舉手接星」與「背對背轉圈」兩個動作。學者至今爭論它們的來源。"],
 [2,"影爐","古代並沒有「影爐」這個詞。最早的記錄，出現在十五年前一份被燒掉一半的商會帳簿裡。"],
 [3,"小天裂","十五年前，北方的天空裂開過一道小口。那一夜，三個村子被雪埋住。倖存者說，雪是黑色的。"],
 [3,"冰封王都","雪原北端的冰層下有一座城。探險者說，城裡的時鐘全都停在同一個時刻。"],
 [3,"王族的書","王族史書關於天裂只有一行字：「天怒，王殉國。」同一頁的邊緣，有被刀刮掉的痕跡。","king_think"],
 [3,"麵包師傅","雪原檔案館的殘頁上，有人用炭筆寫著：「我們不恨誰。我們只是太餓了。」"],
 [3,"十一","古王國的曆法一年有十一個月。每個月以一位守護之靈命名，最後一個月沒有名字。"],
 [4,"天之印","七座浮島上的天之印，是同一位縫補者在七個夜晚完成的。第八個夜晚的記錄是空白的。"],
 [4,"影界","影界不是地獄。古書形容它是「被忘記的東西去的地方」，就像抽屜最深處。"],
 [4,"名字","有一位祭司寫道：影子寶可夢最先失去的不是力氣，而是名字。所以淨化的第一步，永遠是呼喚。"],
 [4,"巨像","大地各處沉睡著十一具巨像。牧羊人說，巨像翻身的時候，羊群會同時朝同一個方向抬頭。"],
 [4,"黎明","黎明教團的經典第一頁寫著：「我們不信神，我們信明天。」這句話，原本是巡禮者的格言。"],
 [5,"縫補者的信","「給撿到這枚印章的人：針只是一根針。要怎麼縫，由你決定。——S」"],
 [5,"點頭","古籍最後一頁：「那一年，寶可夢的王座沒有點頭，不是因為拒絕，而是因為還在想。王沒有等。」"],
 [5,"晨鐘","晨鐘鎮的鐘聲，據說是仿照星脈的脈動調音的。鎮民說，鐘響時，連最兇的寶可夢都會停下來聽。"]];
function loG(){G.ow.lore=G.ow.lore||{n:0,seen:null};return G.ow.lore}
function loStage(){try{const c=sxG().c;return c>=19?5:c>=13?4:c>=7?3:c>=4?2:c>=1?1:0}catch(e){return 0}}
function loCount(){const gm=G.ow.gm?Object.keys(G.ow.gm).filter(k=>G.ow.gm[k]).length:0,vp=G.ow.vp?Object.keys(G.ow.vp).filter(k=>G.ow.vp[k]).length:0;return{gm,vp}}
setInterval(()=>{try{if(typeof G=="undefined"||!G.ow)return;const L=loG(),c=loCount();if(!L.seen){L.seen=c;L.n=Math.min(LORE.length,c.gm+c.vp);return}
 const add=Math.max(0,c.gm-L.seen.gm)+Math.max(0,c.vp-L.seen.vp);L.seen=c;if(!add)return;
 for(let i=0;i<add&&L.n<LORE.length;i++){L.n++;const f=LORE[L.n-1];try{gnItem("📜 歷史碎片 "+L.n+"／"+LORE.length+"：「"+f[1]+"」")}catch(e){}}try{save()}catch(e){}}catch(e){}},2000);
function loUi(){sxCss();let r=document.getElementById("loUi");if(r){r.remove();return}r=document.createElement("div");r.id="loUi";r.style.cssText="position:fixed;inset:8vh 7vw;z-index:430;background:rgba(18,14,8,.96);border:1px solid #e8c87a;border-radius:14px;padding:18px;color:#f3e6c4;overflow:auto;font-family:'Noto Serif TC',serif";
 const L=loG(),st=loStage();let h=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px;color:#e8c87a;letter-spacing:3px">📜 歷史碎片　${L.n}／${LORE.length}</b><span class="sxB" id="loX">關閉</span></div><div style="font-size:12px;color:#b9a888;margin:6px 0 10px">解開地圖上的機關或第一次登上觀景點，就能讀到一段古代記錄。</div>`;
 LORE.forEach((f,i)=>{const got=i<L.n;h+=`<div style="padding:9px 12px;margin:6px 0;border-radius:10px;background:rgba(255,255,255,${got?.06:.02})"><b style="color:${got?"#e8c87a":"#6d6455"}">${got?"〔"+f[1]+"〕":"〔？？？〕"}</b><div style="font-size:13px;line-height:1.7;margin-top:3px;color:${got?"#f3e6c4":"#6d6455"}">${got?(f[0]<=st?f[2]:"……記憶太模糊。主線推進後，或許能讀懂。"):"尚未取得"}</div>${got&&f[0]<=st&&f[3]?`<img src="sart/${f[3]}.webp" style="display:block;width:100%;max-width:240px;border-radius:8px;margin-top:8px;filter:sepia(.25)">`:""}</div>`});
 r.innerHTML=h;document.body.appendChild(r);document.getElementById("loX").onclick=()=>r.remove()}
{const _r=sxReview;sxReview=function(){_r.apply(this,arguments);try{const r=document.getElementById("sxRv"),x=document.getElementById("sxRvX");if(r&&x&&!document.getElementById("sxRvL")){const b=document.createElement("span");b.className="sxB";b.id="sxRvL";b.textContent="📜 歷史碎片";b.style.marginRight="8px";b.onclick=()=>{r.style.display="none";loUi()};x.parentNode.insertBefore(b,x)}}catch(e){}}}
