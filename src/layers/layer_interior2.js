// ===== v214 劇情建築與室內（規範第 10 章）=====
// 新室內（全部程序化建模，沿用 layer_interior 的引擎）：民家（每村各棟，依種子變化格局／家具）、圖書館、研究所、神殿、道館。
// 入口：村落每棟房子門口（bld3One 的門在 +z 面中央）靠近 1.6 格 → ✋「進入」；每村第一棟是特殊建築（依村序：圖書館／研究所／神殿），
// 起始城鎮道館門（tile 16）也進得去（館主 → 原本的道館頁）。
// 劇情狀態變化（10.4）：圖書館可讀的書＝已取得的歷史碎片、主線第 10 章後禁書區封印解開；研究所主線第 2 章後出現影化樣本艙、
// 圖鑑里程碑研究獎勵；神殿十一盞燭火＝已解放的巨像數；住民台詞依主線進度、時段、天氣變化，晚上可能在睡覺。
// 可調查物品：抽屜／日記／書桌（每天一次小獎勵）、地球儀、壁爐、藥櫃……
// 存檔新欄位 G.ow.inr={d:{key:日期},ms:{圖鑑里程碑},sec:禁書區已領,tp:神殿參拜日}。
const INR_B={};
function inrG(){G.ow.inr=G.ow.inr||{d:{},ms:{}};const g=G.ow.inr;g.d=g.d||{};g.ms=g.ms||{};return g}
function inrDay(){return new Date().toDateString()}
function inrCh(){try{return sxG().c||0}catch(e){return 0}}
function inrIsNight(){try{return(OW.dk||0)>.3}catch(e){return false}}
function inrWx(){try{return WX.k}catch(e){return 0}}
function inrOnce(key,fn,already){const g=inrG(),d=inrDay();if(g.d[key]==d){inrSay("",already||"今天已經查看過了。");return}g.d[key]=d;fn();try{save()}catch(e){}}
function inrGive(m,sd,c,txt){G.money+=m||0;if(G.ss&&sd)G.ss.sd+=sd;try{if(c)addCandy(c)}catch(e){}const p=[];if(m)p.push("💰 $"+m.toLocaleString());if(sd)p.push("✨ 星之砂 "+sd);if(c)p.push("🍬 糖果 ×"+c);return(txt?txt+"\n":"")+"獲得："+p.join("・")}
// ---------- 共用家具 ----------
function inrWoodM(c1,c2,seed){return inrM(0xffffff,{map:inrTex(256,256,inrWood(c1||"#8a5a3a",c2||"#7a4e32",seed||2)),roughness:.55})}
function inrTable(g,x,z,w,d,m,ry){const G0=new THREE.Group();G0.position.set(x,0,z);G0.rotation.y=ry||0;g.add(G0);inrAdd(G0,inrRBox(w,.07,d,.02),m,0,.76,0);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])inrAdd(G0,new THREE.CylinderGeometry(.035,.03,.74,8),m,a*(w/2-.08),.37,b*(d/2-.08));const r=Math.abs(Math.sin(ry||0))>.7;INR.col.push([x-(r?d:w)/2,z-(r?w:d)/2,x+(r?d:w)/2,z+(r?w:d)/2]);return G0}
function inrChair(g,x,z,ry,m){const G0=new THREE.Group();G0.position.set(x,0,z);G0.rotation.y=ry;g.add(G0);inrAdd(G0,new THREE.BoxGeometry(.42,.05,.42),m,0,.46,0);inrAdd(G0,new THREE.BoxGeometry(.42,.5,.05),m,0,.72,-.19);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])inrAdd(G0,new THREE.BoxGeometry(.04,.46,.04),m,a*.18,.23,b*.18);INR.cir.push([x,z,.26])}
function inrShelf(g,x,z,len,ry,h,seed,m){const R=inrRng(seed||7),G0=new THREE.Group();G0.position.set(x,0,z);G0.rotation.y=ry;g.add(G0);const sh=Math.max(3,Math.round(h/.5));inrAdd(G0,new THREE.BoxGeometry(len,h,.06),m,0,h/2,-.17);for(const s of[-1,1])inrAdd(G0,new THREE.BoxGeometry(.05,h,.38),m,s*len/2,h/2,0);
 const n=Math.floor(len*sh*14),im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),inrM(0xffffff,{roughness:.75}),n),m4=new THREE.Matrix4(),c=new THREE.Color(),q=new THREE.Quaternion();let k=0;G0.updateMatrixWorld();
 for(let l=0;l<sh;l++){const y=.05+l*(h/sh);inrAdd(G0,new THREE.BoxGeometry(len,.03,.36),m,0,y,0,{ns:1});let u=-len/2+.04;while(u<len/2-.06&&k<n){if(R()<.06){u+=.12;continue}const w=.035+R()*.045,bh=Math.min(h/sh-.06,.22+R()*.14),tilt=R()<.07?.25:0,p=new THREE.Vector3(u+w/2,y+.02+bh/2,0).applyMatrix4(G0.matrixWorld);
  m4.compose(p,q.setFromEuler(new THREE.Euler(0,ry,tilt)),new THREE.Vector3(w,bh,.24));im.setMatrixAt(k,m4);im.setColorAt(k,c.setHSL(R(),.35+R()*.3,.22+R()*.3));k++;u+=w+.006}}
 im.count=k;im.castShadow=true;g.add(im);const r=Math.abs(Math.sin(ry))>.7;INR.col.push([x-(r?.25:len/2),z-(r?len/2:.25),x+(r?.25:len/2),z+(r?len/2:.25)]);return G0}
