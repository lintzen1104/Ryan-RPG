// ===== v232 Phase W5 第二批：赤焰火山／紫晶峽谷／霧沼低地 地區故事＋完成後的世界變化（休息點） =====
const RSC={};
function rsFind(k,x0,y0,h0,h1,R,flat){if(RSC[k])return RSC[k];let p=null;try{p=wpNear(x0,y0,(x,y)=>{if(!flFree(x+.5,y+.5))return false;const g=o3G(x+.5,y+.5);if(g<h0||g>h1)return false;const s=Math.sqrt((o3G(x+1.5,y+.5)-o3G(x-.5,y+.5))**2+(o3G(x+.5,y+1.5)-o3G(x+.5,y-.5))**2)/2;return s<(flat||.35)},R||40)}catch(e){}
 const q=p?{x:p[0]+.5,y:p[1]+.5}:sxFree(x0,y0);return RSC[k]=q}
function rsCave(id,fb){try{const s=wpCaveSpots().find(c=>c.id==id);if(s)return rsFind("cv_"+id,s.x,s.y,-1,999,8)}catch(e){}return fb()}
// ---------- 地點 ----------
Object.assign(SXA,{
 vo_vil:()=>SXA.v11(), vo_forge:()=>rsFind("vo_forge",530,540,45,150,40), vo_nest:()=>rsFind("vo_nest",548,520,30,160,30), vo_cave:()=>rsCave("lava",()=>SXA.vo_nest()),
 cr_vil:()=>SXA.v10(), cr_bridge:()=>rsFind("cr_bridge",268,560,-1,999,24), cr_grove:()=>rsFind("cr_grove",252,612,-1,999,26), cr_cave:()=>rsCave("geode",()=>SXA.cr_grove()),
 sw_vil:()=>SXA.v4(), sw_pier:()=>rsFind("sw_pier",170,522,-1,40,24,.5), sw_isle:()=>rsFind("sw_isle",146,540,-1,40,26,.5), sw_cave:()=>rsCave("mire",()=>SXA.sw_isle())});
