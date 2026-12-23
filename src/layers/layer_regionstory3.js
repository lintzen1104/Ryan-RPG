// ===== v233 Phase W5 第三批：紅葉台地／翠苔山地／櫻花高原／黃沙台地／晨鐘平原／東丘 地區故事（十區全部完成） =====
Object.assign(SXA,{
 au_vil:()=>SXA.v3(), au_post:()=>rsFind("au_post",214,262,-1,999,22), au_grove:()=>rsFind("au_grove",196,262,-1,999,22), au_cave:()=>rsCave("maple",()=>SXA.au_grove()),
 fo_vil:()=>SXA.v6(), fo_bed:()=>rsFind("fo_bed",166,384,-1,999,22), fo_ring:()=>rsFind("fo_ring",156,352,-1,999,24), fo_cave:()=>rsCave("root",()=>SXA.fo_ring()),
 sk_vil:()=>SXA.v5(), sk_tree:()=>rsFind("sk_tree",584,338,-1,999,22), sk_meadow:()=>rsFind("sk_meadow",552,344,-1,999,24), sk_cave:()=>rsCave("petal",()=>SXA.sk_meadow()),
 de_vil:()=>SXA.v7(), de_well:()=>rsFind("de_well",428,604,-1,999,20), de_dune:()=>rsFind("de_dune",414,594,-1,999,22), de_cave:()=>rsCave("sand",()=>SXA.de_dune()),
 pl_vil:()=>SXA.v0(), pl_mill:()=>rsFind("pl_mill",412,318,-1,999,22), pl_field:()=>rsFind("pl_field",396,340,-1,999,24), pl_tower:()=>rsFind("pl_tower",380,322,-1,999,26),
 ea_vil:()=>SXA.v8(), ea_camp:()=>rsFind("ea_camp",590,206,-1,999,22), ea_wood:()=>rsFind("ea_wood",612,196,-1,999,24), ea_den:()=>rsFind("ea_den",632,212,-1,999,26)});
Object.assign(SXN,{rg_maple:"楓林村的老婆婆・千代",rg_herb:"鈴蘭村的草藥師・青苔",rg_sakura:"星落村的少女・小櫻",rg_well:"古井村的村長・阿砂",rg_mill:"風車村的守車人・阿禾",rg_pine:"蒼松村的守林人・老松"});
const _rsEnd=(who,flag,tCalm,tForce,tail,rest)=>[{cam:{shot:"two",a:"pc",b:who},cut:1},{fade:0,d:.4},...tail.pre,
 {if:flag+"_choice",is:"calm",then:[{say:who,t:tCalm,to:"pc"}],else:[{say:who,t:tForce,to:"pc"}]},...tail.post,{narr:"（"+rest+"）"}];