function inrRug(g,x,z,w,d,c1,c2,ry){const t=inrTex(256,192,(c,W,H)=>{c.fillStyle=c1;c.fillRect(0,0,W,H);c.strokeStyle=c2;c.lineWidth=10;c.strokeRect(12,12,W-24,H-24);c.lineWidth=3;c.strokeRect(28,28,W-56,H-56);c.fillStyle=c2;for(let i=0;i<5;i++){c.beginPath();c.ellipse(W/2,H/2,60-i*11,40-i*7,0,0,6.3);c.globalAlpha=.25+i*.12;c.fill()}c.globalAlpha=1;for(let i=0;i<W;i+=8){c.fillRect(i,0,3,6);c.fillRect(i,H-6,3,6)}});
 inrAdd(g,new THREE.PlaneGeometry(w,d),inrM(0xffffff,{map:t,roughness:1}),x,.013,z,{rx:-Math.PI/2,ns:1,rz:ry||0})}
function inrFrame(g,x,y,z,ry,id,w){const fr=new THREE.Group();fr.position.set(x,y,z);fr.rotation.y=ry;g.add(fr);w=w||.9;inrAdd(fr,new THREE.BoxGeometry(w,w*1.2,.05),inrM(0x6a4a2a,{roughness:.4}),0,0,0,{ns:1});inrAdd(fr,new THREE.PlaneGeometry(w*.84,w*1.04),inrM(0xf2ead8),0,0,.03,{ns:1});
 try{const u=m3u(id,0);new THREE.TextureLoader().load(u,t=>{t.encoding=THREE.sRGBEncoding;const k=Math.min(w*.75/t.image.width,w*.95/t.image.height),m=new THREE.Mesh(new THREE.PlaneGeometry(t.image.width*k,t.image.height*k),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.z=.035;fr.add(m)})}catch(e){}}
function inrFire(g,x,z,ry,on){const G0=new THREE.Group();G0.position.set(x,0,z);G0.rotation.y=ry;g.add(G0);const st=inrM(0x8a8078,{map:inrTex(128,128,inrMarble("#8a8078","#7a7068","#4a4038",9)),roughness:.9});
 inrAdd(G0,new THREE.BoxGeometry(1.5,1.1,.55),st,0,.55,0);inrAdd(G0,new THREE.BoxGeometry(1.7,.12,.65),st,0,1.12,.02);inrAdd(G0,new THREE.BoxGeometry(.9,1.9,.4),st,0,2.1,-.05);inrAdd(G0,new THREE.BoxGeometry(.9,.7,.1),inrM(0x120a06),0,.42,.24,{ns:1});
 for(let i=0;i<3;i++)inrAdd(G0,new THREE.CylinderGeometry(.05,.05,.6,8),inrM(0x4a2a14),(i-1)*.18,.12,.2,{rz:Math.PI/2,ry:i*.4});
 if(on){const fm=new THREE.MeshBasicMaterial({color:0xff9a3a,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),fl=[];for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.08+Math.random()*.05,.35+Math.random()*.2,8),fm);c.position.set((i-2)*.09,.32,.22);G0.add(c);fl.push(c)}
  const L=new THREE.PointLight(0xff9a4a,.9,6,1.8);L.position.set(0,.6,.6);G0.add(L);INR.anim.push(t=>{L.intensity=.75+Math.sin(t*13)*.1+Math.sin(t*7.3)*.12;fl.forEach((c,i)=>{c.scale.y=.8+.35*Math.abs(Math.sin(t*9+i*1.7));c.position.x=(i-2)*.09+Math.sin(t*6+i)*.015})})}
 const r=Math.abs(Math.sin(ry))>.7;INR.col.push([x-(r?.4:.85),z-(r?.85:.4),x+(r?.4:.85),z+(r?.85:.4)]);return G0}
