// ===== v210 星願祈禱：傳說寶可夢祈願橫幅（規範 11.6）=====
// 去背圖 lgd/<id>.webp（src/tools/banner/prep.py 從使用者的 pokelegend 圖轉出，lgd/index.json）。
// 橫幅美術全部在 canvas 程式繪製：依 UP 寶可夢主屬性的場景（星空／深海／熔岩／極光／森林／雷雲／神殿／冥界…）、
// 遠中近景、旋轉光芒、符文法陣、屬性粒子、寶可夢輪廓光＋外發光＋倒影、前景雲霧、雕花金框、設計標題、稀有度徽章、視差浮動。
// 貨幣沿用「抽獎券」（G.items.gt）＋金錢（gc()，和原本抽寶可夢相同）；保底資料在 BNR_RULE（數值可再調整）。
// 存檔 G.ow.bn={p5,p4,g,n,h:[…]}（新欄位）。
const BNR_RULE={r5:.008,soft:66,softUp:.06,hard:80,up:.5,r4:.06,p4:10};
const BNR_4=[149,248,373,376,445,635,706,784,887,998,130,131,143,6,9,3,94,212,229,282,448,330,612,697,715,1018,996,934,936,937];
const BNR_TH=[ // 屬性 → [場景, 天頂, 地平, 主光, 副光, 粒子, 主題詞]
 ["sky","#2b4a8a","#f2c79a","#fff2c8","#9fc8ff","mote","萬象之始"],["lava","#2a0606","#ff6a1a","#ffcf5a","#ff4a1a","ember","焚天烈焰"],["sea","#031a3a","#1f6fae","#8fe6ff","#3aa0ff","bubble","深海潮歌"],
 ["forest","#0a2a18","#7fbf5a","#e8ffb0","#5ad07a","leaf","森羅新芽"],["storm","#0c0c2a","#5a4aa0","#fff27a","#8ad8ff","spark","雷霆疾走"],["aurora","#06142e","#5ab8d8","#d8ffff","#8affd0","snow","永凍極光"],
 ["temple","#2a1408","#b8743a","#ffd08a","#ff8a4a","mote","破軍之拳"],["rift","#1a0626","#6a2a8a","#e08aff","#7aff9a","mote","幽毒迷霧"],["desert","#3a1a08","#d8a25a","#ffe6a0","#c8783a","dust","大地脈動"],
 ["sky","#1e4ea8","#bfe4ff","#ffffff","#8ad0ff","feather","蒼穹之翼"],["star","#120a36","#7a3ab8","#ffb8ff","#8ab8ff","star","心靈星域"],["forest","#16280a","#a8c84a","#f8ffb0","#c8e86a","leaf","翠甲微光"],
 ["desert","#241a10","#8a7458","#ffe0a0","#b89a6a","dust","磐石王座"],["rift","#08061a","#3a2a6a","#b89aff","#5a8aff","wisp","冥界彼岸"],["star","#060a26","#3a2a9a","#ffd27a","#7a8aff","star","龍脈天穹"],
 ["rift","#05040a","#3a1a2a","#ff6a8a","#a06aff","wisp","暗夜帷幕"],["temple","#10161e","#6a7a8a","#e8f4ff","#9ab8d8","spark","鋼鐵聖殿"],["star","#2a0a2a","#e88ab8","#fff0f8","#ffb8e0","petal","花月夢境"]];
// 簡短傳說描述（原創文字）
const BNR_D={144:"牠飛過的天空，會下起閃亮的細雪。",145:"雷雲的心臟，羽毛帶著不熄的電光。",146:"傳說只在火山噴發的那年現身。",150:"為了戰鬥而生，卻在尋找存在的理由。",243:"隨雷聲降臨的疾風之獸。",244:"火山誕生時，第一聲吼叫就是牠。",245:"牠走過的水源，會重新變得清澈。",249:"潛伏深海的守護者，一振翅便是暴風。",250:"七色羽翼劃過之處，會出現彩虹。",
 377:"沉睡在古老岩洞裡的巨岩之軀。",378:"冰河期誕生的冰塊，連熔岩也融不掉。",379:"比任何金屬都堅硬的古老鋼鐵。",380:"能折射光線隱身的溫柔之翼。",381:"只對心靈相通的人敞開心扉。",382:"讓海平面上升的原始之海。",383:"讓大陸擴張的原始之地。",384:"在臭氧層飛翔，平息兩位古神的爭鬥。",
 480:"知識之神。與牠對視的人會失去記憶。",481:"情感之神。牠讓人第一次懂得悲傷與喜悅。",482:"意志之神。牠的決心能讓世界保持平衡。",483:"牠的心跳讓時間開始流動。",484:"牠的呼吸讓空間得以延展。",485:"住在火山洞窟深處，血液如熔岩。",486:"傳說牠拉著大陸，讓大地各就各位。",487:"被放逐到反轉世界的神祇。",488:"牠的羽毛能帶來美夢。",
 638:"守護寶可夢、對抗人類的鋼鐵之心。",639:"能一擊撞碎城堡的岩之騎士。",640:"動作輕盈如風的草之劍士。",641:"牠經過的地方會颳起狂風。",642:"牠的尾巴能召來雷雨。",643:"燃燒真實之火的白龍。",644:"擁有理想之雷的黑龍。",645:"牠走過的田地會大豐收。",646:"渴望被填滿的冰之龍。",
 716:"永恆的生命之樹，會分享生命給萬物。",717:"終結的翅膀，吸走生命後沉睡。",718:"監視生態系的秩序守護者。",785:"性情善變的守護神。",786:"天真的守護神，治癒也傷害。",787:"懶惰卻強大的森林守護神。",788:"能淨化一切污穢的海之守護神。",789:"來自異次元的星雲之子。",790:"在硬殼中慢慢成長的星之胚胎。",
 791:"太陽的化身，吞下光芒的獅子。",792:"月亮的化身，在夜空中展開翅膀。",800:"渴望光芒的稜鏡之獸。",888:"英雄之劍，守護國家的傳說之狼。",889:"英雄之盾，以身體擋下一切的狼。",890:"從天而降、吸收能量的巨蛇。",891:"在高塔修行的小小拳士。",892:"一擊必殺的武術宗師。",
 894:"由電能構成的古代巨人。",895:"由龍之力凝聚的古代巨人。",896:"呼出冰霜的白色戰馬。",897:"能看透靈魂的黑色戰馬。",898:"豐饒之王，能讓植物瞬間萌芽。",1001:"由怨念附在木簡上的災厄。",1002:"由怨念附在劍上的災厄。",1003:"由怨念附在鼎上的災厄。",1004:"由怨念附在勾玉上的災厄。",
 1007:"遠古的王者之獸，奔馳於大地。",1008:"來自未來的機械之獸。",1017:"戴著面具的山林小鬼。",1024:"沉睡在地底深處的結晶之龜。",151:"所有寶可夢的祖先，只有心地純潔的人能看見。",251:"能穿越時間的森林守護者。",385:"千年醒來一次，實現一個願望。",386:"來自宇宙的病毒變異而成。",
 489:"在溫暖的海中漂流的小精靈。",490:"能與任何寶可夢心意相通的海之王子。",491:"讓人陷入惡夢的新月之影。",492:"花開之處就有牠的足跡。",493:"傳說用一千隻手創造了世界。",494:"給予觸碰者無窮力量的勝利之星。",647:"為了成為正義劍士而修行的小馬。",648:"牠的歌聲能讓人心隨之起舞。",649:"被古代人改造過的昆蟲。",
 719:"由碳變成的粉紅寶石公主。",720:"能用圓環把任何東西搬過來的惡作劇精靈。",721:"從背上噴出蒸氣的火水之獸。",801:"五百年前打造的人造寶可夢。",802:"潛伏在影子中的格鬥家。",807:"移動時如閃電般的雷獸。",808:"由液態金屬構成的小傢伙。",809:"能把金屬吸收並重塑的巨人。",893:"在森林深處成群生活的叢林猴。",1025:"以毒操控人心的小小支配者。"};
