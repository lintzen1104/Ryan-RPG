// ===== v231 Phase W5：地區故事示範（霜冠山脈，REG_SNOW_001，四幕）＋劇情選項步驟 =====
// 與主線無關的地方故事：晨霧村嚮導、山肩小屋、冰湖、冰洞。完成後世界會改變：山肩小屋修好（暖爐、鐘、可休息回復）。
// 引擎擴充（layer_story 的 sxStep 包裝）：
//  {ask:"問句",opts:[["選項文字","值"],…],set:"旗標名"}  → 畫面中央選項卡（.sxCard），結果寫入 sxG().f[旗標]
//  {if:"旗標",is:"值",then:[步驟…],else:[步驟…]}       → 依旗標分支
{const _s=sxStep;sxStep=async function(st,opt){
  if(st&&st.ask){if(opt&&opt.replay)return;const f=sxG().f;sxUi();const p=document.getElementById("sxIn");if(!p)return;
   await new Promise(res=>{p.style.display="block";p.innerHTML=`<div style="font-size:15px;color:#e8c87a;letter-spacing:1px;margin-bottom:6px">${st.ask}</div><div class="sxCards">${st.opts.map(([t,v])=>`<div class="sxCard" data-v="${v}" style="width:auto;min-width:150px;padding:12px 16px;font:600 14px 'Noto Serif TC',serif;color:#f3e6c4">${t}</div>`).join("")}</div>`;
    p.querySelectorAll(".sxCard").forEach(c=>c.onclick=()=>{f[st.set]=c.dataset.v;p.style.display="none";try{sxSave()}catch(e){}res()})});return}
  if(st&&st.if){const v=sxG().f[st.if];const L=(st.is==null?!!v:v==st.is)?st.then:st.else;if(L)for(const s of L){const r=await sxStep(s,opt);if(r===false)return false}return}
  return _s.apply(this,arguments)}}
// ---------- 地點 ----------
{const C={};const find=(k,x0,y0,h0,h1,R)=>{if(C[k])return C[k];let p=null;try{p=wpNear(x0,y0,(x,y)=>{if(!flFree(x+.5,y+.5))return false;const g=o3G(x+.5,y+.5);if(g<h0||g>h1)return false;const s=Math.hypot(o3G(x+1.5,y+.5)-o3G(x-.5,y+.5),o3G(x+.5,y+1.5)-o3G(x+.5,y-.5))/2;return s<.35},R||40)}catch(e){}
  const q=p?{x:p[0]+.5,y:p[1]+.5}:sxFree(x0,y0);return C[k]=q};
 SXA.sn_vil=()=>SXA.v1();
 SXA.sn_hut=()=>find("hut",324,150,85,170,46);
 SXA.sn_lake=()=>find("lake",300,198,0,999,16);
 SXA.sn_lakeB=()=>{const a=SXA.sn_lake();return find("lakeB",a.x+5,a.y+3,0,999,10)};
 SXA.sn_cave=()=>{try{const s=wpCaveSpots().find(c=>c.id=="ice");if(s)return find("cave",s.x,s.y,0,999,8)}catch(e){}return SXA.sn_lake()};
 Object.assign(SXN,{rg_guide:"晨霧村的嚮導・雪嵐",rg_climb:"登山者・阿岳"})}