function inrCandle(g,x,y,z,on){inrAdd(g,new THREE.CylinderGeometry(.04,.045,.22,10),inrM(0xf4ead0),x,y+.11,z);if(!on)return null;const f=new THREE.Mesh(new THREE.SphereGeometry(.03,8,6),new THREE.MeshBasicMaterial({color:0xffc870}));f.scale.y=1.8;f.position.set(x,y+.27,z);g.add(f);
 const h=new THREE.Sprite(new THREE.SpriteMaterial({map:INR.haloT,color:0xffb860,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));h.scale.set(.45,.45,1);h.position.copy(f.position);g.add(h);INR.anim.push(t=>{const k=.85+.15*Math.sin(t*11+x*7);f.scale.set(k,1.8*k,k);h.material.opacity=.45+.2*k});return f}
function inrBed(g,x,z,ry,col,R){const G0=new THREE.Group();G0.position.set(x,0,z);G0.rotation.y=ry;g.add(G0);const wd=inrWoodM("#7a4a2a","#6a3e22",5);inrAdd(G0,new THREE.BoxGeometry(1.1,.32,2.0),wd,0,.2,0);inrAdd(G0,new THREE.BoxGeometry(1.15,.9,.08),wd,0,.45,-1.0);
 inrAdd(G0,inrRBox(1.02,.2,1.9,.06),inrM(0xf4f0e6,{roughness:.9}),0,.45,0);inrAdd(G0,inrRBox(1.06,.1,1.25,.05),inrM(col,{roughness:.95}),0,.58,.3);inrAdd(G0,inrRBox(.6,.14,.32,.07),inrM(0xffffff,{roughness:.95}),0,.62,-.72);
 const r=Math.abs(Math.sin(ry))>.7;INR.col.push([x-(r?1.05:.6),z-(r?.6:1.05),x+(r?1.05:.6),z+(r?.6:1.05)])}
// ---------- 民家 ----------
const INR_HL={0:["今天天氣真好，適合帶寶可夢出去走走。","最近村子外面的野生寶可夢好像變多了。","你是旅行中的訓練家吧？路上小心喔。","我家的寶可夢最喜歡在壁爐邊打盹。"],
 1:["聽說遠方的遺跡又有人進去了，真讓人好奇。","每到夜裡，天上的那道裂縫好像更亮了……是我多心嗎？","鎮上的人都在談論你呢！","有時候會在草叢裡看到顏色怪怪的寶可夢，要小心。"],
 2:["這陣子大家出門都比較小心了。","我把家裡的燈都換成比較亮的了，晚上比較安心。","謝謝你為大家做的一切，我們都知道的。"],
 3:["最近覺得空氣變得清新了，是錯覺嗎？","孩子們又開始在外面玩了，真好。","聽說你走過了很遠很遠的地方。要不要坐下來喝杯茶？"]};
const INR_HW={2:"外面在下雨，進來躲一下吧。",3:"打雷了……我家的寶可夢嚇得躲到床底下去了。",4:"下雪了！壁爐的火要燒旺一點才行。",5:"霧好大，路都看不清楚。",6:"沙子都吹進窗縫裡了……"};
function inrBuildHouse(g,o){const R=inrRng(o.seed||7),W=8+Math.floor(R()*3),D=7+Math.floor(R()*2),H=3.4,pal=[["#b08458","#9a7048","#efe2cc"],["#8a6a4a","#7a5a3a","#e8eef0"],["#c09a6a","#a8845a","#f4e6d6"],["#7a5a42","#6a4a34","#e6dcc8"]][Math.floor(R()*4)];
 inrShell(g,W,D,H,{wf:[pal[0],pal[1]],wall:pal[2],w1:"#6a4a32",w2:"#5a3e2a",mold:0xf2ead8,ceil:0xeee4d4,seed:o.seed%97+1,win:[-D/4,D/4],door:1.3,fc:0xffffff});
 const wd=inrWoodM(pal[0],pal[1],o.seed%13),night=inrIsNight(),cold=inrWx()==4||(typeof wxBio=="function"&&wxBio()==3);
 inrBed(g,-W/2+.75,-D/2+1.15,0,[0x6a8ad0,0xd06a7a,0x7ab87a,0xd8b04a][Math.floor(R()*4)],R);
 inrTable(g,W/4-.3,.2,1.3,.85,wd,0);inrChair(g,W/4-.3,-.55,0,wd);inrChair(g,W/4-.3,.95,Math.PI,wd);
 inrAdd(g,new THREE.CylinderGeometry(.16,.1,.08,16),inrM(0xe8e0d0),W/4-.1,.84,.2);for(let i=0;i<3;i++)inrAdd(g,new THREE.SphereGeometry(.05,10,8),inrM([0xd83a3a,0xf2c84a,0x8ad05a][i]),W/4-.14+i*.05,.9,.18+i%2*.04);
 inrCandle(g,W/4-.6,.8,.35,night);
 inrFire(g,-W/2+.3,D/4-.2,Math.PI/2,night||cold);
 // 廚房
 {const kx=W/2-.35,kz=-D/2+1.4;inrBox(g,.6,.9,2.2,inrM(0xe8e0d0,{roughness:.5}),kx,.45,kz,1);inrAdd(g,new THREE.BoxGeometry(.64,.05,2.24),wd,kx,.92,kz);for(let i=0;i<3;i++)inrAdd(g,new THREE.CylinderGeometry(.11,.1,.16,14,1,true),inrM(0x8a8a92,{metalness:.6,roughness:.35,side:THREE.DoubleSide}),kx,1.03,kz-.7+i*.6);
  inrAdd(g,new THREE.BoxGeometry(.3,.04,1.8),wd,W/2-.18,1.75,kz,{ns:1});for(let i=0;i<5;i++)inrAdd(g,new THREE.CylinderGeometry(.06,.06,.18,10),inrM([0xc86a3a,0x6ab0c8,0xe8d070,0x8ac86a,0xd8a0c0][i],{transparent:true,opacity:.85,roughness:.2}),W/2-.18,1.86,kz-.7+i*.35);
  INR.act.push({x:kx-.9,z:kz,r:1,lab:"🍲 廚房",fn:()=>inrOnce("k"+o.id,()=>inrSay("",inrGive(0,0,1,"鍋子裡還留著一點燉菜，主人說可以吃。")),"鍋子已經空了。")})}
 inrShelf(g,-W/2+.2,-D/2+2.6,1.2,Math.PI/2,1.8,o.seed,wd);
 inrRug(g,0,.4,2.4,1.6,["#8a3a3a","#3a5a8a","#5a7a3a","#7a5a8a"][Math.floor(R()*4)],"#e8c87a");
 inrPlant(g,W/2-.5,D/2-.6,.9,o.seed+1);inrPlant(g,-W/2+.5,D/2-.6,.8,o.seed+2);
 inrFrame(g,0,2.1,-D/2+.04,0,[25,133,39,52,175,393,722,906][Math.floor(R()*8)]);
 // 抽屜／日記
 {const dx=-W/2+.4,dz=-D/2+2.0;inrBox(g,.5,.7,.6,wd,dx+.05,.35,dz+.8,1);INR.act.push({x:dx+.8,z:dz+.8,r:.9,lab:"🗄️ 調查抽屜",fn:()=>inrOnce("dr"+o.id,()=>inrSay("",inrGive(1200+Math.floor(R()*2000),20,0,"抽屜裡有一張字條：「給路過的旅人，一點小心意。」")),"抽屜裡什麼也沒有了。")})}
 inrLamp(g,0,0,H,0x6a4a2a);
 // 住民：晚上一半機率在睡覺（不站在旁邊）
 const sleeping=night&&R()<.5,nm=o.nm||"村民",m=R()<.5?"npcgirl":"npcboy";
 if(!sleeping){inrNpc(m,-.6,-.6,.6,nm,0);INR.act.push({x:-.6,z:-.6,r:1.3,lab:"💬 "+nm,fn:()=>{const t=inrCh(),tier=t>=19?3:t>=13?2:t>=4?1:0,L=INR_HL[tier],wx=INR_HW[inrWx()],line=wx&&Math.random()<.5?wx:L[Math.floor(Math.random()*L.length)];inrNpcAct(inrNpcBy(nm),"Talk",2.5);inrSay(nm,line)}});INR.cir.push([-.6,-.6,.32])}
 else INR.act.push({x:-W/2+1.6,z:-D/2+1.15,r:1.2,lab:"💤 床上的人",fn:()=>inrSay("","……呼……呼……（睡得很熟，還是別吵醒他吧。）")});
 INR.title=[o.title||"民家",o.sub||"HOUSE"];INR.spawn=[0,D/2-1.7]}
INR_B.house=inrBuildHouse;
// ---------- 圖書館 ----------
function inrBuildLib(g,o){const W=14,D=12,H=5.2;inrShell(g,W,D,H,{wf:["#6a4428","#5a3a22"],wall:"#e8dcc4",w1:"#4a2e1a",w2:"#3e2616",mold:0xd8c49a,ceil:0xd8ccb4,seed:21,win:[-3,0,3],door:1.8});
 const wd=inrWoodM("#5a3820","#4a2e18",9),gold=inrM(0xd8b060,{metalness:.6,roughness:.3});
 for(const z of[-3.2,-.6,2])for(const s of[-1,1])inrShelf(g,s*3.6,z,3.2,0,2.6,(z*7+s*3+50)|0,wd);
 for(let i=0;i<6;i++){const z=-4.4+i*1.7;inrShelf(g,-W/2+.25,z,1.5,Math.PI/2,3.6,i+70,wd);inrShelf(g,W/2-.25,z,1.5,-Math.PI/2,3.6,i+90,wd)}
 inrTable(g,0,.7,2.6,1.1,wd,0);for(const s of[-1,1]){inrChair(g,s*.7,-.1,0,wd);inrChair(g,s*.7,1.5,Math.PI,wd)}
 for(const x of[-.9,.9]){inrAdd(g,new THREE.CylinderGeometry(.08,.1,.04,12),gold,x,.81,.7);inrAdd(g,new THREE.CylinderGeometry(.012,.012,.35,6),gold,x,.98,.7);const sh=inrAdd(g,new THREE.ConeGeometry(.16,.14,16,1,true),inrM(0x2a6a3a,{side:THREE.DoubleSide,emissive:0x0a2a10}),x,1.18,.7,{ns:1});const L=new THREE.PointLight(0xffe0a0,.35,3.5,2);L.position.set(x,1.05,.7);g.add(L)}
 for(let i=0;i<4;i++){const b=inrAdd(g,new THREE.BoxGeometry(.32,.05,.24),inrM([0x8a2a2a,0x2a4a8a,0x3a6a3a,0x6a4a2a][i]),-.5+i*.35,.82,.6+(i%2)*.15,{ry:i*.3})}
 // 地球儀
 {const gx=4.8,gz=3.8;inrAdd(g,new THREE.CylinderGeometry(.18,.24,.7,12),wd,gx,.35,gz);const gt=inrTex(256,128,(c,w,h)=>{c.fillStyle="#3a6a9a";c.fillRect(0,0,w,h);c.fillStyle="#c8b080";const R2=inrRng(4);for(let i=0;i<14;i++){c.beginPath();c.ellipse(R2()*w,R2()*h*.8+h*.1,10+R2()*30,6+R2()*16,R2()*3,0,6.3);c.fill()}});const gl=inrAdd(g,new THREE.SphereGeometry(.32,24,16),inrM(0xffffff,{map:gt,roughness:.4}),gx,1.05,gz);
  inrAdd(g,new THREE.TorusGeometry(.36,.015,6,30),gold,gx,1.05,gz,{rx:.4});INR.anim.push((t,dt)=>{gl.rotation.y+=dt*.2});INR.cir.push([gx,gz,.4]);INR.act.push({x:gx,z:gz+.9,r:.9,lab:"🌍 地球儀",fn:()=>inrSay("","地球儀上的大陸形狀和現在的地圖不太一樣……像是很久以前畫的。")})}
 // 吊燈
 {const ch=new THREE.Group();ch.position.set(0,H-1.3,.2);g.add(ch);inrAdd(ch,new THREE.TorusGeometry(.7,.03,8,40),gold,0,0,0,{rx:Math.PI/2,ns:1});for(let i=0;i<8;i++){const a=i/8*6.283;inrCandle(ch,Math.cos(a)*.7,0,Math.sin(a)*.7,1)}inrAdd(ch,new THREE.CylinderGeometry(.01,.01,1.3,6),gold,0,.65,0,{ns:1});const L=new THREE.PointLight(0xffd8a0,.6,10,1.4);L.position.set(0,-.2,0);ch.add(L)}
 // 禁書區（主線第 10 章後解開）
 const open=inrCh()>=10,dz=-D/2+.06;{const gt=new THREE.Group();gt.position.set(0,0,dz);g.add(gt);inrAdd(gt,new THREE.BoxGeometry(2.2,3,.15),inrM(0x3a2818,{roughness:.6}),0,1.5,.05);inrAdd(gt,new THREE.TorusGeometry(1.1,.08,8,30,Math.PI),gold,0,3,.1,{ns:1});
  const sealT=inrTex(256,256,(c,w,h)=>{c.translate(w/2,h/2);c.strokeStyle=open?"#7affd0":"#c88aff";c.lineWidth=5;c.shadowColor=c.strokeStyle;c.shadowBlur=14;for(const r of[100,80,50]){c.beginPath();c.arc(0,0,r,0,6.3);c.stroke()}for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.moveTo(0,-100);c.lineTo(0,-50);c.stroke()}});
  const seal=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.8),new THREE.MeshBasicMaterial({map:sealT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));seal.position.set(0,1.5,.16);gt.add(seal);INR.anim.push(t=>{seal.rotation.z=t*(open?.6:.15);seal.material.opacity=open?.9:.5+.2*Math.sin(t*2)});
  const lb=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.36),new THREE.MeshBasicMaterial({map:inrLabel(open?"禁書區・已開放":"禁書區",256,52,"#2a1a10","#e8c87a",28),transparent:true}));lb.position.set(0,3.3,.17);gt.add(lb)}
 INR.act.push({x:0,z:dz+1.2,r:1.1,lab:open?"📕 禁書區":"🔒 禁書區",fn:()=>{if(!open)return inrSay("","厚重的門上刻著封印，只有被認可的人才能打開。（隨主線推進解開）");const g2=inrG();if(!g2.sec){g2.sec=1;G.ow.wf=Math.round(((G.ow.wf||0)+1)*10)/10;try{save()}catch(e){}inrSay("","封印認出了你。書架最深處放著一本沒有書名的書，書頁之間夾著一片發光的碎片。\n獲得：🌟 祈願碎片 +1")}else inrSay("","禁書區裡安靜得只聽得見翻頁聲。那本沒有書名的書，已經不在原處了。")}});
 inrNpc("npcgirl",0,-2.2,0,"圖書館員",1);INR.act.push({x:0,z:-1.2,r:1.2,lab:"💬 圖書館員",fn:async()=>{const n=(typeof loG=="function"?loG().n:0);inrNpcAct(inrNpcBy("圖書館員"),"Talk",2.5);const y=await inrSay("圖書館員",n?`你已經收集到 ${n} 則歷史碎片了。要整理成冊來看看嗎？`:"這裡收藏著世界各地的歷史碎片。你在旅途中找到的碎片，可以拿來這裡整理閱讀。",n?[["翻閱",1],["下次吧",0]]:null);if(y)try{loUi();const e=document.getElementById("loUi");if(e)e.style.zIndex=480}catch(e){}}});
 INR.cir.push([0,-2.2,.36]);for(const x of[-4.6,4.6])inrPlant(g,x,4.9,1.1,x>0?3:4);
 INR.title=[o.title||"圖書館",o.sub||"LIBRARY"];INR.spawn=[0,D/2-1.7]}