let BNR={list:null,cur:0,img:{},raf:0,cv:null,t0:0};
function bnG(){G.ow.bn=G.ow.bn||{p5:0,p4:0,g:0,n:0,h:[]};return G.ow.bn}
async function bnLoad(){if(BNR.list)return BNR.list;try{BNR.list=await (await fetch("lgd/index.json")).json()}catch(e){BNR.list=[]}return BNR.list}
function bnWeek(){return Math.floor((Date.now()/864e5+3)/7)}
// 本週三個橫幅：限定（傳說）、限定（幻之）、常駐（原本抽寶可夢的規則）
function bnActive(){const L=BNR.list||[],lg=L.filter(x=>x.cat=="legendary"),my=L.filter(x=>x.cat=="mythical"),w=bnWeek(),out=[];
 if(lg.length)out.push({k:"lim1",id:lg[(w*7)%lg.length].id,lim:1});if(my.length)out.push({k:"lim2",id:my[(w*5)%my.length].id,lim:1});
 out.push({k:"std",id:(lg[(w*3+11)%Math.max(1,lg.length)]||{id:493}).id,lim:0});return out}
function bnTy(id){try{return ty(id)}catch(e){return[0]}}
function bnTitle(B){const th=BNR_TH[bnTy(B.id)[0]]||BNR_TH[0];return B.lim?th[6]+"・"+N[B.id-1]:"萬象祈願"}
function bnImg(id){if(BNR.img[id])return BNR.img[id];const im=new Image();im.src="lgd/"+id+".webp";return BNR.img[id]=im}
// ---------- 繪製 ----------
function bnRng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function bnLayerStatic(B,W,H){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d"),th=BNR_TH[bnTy(B.id)[0]]||BNR_TH[0],R=bnRng(B.id*97+13),sc=th[0];
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,th[1]);g.addColorStop(.72,th[2]);g.addColorStop(1,th[1]);x.fillStyle=g;x.fillRect(0,0,W,H);
 // 遠景
 if(sc=="star"||sc=="rift"||sc=="aurora"||sc=="storm"){for(let i=0;i<260;i++){const a=R()*.9+.1;x.fillStyle=`rgba(255,255,255,${a*.8})`;const s=R()<.06?2.2:R()*1.3+.3;x.beginPath();x.arc(R()*W,R()*H*.75,s,0,6.283);x.fill()}
  // 星雲
  for(let i=0;i<5;i++){const rg=x.createRadialGradient(R()*W,R()*H*.6,0,R()*W,R()*H*.6,W*(.2+R()*.25));rg.addColorStop(0,th[4]+"55");rg.addColorStop(1,th[4]+"00");x.fillStyle=rg;x.fillRect(0,0,W,H)}}
 if(sc=="aurora"){for(let k=0;k<3;k++){x.beginPath();for(let i=0;i<=40;i++){const px=i/40*W,py=H*(.18+k*.08)+Math.sin(i*.4+k)*H*.06;i?x.lineTo(px,py):x.moveTo(px,py)}x.lineWidth=H*.12;const ag=x.createLinearGradient(0,0,W,0);ag.addColorStop(0,"#8affd000");ag.addColorStop(.5,k%2?"#8affd055":"#b88aff44");ag.addColorStop(1,"#8affd000");x.strokeStyle=ag;x.filter="blur(10px)";x.stroke();x.filter="none"}}
 if(sc=="sky"||sc=="storm"){for(let i=0;i<14;i++){const cx=R()*W,cy=H*(.15+R()*.45),r=W*(.05+R()*.08);x.fillStyle=sc=="storm"?"rgba(40,30,80,.55)":"rgba(255,255,255,.55)";for(let j=0;j<6;j++){x.beginPath();x.arc(cx+(j-3)*r*.45,cy+Math.sin(j)*r*.15,r*(.5+R()*.4),0,6.283);x.fill()}}}
 // 中景：山／海／森林／神殿剪影
 const ridge=(yb,amp,col,seed)=>{const r2=bnRng(seed);x.fillStyle=col;x.beginPath();x.moveTo(0,H);let y=yb;for(let i=0;i<=60;i++){y=yb-amp*(.4+.6*Math.abs(Math.sin(i*.37+r2()*2)))*(.6+r2()*.4);x.lineTo(i/60*W,y)}x.lineTo(W,H);x.fill()};
 if(sc=="sea"){for(let k=0;k<4;k++){x.fillStyle=`rgba(${20+k*15},${80+k*20},${150+k*20},${.35+k*.12})`;x.beginPath();x.moveTo(0,H);for(let i=0;i<=80;i++){x.lineTo(i/80*W,H*(.62+k*.08)+Math.sin(i*.5+k*1.7)*H*.015)}x.lineTo(W,H);x.fill()}
  for(let i=0;i<10;i++){x.strokeStyle="rgba(180,240,255,.12)";x.lineWidth=W*.02;x.beginPath();const lx=R()*W;x.moveTo(lx,0);x.lineTo(lx+W*.1,H*.7);x.stroke()}}
 else if(sc=="lava"){ridge(H*.7,H*.28,"#1a0505",11);ridge(H*.84,H*.12,"#0a0202",12);x.globalCompositeOperation="lighter";for(let i=0;i<14;i++){x.strokeStyle=`rgba(255,${90+R()*80|0},20,.7)`;x.lineWidth=1+R()*2.5;x.beginPath();let px=R()*W,py=H*(.8+R()*.18);x.moveTo(px,py);for(let j=0;j<6;j++){px+=(R()-.5)*W*.08;py+=R()*H*.03;x.lineTo(px,py)}x.stroke()}x.globalCompositeOperation="source-over"}
 else if(sc=="forest"){ridge(H*.62,H*.16,th[1]+"cc",21);for(let i=0;i<46;i++){const tx=R()*W,tb=H*(.78+R()*.2),th2=H*(.18+R()*.22);x.fillStyle=`rgba(${8+R()*20|0},${30+R()*30|0},${16+R()*12|0},.92)`;x.beginPath();x.moveTo(tx,tb-th2);x.lineTo(tx-th2*.28,tb);x.lineTo(tx+th2*.28,tb);x.fill()}}
 else if(sc=="desert"){ridge(H*.66,H*.18,th[2]+"aa",31);ridge(H*.8,H*.1,th[1]+"dd",32)}
 else if(sc=="temple"){ridge(H*.7,H*.1,th[1]+"dd",41);for(let i=0;i<9;i++){const px=W*(.06+i*.11),pw=W*.028,ph=H*(.35+R()*.12),py=H*.88-ph;const pg=x.createLinearGradient(px,0,px+pw,0);pg.addColorStop(0,"rgba(0,0,0,.6)");pg.addColorStop(.4,th[2]+"99");pg.addColorStop(1,"rgba(0,0,0,.7)");x.fillStyle=pg;x.fillRect(px,py,pw,ph);x.fillStyle="rgba(0,0,0,.5)";x.fillRect(px-pw*.25,py-H*.015,pw*1.5,H*.02)}}
 else if(sc=="rift"){ridge(H*.74,H*.2,"#05030a",51);x.globalCompositeOperation="lighter";const rg=x.createRadialGradient(W*.5,H*.42,0,W*.5,H*.42,W*.35);rg.addColorStop(0,th[3]+"40");rg.addColorStop(1,"#00000000");x.fillStyle=rg;x.fillRect(0,0,W,H);x.globalCompositeOperation="source-over"}
 else ridge(H*.72,H*.16,"rgba(10,10,30,.55)",61);
 // 地面
 const gg=x.createLinearGradient(0,H*.8,0,H);gg.addColorStop(0,"rgba(0,0,0,0)");gg.addColorStop(1,"rgba(0,0,0,.55)");x.fillStyle=gg;x.fillRect(0,H*.8,W,H*.2);
 return c}
