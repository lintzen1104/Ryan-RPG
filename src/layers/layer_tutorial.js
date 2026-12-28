// ===== 教學引導：直接在遊戲畫面上標示要操作的地方（不擋操作）。拿到第一隻寶可夢後開始；各功能解鎖／第一次打開時再引導 =====
{const st=document.createElement("style");st.textContent=`
#tuR{position:fixed;z-index:9000;pointer-events:none;border-radius:14px;border:3px solid #ffd34a;box-shadow:0 0 0 9999px rgba(4,8,20,.58),0 0 18px 4px rgba(255,211,74,.75);transition:left .25s,top .25s,width .25s,height .25s;animation:tuP 1.1s ease-in-out infinite}
#tuR.none{border:none;box-shadow:0 0 0 9999px rgba(4,8,20,.58)}
@keyframes tuP{50%{box-shadow:0 0 0 9999px rgba(4,8,20,.58),0 0 30px 10px rgba(255,211,74,.95)}}
#tuB{position:fixed;z-index:9001;max-width:min(340px,calc(100vw - 24px));background:linear-gradient(160deg,#2b3a6b,#1a2146);color:#fff;border:2px solid #ffd34a;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.55;box-shadow:0 8px 28px rgba(0,0,0,.55)}
#tuB b.t{display:block;color:#ffd34a;font-size:15px;margin-bottom:4px}
#tuB .r{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}
#tuB button{margin:0;padding:6px 12px;font-size:13px;border-radius:9px}
#tuB .sk{background:transparent;border:1px solid #789;color:#9ab}
#tuA{position:fixed;z-index:9001;font-size:28px;pointer-events:none;animation:tuA .7s ease-in-out infinite alternate}
@keyframes tuA{to{transform:translateY(8px)}}`;document.head.appendChild(st)}
{
const cvBtn=k=>()=>{const c=document.getElementById("wc"),b=O3BT.find(x=>x.k==k);if(!c||!b)return null;const q=o3Scr(b.x-b.r,b.y-b.r);if(!q)return null;return{left:q.x,top:q.y,width:2*b.r*q.k,height:2*b.r*q.k}};
const cvRect=(x,y,w,h)=>()=>{const c=document.getElementById("wc");if(!c)return null;const q=o3Scr(x,y);if(!q)return null;return{left:q.x,top:q.y,width:w*q.k,height:h*q.k}};
const el=sel=>()=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect();return r.width?{left:r.left,top:r.top,width:r.width,height:r.height}:null};
const MO=()=>!!document.querySelector(".mnp"),W=()=>S=="world"&&!MO();
const TU=[
 {id:"gift",when:()=>S=="world"&&G.team.length>0,t:"🦖 歡迎來到冒險！",x:"我送你一隻「化石翼龍」當飛行工具！牠會幫你越過山、水和森林。接下來我會一步一步帶你認識操作，隨時可以按「跳過」。",btn:"開始教學",act:()=>{owGiftFly()}},
 {id:"move",when:W,t:"🕹️ 移動",x:"在畫面左半邊按住並拖曳就能移動角色。（電腦可用 WASD；右半邊拖曳畫面可轉視角。）",tg:cvRect(0,120,176,200),done:()=>!!OW.j},
 {id:"menu",when:W,t:"☰ 功能選單",x:"所有功能都收在左上角這顆按鈕：隊伍、背包、商店、任務、造型抽獎、合體……點一下打開看看。",tg:el(".mnb"),done:()=>MO()},
 {id:"menu2",when:()=>S=="world"&&MO(),t:"📂 分組展開",x:"點分組名稱會展開子功能。再點一次 ✕ 關閉選單。",tg:el(".mnp"),btn:"知道了"},
 {id:"ride",when:W,t:"🦖 騎乘",x:"按「騎乘切換」騎上化石翼龍：飛行時可以越過山、水和樹木。再按一次下來。",tg:el(".dock button"),done:()=>G.ow&&G.ow.m},
 {id:"fight",when:()=>W()&&!(G.ow&&G.ow.m),t:"⚔️ 戰鬥與捕捉",x:"走近野生寶可夢，按這顆 ⚔️ 就會讓你的寶可夢衝上去戰鬥；🎯 則是丟球捕捉（拖曳瞄準、放開投出）。",tg:cvBtn("fight"),btn:"知道了"},
 {id:"heal",when:W,t:"🏥 寶可夢中心",x:"寶可夢受傷或倒下時，按這裡就能完全回復，免費。",tg:el(".dock .hl"),btn:"知道了"},
 {id:"wish",when:()=>S=="owcos",t:"🌟 造型與祈願",x:"這裡可以換角色造型。抽造型只能用「祈願卷＋巨額金錢」：通關 3D 競技場、打倒擬王種會得到碎片，1.0 碎片可以合成 1 張卷。",btn:"知道了"},
 {id:"arena",when:()=>S=="a3",t:"🏟️ 3D 競技場",x:"生存挑戰：移動躲避、自動攻擊，吃經驗點升級選強化。可以開「雙人共鬥」（難度 ×2，守護者 ×3）。通關能拿祈願碎片！",btn:"知道了"},
 {id:"da",when:()=>S=="da",t:"🌋 極巨大冒險",x:"連續挑戰極巨洞窟，每關可以選擇獎勵。血量只有一次機會，量力而為。",btn:"知道了"},
 {id:"fuse",when:()=>S=="fuse",t:"🧬 合體",x:"酋雷姆 Lv150 以上，加上一隻捷克羅姆或萊希拉姆，就能合體成暗黑／焰白酋雷姆；隨時可以分離。",btn:"知道了"},
 {id:"lm",when:()=>W()&&G.tu&&G.tu.heal,t:"📍 地標與座標",x:"左上角列出了「極巨大冒險洞窟」和「3D 競技場」的座標與距離，要等級夠才開放（🔒 表示等級不足）。自己走過去找找看，光柱在遠處也看得到！",tg:cvRect(8,60,260,30),btn:"知道了"},
 {id:"gim",when:()=>W()&&G.tu&&G.tu.lm&&typeof GM!="undefined"&&GM.some(g=>Math.hypot(g.x-OW.px,g.y-OW.py)<12),t:"🧩 地圖機關",x:"野外散落著各種機關：踩符文、限時光球、記憶石柱、挖土堆、許願泉、傳送石、點燈、追光靈、屬性問答、藏寶圖、守護者……名稱前有 🔒 代表要更高等級。完成後會在小地圖留下青綠色菱形標記。",btn:"知道了"},
{id:"mount3",when:()=>W()&&G.tu&&G.tu.ride&&!(G.ow&&G.ow.m),t:"🐎 三種坐騎",x:"你有<b>陸、水、空</b>三種坐騎：🐎 陸行坐騎可以直接<b>翻越山脈</b>、🌊 水上坐騎可以<b>渡海</b>、🦖 飛行坐騎什麼都能越過。按「騎乘切換」會依序換騎；在 ☰ 選單的「騎乘抽獎」頁可以抽新坐騎、更換每一類出戰的坐騎。",btn:"知道了"},
{id:"act",when:()=>W()&&document.querySelector("#actW")&&getComputedStyle(document.querySelector("#actW")).display!="none",t:"✋ 互動鈕",x:"靠近機關、地標、浮島時，左側會出現 ✋。按下去就能互動；附近沒有東西時，它會告訴你最近的機關在哪個方向。",tg:el("#actW"),btn:"知道了"},
{id:"alt",when:()=>W()&&G.ow&&G.ow.m==2&&document.querySelector("#altW"),t:"⬆️ 飛行高度",x:"騎飛行坐騎時可以用 ⬆⬇ 調整高度（電腦：R／F）。天空中有 <b>7 座浮島</b>，飛到島的正下方、高度夠了就能降落挑戰，集滿天之印有最終試煉。",tg:el("#altW"),btn:"知道了"},
{id:"sv",bt:1,when:()=>S=="battle"&&B&&B.sv&&document.querySelector(".mvgrid"),t:"⚔️ 回合制對戰",x:"點招式出手。招式卡上有屬性與威力，<b>效果絕佳</b>的屬性傷害 ×2。也可以換寶可夢、使用道具或丟球（野生寶可夢血越少越好抓）。",tg:el(".mvgrid"),btn:"知道了"},
{id:"svaux",bt:1,when:()=>S=="battle"&&B&&B.sv&&document.querySelector("#btAux"),t:"⏩ 自動與加速",x:"<b>AUTO</b> 會自動挑最有效的招式，<b>×2</b> 讓戰鬥動畫變快。設定會記住。",tg:el("#btAux"),btn:"知道了"},
{id:"box",when:()=>S=="box",t:"📦 隊伍與箱子",x:"這裡管理隊伍（最多 6 隻）與箱子。<b>隊伍第一隻</b>會在大世界跟著你、也是魔王對決的出戰角色。",btn:"知道了"},
{id:"season",when:()=>S=="season",t:"🏆 賽季",x:"每季 28 天，有主題屬性與本季傳說。每天完成 3 個<b>每日研究</b>可拿通行證經驗與團體戰通行證；連續 7 天會觸發<b>突破相遇</b>。星之砂可以在商店換道具。",btn:"知道了"},
{id:"saga",when:()=>S=="saga",t:"📜 主線：天裂紀元",x:"跟著章節目標推進主線，每章完成後回來這裡領獎勵。目前目標也會顯示在大世界左上角。",btn:"知道了"},
{id:"colo",when:()=>S=="colossus",t:"⚔️ 魔王對決・神域巨像",x:"上方是<b>今日魔王</b>（普通／困難／惡夢，每天換，前 5 勝有獎勵）。下方是<b>神域巨像</b>：每隻一週開放 3 天、每天 2 次，打倒後可以收服；累積傷害里程碑會給「神域之證」，集滿 10 枚可以締結契約必定收服。",btn:"知道了"},
{id:"gate",when:()=>S=="gate",t:"🌀 傳送門",x:"玩家等級 250 以上可以設定傳送門，站在想要的地點按「設定」，之後隨時傳送過去。",btn:"知道了"}
];window.owGiftFly=function(){const o=owMo?owMo():(G.ow=G.ow||{});o.mt=o.mt||[];if(!o.mt.includes(142))o.mt.push(142);o.rf=1;o.pk=o.pk||{};if(!o.pk[2])o.pk[2]=142;o.gf=1;try{owMsg("🦖 獲得飛行坐騎：化石翼龍！")}catch(e){}};
let cur=null,TR=null,TB=null,TA=null;
function ensure(){if(TR)return;TR=document.createElement("div");TR.id="tuR";TB=document.createElement("div");TB.id="tuB";TA=document.createElement("div");TA.id="tuA";TA.textContent="👇";document.body.append(TR,TB,TA)}
function hide(){if(TR){TR.remove();TB.remove();TA.remove();TR=TB=TA=null}cur=null}
function mark(id){G.tu=G.tu||{};G.tu[id]=1;try{save()}catch(e){}}
window.tuNext=function(){if(!cur)return;const s=cur;mark(s.id);if(s.act)try{s.act()}catch(e){console.error(e)}hide()};
window.tuSkip=function(){G.tu=G.tu||{};G.tu.off=1;TU.forEach(s=>G.tu[s.id]=1);try{save()}catch(e){}hide()};
function place(){if(!cur)return;const r=cur.tg?cur.tg():null;ensure();
  const vw=innerWidth,vh=innerHeight;let bx,by;
  if(r){const p=6;TR.className="";TR.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+p*2}px;height:${r.height+p*2}px`;TA.style.display="block";
    const below=r.top+r.height/2<vh/2;by=below?r.top+r.height+p+34:Math.max(8,r.top-p-34-TB.offsetHeight);bx=Math.max(8,Math.min(vw-TB.offsetWidth-8,r.left+r.width/2-TB.offsetWidth/2));
    TA.style.left=(r.left+r.width/2-14)+"px";TA.style.top=(below?r.top+r.height+p-2:r.top-p-34)+"px";TA.textContent=below?"☝️":"👇"}
  else{TR.className="none";TR.style.cssText="left:0;top:0;width:0;height:0";TA.style.display="none";bx=(vw-TB.offsetWidth)/2;by=Math.max(12,vh*.28)}
  TB.style.left=bx+"px";TB.style.top=by+"px"}
function show(s){cur=s;ensure();TB.innerHTML=`<b class=t>${s.t}</b>${s.x}<div class=r><button class=sk onclick="tuSkip()">跳過教學</button>${s.btn?`<button class=pri onclick="tuNext()">${s.btn}</button>`:""}</div>`;place()}
setInterval(()=>{try{if(!G||!G.team||!G.team.length||(G.tu&&G.tu.off)||document.getElementById("gimOv")||(G.ow&&!(G.ow.sg&&G.ow.sg.p0))||(typeof SXR!="undefined"&&(SXR.on||!(G.ow&&G.ow.sx&&((G.ow.sx.dn&&G.ow.sx.dn.pro)||(typeof frOn=="function"&&frOn())))))){if(cur)hide();return}
  if(cur){if(cur.done&&cur.done()){mark(cur.id);hide();return}if(cur.when&&!cur.when()&&!cur.keep){hide();return}if(cur.tg&&!cur.tg()&&!cur.btn){hide();return}place();return}
  G.tu=G.tu||{};const inB=S=="battle"||S=="pvp";
  for(const s of TU){if(G.tu[s.id]||(inB&&!s.bt))continue;if(s.when()&&(!s.tg||s.tg())){show(s);break}}}catch(e){}},350);
window.addEventListener("resize",()=>{try{place()}catch(e){}});

}