Object.assign(SXS,{
 // 紅葉台地「遲到的楓信」
 ra1a:[{cam:{shot:"two",a:"pc",b:"rg_maple"},cut:1},{fade:0,d:.4},
  {say:"rg_maple",t:"每年楓葉最紅的那天，崖上的郵亭都會有一封信。四十年了，從沒遲過。",to:"pc"},
  {say:"rg_maple",t:"今年葉子都快掉光了，信還沒來。我腿不好，爬不上崖。",to:"pc",anim:"sad"},
  {say:"rg_maple",t:"……寄信的人是誰？呵呵，那是我年輕時的事了。你先幫我去郵亭看看吧。",to:"pc"},
  {say:"pc",t:"交給我。",to:"rg_maple",anim:"nod"}],
 ra1b:[{cam:{at:"au_post",dist:10,h:4,orb:.15},cut:1},{fade:0,d:.5},
  {narr:"崖邊的木頭郵亭積滿了紅葉。信箱是空的，箱底卻有一道被樹根撬開的裂口。"},
  {narr:"裂口裡塞著一角泛黃的信紙——上面的郵戳是三十年前。"},
  {say:"pc",t:"信不是沒來……是被拿走了。而且不只今年。",anim:"think"}],
 ra1c:[{cam:{at:"au_grove",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"小樹樁們抱著信封四散逃開。地上的樹根像血管一樣，一路伸進崖壁的洞裡。"},
  {say:"pc",t:"信都被運進洞裡了……樹根的主人在等我。",anim:"look"}],
 ra1d:[{cam:{at:"au_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"崖洞深處，一棵老樹精把幾十封信纏在根裡，每一封都被仔細地攤開過。"},
  {narr:"它不識字。但它記得每年送信的人，是怎樣笑著把信放進郵亭的。"},
  {ask:"老樹精的枝幹嘎嘎作響，根把信纏得更緊了。",opts:[["留一封信給它，其他的帶回去","calm"],["所有的信都屬於收信的人","force"]],set:"au_choice"},
  {if:"au_choice",is:"calm",then:[{narr:"你把手伸向最舊的那封信，卻沒有拿——老樹精還是不放心，枝幹猛地揮了過來。"}],else:[{narr:"你伸手去解樹根，老樹精的眼洞裡亮起幽幽的綠光。"}]},
  {battle:{foes:[[709,6,2.4],[708,1,1]],msg:"🍁 崖洞的守護者・老樹精！"}},
  {fade:1,d:.3},{cam:{at:"au_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"au_choice",is:"calm",then:[{narr:"老樹精鬆開根。你把最舊的那封信放回它的根間，它輕輕地收攏了枝葉。"}],else:[{narr:"老樹精垂下枝幹。你一封一封把信解開，它看著你，沒有再動。"}]}],
 ra1e:_rsEnd("rg_maple","au","……你留了一封給它？那封是他寄的第一封信呀。也好，就讓那孩子替我記著。","這麼多……三十年的信，一封都沒少。謝謝你，年輕人。",
  {pre:[{say:"rg_maple",t:"這是……今年的信，還有、還有這麼多以前的？",to:"pc"}],post:[{say:"rg_maple",t:"崖上的郵亭我請村裡人修好了，以後你經過就去坐坐吧。",to:"pc",anim:"nod"}]},"崖上的楓葉郵亭點起了燈：可以在那裡休息，回復隊伍與體力。"),
 // 翠苔山地「沉睡的根」
 rf1a:[{cam:{shot:"two",a:"pc",b:"rg_herb"},cut:1},{fade:0,d:.4},
  {say:"rg_herb",t:"你看這株鈴蘭，葉子邊緣都黃了。整片山林的草藥都是這樣。",to:"pc"},
  {say:"rg_herb",t:"土是好的，水也是好的……我想是地底下的老根出了問題。",to:"pc",anim:"think"},
  {say:"rg_herb",t:"我的藥圃在山腳，你先去幫我看看那裡的土，好嗎？",to:"pc"},
  {say:"pc",t:"好，我去看看。",to:"rg_herb",anim:"nod"}],
 rf1b:[{cam:{at:"fo_bed",dist:10,h:4,orb:.15},cut:1},{fade:0,d:.5},
  {narr:"藥圃的土裡布滿細白的菌絲，菌絲一碰就散出淡紫色的粉。"},
  {narr:"菌絲不是長在土上，是從山裡一路長過來的。"},
  {say:"pc",t:"菌絲在吸走草藥的養分……源頭在山上。",anim:"look"}],
 rf1c:[{cam:{at:"fo_ring",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"睡睡菇們散成一圈，圈中央的地面隆起，像有什麼東西在底下呼吸。"},
  {say:"pc",t:"菌圈的中心是樹根洞……孢子是從洞裡吹出來的。",anim:"think"}],
 rf1d:[{cam:{at:"fo_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"樹根洞的最深處，一株巨大的古樹根已經枯死了。蘭螳花守在枯根旁，身上沾滿了孢子。"},
  {narr:"古根死了，菌絲就接手了它的根網——蘭螳花在用孢子保護最後一點還活著的嫩芽。"},
  {ask:"蘭螳花舉起花鐮，擋在嫩芽前面。",opts:[["幫它把嫩芽移到有陽光的地方","calm"],["必須切斷菌絲，讓山林恢復","force"]],set:"fo_choice"},
  {if:"fo_choice",is:"calm",then:[{narr:"你蹲下身想捧起嫩芽，蘭螳花卻以為你要奪走它，花鐮直劈下來。"}],else:[{narr:"你走向枯根旁的菌絲。蘭螳花的花瓣張開，鐮刃上凝起光。"}]},
  {battle:{foes:[[754,6,2.4],[756,1,1]],msg:"🌿 古根的守護者・蘭螳花！"}},
  {fade:1,d:.3},{cam:{at:"fo_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"fo_choice",is:"calm",then:[{narr:"你把嫩芽連土捧起，帶到洞口的陽光下。蘭螳花跟在後面，一步也沒離開。"}],else:[{narr:"菌絲被切斷的瞬間，洞裡的紫霧慢慢散去。嫩芽在你腳邊，輕輕抖了一下葉子。"}]}],
 rf1e:_rsEnd("rg_herb","fo","你把古根的新芽帶到陽光下了？……那以後就是它來接古根的班了。我會常去照顧的。","菌絲斷了，草藥就會慢慢好起來。不過那株嫩芽，我得去幫它找個好地方。",
  {pre:[{say:"rg_herb",t:"藥圃的鈴蘭……今天早上，葉子綠回來了。",to:"pc",anim:"wave"}],post:[{say:"rg_herb",t:"我在藥圃邊種了一圈螢光菇，晚上會亮。累了就去那裡歇歇吧。",to:"pc",anim:"nod"}]},"藥圃旁的螢光菇圈亮起：可以在那裡休息，回復隊伍與體力。"),
 // 櫻花高原「花見之約」
 rk1a:[{cam:{shot:"two",a:"pc",b:"rg_sakura"},cut:1},{fade:0,d:.4},
  {say:"rg_sakura",t:"山坡上那棵最大的櫻樹，是爺爺和奶奶第一次見面的地方。",to:"pc"},
  {say:"rg_sakura",t:"爺爺說今年要在樹下賞花。可是全高原的櫻花都開了，只有那棵還是枯枝。",to:"pc",anim:"sad"},
  {say:"rg_sakura",t:"爺爺嘴上說沒關係……我想讓它開花。",to:"pc"},
  {say:"pc",t:"我們一起想辦法。我先去樹下看看。",to:"rg_sakura",anim:"nod"}],
 rk1b:[{cam:{at:"sk_tree",dist:11,h:4.5,orb:.12},cut:1},{fade:0,d:.6},
  {narr:"老櫻樹的枝頭結滿了花苞，卻一個都沒有打開。樹下的草地上，有一圈小小的腳印。"},
  {narr:"花苞上的花粉被收得乾乾淨淨，像是有誰一朵一朵地採過。"},
  {say:"pc",t:"有誰把花粉帶走了……沒有花粉，花苞不會開。",anim:"think"}],
 rk1c:[{cam:{at:"sk_meadow",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"風妖精們抱著棉絮四散，每一團棉絮裡都裹著粉紅色的花粉，一路飄向山壁的岩窟。"},
  {say:"pc",t:"牠們只是幫忙搬……岩窟裡有誰需要這些花粉。",anim:"look"}],
 rk1d:[{cam:{at:"sk_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"岩窟裡長滿了花，花是從石縫裡硬擠出來的，每一朵都很小、很淡。花潔夫人在花叢中央，臉色蒼白。"},
  {narr:"岩窟裡沒有陽光。牠用老櫻樹的花粉，一年一年撐著這片地底的花園。"},
  {ask:"花潔夫人張開花冠，花瓣像盾一樣擋在岩窟前。",opts:[["請牠把花園搬到陽光下","calm"],["花粉要還給老櫻樹","force"]],set:"sk_choice"},
  {if:"sk_choice",is:"calm",then:[{narr:"你指向洞口的光，花潔夫人卻搖了搖頭——花瓣化成風暴撲了過來。"}],else:[{narr:"你朝花粉堆走去，花潔夫人的花冠一瞬間亮得刺眼。"}]},
  {battle:{foes:[[671,6,2.4],[547,1,1]],msg:"🌸 地底花園的主人・花潔夫人！"}},
  {fade:1,d:.3},{cam:{at:"sk_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"sk_choice",is:"calm",then:[{narr:"花潔夫人停了下來。牠看著洞口的光很久，最後摘下一朵花，跟著你走了出去。"}],else:[{narr:"花潔夫人退到花叢深處。你帶走一半的花粉，另一半留在了牠的花園裡。"}]}],
 rk1e:_rsEnd("rg_sakura","sk","花潔夫人搬到老櫻樹下了？那以後樹下會有兩種花！爺爺一定會嚇一跳！","你留了一半花粉給牠呀……那明年，我想去岩窟看看那片小花園。",
  {pre:[{say:"rg_sakura",t:"開了！老櫻樹開花了！爺爺在樹下哭了耶！",to:"pc",anim:"wave"}],post:[{say:"rg_sakura",t:"爺爺在樹旁搭了一座賞花亭，說是要謝謝你。你一定要去坐坐！",to:"pc",anim:"nod"}]},"老櫻樹下的賞花亭落成：可以在那裡休息，回復隊伍與體力。"),
 // 黃沙台地「古井之水」
 rd1a:[{cam:{shot:"two",a:"pc",b:"rg_well"},cut:1},{fade:0,d:.4},
  {say:"rg_well",t:"古井村的井，三百年沒乾過。就算沙暴把村子埋掉一半，井水也沒停過。",to:"pc"},
  {say:"rg_well",t:"上個月起，井水一天比一天少，昨天終於打不上水了。",to:"pc",anim:"sad"},
  {say:"rg_well",t:"老人說井水是從沙丘底下的地下河來的。你能幫我去看看嗎？",to:"pc"},
  {say:"pc",t:"我去找水路。",to:"rg_well",anim:"nod"}],
 rd1b:[{cam:{at:"de_well",dist:10,h:4,orb:.15},cut:1},{fade:0,d:.5},
  {narr:"村外的舊井只剩一圈石欄，井底的沙是濕的——水還在，只是被什麼堵住了。"},
  {narr:"井壁上有一道道被硬物刮過的痕跡，一路往沙丘的方向延伸。"},
  {say:"pc",t:"有誰在地底挖洞……把水路弄斷了。",anim:"think"}],
 rd1c:[{cam:{at:"de_dune",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"黑眼鱷們鑽回沙裡。沙丘背面的風蝕洞口，吹出來的風帶著一點濕氣。"},
  {say:"pc",t:"水氣是從洞裡來的……地下河就在下面。",anim:"look"}],
 rd1d:[{cam:{at:"de_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"風蝕洞的底部有一汪清水，一隻河馬獸整個身子泡在水裡，把泉眼堵得嚴嚴實實。"},
  {narr:"牠的皮膚乾裂得很厲害。今年的沙暴特別久——牠是來這裡救命的。"},
  {ask:"河馬獸張開大嘴，沙從牠背上的孔裡噴了出來。",opts:[["幫牠在泉邊挖一個新的水池","calm"],["讓牠離開泉眼，水是全村的命","force"]],set:"de_choice"},
  {if:"de_choice",is:"calm",then:[{narr:"你在泉邊蹲下開始挖沙，河馬獸卻以為你要奪走水——沙暴從牠背上捲了過來。"}],else:[{narr:"你站到泉眼前。河馬獸低吼一聲，龐大的身軀撞了過來。"}]},
  {battle:{foes:[[450,6,2.4],[551,1,1]],msg:"🏜 泉眼的主人・河馬獸！"}},
  {fade:1,d:.3},{cam:{at:"de_cave",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"de_choice",is:"calm",then:[{narr:"你挖好了水池，泉水分出一股流了進去。河馬獸慢慢爬進新的水池，閉上了眼睛。"}],else:[{narr:"河馬獸讓開了泉眼。牠退到洞的角落，你用帽子舀了一捧水，澆在牠乾裂的背上。"}]}],
 rd1e:_rsEnd("rg_well","de","你替河馬獸挖了水池？……好，以後沙暴的季節，我們分牠一池水。","泉眼通了。……你說那隻河馬獸的皮膚都裂了？我會派人送些水過去。",
  {pre:[{say:"rg_well",t:"水！井裡有水了！全村的人都在井邊排隊呢！",to:"pc",anim:"wave"}],post:[{say:"rg_well",t:"舊井我們重新砌好了，井邊搭了遮陽棚。路過就去喝口水吧。",to:"pc",anim:"nod"}]},"村外的舊井重新湧出泉水：可以在那裡休息，回復隊伍與體力。"),
 // 晨鐘平原「風車的歌」
 rp1a:[{cam:{shot:"two",a:"pc",b:"rg_mill"},cut:1},{fade:0,d:.4},
  {say:"rg_mill",t:"風車村的風車轉起來的時候，會發出像歌一樣的聲音。整片平原都聽得到。",to:"pc"},
  {say:"rg_mill",t:"前幾天打雷，丘上那座最老的風車被劈中，從那之後就不轉了。",to:"pc",anim:"sad"},
  {say:"rg_mill",t:"我上去修，扇葉上全是靜電，一碰就麻。你能幫我看看嗎？",to:"pc"},
  {say:"pc",t:"我去看看。",to:"rg_mill",anim:"nod"}],
 rp1b:[{cam:{at:"pl_mill",dist:11,h:4.5,orb:.12},cut:1},{fade:0,d:.6},
  {narr:"老風車的扇葉停在半空，木頭上焦黑一片，偶爾劈啪閃過細小的電光。"},
  {narr:"風車底下的草被壓出一條路，路上散落著一團一團蓬鬆的羊毛。"},
  {say:"pc",t:"是咩利羊的毛……電是從牠們身上來的？",anim:"think"}],
 rp1c:[{cam:{at:"pl_field",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"咩利羊們跑散了，身上的毛蓬得像一顆顆電球。牠們剛才一直圍著遠處的舊瞭望塔打轉。"},
  {say:"pc",t:"牠們在等誰……瞭望塔上有東西。",anim:"look"}],
 rp1d:[{cam:{at:"pl_tower",dist:8,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"舊瞭望塔的頂上，電龍把尾巴上的光球高高舉起，像燈塔一樣一閃一閃。"},
  {narr:"那天的雷把牠的群走散了。牠吸走了風車的電，讓尾巴亮到最亮，好讓走失的咩利羊找得到家。"},
  {ask:"電龍尾巴上的光猛地一亮，電弧沿著塔身劈了下來。",opts:[["幫牠把走失的咩利羊找回來","calm"],["讓牠把電還給風車","force"]],set:"pl_choice"},
  {if:"pl_choice",is:"calm",then:[{narr:"你點點頭，轉身想去找羊群。電龍卻以為你要離開，尾巴上的光球朝你砸了過來。"}],else:[{narr:"你朝塔頂走去，電龍的毛全豎了起來，空氣裡都是靜電的味道。"}]}],
 rp1e:_rsEnd("rg_mill","pl","你幫電龍把羊群找回來了？……那我在老風車頂上裝一盞燈好了，以後打雷的晚上，牠們就不會迷路了。","電還回來了，風車在轉了！……不過那隻電龍，下次打雷的時候，我會讓塔頂的燈亮著。",
  {pre:[{say:"rg_mill",t:"你聽！風車在唱歌了！",to:"pc",anim:"wave"}],post:[{say:"rg_mill",t:"老風車旁我搭了張長椅，風一吹就有歌聽。你累了就去坐坐。",to:"pc",anim:"nod"}]},"丘上的老風車重新轉動：可以在那裡休息，回復隊伍與體力。"),
 // 東丘「蒼松的守林人」
 re1a:[{cam:{shot:"two",a:"pc",b:"rg_pine"},cut:1},{fade:0,d:.4},
  {say:"rg_pine",t:"我守這片松林四十年了。最近林子裡的樹，一棵一棵被扒掉樹皮。",to:"pc"},
  {say:"rg_pine",t:"扒得很高，比人還高。……我年紀大了，追不上牠。",to:"pc",anim:"sad"},
  {say:"rg_pine",t:"你去林子東邊的營地看看，那裡是我巡林歇腳的地方。",to:"pc"},
  {say:"pc",t:"我去。",to:"rg_pine",anim:"nod"}],
 re1b:[{cam:{at:"ea_camp",dist:10,h:4,orb:.15},cut:1},{fade:0,d:.5},
  {narr:"營地被翻得亂七八糟，蜂蜜罐全被打破，地上的爪印比臉盆還大。"},
  {narr:"爪印旁邊跟著一串小小的腳印，小到像是剛學會走路。"},
  {say:"pc",t:"是一大一小……大的在找吃的給小的。",anim:"think"}],
 re1c:[{cam:{at:"ea_wood",dist:9,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"圈圈熊們嚇得逃上樹。被扒光樹皮的松樹在林子裡排成一條線，指向東丘最高的岩坡。"},
  {say:"pc",t:"那條線的盡頭，就是牠的窩。",anim:"look"}],
 re1d:[{cam:{at:"ea_den",dist:8,h:3,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"岩坡下的窩裡，月月熊護著一隻瘦小的熊寶寶。窩邊堆著松樹皮，皮上的樹脂被舔得乾乾淨淨。"},
  {narr:"今年的樹果歉收。松脂是牠能找到最甜的東西。"},
  {ask:"月月熊站起身，比岩坡還要高，低吼聲震得松針簌簌落下。",opts:[["把背包裡的樹果全部留給牠","calm"],["牠必須離開松林","force"]],set:"ea_choice"},
  {if:"ea_choice",is:"calm",then:[{narr:"你慢慢打開背包，月月熊卻只看見你的手伸向熊寶寶的方向——牠撲了過來。"}],else:[{narr:"你攔在松林前。月月熊的眼睛映著月光，一掌拍了下來。"}]},
  {battle:{foes:[[901,6,2.4],[216,1,1]],msg:"🌲 東丘之主・月月熊！"}},
  {fade:1,d:.3},{cam:{at:"ea_den",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
  {if:"ea_choice",is:"calm",then:[{narr:"月月熊喘著氣坐下。你把樹果一顆顆放在窩邊，熊寶寶第一個爬過去吃。"}],else:[{narr:"月月熊護著熊寶寶，慢慢往山的另一頭退去。走之前，牠回頭看了松林一眼。"}]}],
 re1e:_rsEnd("rg_pine","ea","你把樹果留給牠們了？……好。明天起，我在營地多放一籃樹果，就當是交換松林的平安。","牠們往山那頭去了啊……那邊的樹果多，熊寶寶應該能吃飽吧。",
  {pre:[{say:"rg_pine",t:"林子裡安靜了。今天巡了一圈，一棵新的樹都沒被扒。",to:"pc",anim:"nod"}],post:[{say:"rg_pine",t:"營地我收拾好了，火堆也重新生起來。巡林累了就去那裡烤烤火吧。",to:"pc",anim:"wave"}]},"東丘的守林人營地重新生火：可以在那裡休息，回復隊伍與體力。")});
// 晨鐘／東丘沒有洞穴：頭目戰改在 go 到達地點時直接演出（rp1d／re1d 的戰鬥寫在任務 fight 步驟）
SXS.rp1d.splice(SXS.rp1d.length,0,{battle:{foes:[[181,6,2.4],[179,1,1]],msg:"⚡ 平原的燈塔・電龍！"}},{fade:1,d:.3},{cam:{at:"pl_tower",dist:6,h:2,orb:.1},cut:1},{fade:0,d:.5},
 {if:"pl_choice",is:"calm",then:[{narr:"電龍的光暗了下來。你在平原上找了一整個下午，把走失的三隻咩利羊帶回了塔下。"}],else:[{narr:"電龍的光暗了下來。風車那頭傳來吱呀一聲，扇葉慢慢地、慢慢地轉了起來。"}]});
const _rsQ=(id,t,who,m,at,un,g2,go2,fight,foes,msg,go3,g4,sc,money,title,flag)=>({id,t,who,m,at,un:sqDn(un),steps:[
 {k:"talk",who,at,scene:sc+"a"},{k:"go",at:go2,r:3.5,g:g2,scene:sc+"b"},
 {k:"fight",at:fight,r:5,g:"繼續追查線索",foes,msg,post:sc+"c"},{k:"go",at:go3,r:3.5,g:g4,scene:sc+"d"},
 {k:"talk",who,m,at,g:"回村報告",scene:sc+"e"}],rw:sqRw(money,1,()=>{try{sqTitle(title)()}catch(e){}try{sxG().f[flag+"_done"]=1}catch(e){}})});
SQKL.push(
 _rsQ("REG_AUTM_001","紅葉台地「遲到的楓信」","rg_maple","npcgirl","au_vil","c2","到崖上的楓葉郵亭","au_post","au_grove",[[708,2,1.2],[708,2,1.2],[708,4,1.5]],"🍁 抱著信封的小樹樁！","au_cave","沿著樹根進入崖洞","ra1",260000,"楓信的郵差","au"),
 _rsQ("REG_FRST_001","翠苔山地「沉睡的根」","rg_herb","npcboy","fo_vil","c3","到山腳的藥圃","fo_bed","fo_ring",[[756,2,1.2],[756,2,1.2],[591,4,1.5]],"🍄 散播孢子的睡睡菇！","fo_cave","進入菌圈中心的樹根洞","rf1",280000,"古根的看守者","fo"),
 _rsQ("REG_SAKR_001","櫻花高原「花見之約」","rg_sakura","npcgirl","sk_vil","c4","到山坡上的老櫻樹","sk_tree","sk_meadow",[[547,2,1.2],[547,2,1.2],[546,4,1.5]],"🌸 搬運花粉的風妖精！","sk_cave","追著棉絮進入岩窟","rk1",300000,"花見之約","sk"),
 _rsQ("REG_DSRT_001","黃沙台地「古井之水」","rg_well","npcboy","de_vil","c5","到村外的舊井","de_well","de_dune",[[551,2,1.2],[551,2,1.2],[552,4,1.5]],"🏜 挖斷水路的黑眼鱷！","de_cave","進入沙丘背面的風蝕洞","rd1",320000,"沙漠的引水人","de"),
 _rsQ("REG_PLIN_001","晨鐘平原「風車的歌」","rg_mill","npcboy","pl_vil","c1","上到丘頂的老風車","pl_mill","pl_field",[[179,2,1.2],[179,2,1.2],[180,4,1.5]],"⚡ 帶電的咩利羊群！","pl_tower","到遠處的舊瞭望塔","rp1",220000,"平原的燈塔守","pl"),
 _rsQ("REG_EAST_001","東丘「蒼松的守林人」","rg_pine","npcboy","ea_vil","c6","到林子東邊的巡林營地","ea_camp","ea_wood",[[216,2,1.2],[216,2,1.2],[217,4,1.5]],"🌲 躲在松林裡的圈圈熊！","ea_den","沿著被扒皮的松樹找到熊窩","re1",340000,"蒼松的守林人","ea"));
// ---------- 世界變化：六處休息點 ----------
RSW.push({f:"au_done",at:()=>SXA.au_post(),st:"post",n:"🍁 在楓葉郵亭休息"},{f:"fo_done",at:()=>SXA.fo_bed(),st:"shroom",n:"🍄 在螢光菇圈休息"},{f:"sk_done",at:()=>SXA.sk_tree(),st:"pavilion",n:"🌸 在賞花亭休息"},
 {f:"de_done",at:()=>SXA.de_well(),st:"well",n:"💧 在古井旁休息"},{f:"pl_done",at:()=>SXA.pl_mill(),st:"mill",n:"🌾 在老風車下休息"},{f:"ea_done",at:()=>SXA.ea_camp(),st:"cabin",n:"🔥 在守林人營地休息"});
{const _b=rswBuild;rswBuild=function(d){if(!["post","shroom","pavilion","well","mill","cabin"].includes(d.st))return _b(d);const p=d.at();if(!p)return null;
 const g=new THREE.Group(),gm=typeof flGrad=="function"?flGrad():null;g.position.set(p.x+2,o3G(p.x+2,p.y-1.5),p.y-1.5);
 const T=(c)=>new THREE.MeshToonMaterial({color:new THREE.Color(c),gradientMap:gm});const add=(geo,m,x,y,z,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const glow=(c,s,x,y,z)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:wpRadTex(),color:c,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);sp.position.set(x,y,z);g.add(sp);RSWS.L.push({o:sp,k:"glow",s,ph:Math.random()*6})};
 const light=(c,x,y,z,i)=>{const l=new THREE.PointLight(c,i||1,10,1.6);l.position.set(x,y,z);g.add(l);RSWS.L.push({o:l,k:"light",ph:Math.random()*6})};
 const wood=T("#5a3e28"),dark=T("#3a2a1c"),stone=T("#7a746c"),lamp=new THREE.MeshBasicMaterial({color:0xffc878});
 const bench=(x,z,ry)=>{const b=new THREE.Group();b.position.set(x,0,z);b.rotation.y=ry||0;g.add(b);const s=new THREE.Mesh(new THREE.BoxGeometry(1.6,.1,.45),wood);s.position.y=.45;b.add(s);for(const ox of[-.65,.65]){const l=new THREE.Mesh(new THREE.BoxGeometry(.1,.45,.4),dark);l.position.set(ox,.22,0);b.add(l)}};
 if(d.st=="post"){add(new THREE.BoxGeometry(1.4,.12,1.2),wood,0,2.4,0);for(const[x,z]of[[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]])add(new THREE.BoxGeometry(.1,2.4,.1),dark,x,1.2,z);
  const r=add(new THREE.ConeGeometry(1.15,.7,4),T("#8a2a1a"),0,2.8,0,Math.PI/4);add(new THREE.BoxGeometry(.5,.6,.4),T("#a03a22"),0,1.1,0);add(new THREE.BoxGeometry(.18,.22,.18),lamp,.55,2.1,.5);glow(0xffb060,1.8,.55,2.1,.5);light(0xffb060,.55,2.1,.5);bench(0,-1.6,0)}
 else if(d.st=="shroom"){for(let i=0;i<9;i++){const a=i/9*6.283,r=1.6+.2*Math.sin(i*3),h=.3+.25*((i*7)%3);add(new THREE.CylinderGeometry(.06,.08,h,6),T("#e8e0d0"),Math.cos(a)*r,h/2,Math.sin(a)*r);
   const c=add(new THREE.SphereGeometry(.22,10,6,0,6.283,0,1.6),new THREE.MeshToonMaterial({color:0x6af0c8,emissive:0x2ac8a0,emissiveIntensity:1,gradientMap:gm}),Math.cos(a)*r,h,Math.sin(a)*r);RSWS.L.push({o:c,k:"bob",ph:i})}
  glow(0x6af0c8,4,0,.6,0);light(0x6af0c8,0,1,0,.9);add(new THREE.CylinderGeometry(.5,.55,.4,10),stone,0,.2,0)}
 else if(d.st=="pavilion"){add(new THREE.CylinderGeometry(1.9,2,.3,8),stone,0,.15,0);for(let i=0;i<4;i++){const a=i/4*6.283+.785;add(new THREE.CylinderGeometry(.1,.12,2.3,8),T("#8a2a2a"),Math.cos(a)*1.4,1.45,Math.sin(a)*1.4)}
  add(new THREE.ConeGeometry(2.3,1,8),T("#3a3434"),0,3,0);add(new THREE.SphereGeometry(.16,8,6),T("#c8a040"),0,3.55,0);bench(0,0,0);const pl=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0xffb8d0,size:.12,transparent:true,opacity:.85,depthWrite:false}));
  const P=new Float32Array(90);for(let i=0;i<90;i++)P[i]=(Math.random()-.5)*(i%3==1?3:5)+(i%3==1?2:0);pl.geometry.setAttribute("position",new THREE.BufferAttribute(P,3));g.add(pl);RSWS.L.push({o:pl,k:"petal",ph:0});light(0xffc0d8,0,2.2,0,.6)}
 else if(d.st=="well"){add(new THREE.CylinderGeometry(.9,1,.8,14,1,true),stone,0,.4,0);add(new THREE.TorusGeometry(.95,.1,6,16),stone,0,.8,0).rotation.x=Math.PI/2;
  const w=add(new THREE.CircleGeometry(.85,16),new THREE.MeshToonMaterial({color:0x3a9ac8,emissive:0x1a5a80,emissiveIntensity:.5,gradientMap:gm}),0,.55,0);w.rotation.x=-Math.PI/2;RSWS.L.push({o:w,k:"water",ph:0});
  for(const x of[-1,1])add(new THREE.BoxGeometry(.12,1.9,.12),dark,x*1.05,.95,0);add(new THREE.BoxGeometry(2.3,.1,.1),dark,0,1.85,0);add(new THREE.CylinderGeometry(.18,.16,.3,8),wood,0,1.5,0);
  for(const[x,z]of[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]])add(new THREE.BoxGeometry(.1,2.2,.1),dark,x,1.1,z);const cl=add(new THREE.BoxGeometry(3.4,.05,2.6),T("#c8a878"),0,2.2,0);cl.rotation.z=.08;bench(0,1.9,Math.PI)}
 else if(d.st=="mill"){add(new THREE.CylinderGeometry(.9,1.3,4.2,8),T("#d8ccb0"),0,2.1,0);add(new THREE.ConeGeometry(1.15,1.2,8),T("#7a4a2a"),0,4.8,0);const hub=new THREE.Group();hub.position.set(0,3.9,1.05);g.add(hub);
  for(let i=0;i<4;i++){const bl=new THREE.Mesh(new THREE.BoxGeometry(.4,2.6,.05),T("#e8e0c8"));bl.position.y=1.4;const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;arm.add(bl);hub.add(arm)}RSWS.L.push({o:hub,k:"rot",ph:0});
  add(new THREE.BoxGeometry(.5,.9,.1),dark,0,.45,1.15);add(new THREE.BoxGeometry(.2,.25,.2),lamp,0,4.4,1);glow(0xffc070,1.6,0,4.4,1);light(0xffc070,0,4.3,1.2,.8);bench(1.9,1.2,-.6)}
 else{add(new THREE.BoxGeometry(3,2,2.4),wood,0,1,-1);for(const s of[-1,1]){const r=add(new THREE.BoxGeometry(1.8,.1,2.8),T("#4a3424"),s*.75,2.35,-1);r.rotation.z=-s*.6}add(new THREE.BoxGeometry(.7,1.3,.06),dark,0,.65,.21);
  for(let i=0;i<7;i++){const a=i/7*6.283;add(new THREE.DodecahedronGeometry(.18,0),stone,Math.cos(a)*.55,.1,1.6+Math.sin(a)*.55)}for(let i=0;i<3;i++)add(new THREE.CylinderGeometry(.06,.06,.9,6),dark,0,.18,1.6,i*1.05).rotation.z=1.4;
  const fl=add(new THREE.ConeGeometry(.3,.8,8),new THREE.MeshBasicMaterial({color:0xff9040,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),0,.5,1.6);RSWS.L.push({o:fl,k:"flame",ph:0});glow(0xff8a3a,2.6,0,.7,1.6);light(0xffa050,0,1,1.6);
  for(const[x,z,r]of[[-1.3,2.2,.4],[1.3,2.2,-.4]])bench(x,z,r)}
 W3.sc.add(g);return g}}
{const _s=rswStep;rswStep=function(){_s();const t=performance.now()/1000;for(const l of RSWS.L){if(l.k=="bob")l.o.position.y+=Math.sin(t*2+l.ph)*.0015;else if(l.k=="rot")l.o.rotation.z=t*.9;else if(l.k=="water")l.o.material.emissiveIntensity=.45+.1*Math.sin(t*2);
  else if(l.k=="petal"){const P=l.o.geometry.attributes.position;for(let i=0;i<P.count;i++){let y=P.getY(i)-.006;if(y<0)y=3+Math.random();P.setY(i,y);P.setX(i,P.getX(i)+Math.sin(t+i)*.003)}P.needsUpdate=true}}}}