function bnRune(x,cx,cy,r,rot,col,a){x.save();x.translate(cx,cy);x.rotate(rot);x.globalAlpha=a;x.strokeStyle=col;x.lineWidth=r*.012;x.shadowColor=col;x.shadowBlur=r*.06;
 for(const k of[1,.86,.62]){x.beginPath();x.arc(0,0,r*k,0,6.283);x.stroke()}
 x.beginPath();for(let i=0;i<=6;i++){const a2=i/6*6.283;i?x.lineTo(Math.cos(a2)*r*.86,Math.sin(a2)*r*.86):x.moveTo(r*.86,0)}x.stroke();
 x.beginPath();for(let i=0;i<=6;i++){const a2=i/6*6.283+.5236;i?x.lineTo(Math.cos(a2)*r*.86,Math.sin(a2)*r*.86):x.moveTo(Math.cos(.5236)*r*.86,Math.sin(.5236)*r*.86)}x.stroke();
 x.font=`${r*.075}px serif`;x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";const rs="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";for(let i=0;i<24;i++){const a2=i/24*6.283;x.save();x.rotate(a2);x.fillText(rs[i],0,-r*.93);x.restore()}
 x.restore()}
function bnFrame(x,W,H,col){x.save();const gd=x.createLinearGradient(0,0,W,H);gd.addColorStop(0,"#fff2c0");gd.addColorStop(.3,"#c8963a");gd.addColorStop(.55,"#fff0b8");gd.addColorStop(.8,"#8a6a2a");gd.addColorStop(1,"#f8e0a0");
 const m=W*.012;x.strokeStyle="rgba(0,0,0,.55)";x.lineWidth=W*.012;x.strokeRect(m,m,W-2*m,H-2*m);x.strokeStyle=gd;x.lineWidth=W*.006;x.strokeRect(m,m,W-2*m,H-2*m);x.lineWidth=W*.0018;x.strokeRect(m*2.2,m*2.2,W-4.4*m,H-4.4*m);
 // 四角花飾
 const corner=(cx,cy,sx,sy)=>{x.save();x.translate(cx,cy);x.scale(sx,sy);x.strokeStyle=gd;x.lineWidth=W*.004;x.shadowColor="rgba(0,0,0,.6)";x.shadowBlur=4;
  x.beginPath();x.moveTo(0,W*.09);x.bezierCurveTo(W*.01,W*.04,W*.04,W*.01,W*.09,0);x.stroke();x.beginPath();x.moveTo(W*.02,W*.06);x.bezierCurveTo(W*.035,W*.035,W*.035,W*.035,W*.06,W*.02);x.stroke();
  x.fillStyle=gd;x.beginPath();x.moveTo(W*.028,W*.008);x.lineTo(W*.036,W*.028);x.lineTo(W*.028,W*.048);x.lineTo(W*.02,W*.028);x.fill();x.beginPath();x.arc(W*.028,W*.028,W*.006,0,6.283);x.fillStyle=col;x.fill();x.restore()};
 corner(m,m,1,1);corner(W-m,m,-1,1);corner(m,H-m,1,-1);corner(W-m,H-m,-1,-1);
 // 上方徽章
 x.save();x.translate(W/2,m);x.fillStyle=gd;x.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283-1.5708,r=i%2?W*.012:W*.026;x.lineTo(Math.cos(a)*r,Math.sin(a)*r+W*.012)}x.closePath();x.shadowColor=col;x.shadowBlur=10;x.fill();x.restore();x.restore()}