INR_B.lib=inrBuildLib;
// ---------- 研究所 ----------
const INR_DEXMS=[[30,20000,1],[80,60000,2],[150,150000,3],[300,400000,5],[600,1200000,8]];
function inrDexN(){try{return Object.keys(G.dex||{}).filter(k=>G.dex[k]==2).length}catch(e){return 0}}
function inrBuildLab(g,o){const W=13,D=11,H=4.2;inrShell(g,W,D,H,{f1:"#e8eef2",f2:"#dde4ea",fv:"#a0b0c0",wall:"#eef2f4",w1:"#6a7a8a",w2:"#5a6a7a",mold:0xffffff,ceil:0xf4f6f8,seed:31,win:[-2.5,2.5],ft:1.5,fc:0xffffff});
 const white=inrM(0xf4f6f8,{roughness:.35}),metal=inrM(0xb0b8c0,{metalness:.7,roughness:.3}),dark=inrM(0x2a3038);
 // 培養槽
 for(const[x,z,c]of[[-4.8,-3.8,0x4ae0ff],[-3.2,-3.8,0x7aff9a],[-1.6,-3.8,0xffb84a]]){inrAdd(g,new THREE.CylinderGeometry(.5,.55,.3,24),metal,x,.15,z);inrAdd(g,new THREE.CylinderGeometry(.5,.5,.2,24),metal,x,2.35,z);
  const liq=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,1.9,24),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.35,depthWrite:false}));liq.position.set(x,1.25,z);g.add(liq);
  const gl=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,1.95,24,1,true),inrM(0xffffff,{transparent:true,opacity:.15,roughness:.05,metalness:.2,side:THREE.DoubleSide,depthWrite:false}));gl.position.set(x,1.25,z);g.add(gl);
  const bub=[];for(let i=0;i<6;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.03,6,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));g.add(b);bub.push([b,Math.random()])}
  const L=new THREE.PointLight(c,.35,3,2);L.position.set(x,1.3,z+.6);g.add(L);INR.anim.push((t,dt)=>{for(const p of bub){p[1]=(p[1]+dt*.25)%1;p[0].position.set(x+Math.sin(p[1]*20+x)*.2,.35+p[1]*1.8,z+Math.cos(p[1]*17)*.2)}});INR.cir.push([x,z,.6])}
 // 樣本艙（主線第 2 章後）
 if(inrCh()>=2){const x=3.5,z=-3.8;inrAdd(g,new THREE.CylinderGeometry(.6,.7,.4,6),dark,x,.2,z);const cap=new THREE.Mesh(new THREE.SphereGeometry(.5,24,16),inrM(0x3a1a5a,{emissive:0x6a2aaa,emissiveIntensity:.6,transparent:true,opacity:.75,roughness:.1}));cap.position.set(x,1,z);g.add(cap);
  const L=new THREE.PointLight(0xa05aff,.6,4,2);L.position.set(x,1,z+.8);g.add(L);INR.anim.push(t=>{const k=.5+.5*Math.sin(t*2.4);cap.material.emissiveIntensity=.4+k*.6;L.intensity=.4+k*.4;cap.rotation.y=t*.3});INR.cir.push([x,z,.75]);
  INR.act.push({x,z:z+1.2,r:1,lab:"🧪 影化樣本艙",fn:()=>inrSay("研究員","這是從影化寶可夢身上取下的殘留能量。它會隨著某種節奏脈動……像是心跳一樣。我們還在研究它的來源。")})}
 // 工作台＋螢幕＋顯微鏡
 for(const[x,z]of[[-3.8,.4],[3.8,.4]]){inrBox(g,2.4,.08,.9,white,x,.84,z,1);for(const s of[-1,1])inrBox(g,.06,.8,.8,metal,x+s*1.1,.42,z,0);
  for(let i=0;i<2;i++){const mx=x-.55+i*1.1;inrAdd(g,new THREE.BoxGeometry(.7,.45,.04),dark,mx,1.25,z-.3);const T=inrTex(160,100,(c,w,h)=>{c.fillStyle="#061a2a";c.fillRect(0,0,w,h);c.strokeStyle=i?"#7aff9a":"#4ae0ff";c.lineWidth=2;c.beginPath();for(let k=0;k<w;k++)c.lineTo(k,h/2+Math.sin(k*.12+x)*18*Math.sin(k*.03));c.stroke();c.fillStyle="#bfe8ff";c.font="12px monospace";for(let r=0;r<4;r++)c.fillText("0x"+(Math.random()*1e6|0).toString(16),6,14+r*22)});const sc=new THREE.Mesh(new THREE.PlaneGeometry(.64,.39),new THREE.MeshBasicMaterial({map:T}));sc.position.set(mx,1.25,z-.275);g.add(sc)}
  inrAdd(g,new THREE.CylinderGeometry(.08,.12,.06,12),dark,x+.6,.9,z+.2);inrAdd(g,new THREE.CylinderGeometry(.03,.03,.3,8),metal,x+.6,1.06,z+.15,{rx:.3})}
 // 伺服器機櫃（閃燈）
 for(let i=0;i<3;i++){const x=W/2-.4,z=1.5+i*.8;inrBox(g,.7,2.2,.7,dark,x,1.1,z,1);const lt=[];for(let k=0;k<12;k++){const m=new THREE.Mesh(new THREE.PlaneGeometry(.04,.04),new THREE.MeshBasicMaterial({color:k%3?0x4aff8a:0xffb84a}));m.position.set(x-.36,.4+k*.14,z-.2+(k%3)*.18);m.rotation.y=-Math.PI/2;g.add(m);lt.push(m)}INR.anim.push(t=>{lt.forEach((m,k)=>m.visible=Math.sin(t*(3+k*.7)+k*2+i)>-.3)})}
 // 研究電腦：圖鑑里程碑
 {const x=0,z=-4.6;inrBox(g,1.8,.85,.6,white,x,.42,z,1);inrAdd(g,new THREE.BoxGeometry(1.4,.8,.05),dark,x,1.45,z-.1);const n=inrDexN();const T=inrTex(256,150,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#0a3a5a");gr.addColorStop(1,"#061a2a");c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle="#bfe8ff";c.font="bold 20px 'Noto Serif TC',serif";c.textAlign="center";c.fillText("寶可夢生態研究",w/2,40);c.font="16px sans-serif";c.fillText("已登錄 "+n+" 種",w/2,78);c.fillStyle="#4ae0ff";c.fillRect(30,100,(w-60)*Math.min(1,n/600),12);c.strokeStyle="#4ae0ff";c.strokeRect(30,100,w-60,12)});
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.74),new THREE.MeshBasicMaterial({map:T}));sc.position.set(x,1.45,z-.07);g.add(sc);
  INR.act.push({x,z:z+1.1,r:1.1,lab:"💻 生態研究",fn:()=>{const g2=inrG(),n=inrDexN(),got=[];for(const[k,m,t]of INR_DEXMS)if(n>=k&&!g2.ms[k]){g2.ms[k]=1;G.money+=m;G.ow.wt=(G.ow.wt||0)+t;got.push(`${k} 種：💰 $${m.toLocaleString()}・🎫 祈願卷 ×${t}`)}const nx=INR_DEXMS.find(([k])=>!g2.ms[k]);try{save()}catch(e){}
   inrSay("研究員",got.length?`太好了！你的觀察紀錄幫了大忙，這是研究經費的一部分：\n${got.join("\n")}`:`目前登錄 ${n} 種。${nx?`再收集到 ${nx[0]} 種，就能拿到下一份研究經費。`:"所有研究目標都完成了，真是了不起！"}`)}})}
 inrNpc("npcboy",-1.2,-1.6,.4,"研究員",0);INR.act.push({x:-1.2,z:-1.6,r:1.2,lab:"💬 研究員",fn:()=>{inrNpcAct(inrNpcBy("研究員"),"Talk",2.5);const L=["寶可夢的生態還有好多未解之謎，像是牠們為什麼會在雨天變得活躍。","天氣會影響寶可夢出沒——下雪天去雪原，說不定會遇到稀有的冰屬性寶可夢！","這些培養槽裡是治療用的營養液，不是什麼可怕的實驗啦。","你的圖鑑紀錄越多，我們的研究就越有進展。"];inrSay("研究員",L[Math.floor(Math.random()*L.length)])}});INR.cir.push([-1.2,-1.6,.34]);
 inrLamp(g,-2.5,0,H,0xdde6ee);inrLamp(g,2.5,0,H,0xdde6ee);inrPlant(g,-W/2+.5,D/2-.6,1,11);
 INR.title=[o.title||"研究所",o.sub||"LABORATORY"];INR.spawn=[0,D/2-1.7]}
