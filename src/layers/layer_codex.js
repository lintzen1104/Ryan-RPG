// ===== v209 人物誌＋對話頭像＋巨像解放 =====
// 頭像 chars/pt/<id>.webp（src/tools/portrait/render.py：Blender 正交鏡頭對準頭骨、半身、透明底）。
// 人物誌：在劇情裡見過的人才會出現；每則介紹依完成的章節逐條解鎖（不會提前透露）。
const CXD=[
 ["num12","{P}","晨鐘鎮的見習巡禮者",[["pro","在古殿門口被撿到的孩子，從小就聽得見寶可夢的心聲。手裡一直握著一枚破掉的舊印章。"],["c12","在影爐第一次親手淨化了影子。「聽」，原來是能把牠們帶回來的力量。"],["c24","八百年來，第一個問神「你想要什麼」的人。"]]],
 ["num19","天朗","青梅竹馬・自稱勁敵",[["pro","和主角一起在晨鐘鎮長大，嘴上說著一定要贏，卻總是第一個衝出去保護別人。"],["c18","「我一直想贏你，是因為怕你走得太遠就不回頭。」"],["c25","晨鐘巡邏隊隊長。明年的巡禮者選拔，他說這次一定贏。"]]],
 ["num21","司辰","晨鐘鎮的巡禮者・師父",[["pro","教主角「先聽，再開口」的人。溫和、博學，總在星燈下講古老的故事。"],["c16","十七年前，北方的小天裂奪走了他的家人。"],["c24","他花了十七年教人怎麼聽，最後才想起自己該聽的是什麼。"]]],
 ["num6","翡月","翠苔森林的守人",[["c2","世代守護翠苔古殿的一族。對外人很冷淡，對森林的孩子卻溫柔得不像話。"],["c6","「根還在，就還會再發芽。」"]]],
 ["num9","墨鴉","收錢辦事的盜賊",[["c3","前盜賊團的頭目，嘴上說只認錢，其實最重義氣。"],["c12","在影爐裡找回了以前的夥伴。"]]],
 ["num10","玄焰","師父的第一個弟子",[["c4","「守護人的，是力量。」北方雪山巡禮歸來的師兄，用火說話。"],["c22","終於知道力量是從哪裡來的。"]]],
 ["num2","瑟拉","縫合天空的聖女",[["c5","古書裡記載的人物，只留下一段影子在神殿裡等待。"],["c23","她把最後一道縫線，交給了一個會被人撿到的孩子。"]]],
 ["num16","霜燼","黎明教團・執燈人",[["c6","沉默而疲憊的教團幹部，說話從不拐彎。"],["c18","他加入教團，是為了讓天空永遠不再裂開。"],["c23","夜空裡多了一道白色的光。"]]],
 ["num3","桃夜","熔心神殿的巫女",[["c7","背負家族債務的年輕巫女。哭過之後，選擇自己做決定。"],["c9","「巫女的家族守的是神殿，不是家族自己。」"]]],
 ["num14","紅蓮","護殿劍士",[["c7","從小跟在巫女身邊的劍士，手從不離開劍柄，話很少。"],["c9","說話之前，總要先打一場。"]]],
 ["num20","朱音","祭典舞者・情報販子",[["c8","據說連野生寶可夢都會出來看她跳舞。情報很準，價錢很怪。"],["c18","「一個人跳，叫做練習。」"]]],
 ["num15","赤縛","黎明教團・守爐人",[["c8","教團最粗暴的幹部，影爐的主人。"]]],
 ["num1","緋鴉","黎明教團・掩燈人",[["c8","總是笑著的教團幹部，似乎和某位盜賊有舊。"]]],
 ["num17","澄汐","沉潮聖堂的水之祭司",[["c10","溫柔的祭司，用歌聲安撫海裡的孩子。"],["c12","水之祭司的淨化，要花一整年。"]]],
 ["num11","白葦","黎明教團・司祭",[["c10","不打架的教團司祭，會問最難回答的問題。"],["c19","第一次答不出教主的問題。"]]],
 ["num18","金曜","金曜商會會長",[["c11","笑容可掬的大商人，帳算得比誰都清楚。"],["c16","「金曜商會一直站在……會贏的那一邊。」"]]],
 ["num8","霜璃","雪原的公主",[["c13","守著雪原中央那個焦黑圓圈的少女。嘴硬，心軟。"],["c15","她扛著一個很沉重的姓氏。"],["c17","艾瑟倫王族最後的工作，由她完成。"]]],
 ["num7","銀紗","前教團研究員",[["c14","在地下研究所裡等待巡禮者的研究員。她不想再寫下一篇論文。"]]],
 ["num4","夜鈴","實驗體 07",[["c14","和主角一樣聽得見星核的女孩。她記得自己有名字。"],["c18","她小時候，有個哥哥每天晚上會叫她的名字。"]]],
 ["num13","魅瞳","影界的少女",[["c21","八百年來被遺忘的聲音，全部加起來，就是她。"]]],
 ["num5","瞬詠","夢裡的聲音",[["c24","被撕開以前，那位神真正的聲音。"]]]];