function bnText(x,t,px,py,size,col,align){x.save();x.font=`900 ${size}px "Noto Serif TC",serif`;x.textAlign=align||"left";x.textBaseline="alphabetic";x.lineJoin="round";
 x.shadowColor=col;x.shadowBlur=size*.5;x.lineWidth=size*.16;x.strokeStyle="rgba(20,10,30,.85)";x.strokeText(t,px,py);x.shadowBlur=0;
 const g=x.createLinearGradient(0,py-size,0,py);g.addColorStop(0,"#ffffff");g.addColorStop(.55,"#fff0c8");g.addColorStop(1,col);x.fillStyle=g;x.fillText(t,px,py);x.restore()}
function bnStars(x,px,py,n,s,col){x.save();for(let i=0;i<n;i++){x.save();x.translate(px+i*s*1.15,py);x.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283-1.5708,r=k%2?s*.22:s*.5;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fillStyle=col;x.shadowColor=col;x.shadowBlur=s*.6;x.fill();x.restore()}x.restore()}
function bnPart(kind,R){return{x:R(),y:R(),v:.2+R()*.8,s:.4+R(),p:R()*6.283,k:kind}}
function bnDraw(B,cv,t){const x=cv.getContext("2d"),W=cv.width,H=cv.height,th=BNR_TH[bnTy(B.id)[0]]||BNR_TH[0];
 if(!B._st||B._st.width!=W)B._st=bnLayerStatic(B,W,H);x.drawImage(B._st,0,0);
 const px=Math.sin(t*.25)*W*.006;// 視差
 // 旋轉光芒
 x.save();x.globalCompositeOperation="lighter";x.translate(W*.66+px,H*.48);for(let i=0;i<14;i++){x.rotate(6.283/14);x.fillStyle=`rgba(255,255,255,${.035+.02*Math.sin(t*1.3+i)})`;x.beginPath();x.moveTo(0,0);x.lineTo(W*.9,-W*.04);x.lineTo(W*.9,W*.04);x.fill()}x.restore();
 x.save();x.translate(W*.66+px,H*.48);x.rotate(t*.05);x.restore();
 bnRune(x,W*.66+px,H*.5,H*.46,t*.08,th[3],.5+.12*Math.sin(t*1.5));bnRune(x,W*.66+px,H*.5,H*.3,-t*.14,th[4],.35);
 // 背光
 x.save();x.globalCompositeOperation="lighter";const bg=x.createRadialGradient(W*.66,H*.5,0,W*.66,H*.5,H*.55);bg.addColorStop(0,th[3]+"aa");bg.addColorStop(.5,th[4]+"33");bg.addColorStop(1,"#00000000");x.fillStyle=bg;x.fillRect(0,0,W,H);x.restore();
 // 寶可夢：倒影、陰影、外發光＋本體＋輪廓光
 const im=bnImg(B.id);if(im.complete&&im.naturalWidth){const S=Math.min(H*.84/im.naturalHeight,W*.5/im.naturalWidth),w=im.naturalWidth*S,h=im.naturalHeight*S,cx=W*.66+px*2,by=H*.88+Math.sin(t*1.1)*H*.012,y0=by-h;
  x.save();x.globalAlpha=.22;x.translate(cx,by);x.scale(1,-.35);x.filter="blur(2px)";x.drawImage(im,-w/2,-h,w,h);x.restore();
  x.save();const sg=x.createRadialGradient(cx,by,0,cx,by,w*.45);sg.addColorStop(0,"rgba(0,0,0,.5)");sg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=sg;x.scale(1,.22);x.beginPath();x.arc(cx,by/.22,w*.45,0,6.283);x.fill();x.restore();
  x.save();x.shadowColor=th[3];x.shadowBlur=H*.06;x.drawImage(im,cx-w/2,y0,w,h);x.shadowColor=th[4];x.shadowBlur=H*.02;x.drawImage(im,cx-w/2,y0,w,h);x.restore();
  if(!B._rim||B._rimW!=w){const rc=document.createElement("canvas");rc.width=Math.ceil(w);rc.height=Math.ceil(h);const r=rc.getContext("2d");r.drawImage(im,0,0,w,h);r.globalCompositeOperation="source-in";const lg=r.createLinearGradient(w,0,0,0);lg.addColorStop(0,th[3]);lg.addColorStop(.35,th[3]+"00");r.fillStyle=lg;r.fillRect(0,0,w,h);B._rim=rc;B._rimW=w}
  x.save();x.globalCompositeOperation="lighter";x.globalAlpha=.55;x.drawImage(B._rim,cx-w/2,y0);x.restore()}
 // 粒子
 if(!B._pt){const R=bnRng(B.id*31+7);B._pt=Array.from({length:bnQ()>1?70:30},()=>bnPart(th[5],R))}
 x.save();x.globalCompositeOperation=th[5]=="leaf"||th[5]=="petal"||th[5]=="dust"?"source-over":"lighter";
 for(const p of B._pt){let yy,xx;const k=p.k;if(k=="ember"||k=="bubble"||k=="mote"||k=="wisp"||k=="spark"){yy=(p.y-t*p.v*.06)%1;if(yy<0)yy+=1;xx=p.x+Math.sin(t*.8+p.p)*.02}else{yy=(p.y+t*p.v*.05)%1;xx=(p.x+Math.sin(t*.6+p.p)*.04+t*.01*p.v)%1}
  const X=xx*W,Y=yy*H,s=p.s*H*.008;
  if(k=="ember"){x.fillStyle=`rgba(255,${120+p.s*80|0},40,${.6+.4*Math.sin(t*4+p.p)})`;x.fillRect(X,Y,s,s)}
  else if(k=="bubble"){x.strokeStyle="rgba(200,250,255,.6)";x.lineWidth=1;x.beginPath();x.arc(X,Y,s*1.2,0,6.283);x.stroke()}
  else if(k=="leaf"||k=="petal"){x.save();x.translate(X,Y);x.rotate(t*p.v+p.p);x.fillStyle=k=="leaf"?"rgba(120,200,90,.85)":"rgba(255,190,225,.9)";x.beginPath();x.ellipse(0,0,s*1.6,s*.7,0,0,6.283);x.fill();x.restore()}
  else if(k=="snow"){x.fillStyle="rgba(255,255,255,.85)";x.beginPath();x.arc(X,Y,s*.7,0,6.283);x.fill()}
  else if(k=="spark"){if(Math.sin(t*6+p.p*9)>.7){x.strokeStyle=th[3];x.lineWidth=1.4;x.beginPath();x.moveTo(X,Y);x.lineTo(X+s*3,Y+s*2);x.lineTo(X+s,Y+s*4);x.stroke()}}
  else if(k=="star"){const a=.4+.6*Math.abs(Math.sin(t*2+p.p));x.fillStyle=`rgba(255,240,255,${a})`;x.beginPath();x.arc(X,Y,s*.6,0,6.283);x.fill()}
  else if(k=="feather"){x.save();x.translate(X,Y);x.rotate(Math.sin(t+p.p));x.fillStyle="rgba(255,255,255,.8)";x.beginPath();x.ellipse(0,0,s*2,s*.5,0,0,6.283);x.fill();x.restore()}
  else if(k=="dust"){x.fillStyle=`rgba(255,230,180,.5)`;x.fillRect(X,Y,s*.8,s*.8)}
  else{x.fillStyle=th[3]+"cc";x.beginPath();x.arc(X,Y,s*.6,0,6.283);x.fill()}}x.restore();
 // 前景雲霧掠過寶可夢
 x.save();for(let i=0;i<3;i++){const fx=((t*.02*(i+1)+i*.37)%1.4-.2)*W,fy=H*(.78+i*.05);const fg=x.createRadialGradient(fx,fy,0,fx,fy,W*.22);fg.addColorStop(0,"rgba(255,255,255,.16)");fg.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=fg;x.fillRect(0,0,W,H)}x.restore();
 // 左側文字面板
 const lg2=x.createLinearGradient(0,0,W*.55,0);lg2.addColorStop(0,"rgba(5,5,20,.72)");lg2.addColorStop(1,"rgba(5,5,20,0)");x.fillStyle=lg2;x.fillRect(0,0,W*.55,H);
 bnText(x,B.lim?"限定祈願":"常駐祈願",W*.055,H*.17,H*.05,th[4]);
 const tt=bnTitle(B).split("・");if(tt.length>1){bnText(x,tt[0],W*.055,H*.32,H*.075,th[3]);bnText(x,tt[1],W*.055,H*.47,H*.11,th[3])}else bnText(x,tt[0],W*.055,H*.42,H*.11,th[3]);
 if(B.lim){bnStars(x,W*.07,H*.56,5,H*.05,"#ffd25a");x.font=`600 ${H*.036}px "Noto Serif TC",serif`;x.fillStyle="#f2ead8";x.fillText("UP　機率提升",W*.055,H*.66)}
 x.font=`500 ${H*.033}px "Noto Serif TC",serif`;x.fillStyle="rgba(240,235,225,.92)";const d=B.lim?(BNR_D[B.id]||""):"收錄所有寶可夢，傳說寶可夢也可能現身。";let line="",ly=H*.76;for(const ch of d){if(x.measureText(line+ch).width>W*.42){x.fillText(line,W*.055,ly);ly+=H*.05;line=""}line+=ch}x.fillText(line,W*.055,ly);
 bnFrame(x,W,H,th[3])}