INR_B.lab=inrBuildLab;
// ---------- 神殿 ----------
function inrBuildTemple(g,o){const W=12,D=15,H=6.4;inrShell(g,W,D,H,{f1:"#b8b0a0",f2:"#a8a090",fv:"#6a6050",wall:"#d8ccb4",w1:"#6a5a48",w2:"#5a4a3a",mold:0xc8b890,ceil:0xb8ac98,seed:41,win:[-4,0,4],door:2.2,ft:3,fc:0xd0c8b8});
 const stone=inrM(0xd8ccb4,{map:inrTex(128,128,inrMarble("#d8ccb4","#c8bca4","#8a7a60",3)),roughness:.85}),gold=inrM(0xd8b060,{metalness:.6,roughness:.3}),red=inrM(0x8a1a1a,{roughness:.9});
 const cp=inrTex(64,512,(x,w,h)=>{x.fillStyle="#7a1414";x.fillRect(0,0,w,h);x.fillStyle="#d8b060";x.fillRect(4,0,4,h);x.fillRect(w-8,0,4,h)},[1,3]);inrAdd(g,new THREE.PlaneGeometry(2,D-3),inrM(0xffffff,{map:cp,roughness:1}),0,.012,1,{rx:-Math.PI/2,ns:1});
 for(let i=0;i<4;i++)for(const s of[-1,1]){const z=-4+i*2.8,x=s*3.2;inrAdd(g,new THREE.CylinderGeometry(.32,.36,H-.6,20),stone,x,(H-.6)/2+.3,z);inrAdd(g,new THREE.BoxGeometry(.9,.3,.9),stone,x,.15,z);inrAdd(g,new THREE.BoxGeometry(.9,.3,.9),stone,x,H-.15,z);INR.cir.push([x,z,.45]);
  // 火盆
  if(i%2==0){const bx=x*1.45,bz=z+1.4;inrAdd(g,new THREE.CylinderGeometry(.28,.16,.3,12),gold,bx,1,bz);inrAdd(g,new THREE.CylinderGeometry(.05,.08,1,8),gold,bx,.5,bz);const fm=new THREE.Mesh(new THREE.ConeGeometry(.18,.45,10),new THREE.MeshBasicMaterial({color:0xffa040,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fm.position.set(bx,1.35,bz);g.add(fm);const L=new THREE.PointLight(0xffa050,.6,6,1.8);L.position.set(bx,1.6,bz);g.add(L);INR.anim.push(t=>{fm.scale.y=.85+.3*Math.abs(Math.sin(t*8+bx));L.intensity=.5+.15*Math.sin(t*11+bz)});INR.cir.push([bx,bz,.35])}}
 // 祭壇＋星脈石＋十一盞燭火（＝已解放的巨像數）
 const az=-D/2+1.6;inrBox(g,4.4,.3,2.4,stone,0,.15,az,1);inrBox(g,3.6,.3,1.8,stone,0,.45,az,0);inrBox(g,2.4,.9,.9,stone,0,1.05,az-.2,0);
 const cry=new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),inrM(0x9ad8ff,{emissive:0x3a7aaa,emissiveIntensity:.7,roughness:.1,metalness:.2,transparent:true,opacity:.9}));cry.scale.y=1.7;cry.position.set(0,2.6,az-.2);g.add(cry);
 const cl=new THREE.PointLight(0x9ad8ff,.8,8,1.6);cl.position.set(0,2.6,az+.6);g.add(cl);const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:INR.haloT,color:0x9ad8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.6}));halo.scale.set(3,3,1);halo.position.copy(cry.position);g.add(halo);
 INR.anim.push(t=>{cry.rotation.y=t*.4;cry.position.y=2.6+Math.sin(t*1.2)*.08;cl.intensity=.7+.2*Math.sin(t*1.5)});
 let lit=0;try{lit=inrCh()>=20?Object.keys(G.ow.sx.lib||{}).length:0}catch(e){}
 for(let i=0;i<11;i++){const a=Math.PI*(.12+i/10*.76),x=Math.cos(a)*1.7,z=az+.5+Math.sin(a)*.5;inrCandle(g,x,.6,z,i<lit)}
 inrFrame(g,-4.6,3.4,-D/2+.05,0,493,1.3);inrFrame(g,4.6,3.4,-D/2+.05,0,384,1.3);
 const tg=inrG();INR.act.push({x:0,z:az+1.9,r:1.3,lab:"🙏 參拜",fn:()=>{const d=inrDay();if(tg.tp==d)return inrSay("","今天已經參拜過了。燭火靜靜地搖曳著。");tg.tp=d;const sd=80+Math.floor(Math.random()*120),wf=Math.random()<.3?.2:0;if(G.ss)G.ss.sd+=sd;if(wf)G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;try{save()}catch(e){}
  inrSay("",`你雙手合十。星脈石的光微微變亮了。\n獲得：✨ 星之砂 ${sd}${wf?"・🌟 祈願碎片 +0.2":""}${lit?`\n祭壇上的十一盞燭火中，有 ${lit} 盞亮著。`:"\n祭壇上的十一盞燭火都還沒有點亮。"}`)}});
 inrNpc("npcboy",2.2,az+1.6,-.5,"神官",0);INR.act.push({x:2.2,z:az+1.6,r:1.2,lab:"💬 神官",fn:()=>{inrNpcAct(inrNpcBy("神官"),"Talk",2.5);const c=inrCh(),L=c>=20?["燭火一盞一盞亮起來了……這是好久不曾見過的景象。","你身上有一種溫暖的氣息，像是被很多存在守護著。"]:c>=10?["最近祭壇的星脈石偶爾會自己發光，像是在呼喚什麼。","這座神殿供奉的是很古老的存在，連我們也不完全了解。"]:["歡迎來到神殿。可以在祭壇前參拜，祈求旅途平安。","這些燭火據說在很久以前曾經全部亮著。"];inrSay("神官",L[Math.floor(Math.random()*L.length)])}});INR.cir.push([2.2,az+1.6,.34]);
 INR.title=[o.title||"星脈神殿",o.sub||"TEMPLE"];INR.spawn=[0,D/2-1.7]}