Object.assign(SXN,{rg_lamp:"燈籠村的燈匠・焰子",rg_echo:"霞谷村的孩子・小響",rg_ferry:"湖畔村的擺渡人・老葦"});
// ---------- 場景 ----------
Object.assign(SXS,{
 // 赤焰火山「不熄的爐火」
 rv1a:[{cam:{shot:"two",a:"pc",b:"rg_lamp"},cut:1},{fade:0,d:.4},
  {say:"rg_lamp",t:"你看這些燈籠——三百盞，一盞都點不亮。",to:"pc",anim:"sad"},
  {say:"rg_lamp",t:"燈籠祭的火，一定要從山腰的古爐取來。爐火燒了兩百年，上個月突然熄了。",to:"pc"},
  {say:"rg_lamp",t:"我上去過一次，爐邊全是被翻開的熔岩石，還有好多小煤炭龜在哭。",to:"pc"},
  {say:"pc",t:"我去看看爐子出了什麼事。",to:"rg_lamp",anim:"nod"},
  {say:"rg_lamp",t:"沿著山路往上走，看到石砌的平台就是古爐。……拜託你了。",to:"pc",anim:"nod"}],
 rv1b:[{cam:{at:"vo_forge",dist:10,h:4,orb:.15},cut:1},{fade:0,d:.5},
  {narr:"古爐只剩一圈焦黑的石頭，爐心冷得像冬天的河。"},
  {narr:"爐底有一道新的裂縫，熱氣正從裂縫往更高的地方流去。"},
  {say:"pc",t:"不是有人把火弄熄……是火自己往山上搬家了。",anim:"think"}],
 rv1c:[{cam:{at:"vo_nest",dist:10,h:3.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"熱氣在這裡聚成一團，熔岩蝸牛們圍成一圈，像是在守著什麼。"},
  {say:"pc",t:"牠們在保護爐火的火種……但為什麼要搬到這裡？",anim:"look"},
  {narr:"更上面的熔岩管裡，傳來低沉而疲憊的呼吸聲。"}],
 rv1d:[{cam:{at:"vo_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"熔岩管的深處，一隻年老的噴火駝趴在發光的火種上，背上的火山口只剩一點微光。"},
  {narr:"牠快要撐不住了。古爐的火，原來一直是牠的火。"},
  {ask:"老噴火駝抬起頭，噴出一口熱氣——不讓任何人靠近火種。",opts:[["跪下來，把自己的體溫分給牠","calm"],["先讓牠冷靜下來，再把火種帶回去","force"]],set:"vo_choice"},
  {if:"vo_choice",is:"calm",then:[{narr:"你靠著牠坐下。牠沒有攻擊你——直到熔岩管外的熔岩蝸牛群衝了進來。"}],else:[{narr:"你拿出精靈球。噴火駝站起身，背上的火口重新燃起火焰。"}]},
  {battle:{foes:[[323,6,2.4],[219,1,1]],msg:"🔥 火種的守護者・噴火駝！"}},
  {fade:1,d:.3},{cam:{at:"vo_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"vo_choice",is:"calm",then:[
    {narr:"噴火駝看著你，慢慢站起來，把火種推到你腳邊。"},
    {narr:"然後牠轉過身，一步一步往山下的古爐走去。牠要回去。"}],
   else:[
    {narr:"噴火駝累得趴回地上。你捧起火種，它在手心裡溫暖得不像火。"},
    {narr:"身後，老噴火駝閉上眼睛，好像終於可以休息了。"}]}],
 rv1e:[{cam:{shot:"two",a:"pc",b:"rg_lamp"},cut:1},{fade:0,d:.4},
  {say:"rg_lamp",t:"這是……古爐的火！你真的帶回來了！",to:"pc",anim:"wave"},
  {if:"vo_choice",is:"calm",then:[{say:"rg_lamp",t:"你說噴火駝自己走回古爐了？……原來兩百年來守著爐子的，一直是牠們一家。",to:"pc"}],
   else:[{say:"rg_lamp",t:"這火種好溫暖……我會把古爐重新砌好，讓那隻老噴火駝以後有個暖和的地方休息。",to:"pc"}]},
  {say:"rg_lamp",t:"今晚的燈籠祭，第一盞燈是你的。",to:"pc",anim:"nod"},
  {narr:"（山腰古爐重新燃起：可以在那裡休息，回復隊伍與體力。）"}],
 // 紫晶峽谷「會唱歌的山谷」
 rc1a:[{cam:{shot:"two",a:"pc",b:"rg_echo"},cut:1},{fade:0,d:.4},
  {say:"rg_echo",t:"大哥哥大姊姊！你聽，峽谷那邊以前每天晚上都會唱歌！",to:"pc",anim:"wave"},
  {say:"rg_echo",t:"風吹過晶石，就會叮叮噹噹的。可是最近都不唱了，大人說晶石生病了。",to:"pc",anim:"sad"},
  {say:"rg_echo",t:"我想去看，可是媽媽不准我過石橋……你可以幫我去看看嗎？",to:"pc"},
  {say:"pc",t:"好，我去聽聽它們怎麼了。",to:"rg_echo",anim:"nod"}],
 rc1b:[{cam:{at:"cr_bridge",dist:12,h:5,orb:.12},cut:1},{fade:0,d:.6},
  {narr:"天然石橋橫在峽谷上，橋下的晶簇本來應該在風中發光，現在卻黯淡得像普通的石頭。"},
  {narr:"每一根大晶柱的中心，都被挖空了一個小洞。"},
  {say:"pc",t:"晶心被拿走了……是誰？",anim:"look"}],
 rc1c:[{cam:{at:"cr_grove",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"勾魂眼們抱著發光的晶心四散逃開，地上留下一串閃亮的碎屑，往峽谷深處的晶洞延伸。"},
  {say:"pc",t:"牠們只是撿走晶心……搬到晶洞裡的，另有其人。",anim:"think"}],
 rc1d:[{cam:{at:"cr_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"晶洞中央堆滿了晶心，一群小小的小碎鑽縮在晶心堆裡，身上的光淡得快看不見。"},
  {narr:"牠們生病了。晶心的光，是牠們唯一能取暖的東西。"},
  {ask:"晶洞頂端，巨大的晶光花緩緩張開花瓣，擋在小碎鑽前面。",opts:[["把晶心留在這裡，讓小碎鑽先好起來","calm"],["晶心屬於峽谷，必須放回去","force"]],set:"cr_choice"},
  {if:"cr_choice",is:"calm",then:[{narr:"你把背包裡撿到的晶心也放下了。晶光花猶豫了一下——還是射出了晶刺。牠還不相信你。"}],else:[{narr:"你往晶心堆走去，晶光花的花瓣一片片豎起，像刀一樣發亮。"}]},
  {battle:{foes:[[970,6,2.4],[703,1,1]],msg:"💎 晶洞的守護者・晶光花！"}},
  {fade:1,d:.3},{cam:{at:"cr_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"cr_choice",is:"calm",then:[
    {narr:"晶光花收起花瓣。你在晶洞待了一整晚，看著小碎鑽們一隻隻亮了起來。"},
    {narr:"天亮時，牠們自己把晶心推出洞口，一路滾回峽谷。"}],
   else:[
    {narr:"你把晶心一顆顆搬回晶柱。小碎鑽們跟在你後面，亮光一路追著晶心。"},
    {narr:"牠們最後住進了石橋下的晶柱縫裡——那裡風最大，晶心的光也最亮。"}]}],
 rc1e:[{cam:{shot:"two",a:"pc",b:"rg_echo"},cut:1},{fade:0,d:.4},
  {say:"rg_echo",t:"你聽你聽！峽谷又在唱歌了！",to:"pc",anim:"wave"},
  {if:"cr_choice",is:"calm",then:[{say:"rg_echo",t:"原來是小碎鑽生病了呀……等牠們長大，歌會不會變得更好聽？",to:"pc"}],
   else:[{say:"rg_echo",t:"石橋下面住了一群小碎鑽？下次我要跟媽媽一起去看！",to:"pc"}]},
  {say:"rg_echo",t:"謝謝你！石橋旁邊的共鳴晶柱亮起來了，你累了可以去那裡休息哦！",to:"pc",anim:"nod"},
  {narr:"（石橋旁的共鳴晶柱亮起：可以在那裡休息，回復隊伍與體力。）"}],
 // 霧沼低地「霧中的燈」
 rw1a:[{cam:{shot:"two",a:"pc",b:"rg_ferry"},cut:1},{fade:0,d:.4},
  {say:"rg_ferry",t:"年輕人，霧這麼濃還要過沼澤？……我的船不開了。",to:"pc"},
  {say:"rg_ferry",t:"沼澤裡的引路燈一盞接一盞熄掉，船夫們在霧裡迷路，已經有兩艘船回不來了。",to:"pc",anim:"sad"},
  {say:"rg_ferry",t:"燈是用沼澤裡的螢光藻點的。有東西在吃藻，而且是很大的東西。",to:"pc"},
  {say:"pc",t:"我去沼澤裡看看。",to:"rg_ferry",anim:"nod"},
  {say:"rg_ferry",t:"……拿著這盞提燈。燈裡的藻還夠撐一晚。走木棧道，別離開燈光。",to:"pc",anim:"nod"}],
 rw1b:[{cam:{at:"sw_pier",dist:10,h:3.5,orb:.15},cut:1},{fade:0,d:.6},
  {narr:"木棧道的盡頭，一艘小船卡在泥裡，船上的人裹著毯子，睡得很沉。"},
  {narr:"船夫醒來時說，他在霧裡一直聽見有人在笑，然後就什麼都不記得了。"},
  {say:"pc",t:"笑聲……是毒手蛙。",anim:"think"}],
 rw1c:[{cam:{at:"sw_isle",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"毒手蛙們逃進霧裡。沼澤中央的小島上，螢光藻被啃得一乾二淨，只剩一道巨大的拖痕。"},
  {say:"pc",t:"拖痕往沼底的洞窟去了……吃藻的是那傢伙。",anim:"look"}],
 rw1d:[{cam:{at:"sw_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"沉窟裡很暗。龍王蠍盤在水邊，身上的甲殼被毒泥腐蝕得坑坑洞洞。"},
  {narr:"牠在吃螢光藻——藻的汁液能清掉牠身上的毒。"},
  {ask:"龍王蠍舉起雙鉗，尾巴上的毒針對準了你的提燈。",opts:[["把提燈裡的藻分給牠","calm"],["擋住牠，保護沼澤的燈","force"]],set:"sw_choice"},
  {if:"sw_choice",is:"calm",then:[{narr:"你打開提燈。藻光一亮，龍王蠍受驚般撲了過來。"}],else:[{narr:"你站到藻田前。龍王蠍的甲殼喀喀作響，猛地衝了過來。"}]},
  {battle:{foes:[[452,6,2.4],[454,1,1]],msg:"☠ 沉窟之主・龍王蠍！"}},
  {fade:1,d:.3},{cam:{at:"sw_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"sw_choice",is:"calm",then:[
    {narr:"龍王蠍趴在地上，你把提燈裡的藻倒在牠的傷口上。牠一動也不動。"},
    {narr:"你離開時，牠跟到洞口，把一團新長出來的螢光藻推到你面前。"}],
   else:[
    {narr:"龍王蠍退回水裡。你在洞裡找到了牠吃剩的藻根——還活著，可以再種。"},
    {narr:"離開前，你在洞口留下一小把藻。黑暗裡，有什麼東西慢慢游了過來。"}]}],
 rw1e:[{cam:{shot:"two",a:"pc",b:"rg_ferry"},cut:1},{fade:0,d:.4},
  {say:"rg_ferry",t:"回來了！而且……你帶回了藻種？",to:"pc"},
  {if:"sw_choice",is:"calm",then:[{say:"rg_ferry",t:"龍王蠍是因為中毒才吃藻的啊……那以後我們在沉窟口多種一片，分牠一半。",to:"pc"}],
   else:[{say:"rg_ferry",t:"藻根還活著就好。沼澤裡的東西，總有辦法跟人一起活下去。",to:"pc"}]},
  {say:"rg_ferry",t:"木棧道的引路燈我們今晚就點上。累了就去碼頭邊坐坐，燈會一直亮著。",to:"pc",anim:"wave"},
  {narr:"（沼澤碼頭的引路燈亮起：可以在那裡休息，回復隊伍與體力。）"}]});
// ---------- 任務 ----------
SQKL.push(
 {id:"REG_VOLC_001",t:"赤焰火山「不熄的爐火」",who:"rg_lamp",m:"npcgirl",at:"vo_vil",un:sqDn("c5"),steps:[
  {k:"talk",who:"rg_lamp",at:"vo_vil",scene:"rv1a"},
  {k:"go",at:"vo_forge",r:3.5,g:"沿山路上到山腰的古爐",scene:"rv1b"},
  {k:"fight",at:"vo_nest",r:5,g:"追著熱氣往上走",foes:[[218,2,1.2],[218,2,1.2],[219,4,1.6]],msg:"🔥 守著火種的熔岩蝸牛！",post:"rv1c"},
  {k:"go",at:"vo_cave",r:3.5,g:"進入上方的熔岩管",scene:"rv1d"},
  {k:"talk",who:"rg_lamp",m:"npcgirl",at:"vo_vil",g:"把火種帶回燈籠村",scene:"rv1e"}],
  rw:sqRw(320000,1,()=>{try{sqTitle("燈籠祭的第一盞燈")()}catch(e){}try{sxG().f.vo_done=1}catch(e){}})},
 {id:"REG_CRYS_001",t:"紫晶峽谷「會唱歌的山谷」",who:"rg_echo",m:"npcboy",at:"cr_vil",un:sqDn("c6"),steps:[
  {k:"talk",who:"rg_echo",at:"cr_vil",scene:"rc1a"},
  {k:"go",at:"cr_bridge",r:4,g:"到峽谷的天然石橋",scene:"rc1b"},
  {k:"fight",at:"cr_grove",r:5,g:"追查被挖走的晶心",foes:[[302,2,1.2],[302,2,1.2],[302,4,1.5]],msg:"💎 抱著晶心的勾魂眼！",post:"rc1c"},
  {k:"go",at:"cr_cave",r:3.5,g:"沿著晶屑進入晶洞",scene:"rc1d"},
  {k:"talk",who:"rg_echo",m:"npcboy",at:"cr_vil",g:"回霞谷村告訴小響",scene:"rc1e"}],
  rw:sqRw(380000,1,()=>{try{sqTitle("峽谷的聆聽者")()}catch(e){}try{sxG().f.cr_done=1}catch(e){}})},
 {id:"REG_SWMP_001",t:"霧沼低地「霧中的燈」",who:"rg_ferry",m:"npcboy",at:"sw_vil",un:sqDn("c4"),steps:[
  {k:"talk",who:"rg_ferry",at:"sw_vil",scene:"rw1a"},
  {k:"go",at:"sw_pier",r:3.5,g:"沿木棧道找到迷路的船",scene:"rw1b"},
  {k:"fight",at:"sw_isle",r:5,g:"到沼澤中央的小島",foes:[[453,2,1.2],[453,2,1.2],[454,4,1.6]],msg:"☠ 霧裡的笑聲・毒手蛙！",post:"rw1c"},
  {k:"go",at:"sw_cave",r:3.5,g:"循著拖痕進入沉窟",scene:"rw1d"},
  {k:"talk",who:"rg_ferry",m:"npcboy",at:"sw_vil",g:"回湖畔村",scene:"rw1e"}],
  rw:sqRw(280000,1,()=>{try{sqTitle("霧沼的引路人")()}catch(e){}try{sxG().f.sw_done=1}catch(e){}})});
// ---------- 世界變化：休息點 ----------
const RSW=[
 {f:"vo_done",at:()=>SXA.vo_forge(),st:"forge",n:"🔥 在古爐旁休息"},
 {f:"cr_done",at:()=>SXA.cr_bridge(),st:"crystal",n:"💎 在共鳴晶柱旁休息"},
 {f:"sw_done",at:()=>SXA.sw_pier(),st:"swamp",n:"🏮 在碼頭燈下休息"}];
const RSWS={g:{},L:[]};
function rswBuild(d){const p=d.at();if(!p)return null;const g=new THREE.Group(),gm=typeof flGrad=="function"?flGrad():null;g.position.set(p.x+2,o3G(p.x+2,p.y-1.5),p.y-1.5);
 const T=(c)=>new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:gm});const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const glow=(c,s,x,y,z)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:wpRadTex(),color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);sp.position.set(x,y,z);g.add(sp);RSWS.L.push({o:sp,k:"glow",s,ph:Math.random()*6});return sp};
 const light=(c,x,y,z)=>{const l=new THREE.PointLight(c,1.1,10,1.6);l.position.set(x,y,z);g.add(l);RSWS.L.push({o:l,k:"light",ph:Math.random()*6})};
 if(d.st=="forge"){add(new THREE.CylinderGeometry(1.5,1.8,.7,10),T("#5a4a44"),0,.35,0);add(new THREE.CylinderGeometry(.9,1.15,1,10,1,true),T("#3a302c"),0,1.2,0);
  const fl=add(new THREE.ConeGeometry(.55,1.3,9),new THREE.MeshBasicMaterial({color:0xff8a30,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),0,1.6,0);RSWS.L.push({o:fl,k:"flame",ph:0});
  glow(0xff7a2a,4,0,1.8,0);light(0xffa050,0,2,0);for(let i=0;i<6;i++){const a=i/6*6.283;add(new THREE.DodecahedronGeometry(.35,0),T("#4a3c36"),Math.cos(a)*2.3,.2,Math.sin(a)*2.3)}}
 else if(d.st=="crystal"){add(new THREE.CylinderGeometry(.9,1.1,.5,6),T("#4a4058"),0,.25,0);
  const cm=new THREE.MeshToonMaterial({color:0xb48aff,emissive:0x7a4aff,emissiveIntensity:.9,gradientMap:gm,transparent:true,opacity:.88});
  const c=add(new THREE.ConeGeometry(.45,3,6),cm,0,2,0);RSWS.L.push({o:c,k:"spin",ph:0});for(let i=0;i<5;i++){const a=i/5*6.283,s=add(new THREE.ConeGeometry(.18,1.1,6),cm,Math.cos(a)*.9,.9,Math.sin(a)*.9);s.rotation.set(Math.sin(a)*.4,0,-Math.cos(a)*.4)}
  glow(0xb08aff,5,0,2.4,0);light(0xa07aff,0,2.5,0)}
 else{const w=T("#5a4430");for(let i=0;i<6;i++)add(new THREE.BoxGeometry(1.6,.12,.32),w,0,.45,-1.5+i*.6);for(const z of[-1.6,1.6])for(const x of[-.75,.75])add(new THREE.CylinderGeometry(.07,.07,1.1,6),w,x,.2,z);
  for(const[x,z]of[[-1,-1.6],[1,1.6]]){add(new THREE.CylinderGeometry(.06,.06,2.4,6),w,x,1.4,z);const lb=add(new THREE.BoxGeometry(.32,.42,.32),new THREE.MeshBasicMaterial({color:0xffc070}),x,2.5,z);glow(0xffb050,2.2,x,2.5,z);light(0xffb060,x,2.5,z)}}
 W3.sc.add(g);return g}
function rswStep(){const f=(G.ow.sx&&G.ow.sx.f)||{};for(const d of RSW){const on=!!f[d.f];if(on&&!RSWS.g[d.f]){try{RSWS.g[d.f]=rswBuild(d)}catch(e){RSWS.g[d.f]=null}}}
 const t=performance.now()/1000;for(const l of RSWS.L){if(l.k=="glow"){const s=l.s*(1+.08*Math.sin(t*5+l.ph));l.o.scale.set(s,s,1)}else if(l.k=="light")l.o.intensity=1+.22*Math.sin(t*9+l.ph)+.1*Math.sin(t*23+l.ph);else if(l.k=="flame")l.o.scale.set(1+.1*Math.sin(t*11),.85+.3*Math.abs(Math.sin(t*7)),1);else if(l.k=="spin")l.o.rotation.y=t*.4}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&G.ow&&WP.on&&W3.sc)rswStep()}catch(e){}return _w.apply(this,arguments)}}
{const _a=actCur;actCur=function(){const r=_a.apply(this,arguments);if(r||S!="world")return r;try{for(const d of RSW){const g=RSWS.g[d.f];if(!g)continue;if(Math.hypot(OW.px-g.position.x,OW.py-g.position.z)<4.5)return{isConnected:true,textContent:d.n,style:{opacity:1},onclick:()=>{try{G.team.forEach(u=>{const m=G.mons[u];if(m){m.hp=mh(m);m.st=0}})}catch(e){}try{if(typeof CAM!="undefined")CAM.st=100}catch(e){}try{gnItem("休息了一會兒：隊伍全員回復")}catch(e){}}}}}catch(e){}return r}}