function bnQ(){try{return(typeof W3Q!="undefined"&&W3Q.dpr>1.5)?2:1}catch(e){return 1}}
// ---------- 貨幣圖示（SVG）----------
const BN_IC={ticket:`<svg viewBox="0 0 32 32" width="18" height="18"><defs><linearGradient id="bgt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a8"/><stop offset=".5" stop-color="#d8a040"/><stop offset="1" stop-color="#7a5418"/></linearGradient></defs><path d="M3 9h26v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6z" fill="url(#bgt)" stroke="#3a2808" stroke-width="1.2"/><path d="M16 10l1.6 3.6 3.9.4-2.9 2.6.9 3.8L16 18.5l-3.5 1.9.9-3.8-2.9-2.6 3.9-.4z" fill="#fffbe8"/></svg>`,
 shard:`<svg viewBox="0 0 32 32" width="18" height="18"><defs><linearGradient id="bgs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8f6ff"/><stop offset=".45" stop-color="#8ac8ff"/><stop offset="1" stop-color="#7a5aff"/></linearGradient></defs><path d="M16 2l7 9-7 19-7-19z" fill="url(#bgs)" stroke="#2a2a6a"/><path d="M16 2l-7 9h14z" fill="#fff" opacity=".55"/><path d="M16 11v19" stroke="#fff" opacity=".4"/></svg>`,
 dust:`<svg viewBox="0 0 32 32" width="18" height="18"><g fill="#fff3c0"><path d="M16 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/><circle cx="25" cy="23" r="2"/><circle cx="7" cy="24" r="1.5"/><circle cx="23" cy="6" r="1.2"/></g></svg>`,
 coin:`<svg viewBox="0 0 32 32" width="18" height="18"><circle cx="16" cy="16" r="12" fill="#f2c64a" stroke="#7a5a10" stroke-width="2"/><text x="16" y="21" font-size="14" text-anchor="middle" fill="#7a5a10" font-weight="900">$</text></svg>`};
// ---------- 抽獎邏輯 ----------
function bnRoll(B){const s=bnG();s.n++;s.p5++;s.p4++;let rar=3;
 const p5=s.p5>=BNR_RULE.hard?1:BNR_RULE.r5+Math.max(0,s.p5-BNR_RULE.soft+1)*BNR_RULE.softUp;
 if(Math.random()<p5)rar=5;else if(s.p4>=BNR_RULE.p4||Math.random()<BNR_RULE.r4)rar=4;
 let id,up=0;const L=BNR.list||[];
 if(rar==5){s.p5=0;if(B.lim){if(s.g||Math.random()<BNR_RULE.up){id=B.id;up=1;s.g=0}else{const o=L.filter(x=>x.id!=B.id);id=(o[Math.random()*o.length|0]||{id:B.id}).id;s.g=1}}else{const lgs=(typeof LG!="undefined"?LG:L.map(x=>x.id));id=lgs[Math.random()*lgs.length|0]}}
 else if(rar==4){s.p4=0;id=BNR_4[Math.random()*BNR_4.length|0]}
 else{try{id=pick(ALL,x=>LG.includes(x)?0:wt(x))}catch(e){id=1+(Math.random()*500|0)}}
 const lv=rar>=4?Math.max(5,Math.floor(G.team.reduce((a,u)=>a+G.mons[u].L,0)/Math.max(1,G.team.length))):5,sh=Math.random()<(rar==5?.03:.01)?1:0;
 const isNew=!(G.dex&&G.dex[id]==2);const m=newMon(id,lv,sh);try{GR.push(m.u)}catch(e){}
 s.h.unshift({id,r:rar,up,t:Date.now()});s.h.length=Math.min(s.h.length,60);return{id,rar,up,sh:m.s,L:m.L,isNew}}