INR_B.temple=inrBuildTemple;
// ---------- 道館 ----------
function inrBuildGym(g,o){const W=16,D=16,H=7;inrShell(g,W,D,H,{f1:"#d8dce4",f2:"#cdd2dc",fv:"#8a90a0",wall:"#e6e8ee",w1:"#3a4a6a",w2:"#2e3e5e",mold:0xffffff,ceil:0xdde0e8,seed:51,win:[-4,0,4],door:2.2});
 const court=inrTex(512,512,(c,w,h)=>{c.fillStyle="#3a7a4a";c.fillRect(0,0,w,h);for(let i=0;i<8;i++){c.fillStyle=i%2?"rgba(255,255,255,.04)":"rgba(0,0,0,.04)";c.fillRect(0,i*h/8,w,h/8)}c.strokeStyle="#fff";c.lineWidth=8;c.strokeRect(20,20,w-40,h-40);c.beginPath();c.moveTo(20,h/2);c.lineTo(w-20,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,70,0,6.3);c.stroke();c.beginPath();c.arc(w/2,h/2,20,0,6.3);c.fillStyle="#fff";c.fill();c.strokeRect(w/2-90,20,180,70);c.strokeRect(w/2-90,h-90,180,70)});
 inrAdd(g,new THREE.PlaneGeometry(9,11),inrM(0xffffff,{map:court,roughness:.8}),0,.015,-.5,{rx:-Math.PI/2,ns:1});
 const seatM=inrM(0x3a5aa8,{roughness:.6}),gold=inrM(0xe2b65a,{metalness:.6,roughness:.3}),dark=inrM(0x2a2e3a);
 for(const s of[-1,1])for(let r=0;r<3;r++){inrBox(g,.9,.45+r*.45,10,inrM(0x8a90a0,{roughness:.8}),s*(5.6+r*.7),(.45+r*.45)/2,-.5,1);inrAdd(g,new THREE.BoxGeometry(.6,.1,10),seatM,s*(5.6+r*.7),.47+r*.45,-.5)}
 // 館主台＋獎盃＋旗幟
 const tz=-D/2+1.5;inrBox(g,3,.5,1.6,dark,0,.25,tz,1);inrAdd(g,new THREE.CylinderGeometry(.15,.22,.5,12),gold,-1,.75,tz);inrAdd(g,new THREE.SphereGeometry(.2,16,12),gold,-1,1.1,tz);inrAdd(g,new THREE.CylinderGeometry(.15,.22,.5,12),gold,1,.75,tz);inrAdd(g,new THREE.ConeGeometry(.2,.4,5),gold,1,1.2,tz);
 for(const x of[-5,-2.5,2.5,5]){const T=inrTex(64,256,(c,w,h)=>{c.fillStyle=["#c82a2a","#2a6ac8","#e8b830","#2a9a4a"][(((x+5)|0)%4+4)%4];c.fillRect(0,0,w,h-30);c.beginPath();c.moveTo(0,h-30);c.lineTo(w/2,h);c.lineTo(w,h-30);c.fill();c.fillStyle="#fff";c.font="bold 30px serif";c.textAlign="center";c.fillText("★",w/2,80)});
  const f=new THREE.Mesh(new THREE.PlaneGeometry(.8,3.2),new THREE.MeshBasicMaterial({map:T,transparent:true,side:THREE.DoubleSide}));f.position.set(x,H-2.2,-D/2+.08);g.add(f)}
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(5,.8),new THREE.MeshBasicMaterial({map:inrLabel("寶可夢道館",512,82,"#2a3a6a","#ffe08a",50),transparent:true}));sg.position.set(0,H-.8,-D/2+.06);g.add(sg);
 // 聚光燈
 for(const x of[-3,3]){const sp=new THREE.SpotLight(0xffffff,.8,18,.5,.6,1);sp.position.set(x,H-.4,3);sp.target.position.set(0,0,-.5);g.add(sp);g.add(sp.target);inrAdd(g,new THREE.CylinderGeometry(.2,.3,.4,12),dark,x,H-.3,3,{ns:1})}
 inrNpc("npcboy",0,tz+1.3,0,"道館館主",0);INR.act.push({x:0,z:tz+2.4,r:1.4,lab:"⚔️ 挑戰館主",fn:async()=>{inrNpcAct(inrNpcBy("道館館主"),"Talk",2);const y=await inrSay("道館館主","你就是最近大家在說的那位訓練家吧？想挑戰我的話，就讓我看看你的實力！",[["接受挑戰",1],["再準備一下",0]]);if(y){INR.ret="gym";inrLeaveTo("gym")}}});INR.cir.push([0,tz+1.3,.36]);
 inrLamp(g,-4,3,H,0x3a4a6a);inrLamp(g,4,3,H,0x3a4a6a);
 INR.title=[o.title||"寶可夢道館",o.sub||"POKÉMON GYM"];INR.spawn=[0,D/2-1.7]}