function cxSeenCh(ch){try{const s=sxG();if(s.dn[ch])return true;const C=SXC.find(c=>c.id==ch);return!!(C&&(C.sc||[]).some(([id])=>s.seen[id]))}catch(e){return false}}
function cxMet(e){return e[0]=="num12"||cxSeenCh(e[3][0][0])}
function cxPt(id){return"chars/pt/"+id+".webp"}
function cxUi(){sxCss();let r=document.getElementById("cxUi");if(r){r.remove();return}r=document.createElement("div");r.id="cxUi";
 r.style.cssText="position:fixed;inset:6vh 5vw;z-index:430;background:rgba(10,12,26,.97);border:1px solid #e8c87a;border-radius:14px;padding:16px;color:#f3e6c4;overflow:auto;font-family:'Noto Serif TC',serif";
 const met=CXD.filter(cxMet);let h=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px;color:#e8c87a;letter-spacing:3px">👥 人物誌　${met.length}／${CXD.length}</b><span class="sxB" id="cxX">關閉</span></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin-top:12px">`;
 CXD.forEach((e,i)=>{const m=cxMet(e);h+=`<div class="cxC" data-i="${i}" style="cursor:${m?"pointer":"default"};border-radius:10px;overflow:hidden;background:linear-gradient(#1d2442,#11152a);border:1px solid rgba(232,200,122,${m?.5:.15});text-align:center">
   <img src="${cxPt(e[0])}" style="width:100%;aspect-ratio:4/5;object-fit:cover;display:block;${m?"":"filter:brightness(0) opacity(.35)"}" onerror="this.style.opacity=.2">
   <div style="font-size:12.5px;padding:5px 2px 6px;color:${m?"#f3e6c4":"#666"}">${m?sxTx(e[1]):"？？？"}</div></div>`});
 h+=`</div><div id="cxD"></div>`;r.innerHTML=h;document.body.appendChild(r);document.getElementById("cxX").onclick=()=>r.remove();
 r.querySelectorAll(".cxC").forEach(c=>c.onclick=()=>{const e=CXD[+c.dataset.i];if(!cxMet(e))return;const D=document.getElementById("cxD");
  D.innerHTML=`<div style="display:flex;gap:14px;margin-top:16px;padding:14px;border-radius:12px;background:rgba(255,255,255,.05);align-items:flex-start;flex-wrap:wrap">
   <img src="${cxPt(e[0])}" style="width:150px;border-radius:10px;background:linear-gradient(#28305a,#141830)">
   <div style="flex:1;min-width:180px"><div style="font-size:20px;font-weight:700;color:#e8c87a;letter-spacing:2px">${sxTx(e[1])}</div><div style="font-size:12px;color:#b9c3dd;margin:2px 0 10px">${e[2]}</div>
   ${e[3].map(([ch,t])=>cxSeenCh(ch)?`<div style="font-size:13.5px;line-height:1.75;margin:6px 0">${sxTx(t)}</div>`:`<div style="font-size:12.5px;color:#666;margin:6px 0">（主線推進後解鎖）</div>`).join("")}</div></div>`;D.scrollIntoView({behavior:"smooth"})})}
// 對話框頭像（名字前面的小圓框）：劇情裡名字還是「？？？」時不顯示，避免先看到長相
{const _s=sxSay;sxSay=function(st){const r=_s.apply(this,arguments);try{const nm=document.getElementById("sxNm");if(nm){const who=st.say,id=who=="pc"?"num12":who,name=st.nm||(who=="pc"?"":SXN[who]||"");let im=document.getElementById("sxPt");
  const ok=/^num\d+$/.test(id)&&!/？/.test(name)&&st.style!="heart"&&st.style!="dream"&&!(G.ow.snd&&G.ow.snd.pt===0);
  if(!im){im=document.createElement("img");im.id="sxPt";im.style.cssText="width:46px;height:46px;border-radius:50%;object-fit:cover;object-position:50% 12%;border:1.5px solid currentColor;background:#1a2040;flex:none";im.onerror=()=>im.style.display="none"}
  if(ok){im.src=cxPt(id);im.style.display="";if(im.parentNode!==nm)nm.insertBefore(im,nm.firstChild)}else if(im.parentNode)im.remove()}}catch(e){}return r}}
// ---------- 巨像解放（第二十章之後）----------
// 每一具神域巨像第一次被擊敗（G.ow.czw）時，牠會回答「想留在這片大地上」，計入解放數。焚世終焉神在第二十章已經解放。
const CXL={ryu:["……時間、空間、還有影子……我曾經是三樣東西的一部分。","現在，我只想當一條會看日落的龍。"],kage:["……我替神做了八百年的惡夢。","讓我睡一覺吧。醒來的時候，我想夢見好事。"],umi:["……海，是我留在這片大地的心跳。","我不回去了。潮水還需要有人記得它的節奏。"],
 rinne:["……生與死，我在兩邊來回了好多次。","這一次，我選擇留在活著的這一邊。"],tenryu:["……天空裂開的時候，我是第一個掉下來的。","所以我要最後一個離開。在那之前，讓我守著天空。"],shingetsu:["……我是神的夢。夢不會說話，只會發光。","可是你聽見了。那我就繼續發光吧。"],
 kaiten:["……海和天，原本是一條線。","我想當那條線。讓它們永遠別分開。"],nisshoku:["……我遮住過太陽。","現在我想看它升起來，一次就好。"],kokuryu:["……我吞掉了很多東西。光、聲音、名字。","把名字還給你們。我自己的，我想留著。"],raijin:["……我是神的劍，也是神的腳步。","劍可以放下了。我想用自己的腳，走遍這片大地。"]};