function bnCost(n){const c=(typeof gc=="function"?gc():1000);return{money:n==10?c*9:c,gt:n}}
async function bnPull(B,n){const k=bnCost(n);if((G.items.gt||0)<k.gt){bnToast("抽獎券不足（需要 "+k.gt+" 張）");return}if(G.money<k.money){bnToast("金錢不足（需要 $"+k.money.toLocaleString()+"）");return}
 G.money-=k.money;G.items.gt-=k.gt;try{GR=[]}catch(e){}const res=[];for(let i=0;i<n;i++)res.push(bnRoll(B));try{cnt("roll",n)}catch(e){}try{save()}catch(e){}bnUiRef();await bnShow(res,B)}
function bnToast(t){try{gnWarn(t)}catch(e){alert(t)}}
// ---------- 抽獎演出 ----------
const BN_RC={3:["#8ac8ff","#3a6aff"],4:["#d8a0ff","#8a3aff"],5:["#ffe28a","#ff9a2a"]};
function bnShow(res,B){return new Promise(done=>{const best=Math.max(...res.map(r=>r.rar)),upHit=res.some(r=>r.up);let o=document.createElement("div");o.id="bnShow";
 o.style.cssText="position:fixed;inset:0;z-index:470;background:#050414;overflow:hidden;font-family:'Noto Serif TC',serif;color:#fff";
 o.innerHTML=`<canvas id="bnSc" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div id="bnSk" style="position:absolute;right:14px;top:12px;z-index:3;padding:6px 14px;border:1px solid #fff6;border-radius:16px;background:#0008;font-size:13px">跳過 ▸▸</div><div id="bnRs" style="position:absolute;inset:0;display:none;z-index:2"></div>`;
 document.body.appendChild(o);const cv=o.querySelector("#bnSc"),dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;const x=cv.getContext("2d"),W=cv.width,H=cv.height;
 const st=Array.from({length:220},()=>[Math.random()*W,Math.random()*H,Math.random()*1.6+.3,Math.random()*6]);let t0=performance.now(),skip=0,phase=0,raf;
 const col=upHit?["#ffffff","#ffd25a"]:BN_RC[best];
 o.querySelector("#bnSk").onclick=()=>{skip=1};o.onclick=e=>{if(e.target.id!="bnSk"&&phase==1)skip=1};
 const step=()=>{const t=(performance.now()-t0)/1000;x.fillStyle="#050414";x.fillRect(0,0,W,H);
  for(const s of st){x.fillStyle=`rgba(255,255,255,${.3+.5*Math.abs(Math.sin(t+s[3]))})`;x.fillRect(s[0],s[1],s[2],s[2])}
  const D=upHit?3.4:best==5?3:2.2;
  if(t<D&&!skip){phase=1;const u=Math.min(1,t/(D*.62)),ex=W*.5,ey=H*.46,sx=W*1.05,sy=-H*.05,cx=sx+(ex-sx)*u,cy=sy+(ey-sy)*(u*u);
   // 流星與拖尾
   x.save();x.globalCompositeOperation="lighter";for(let i=0;i<24;i++){const k=Math.max(0,u-i*.012),tx=sx+(ex-sx)*k,ty=sy+(ey-sy)*k*k;x.fillStyle=col[1]+Math.round(200*(1-i/24)).toString(16).padStart(2,"0");x.beginPath();x.arc(tx,ty,H*.02*(1-i/24)+1,0,6.283);x.fill()}
   const g=x.createRadialGradient(cx,cy,0,cx,cy,H*.08);g.addColorStop(0,"#fff");g.addColorStop(.3,col[0]);g.addColorStop(1,"#0000");x.fillStyle=g;x.beginPath();x.arc(cx,cy,H*.08,0,6.283);x.fill();
   if(u>=1){const k=(t-D*.62)/(D*.38);bnRune(x,ex,ey,H*.28*(.6+k*.6),t*.8,col[1],1-k*.3);const fl=x.createRadialGradient(ex,ey,0,ex,ey,H*(.2+k*.9));fl.addColorStop(0,"#ffffff");fl.addColorStop(.25,col[0]+"cc");fl.addColorStop(1,"#0000");x.fillStyle=fl;x.fillRect(0,0,W,H);
    if(upHit){for(let i=0;i<12;i++){x.save();x.translate(ex,ey);x.rotate(i/12*6.283+t*.4);x.fillStyle=`hsla(${i*30},100%,75%,.25)`;x.fillRect(0,-H*.008,H*(.3+k),H*.016);x.restore()}}}
   x.restore();raf=requestAnimationFrame(step);return}
  phase=2;cancelAnimationFrame(raf);reveal()};
 const card=(r,i,big)=>{const c=BN_RC[r.rar],nm=N[r.id-1]||"？",isL=r.rar==5,src=isL?"lgd/"+r.id+".webp":(typeof m3u=="function"?m3u(r.id,r.sh):"");
  return`<div class="bnCd" style="animation:bnIn .45s ${big?0:i*.12}s both;position:relative;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 50% 40%,${c[1]}55,#0a0a1aee 70%);border:2px solid ${c[0]};box-shadow:0 0 ${isL?30:14}px ${c[1]};text-align:center;padding:${big?"16px 14px":"6px 4px"}">
   ${r.up?`<div style="position:absolute;left:6px;top:6px;font-size:11px;background:#ff5a8a;padding:2px 7px;border-radius:8px;font-weight:700">UP</div>`:""}${r.isNew?`<div style="position:absolute;right:6px;top:6px;font-size:11px;background:#3ac8ff;color:#002;padding:2px 7px;border-radius:8px;font-weight:700">NEW</div>`:""}
   <img src="${src}" onerror="if(!this.dataset.f&&typeof pxURL=='function'){this.dataset.f=1;this.src=pxURL(${r.id},0,${r.sh?1:0})}else this.style.visibility='hidden'" style="width:${big?"min(62vw,360px)":"100%"};aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 0 ${isL?14:6}px ${c[0]})">
   <div style="font-size:${big?22:12}px;font-weight:800;margin-top:4px;text-shadow:0 0 8px ${c[1]}">${nm}${r.sh?" ✨":""}</div>
   <div style="color:${c[0]};font-size:${big?16:11}px;letter-spacing:2px">${"★".repeat(r.rar)}</div>${big&&isL?`<div style="font-size:13px;color:#e8e0ff;margin-top:6px;max-width:80vw;margin-inline:auto">${BNR_D[r.id]||""}</div>`:""}</div>`};
 const reveal=()=>{const R=o.querySelector("#bnRs");R.style.display="flex";R.style.cssText+=";flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;background:radial-gradient(circle at 50% 45%,"+(BN_RC[best][1])+"33,#050414 70%)";
  const legs=res.filter(r=>r.rar==5);let html="";
  if(res.length==1)html=card(res[0],0,1);else html=`<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;width:min(96vw,760px)">${res.map((r,i)=>card(r,i,0)).join("")}</div>`;
  R.innerHTML=html+`<div style="display:flex;gap:10px;margin-top:6px"><span class="sxB" id="bnOk">確定</span></div><div style="font-size:11.5px;color:#aab">已放入寄放區。保底：5★ ${bnG().p5}／${BNR_RULE.hard}・4★ ${bnG().p4}／${BNR_RULE.p4}</div>`;
  // 傳說出貨的專屬演出（十連時先單獨展示）
  if(legs.length&&res.length>1&&!skip){const L0=legs[0],ov=document.createElement("div");ov.style.cssText="position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#ffd25a44,#050414 70%)";ov.innerHTML=card(L0,0,1);R.appendChild(ov);ov.onclick=()=>ov.remove();setTimeout(()=>{if(ov.parentNode){ov.style.transition="opacity .5s";ov.style.opacity=0;setTimeout(()=>ov.remove(),500)}},2600)}
  R.querySelector("#bnOk").onclick=()=>{o.remove();done()}};
 if(!document.getElementById("bnCss")){const s=document.createElement("style");s.id="bnCss";s.textContent="@keyframes bnIn{from{opacity:0;transform:translateY(18px) scale(.85) rotateY(70deg)}to{opacity:1;transform:none}}@keyframes bnBreath{0%,100%{filter:brightness(1)}50%{filter:brightness(1.15)}}";document.head.appendChild(s)}
 raf=requestAnimationFrame(step)})}