INR_B.gym=inrBuildGym;
// 從道館頁回來 → 回到道館室內
{const _g=go;go=function(s){if(INR.ret=="gym"&&!INR.on&&(s=="home"||s=="world")&&S=="gym"){INR.ret=null;inrEnter("gym",1);return}return _g.apply(this,arguments)}}
// ---------- 村落入口 ----------
function inrVilDoors(){if(INR.vd||typeof VIL=="undefined"||!VIL.length)return INR.vd||[];const L=[],K=["lib","lab","temple"],KN={lib:"圖書館",lab:"研究所",temple:"神殿"},KS={lib:"LIBRARY",lab:"LABORATORY",temple:"TEMPLE"};
 VIL.forEach((v,vi)=>v.h.forEach(([x0,y0,w,d],hi)=>{const k=hi==0?K[vi%3]:"house";L.push({x:x0+w/2,y:y0+d+.55,k,id:vi*10+hi,seed:vi*131+hi*17+7,title:k=="house"?v.n+"的民家":v.n+KN[k],sub:k=="house"?"HOUSE":KS[k],nm:v.n+"的居民"})}));INR.vd=L;return L}
function inrVilNear(){if(S!="world"||!inrOk())return null;for(const d of inrVilDoors())if(Math.hypot(d.x-OW.px,d.y-OW.py)<1.6)return d;return null}
{const _a=actCur;actCur=function(){const d=inrVilNear();if(d)return{isConnected:true,textContent:`🚪 進入${d.title}`,style:{opacity:1},onclick:()=>inrEnter(d.k,0,d)};return _a.apply(this,arguments)}}
// 大地圖／除錯
function inrList(){return inrVilDoors().map(d=>d.title)}