// ---------- 場景 ----------
Object.assign(SXS,{
 rs1a:[{cam:{shot:"two",a:"pc",b:"rg_guide"},cut:1},{fade:0,d:.4},
  {say:"rg_guide",t:"……你是巡禮者？抱歉，我現在沒心情招呼客人。",to:"pc",anim:"look"},
  {say:"rg_guide",t:"山肩小屋的鐘，每天傍晚都會響。那是守屋人報平安的方式。已經三天沒響了。",to:"pc"},
  {say:"rg_guide",t:"三天前，阿岳一個人上山去修屋頂。他說兩天就回來。",to:"pc",anim:"sad"},
  {say:"rg_guide",t:"村裡的人說，上面在鬧雪崩，誰也不敢上去。可是我是嚮導啊……我卻連自己的朋友都找不到。",to:"pc"},
  {say:"pc",t:"我上去看看。",to:"rg_guide",anim:"nod"},
  {say:"rg_guide",t:"……真的？那條登山步道沿著山腰往上，到了有木欄杆的平台就是山肩。小心腳下。",to:"pc",anim:"nod"}],
 rs1b:[{cam:{at:"sn_hut",dist:9,h:4,orb:.15},cut:1},{fade:0,d:.6},
  {narr:"山肩小屋的門半開著。爐火早就熄了，桌上攤著一本被風翻亂的日記。"},
  {narr:"「第二天。屋頂修好一半，湖那邊傳來很奇怪的叫聲，像是小傢伙在哭。」"},
  {narr:"「第三天。叫聲一直沒停。我去湖邊看看，順便把鐘帶下山修——鐘裂了。」"},
  {say:"pc",t:"鐘裂了，所以才沒響……他去了冰湖。",anim:"think"},
  {narr:"門外的雪地上，一行腳印往下延伸，旁邊跟著好幾道又大又深的爪痕。"}],
 rs1c:[{cam:{at:"sn_lake",dist:10,h:3.5,orb:.2},cut:1},{fade:0,d:.5},
  {narr:"冰湖的冰面上散落著工具和一只被扯破的背包。"},
  {narr:"冰湖北側的山壁腳下有個洞口，細細的哭聲從裡面傳出來，還混著低沉的吼聲。"},
  {say:"pc",t:"那些雪笠怪是在守著這裡……不讓人靠近洞口。",anim:"look"}],
 rs1d:[{cam:{at:"sn_cave",dist:7,h:2.5,orb:.2},cut:1},{fade:0,d:.5},
  {spawn:{k:"climb",who:"npcboy",at:"sn_cave",face:"pc"}},
  {say:"rg_climb",t:"喂——！這裡！別過來太快！",to:"pc",anim:"wave"},
  {say:"rg_climb",t:"是嚮導派你來的吧？我沒事，只是腳扭了……但我不能走。",to:"pc"},
  {say:"rg_climb",t:"洞裡有一隻受傷的噴嚏熊，被落石壓到腳。我替牠包紮，牠媽媽就一直守在洞口，誰也不讓出去。",to:"pc"},
  {say:"rg_climb",t:"凍原熊不是壞傢伙。牠只是害怕。雪崩也是因為牠一直在山上發怒……",to:"pc",anim:"sad"},
  {ask:"凍原熊擋在洞口，低聲咆哮著。",opts:[["慢慢靠近，讓牠知道你沒有惡意","calm"],["先擊退牠，救出阿岳","force"]],set:"sn_choice"},
  {if:"sn_choice",is:"calm",then:[{narr:"你放下背包，張開雙手，一步一步往前。凍原熊的眼神動搖了一下——下一秒，牠還是撲了過來。"}],
   else:[{narr:"你拔出精靈球。凍原熊發出震耳的怒吼，洞頂的冰錐一根根落下。"}]},
  {battle:{foes:[[614,6,2.4],[613,0,1]],msg:"❄️ 冰洞的守護者・凍原熊！"}},
  {fade:1,d:.3},{cam:{shot:"two",a:"pc",b:"climb"},cut:1},{fade:0,d:.5},
  {if:"sn_choice",is:"calm",then:[
    {narr:"凍原熊喘著氣停下來。你沒有追擊，只是把阿岳包紮用的布條放在牠面前。"},
    {narr:"牠低頭嗅了嗅，回頭叼起小噴嚏熊，慢慢讓出了洞口。"},
    {say:"rg_climb",t:"……牠讓開了。你知道嗎，我一直覺得，牠只是需要有人先放下武器。",to:"pc",anim:"nod"}],
   else:[
    {narr:"凍原熊退進洞的深處，把小噴嚏熊護在身下，不再看你們一眼。"},
    {say:"rg_climb",t:"……謝謝你救我出來。只是，牠大概再也不會相信人了吧。",to:"pc",anim:"look"}]},
  {say:"rg_climb",t:"扶我一下……我們回村子吧。還有，鐘在我的背包裡，裂了一道縫。",to:"pc"},
  {despawn:"climb"}],
 rs1e:[{cam:{shot:"two",a:"pc",b:"rg_guide"},cut:1},{fade:0,d:.4},
  {say:"rg_guide",t:"阿岳！你這個笨蛋——！",to:"pc",anim:"angry"},
  {say:"rg_guide",t:"……謝謝你。真的。",to:"pc",anim:"nod"},
  {if:"sn_choice",is:"calm",then:[{say:"rg_guide",t:"阿岳說，凍原熊最後讓開了路。那以後山上大概會安靜下來吧。",to:"pc"}],
   else:[{say:"rg_guide",t:"阿岳說，凍原熊退進洞裡去了。……下次上山，我會帶點牠愛吃的樹果，跟牠道個歉。",to:"pc"}]},
  {say:"rg_guide",t:"鐘我們會修好，屋子也會修好。以後你上山，爐火會一直點著的。",to:"pc",anim:"wave"},
  {narr:"（山肩小屋已經修好：可以在那裡休息，回復隊伍與體力。）"}]});
