import re,sys
s=open('base.html',encoding='utf8').read()
a='const owPut=(c,s,x,y,fl)=>{';assert s.count(a)==1;s=s.replace(a,'let owPut=(c,s,x,y,fl)=>{')
i=s.index('if(rd==1){c.strokeStyle="rgba(255,255,255,.6)"');j=s.index('if(cs[3]){',i)
s=s[:i]+'owRideFx(c,rd,tm);'+s[j:]
R=[('[20,50,100,200,400,898]','[20,50,100,200,400,ALL.length]',1),('收集 ${Object.keys(src).length}/898','收集 ${Object.keys(src).length}/${ALL.length}',1),('捕獲 ${c}/898　發現 ${s}/898','捕獲 ${c}/${ALL.length}　發現 ${s}/${ALL.length}',1),('return r==2||!OWB(t)||(r==1&&t==3)});','return r==2||!OWB(t)||(r==1&&t==3)||(r==3&&t==7)||(window.exFree&&exFree(t,Math.floor(x+a),Math.floor(y+b)))});',1),('function daTake(i){const g=daG(),e=DA.caught[i];let txt="";if(e){const m=newMon(e.id,e.L,e.s);m.da=1;','function daTake(i){const g=daG(),e=DA.caught[i];let txt="";if(e){const m=newMon(e.id,e.L,e.s);m.da=1;G.sx=G.sx||{};G.sx.dyn=(G.sx.dyn||0)+1;',1),('k=(1+b.st*.06)*.85,hit=','k=(1+b.st*.06)*.85*1.1,hit=',1),('function owRaidWin(){const f=B.foes[B.foes.length-1],m=newMon(f.id,f.dl||f.L,f.s);','function owRaidWin(){const f=B.foes[B.foes.length-1],m=newMon(f.id,f.dl||f.L,f.s);m.da=1;G.sx=G.sx||{};G.sx.dyn=(G.sx.dyn||0)+1;',1),('owBall2(ok){const r=R;r.balls--;const f=r.b.m;if(ok){const m=newMon(f.id,f.dl||f.L,f.s);','owBall2(ok){const r=R;r.fx={};r.balls--;const f=r.b.m;if(ok){const m=newMon(f.id,f.dl||f.L,f.s);m.da=1;G.sx=G.sx||{};G.sx.dyn=(G.sx.dyn||0)+1;',1),
('nm=m=>(m.dx>Date.now()||m.rb?','nm=m=>(m.mem?"🏅":"")+(m.dx>Date.now()||m.rb?',1),
("G.ow.d.push(e.id);STX={ow:1};trainer();","G.ow.d.push(e.id);OW.rareE=e.rare?e:null;STX={ow:1};trainer();",1),
("f.bm=(2+st*1.6)*.81*.85;f.dm=(1.3+st*.1)*.81*.85","f.bm=(2+st*1.6)*.81*.85*1.21;f.dm=(1.3+st*.1)*.81*.85*1.21",2),
("iv=rIV(0),ix=[0,1,2,3].sort(()=>Math.random()-.5);for(let i=0;i<Math.min(4,n);i++)iv[ix[i]]=31;","iv=daIV(n);",1),
("const v2=rIV(0),x2=[0,1,2,3].sort(()=>Math.random()-.5);for(let i=0;i<Math.min(4,n);i++)v2[x2[i]]=31;","const v2=daIV(n);",1),
("150-(rd==2?10:0)","150-owRz(rd)",1),
("(G.ow.m==2?5.6:4.2)","(G.ow.m==2?5.6:G.ow.m==3?5.5:4.2)",1),
("da:daS}[S]","da:daS,owride:owRide2,a3:a3S}[S]",1),
('["t","劇情"]]','["t","劇情"],["x","🌋極巨"]]',1),
('function dex(){dsync();if(BX.d=="t")return','function dex(){dsync();if(BX.d=="x")return`<h3>圖鑑</h3>`+dexTabs("x")+`<br>`+bt("返回","go(\'home\')")+dexX();if(BX.d=="t")return',1),
('bt("👕 服裝／抽獎","go(\'owcos\')")','bt("🌐 3D競技場","go(\'a3\')")+bt("🏇 騎乘抽獎","go(\'owride\')")+bt("👕 服裝／抽獎","go(\'owcos\')")',1),
('bt("🌋 極巨大冒險","go(\'da\')")]','bt("🌋 極巨大冒險","go(\'da\')"),bt("🏇 騎乘抽獎","go(\'owride\')")]',1),
('d<5&&d>.1&&','d<3.4&&d>.1&&',1),
('const s=2.8*dt/1000','const s=1.9*dt/1000',1),
('if(e.tm>2000){e.st=0','if(e.tm>1500){e.st=0',1),
('Math.random()<.0003*dt*.06','Math.random()<.00005*dt*.06*(O3&&O3.hv?1:1)',1),
('<head>','<head><script>window.GAME_VER=307;(function(){try{if(location.protocol=="file:")return;var u=location.href.split("?")[0].split("#")[0];fetch(u+"?_="+Date.now(),{cache:"no-store"}).then(function(r){return r.text()}).then(function(t){var m=/GAME_VER=(\\d+)/.exec(t);if(m&&+m[1]>window.GAME_VER&&!sessionStorage.getItem("gvr"+m[1])){sessionStorage.setItem("gvr"+m[1],1);location.replace(u+"?v="+m[1]+"&_="+Date.now())}}).catch(function(){})}catch(e){}})()</script>',1),
('i<2600&&n<50;i++','i<9000&&n<90;i++',1),
('const OWN=320,','const OWN=720,',1),
('for(let i=0;i<4500&&E.length<420;i++)','for(let i=0;i<19000&&E.length<1700;i++)',1),
('function owDraw(tm){OW.dk=','function owDraw(tm){if(!window.O3OFF){o3Draw(tm);return}OW.dk=',1),
('image-rendering:pixelated;border-radius:4px;touch-action:none','image-rendering:auto;border-radius:4px;touch-action:none',1),
('按住螢幕拖曳搖桿移動。碰到野生寶可夢開戰；','3D開放世界：左半螢幕拖曳移動、右半拖曳轉視角（電腦：WASD 移動、Q/E 轉視角、滾輪縮放、空白鍵投球、F 對戰、G 派出寶可夢、V 潛行）。點選野生寶可夢鎖定後可🎯投精靈球（潛行＋對方沒發現你時最好抓）或⚔️對戰，🐾可派出隊伍的寶可夢陪你；靠太近的野生寶可夢會警戒並追過來。',1)]
R+=[('c=[30,30,55][k]','c=[20,20,40][k]',1),('攻擊加油　30%","owCheer(0)",r.ch<30)','攻擊加油　20%","owCheer(0)",r.ch<20)',1),('防禦加油　30%","owCheer(1)",r.ch<30)','防禦加油　20%","owCheer(1)",r.ch<20)',1),('回復加油　55%","owCheer(2)",r.ch<55)','回復加油　40%","owCheer(2)",r.ch<40)',1)]
R+=[('OW.dir,OW.moving?(Math.floor(OW.an/140)%2?1:2):0),164,150-owRz(rd)+(OW.moving?-Math.abs(Math.sin(OW.an/140))*1.5:0)','OW.dir,OW.moving&&!rd?(Math.floor(OW.an/140)%2?1:2):0),164,150-owRz(rd)+(OW.moving&&!rd?-Math.abs(Math.sin(OW.an/140))*1.5:0)',1)]
R+=[('spr=(id,fm,s)=>AU+(s?"shiny/":"")+fid(id,fm)+".png"','spr=(id,fm,s)=>(fm&&FM[fm-1]&&FM[fm-1].img)?FM[fm-1].img:((!fm&&typeof m3u=="function"&&m3u(id,s))||AU+(s?"shiny/":"")+fid(id,fm)+".png")',1)]
R+=[('bond:typeof bondUi=="function"?bondUi:()=>"",','bond:typeof bondUi=="function"?bondUi:()=>"",inr:typeof inrUi=="function"?inrUi:()=>"",abyss:typeof abyssUi=="function"?abyssUi:()=>"",',1)]
for a,b,n in R:
    assert s.count(a)==n,(a[:50],s.count(a));s=s.replace(a,b)
layers=[open('layers/'+f,encoding='utf8').read() for f in sys.argv[1:]]
end='\ndraw();\n</script>';assert s.count(end)==1
s=s.replace(end,'\n'+'\n'.join(layers)+end)
# 圖片外移：內嵌 data:image 轉成 ../assets/<hash>.webp|jpg（相同內容只存一份）
import base64,hashlib,os
os.makedirs('../assets',exist_ok=True);keep=set()
def ext(m):
    t,d=m.group(1),m.group(2);b=base64.b64decode(d);n=hashlib.sha1(b).hexdigest()[:12]+('.webp' if t=='webp' else '.jpg' if t=='jpeg' else '.'+t)
    keep.add(n);fp='../assets/'+n
    if not os.path.exists(fp):open(fp,'wb').write(b)
    return 'assets/'+n
s=re.sub(r'data:image/(webp|jpeg|png);base64,([A-Za-z0-9+/=]+)',ext,s)
for f in os.listdir('../assets'):
    if f not in keep:os.remove('../assets/'+f)
open('../index.html','w',encoding='utf8').write(s)
open('chk.js','w',encoding='utf8').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])