function cxLib(){const s=sxG();s.lib=s.lib||{};return s.lib}
function cxLibN(){const L=cxLib();let n=0;for(const k in L)if(L[k])n++;return n}
setInterval(()=>{try{if(typeof G=="undefined"||!G.ow||!G.ow.sx||S!="world"||SXR.on||SXR.busy||SQK.tk)return;const s=sxG();if(!s.dn||!s.dn.c20)return;const L=cxLib();if(!L.enma){L.enma=1;try{save()}catch(e){}}
 const W=G.ow.czw||{};for(const k in CXL){if(L[k]||!W[k])continue;L[k]=1;const z=(typeof CZ!="undefined"&&CZ.find(c=>c.k==k))||{n:"巨像"},n=cxLibN();
  SXS["lib_"+k]=[{fade:1,d:.01},{art:"../col/"+k+"_c",cap:z.n,ms:2600},{say:"heart",nm:z.n,t:CXL[k][0],style:"heart",col:z.c||"#ffd27a"},{say:"heart",nm:z.n,t:CXL[k][1],style:"heart",col:z.c||"#ffd27a"},{narr:"巨像沒有回應遠方的呼喚。祂選擇留在這片大地上。（巨像解放 "+n+"／11）",ms:3200},{fade:0,d:.6}];
  sxScene("lib_"+k).then(()=>{try{G.money+=1500000;G.ow.wf=Math.round(((G.ow.wf||0)+1)*10)/10;gnItem("巨像解放 "+n+"／11・$1,500,000・祈願碎片 +1");if(n>=11){G.ss=G.ss||{};G.ss.ti=G.ss.ti||[];if(!G.ss.ti.includes("十一巨像的友人"))G.ss.ti.push("十一巨像的友人");G.ow.wt=(G.ow.wt||0)+5;gnQuest("✦ 十一巨像全部解放");gnItem("稱號：「十一巨像的友人」・祈願卷 ×5")}save()}catch(e){}});break}}catch(e){}},2500);
function cxLibUi(){sxCss();let r=document.getElementById("cxLb");if(r){r.remove();return}r=document.createElement("div");r.id="cxLb";
 r.style.cssText="position:fixed;inset:8vh 6vw;z-index:430;background:rgba(18,10,8,.96);border:1px solid #ff9a5a;border-radius:14px;padding:16px;color:#f6e6d4;overflow:auto;font-family:'Noto Serif TC',serif";
 const L=cxLib(),on=cxSeenCh("c20")&&sxG().dn&&sxG().dn.c20;let h=`<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:18px;color:#ffb27a;letter-spacing:3px">🗿 巨像解放　${cxLibN()}／11</b><span class="sxB" id="cxLbX">關閉</span></div>
  <div style="font-size:12.5px;color:#c9b4a2;margin:6px 0 12px">${on?"在「魔王對決・神域巨像」第一次擊敗一具巨像，牠就會選擇留在這片大地上。":"主線推進後開放。"}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px">`;
 const ks=["enma"].concat(Object.keys(CXL));ks.forEach(k=>{const z=(typeof CZ!="undefined"&&CZ.find(c=>c.k==k))||{n:k},got=!!L[k];h+=`<div style="border-radius:10px;overflow:hidden;background:#1d1210;border:1px solid rgba(255,154,90,${got?.7:.2});text-align:center"><img src="col/${k}_c.webp" style="width:100%;height:110px;object-fit:contain;${got?"":"filter:grayscale(1) brightness(.35)"}"><div style="font-size:12.5px;padding:4px 2px 6px">${z.n}${got?"　✔":""}</div></div>`});
 r.innerHTML=h+"</div>";document.body.appendChild(r);document.getElementById("cxLbX").onclick=()=>r.remove()}
// 劇情回顧加按鈕
{const _r=sxReview;sxReview=function(){_r.apply(this,arguments);try{const r=document.getElementById("sxRv"),x=document.getElementById("sxRvX");if(!r||!x)return;
 const add=(id,t,f)=>{if(document.getElementById(id))return;const b=document.createElement("span");b.className="sxB";b.id=id;b.textContent=t;b.style.marginRight="8px";b.onclick=()=>{r.style.display="none";f()};x.parentNode.insertBefore(b,x)};
 add("sxRvC","👥 人物誌",cxUi);if(sxG().dn&&sxG().dn.c20)add("sxRvB","🗿 巨像解放",cxLibUi)}catch(e){}}}