// ---------- 任務 ----------
SQKL.push({id:"REG_SNOW_001",t:"霜冠山脈「雪線之下的鐘聲」",who:"rg_guide",m:"npcgirl",at:"sn_vil",un:sqDn("c3"),steps:[
 {k:"talk",who:"rg_guide",at:"sn_vil",scene:"rs1a"},
 {k:"go",at:"sn_hut",r:3.5,g:"沿登山步道上到山肩小屋",scene:"rs1b"},
 {k:"fight",at:"sn_lake",r:5,g:"到冰湖調查腳印",foes:[[459,2,1.2],[459,2,1.2],[460,5,1.8]],msg:"❄️ 守在冰湖邊的雪笠怪群！",post:"rs1c"},
 {k:"go",at:"sn_cave",r:3.5,g:"進入冰湖北側的山壁洞口",scene:"rs1d"},
 {k:"talk",who:"rg_guide",m:"npcgirl",at:"sn_vil",g:"送阿岳回晨霧村",scene:"rs1e"}],
 rw:sqRw(250000,1,()=>{try{sqTitle("雪線的守護者")()}catch(e){}try{const s=sxG();s.f.sn_done=1}catch(e){}})});
// ---------- 世界變化：山肩小屋（修好前＝破屋、修好後＝暖爐＋鐘＋休息）----------
function rsHut3D(){if(!window.W3||!W3.sc||typeof SXA=="undefined"||!SXA.sn_hut)return;const done=!!(G.ow.sx&&G.ow.sx.f&&G.ow.sx.f.sn_done);if(RS.hd===done&&RS.hg)return;if(RS.hg){W3.sc.remove(RS.hg);RS.hg=null}RS.hd=done;
 const p=SXA.sn_hut();if(!p)return;const g=new THREE.Group(),gy=o3G(p.x+3,p.y-2);g.position.set(p.x+3,gy,p.y-2);W3.sc.add(g);RS.hg=g;const gm=typeof flGrad=="function"?flGrad():null;
 const wood=new THREE.MeshToonMaterial({color:new THREE.Color(.34,.22,.13),gradientMap:gm}),roof=new THREE.MeshToonMaterial({color:done?new THREE.Color(.42,.16,.12):new THREE.Color(.25,.2,.18),gradientMap:gm}),stone=new THREE.MeshToonMaterial({color:new THREE.Color(.45,.43,.42),gradientMap:gm}),snow=new THREE.MeshToonMaterial({color:new THREE.Color(.85,.88,.93),gradientMap:gm});
 const box=(w,h,d,m,x,y,z,ry)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(ry)b.rotation.y=ry;b.castShadow=b.receiveShadow=true;g.add(b);return b};
 box(4.6,.5,3.8,stone,0,.25,0);for(const[x,z]of[[-2.1,-1.7],[2.1,-1.7],[-2.1,1.7],[2.1,1.7]])box(.3,2.6,.3,wood,x,1.8,z);
 box(4.2,2.2,.18,wood,0,1.6,-1.75);box(.18,2.2,3.4,wood,-2.05,1.6,0);box(.18,2.2,3.4,wood,2.05,1.6,0);if(done){box(1.4,2.2,.18,wood,-1.4,1.6,1.75);box(1.4,2.2,.18,wood,1.4,1.6,1.75)}
 for(const s of[-1,1]){const r=box(2.7,.16,4.4,roof,s*1.15,3.35,0);r.rotation.z=s*-.55;if(done){const sn=box(2.6,.08,4.3,snow,s*1.17,3.45,0);sn.rotation.z=s*-.55}}
 if(!done){const r=box(2.7,.16,2,roof,1.4,1.2,1.6);r.rotation.set(.6,0,.9)}
 // 鐘架
 box(.18,3,.18,wood,-3,1.5,1.4);box(.18,3,.18,wood,-3,1.5,2.6);box(.2,.18,1.5,wood,-3,3,2);const bell=new THREE.Mesh(new THREE.CylinderGeometry(.22,.42,.6,14,1,true),new THREE.MeshStandardMaterial({color:0xb88a3a,metalness:.7,roughness:.35,side:THREE.DoubleSide}));bell.position.set(-3,2.55,2);g.add(bell);RS.bell=bell;
 if(done){const fire=new THREE.PointLight(0xffa050,1.2,9,1.6);fire.position.set(0,1.2,0);g.add(fire);RS.fire=fire;const fl=new THREE.Mesh(new THREE.ConeGeometry(.25,.6,8),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fl.position.set(1.2,.9,2.6);g.add(fl);RS.fl=fl;
  const sm=new THREE.Sprite(new THREE.SpriteMaterial({map:wpRadTex(),color:0x9a9a9a,transparent:true,opacity:.35,depthWrite:false}));sm.position.set(1.6,4.2,-.8);sm.scale.set(2.5,2.5,1);g.add(sm);RS.sm=sm}else{RS.fire=RS.fl=RS.sm=null}}