// ---------- 介面 ----------
async function bnUi(){sxCss();await bnLoad();let r=document.getElementById("bnUi");if(r)r.remove();r=document.createElement("div");r.id="bnUi";
 r.style.cssText="position:fixed;inset:0;z-index:440;background:linear-gradient(180deg,#0a0c1e,#141026);color:#f3e6c4;overflow:auto;font-family:'Noto Serif TC',serif;animation:bnIn .3s both";
 const A=bnActive();BNR.cur=Math.min(BNR.cur,A.length-1);
 r.innerHTML=`<div style="display:flex;align-items:center;gap:8px;padding:10px 12px;position:sticky;top:0;z-index:2;background:linear-gradient(#0a0c1ef2,#0a0c1e00)">
  <b style="font-size:18px;letter-spacing:4px;color:#ffe6a0;text-shadow:0 0 10px #ffb84a">✦ 星願祈禱</b><span style="flex:1"></span><span id="bnCur" style="display:flex;gap:8px;font-size:13px"></span><span class="sxB" id="bnX">關閉</span></div>
  <div id="bnTabs" style="display:flex;gap:8px;padding:0 12px 8px;overflow-x:auto"></div>
  <div style="padding:0 12px"><canvas id="bnCv" style="width:100%;max-width:980px;display:block;margin:0 auto;border-radius:10px;aspect-ratio:16/10;box-shadow:0 10px 40px #000a"></canvas></div>
  <div id="bnInfo" style="max-width:980px;margin:10px auto;padding:0 12px"></div>
  <div style="display:flex;gap:12px;justify-content:center;padding:6px 12px 22px"><button id="bnP1" class="bnBtn"></button><button id="bnP10" class="bnBtn bnBtn10"></button></div>`;
 document.body.appendChild(r);
 if(!document.getElementById("bnCss2")){const s=document.createElement("style");s.id="bnCss2";s.textContent=`.bnBtn{min-width:150px;padding:10px 18px;border-radius:26px;border:1.5px solid #e8c87a;background:linear-gradient(180deg,#3a2e58,#1c1630);color:#fff4d8;font:700 15px 'Noto Serif TC',serif;box-shadow:0 0 0 3px #0006 inset,0 4px 14px #0008;cursor:pointer;transition:transform .12s,filter .12s}.bnBtn:hover{filter:brightness(1.15);transform:translateY(-1px)}.bnBtn:active{transform:scale(.96)}.bnBtn10{background:linear-gradient(180deg,#8a5a1a,#4a2c08);border-color:#ffe28a}.bnBtn small{display:block;font-weight:500;font-size:11.5px;opacity:.85;margin-top:2px}.bnTab{flex:none;width:118px;border-radius:8px;overflow:hidden;border:1.5px solid #ffffff22;cursor:pointer;opacity:.7;transition:all .15s;position:relative}.bnTab.on{border-color:#ffd25a;opacity:1;box-shadow:0 0 12px #ffd25a88}.bnTab canvas{width:100%;display:block}.bnTab span{position:absolute;left:0;right:0;bottom:0;font-size:11px;background:#000a;padding:2px 4px;text-align:center}`;document.head.appendChild(s)}
 document.getElementById("bnX").onclick=()=>{cancelAnimationFrame(BNR.raf);r.remove();try{draw()}catch(e){}};
 const tabs=r.querySelector("#bnTabs");A.forEach((B,i)=>{const d=document.createElement("div");d.className="bnTab"+(i==BNR.cur?" on":"");const c=document.createElement("canvas");c.width=236;c.height=148;d.appendChild(c);const sp=document.createElement("span");sp.textContent=B.lim?(i==0?"限定・傳說":"限定・幻之"):"常駐";d.appendChild(sp);tabs.appendChild(d);
  const im=bnImg(B.id),dr=()=>bnDraw(Object.assign({},B,{_st:null,_pt:[]}),c,1);im.complete?dr():im.addEventListener("load",dr,{once:true});d.onclick=()=>{BNR.cur=i;tabs.querySelectorAll(".bnTab").forEach((e,j)=>e.classList.toggle("on",j==i));bnInfo()}});
 const cv=r.querySelector("#bnCv"),fit=()=>{const w=Math.min(cv.clientWidth,980)*Math.min(2,devicePixelRatio||1);cv.width=w;cv.height=w*.625};fit();addEventListener("resize",fit);
 const loop=()=>{if(!document.getElementById("bnUi"))return;const B=A[BNR.cur];try{bnDraw(B,cv,performance.now()/1000)}catch(e){}BNR.raf=requestAnimationFrame(loop)};cancelAnimationFrame(BNR.raf);loop();
 window.bnUiRef=()=>{const s=bnG();r.querySelector("#bnCur").innerHTML=`<span style="display:flex;align-items:center;gap:3px">${BN_IC.ticket}${G.items.gt||0}</span><span style="display:flex;align-items:center;gap:3px">${BN_IC.coin}${(G.money||0).toLocaleString()}</span><span style="display:flex;align-items:center;gap:3px">${BN_IC.shard}${(G.ow.wf||0).toFixed(1)}</span><span style="display:flex;align-items:center;gap:3px">${BN_IC.dust}${(G.ss&&G.ss.sd)||0}</span>`;
  const c1=bnCost(1),c10=bnCost(10);r.querySelector("#bnP1").innerHTML=`祈願 ×1<small>${BN_IC.ticket.replace('width="18" height="18"','width="13" height="13"')} 1・$${c1.money.toLocaleString()}</small>`;r.querySelector("#bnP10").innerHTML=`祈願 ×10<small>${BN_IC.ticket.replace('width="18" height="18"','width="13" height="13"')} 10・$${c10.money.toLocaleString()}</small>`;bnInfo()};
 const bnInfo=()=>{const B=A[BNR.cur],s=bnG(),tys=bnTy(B.id);r.querySelector("#bnInfo").innerHTML=`<div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:12px 14px;border-radius:10px;background:#ffffff0c;border:1px solid #e8c87a33">
  <div style="flex:1;min-width:220px"><div style="font-size:12px;color:#c9b4ff">${B.lim?"本週 UP・每週一更換":"常駐祈願・全寶可夢"}</div>
  <div style="font-size:19px;font-weight:800;color:#ffe6a0;margin:2px 0">${B.lim?N[B.id-1]:"萬象祈願"} ${B.lim?tys.map(t=>`<span style="font-size:11.5px;padding:1px 8px;border-radius:9px;background:${TC[t]};color:#111;vertical-align:middle">${TCN[t]}</span>`).join(" "):""}</div>
  <div style="font-size:12.5px;color:#d8d0e8">${B.lim?"5★ 出現時 "+(BNR_RULE.up*100)+"% 是 UP；沒抽到 UP 的話，下一次 5★ 必定是 UP。":"規則與原本「抽寶可夢」相同。"}</div></div>
  <div style="font-size:12.5px;line-height:1.7;color:#e8e0d0">5★ 保底：<b style="color:#ffd25a">${s.p5}</b>／${BNR_RULE.hard}${B.lim?`　${s.g?"<b style='color:#ff8aa8'>下次 5★ 必定 UP</b>":"50／50"}`:""}<br>4★ 保底：<b style="color:#d8a0ff">${s.p4}</b>／${BNR_RULE.p4}<br><span class="sxB" id="bnRule" style="font-size:12px;padding:2px 10px">機率與紀錄</span></div></div>`;
  r.querySelector("#bnRule").onclick=bnRules;
  r.querySelector("#bnP1").onclick=()=>B.lim?bnPull(B,1):bnStd(1);r.querySelector("#bnP10").onclick=()=>B.lim?bnPull(B,10):bnStd(10)};
 bnUiRef()}
// 常駐：沿用原本 roll()（抽獎券＋金錢、全寶可夢），但用新的演出
async function bnStd(n){const c=n==10?gc()*9:gc();if(G.money<c||(G.items.gt||0)<n){bnToast((G.items.gt||0)<n?"抽獎券不足":"金錢不足");return}
 const before=new Set(Object.keys(G.mons));const oldM=M;roll(n);M=oldM;const nu=Object.keys(G.mons).filter(u=>!before.has(u)).map(u=>G.mons[u]);
 const res=nu.map(m=>({id:m.id,rar:LG.includes(m.id)?5:(m.s?4:3),sh:m.s,L:m.L,isNew:true}));if(res.length){try{save()}catch(e){}bnUiRef();await bnShow(res,{lim:0})}}
function bnRules(){const s=bnG();let o=document.createElement("div");o.style.cssText="position:fixed;inset:8vh 6vw;z-index:460;background:#0c0a1cf6;border:1px solid #e8c87a;border-radius:12px;padding:16px;color:#eee;overflow:auto;font:13.5px/1.75 'Noto Serif TC',serif";
 o.innerHTML=`<b style="color:#ffe6a0;font-size:16px">機率說明</b><br>・5★ 傳說／幻之寶可夢：基礎 ${(BNR_RULE.r5*100).toFixed(1)}%；第 ${BNR_RULE.soft} 抽起每抽 +${BNR_RULE.softUp*100}%；第 ${BNR_RULE.hard} 抽必定出現。<br>・限定祈願的 5★ 有 ${BNR_RULE.up*100}% 是 UP；沒抽到 UP 的話，下一次 5★ 必定是 UP。<br>・4★ 稀有寶可夢：${BNR_RULE.r4*100}%；每 ${BNR_RULE.p4} 抽至少一次。<br>・3★：一般寶可夢。<br>・兩個限定祈願共用保底；常駐祈願沿用原本的抽寶可夢規則。<br>・每次花費：抽獎券 1 張＋金錢（隨隊伍最高等級上漲，和原本相同）。<br><br><b style="color:#ffe6a0">最近紀錄</b><br>${s.h.slice(0,20).map(h=>`${"★".repeat(h.r)} ${N[h.id-1]||h.id}${h.up?"（UP）":""}　<small style="color:#999">${new Date(h.t).toLocaleString()}</small>`).join("<br>")||"（尚無）"}<br><br><span class="sxB" id="bnRX">關閉</span>`;
 document.body.appendChild(o);o.querySelector("#bnRX").onclick=()=>o.remove()}
// 選單「抽寶可夢」改開新介面；舊頁面保留（gacha 內部仍可用）
{const _g=go;go=function(s){if(s=="gacha"&&!window.BN_OLD){bnUi();return}return _g.apply(this,arguments)}}