const RS={hg:null,hd:null};
function rsStep(){try{rsHut3D()}catch(e){}const t=performance.now()/1000;if(RS.bell)RS.bell.rotation.z=RS.hd?Math.sin(t*1.3)*.05:.0;if(RS.fire)RS.fire.intensity=1.1+.25*Math.sin(t*9)+.1*Math.sin(t*23);if(RS.fl)RS.fl.scale.y=.8+.3*Math.abs(Math.sin(t*7));if(RS.sm){RS.sm.position.y=4.2+(t*.6)%2;RS.sm.material.opacity=.35*(1-((t*.6)%2)/2)}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&G.ow&&WP.on)rsStep()}catch(e){}return _w.apply(this,arguments)}}
// 修好後：小屋旁 ✋ 休息（全隊回復＋體力回滿）；傍晚鐘聲提示
{const _a=actCur;actCur=function(){const r=_a.apply(this,arguments);if(r||S!="world")return r;try{if(RS.hd&&RS.hg){const p=RS.hg.position;if(Math.hypot(OW.px-p.x,OW.py-p.z)<4.5)return{isConnected:true,textContent:"🔥 在山肩小屋休息",style:{opacity:1},onclick:()=>{try{G.team.forEach(u=>{const m=G.mons[u];if(m){m.hp=mh(m);m.st=0}})}catch(e){}try{if(typeof CAM!="undefined")CAM.st=100}catch(e){}try{gnItem("🔥 暖爐旁休息了一會兒：隊伍全員回復")}catch(e){}}}}}catch(e){}return r}}
