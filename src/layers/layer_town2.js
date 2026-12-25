// ===== v257 起始城鎮重建（星脈鎮）=====
// 舊城鎮只有 20×18 格、建築 3×2／1×1 格（比人還矮），全部重新規劃成 54×54 m 的小鎮：
// 中央圓形廣場（噴水池）、四條 5 m 石板大街通往四座城門、寶可夢中心／商店／道館＋10 棟民家（1–2 層，半木構）。
// 地塊：owGen 最外層包裝蓋寫城鎮範圍；地形：wpTrGen 包裝把城鎮整平；石板：rdMask 重新宣告（加畫廣場與街道）。
// 3D：所有建築與擺設在建造時依材質合併（灰泥／石／木／屋瓦／玻璃／金屬／布／花果），整個城鎮約十個 draw call。
// 擺設碰撞：圓形推出（owUpd 包裝）；鏡頭被房子擋住時拉近（o3Cam 包裝）。民家可進入（同村落民家室內）。
const TW={R:27,on:1,col:[],box:[],acc:null,mats:null,doors:[],sig:[]};
function twC(){return OWN/2|0}
// [種類, x0, y0, 寬, 深, 門方向(0 北 1 東 2 南 3 西), 樓層, 牆色, 屋頂色, 山牆朝前]
const TW_B=[
 ["pc",-15,-19,9,7,2,1,0,0,0],["shop",6,-18,8,6,2,1,1,1,0],["gym",7,8,11,9,0,1,2,2,1],
 ["hall",-16,8,8,7,0,2,3,3,0],
 ["h",-25,-25,6,5,2,2,4,4,1],["h",-13,-27,6,5,2,1,5,5,0],["h",6,-27,6,5,2,2,6,6,1],["h",19,-24,6,6,2,2,7,7,0],
 ["h",19,-10,6,5,2,1,8,8,1],["h",-25,-10,6,5,2,2,9,9,0],["h",-25,6,6,5,0,1,10,10,1],["h",-14,19,6,5,0,2,11,11,0],
 ["h",6,20,6,5,0,1,12,12,1],["h",20,5,5,5,0,2,13,13,0]];
const TW_WALL=[[.97,.95,.91],[.95,.97,1],[.78,.75,.7],[.93,.88,.78],[.96,.9,.76],[.98,.93,.88],[.9,.93,.95],[.97,.9,.86],[.93,.9,.8],[.98,.96,.9],[.88,.92,.86],[.96,.91,.8],[.97,.94,.9],[.92,.89,.84]];
const TW_ROOF=[[.78,.2,.18],[.2,.42,.78],[.36,.34,.36],[.42,.3,.24],[.72,.36,.24],[.36,.44,.52],[.52,.28,.22],[.3,.46,.36],[.66,.42,.26],[.34,.38,.48],[.7,.32,.24],[.46,.32,.26],[.38,.5,.44],[.62,.34,.22]];
const TW_SHUT=[[.25,.45,.35],[.3,.4,.6],[.55,.25,.2],[.35,.5,.6],[.45,.55,.3]];
function twIn(x,y){const c=twC();return Math.abs(x-c)<=TW.R+1&&Math.abs(y-c)<=TW.R+1}
// ---------- 1) 地塊 ----------
function twStamp(T){const N=OWN,c=twC(),R=TW.R;
 for(let y=c-R-1;y<=c+R+1;y++)for(let x=c-R-1;x<=c+R+1;x++){const k=y*N+x,t=T[k];if(t==3||t==4)continue;T[k]=0}
 const pave=(x,y)=>{const k=(c+y)*N+c+x;if(T[k]==0)T[k]=10};
 for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){if(Math.hypot(x,y)<=10.5||Math.abs(x)<=2||Math.abs(y)<=2)pave(x,y)}
 TW.doors=[];
 for(const b of TW_B){const[k,x0,y0,w,d,ds]=b,wt=k=="pc"?11:k=="shop"?13:k=="gym"?15:19;for(let j=0;j<d;j++)for(let i=0;i<w;i++)T[(c+y0+j)*N+c+x0+i]=wt;
  const dx=ds==1?x0+w-1:ds==3?x0:x0+(w>>1),dy=ds==0?y0:ds==2?y0+d-1:y0+(d>>1);
  if(k=="pc"||k=="shop"||k=="gym")T[(c+dy)*N+c+dx]=k=="pc"?12:k=="shop"?14:16;
  const ox=ds==1?1:ds==3?-1:0,oy=ds==0?-1:ds==2?1:0;TW.doors.push({b,x:c+dx+.5+ox*.95,y:c+dy+.5+oy*.95,ox,oy});
  // 門前小徑鋪石
  for(let s=1;s<=3;s++)for(let q=-1;q<=1;q++){const px=dx+ox*s+(oy?q:0),py=dy+oy*s+(ox?q:0);if(Math.abs(px)<=R&&Math.abs(py)<=R)pave(px,py)}}
 // 行道樹（森林格＝一棵樹，會擋路）
 for(const[x,y]of[[-7,-7],[7,-7],[-7,7],[7,7],[-5,-23],[5,-23],[-5,23],[4,17],[-23,-4],[-23,4],[23,-4],[23,4],[-19,-17],[17,-14],[-20,16],[16,23],[-26,-17],[25,-16],[25,13],[-26,20],[-9,25],[12,26]]){const k=(c+y)*N+c+x;if(T[k]==0||T[k]==10)T[k]=2}}
{const _g=owGen;owGen=function(){const T=_g.apply(this,arguments);try{if(TW.on&&typeof WP!="undefined"&&WP.on)twStamp(T)}catch(e){console.error("town2",e);}return T}}
// ---------- 2) 地形整平 ----------
{const _t=wpTrGen;wpTrGen=function(){const r=_t.apply(this,arguments);try{if(!TW.on)return r;const N=OWN,c=twC(),tb=r.tb,T=OW.T,ht=TRN.townH||tb[c*N+c];TW.h=ht;
  for(let y=c-46;y<=c+46;y++)for(let x=c-46;x<=c+46;x++){const i=y*N+x,t=T[i];if(t==3||t==4)continue;const dd=Math.max(Math.abs(x+.5-c),Math.abs(y+.5-c)),w=1-trS(TW.R+2,TW.R+16,dd);if(w>0)tb[i]=tb[i]*(1-w)+ht*w}}catch(e){console.error("town2 flat",e)}return r}}
// ---------- 3) 石板（道路遮罩加畫廣場／大街／門前） ----------
function rdMask(){const S=1536,N=OWN,k=S/N,cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d");
 const draw=(sel,col,w)=>{for(const r of RD.paths){if(!sel(r))continue;x.beginPath();r.s.forEach((p,i)=>i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k));
   for(const[wm,al]of[[1.45,.28],[1.15,.55],[.9,1]]){x.strokeStyle=col.replace("A",al);x.lineWidth=w*k*wm;x.lineCap="round";x.lineJoin="round";x.stroke()}}};
 x.fillStyle="#000";x.fillRect(0,0,S,S);x.globalCompositeOperation="lighter";
 draw(r=>r.k==="t",`rgba(0,255,0,A)`,1.35);draw(r=>r.k==="p",`rgba(0,255,0,A)`,.95);draw(r=>r.k==="m",`rgba(255,0,0,A)`,2.1);
 x.globalCompositeOperation="source-over";
 if(TW.on){const c=twC(),R=TW.R;x.fillStyle="rgb(255,0,0)";x.beginPath();x.arc(c*k,c*k,10.6*k,0,6.283);x.fill();
  x.fillRect((c-2.6)*k,(c-R-1)*k,5.2*k,(2*R+2)*k);x.fillRect((c-R-1)*k,(c-2.6)*k,(2*R+2)*k,5.2*k);
  for(const d of TW.doors){const b=d.b,ds=b[5];const L=4.2;x.save();x.translate(d.x*k,d.y*k);x.rotate(Math.atan2(d.oy,d.ox));x.fillRect(-1*k,-1.4*k,L*k,2.8*k);x.restore()}
  // 民家門口土徑：門→往外 3 m→接最近的大街
  x.globalCompositeOperation="lighter";x.lineCap="round";x.lineJoin="round";for(const d of TW.doors){const k0=d.b[0];if(k0!="h"&&k0!="hall")continue;const px=d.x+d.ox*2.5,py=d.y+d.oy*2.5,dx=px-c,dy=py-c;let ex,ey;if(Math.abs(dx)<Math.abs(dy)){ex=c+Math.sign(dx)*2;ey=py}else{ex=px;ey=c+Math.sign(dy)*2}
   for(const[wm,al]of[[1.5,.3],[1.1,.6],[.8,1]]){x.strokeStyle=`rgba(0,255,0,${al})`;x.lineWidth=1.3*k*wm;x.beginPath();x.moveTo(d.x*k,d.y*k);x.lineTo(px*k,py*k);x.lineTo(ex*k,ey*k);x.stroke()}}
  x.globalCompositeOperation="source-over";
  // 城門外接到最近的道路（土路）
  x.globalCompositeOperation="lighter";const BR=twBridges();for(const[gx,gy]of[[0,-1],[0,1],[-1,0],[1,0]]){const br=BR.find(b=>b.g[0]==gx&&b.g[1]==gy);const sx=br?br.b[0]:c+gx*(R+.5),sy=br?br.b[1]:c+gy*(R+.5);let best=null,bd=1e9;
   for(const r of RD.paths||[])for(const p of r.s){const dx=p[0]-sx,dy=p[1]-sy,d=Math.hypot(dx,dy);if(d<8||d>70)continue;if(dx*gx+dy*gy<d*.35)continue;if(Math.max(Math.abs(p[0]-c),Math.abs(p[1]-c))<R+3)continue;if(d<bd){bd=d;best=p}}
   const ex=best?best[0]:sx+gx*22,ey=best?best[1]:sy+gy*22,mx=sx+gx*Math.min(10,bd*.5),my=sy+gy*Math.min(10,bd*.5);
   for(const[wm,al]of[[1.5,.3],[1.15,.6],[.85,1]]){x.strokeStyle=`rgba(0,255,0,${al})`;x.lineWidth=3.4*k*wm;x.beginPath();x.moveTo((c+gx*(R-1))*k,(c+gy*(R-1))*k);x.lineTo(sx*k,sy*k);x.quadraticCurveTo(mx*k,my*k,ex*k,ey*k);x.stroke()}}
  x.globalCompositeOperation="source-over";
  // 柔邊（外圈淡）
  x.globalCompositeOperation="lighter";x.strokeStyle="rgba(120,0,0,.5)";x.lineWidth=1.2*k;x.beginPath();x.arc(c*k,c*k,10.9*k,0,6.283);x.stroke();x.globalCompositeOperation="source-over"}
 // 村落：中央石板小廣場＋門口土徑
 try{if(typeof VIL!="undefined"&&typeof vgDoor=="function"){x.globalCompositeOperation="lighter";for(const v of VIL){if(!v.hs)continue;
   for(const[r0,al]of[[5.6,.35],[5,.7],[4.5,1]]){x.fillStyle=`rgba(255,0,0,${al})`;x.beginPath();x.arc(v.x*k,v.y*k,r0*k,0,6.283);x.fill()}
   v.h.forEach((h,hi)=>{const[dx,dy]=vgDoor(v,hi);for(const[wm,al]of[[1.5,.3],[1.1,.6],[.8,1]]){x.strokeStyle=`rgba(0,255,0,${al})`;x.lineWidth=1.5*k*wm;x.lineCap="round";x.beginPath();x.moveTo(dx*k,dy*k);x.lineTo(v.x*k,v.y*k);x.stroke()}})}x.globalCompositeOperation="source-over"}}catch(e){console.error("vil mask",e)}
 try{if(typeof dgSpots=="function"){x.globalCompositeOperation="lighter";for(const q of dgSpots()){const ry=Math.atan2(OWN/2-q.x,OWN/2-q.y),fx=Math.sin(ry),fy=Math.cos(ry);for(const[r,al]of[[6.2,.4],[4.6,.7],[3.2,1]]){const g=x.createRadialGradient((q.x+fx*2.2)*k,(q.y+fy*2.2)*k,0,(q.x+fx*2.2)*k,(q.y+fy*2.2)*k,r*k);g.addColorStop(0,`rgba(0,255,0,${al})`);g.addColorStop(1,"rgba(0,255,0,0)");x.fillStyle=g;x.fillRect((q.x+fx*2.2-r)*k,(q.y+fy*2.2-r)*k,2*r*k,2*r*k)}}x.globalCompositeOperation="source-over"}}catch(e){}
 const id=x.getImageData(0,0,S,S).data,out=new Uint8Array(S*S*2);for(let i=0,j=0;i<id.length;i+=4,j+=2){out[j]=id[i];out[j+1]=Math.max(0,id[i+1]-id[i]*.6)}RD.md=out;RD.S=S;
 const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;RD.tex=t;return t}
// ---------- 4) 舊的 3D 城鎮建築／擺設不建 ----------
{const _p=pbBlock;pbBlock=function(x,y){if(TW.skip&&twIn(x,y))return null;return _p.apply(this,arguments)}}
{const _b=bld3Build;bld3Build=function(){const first=!W3.bld;TW.skip=1;try{_b.apply(this,arguments)}finally{TW.skip=0}if(first&&W3.bld)try{twBuild()}catch(e){console.error("town2 build",e);TW.err=String(e)}}}
{const _t=td3Build;td3Build=function(){if(!W3.td&&TW.on){W3.td=new THREE.Group();W3.tdL=[];return}return _t.apply(this,arguments)}}
// 2D 模式的城鎮裝飾表（新位置）
function tdList(){if(tdList.v&&tdList.n==OWN)return tdList.v;const c=twC(),L=[],add=(k,x,y,o)=>L.push(Object.assign({k,x:c+x,y:c+y},o||{}));add("fount",0,0);
 for(const s of[-1,1])for(const t of[14,20,26]){add("lamp",s*3.3,t);add("lamp",s*3.3,-t);add("lamp",t,s*3.3);add("lamp",-t,s*3.3)}
 add("arch",0,-TW.R,{t:"北口・往霜冠山脈"});add("arch",0,TW.R,{t:"南口・往翠苔森林"});add("arch",-TW.R,0,{t:"西口・往晨鐘平原"});add("arch",TW.R,0,{t:"東口・往東丘"});tdList.n=OWN;return tdList.v=L}
// 城鎮內不生成野生寶可夢
{const _s=owSpawn;owSpawn=function(){const n=OW.W.length;const r=_s.apply(this,arguments);try{if(TW.on)for(let i=OW.W.length-1;i>=n;i--){const w=OW.W[i];if(w&&twIn(w.x,w.y))OW.W.splice(i,1)}}catch(e){}return r}}
// ---------- 5) 程序化貼圖 ----------
function twCv(S,f){const cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d");f(x,S);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
function twRnd(s){let a=s|0;return()=>{a=(a*1664525+1013904223)|0;return((a>>>8)&65535)/65536}}
function twTex(){if(TW.tex)return TW.tex;const T={};
 T.plaster=twCv(512,(x,S)=>{const r=twRnd(7);x.fillStyle="#e4e0d8";x.fillRect(0,0,S,S);for(let i=0;i<900;i++){const a=r(),R=8+r()*60;x.fillStyle=`rgba(${a<.5?120:255},${a<.5?110:250},${a<.5?95:240},${.025+r()*.03})`;x.beginPath();x.arc(r()*S,r()*S,R,0,6.283);x.fill()}
  for(let i=0;i<9000;i++){x.fillStyle=`rgba(0,0,0,${r()*.06})`;x.fillRect(r()*S,r()*S,1.5,1.5)}
  const g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(.85,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(90,80,60,.12)");x.fillStyle=g;x.fillRect(0,0,S,S)});
 T.stone=twCv(512,(x,S)=>{const r=twRnd(11);x.fillStyle="#6c6760";x.fillRect(0,0,S,S);const rows=8,rh=S/rows;
  for(let j=0;j<rows;j++){let px=-r()*60;while(px<S){const w=50+r()*80,v=150+r()*55,tn=r()*14-7;x.fillStyle=`rgb(${v+tn},${v-2},${v-8-tn})`;const m=3;x.beginPath();x.roundRect?x.roundRect(px+m,j*rh+m,w-2*m,rh-2*m,6):x.rect(px+m,j*rh+m,w-2*m,rh-2*m);x.fill();
    const g=x.createLinearGradient(0,j*rh,0,j*rh+rh);g.addColorStop(0,"rgba(255,255,255,.14)");g.addColorStop(.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.2)");x.fillStyle=g;x.fillRect(px+m,j*rh+m,w-2*m,rh-2*m);
    for(let q=0;q<40;q++){x.fillStyle=`rgba(${r()<.5?0:255},${r()<.5?0:255},${r()<.5?0:255},${r()*.06})`;x.fillRect(px+m+r()*(w-2*m),j*rh+m+r()*(rh-2*m),3,3)}
    if(r()<.3){x.fillStyle="rgba(80,110,60,.18)";x.beginPath();x.arc(px+r()*w,j*rh+rh-4,10+r()*14,0,6.283);x.fill()}px+=w}}
  // 第二張半透明循環拼接處理：上下左右需連續 → 行數整除、橫向超出部份在下一輪覆蓋，接縫可接受
 });
 T.roof=twCv(512,(x,S)=>{const r=twRnd(5);x.fillStyle="#3a3634";x.fillRect(0,0,S,S);const rows=8,rh=S/rows,cols=8,cw=S/cols;
  for(let j=rows;j>=-1;j--)for(let i=-1;i<=cols;i++){const ox=(j%2)*cw/2,x0=i*cw+ox,y0=j*rh,v=175+r()*60;
   const g=x.createLinearGradient(0,y0-rh*.3,0,y0+rh*1.05);g.addColorStop(0,`rgb(${v*.62|0},${v*.6|0},${v*.58|0})`);g.addColorStop(.75,`rgb(${v|0},${v*.97|0},${v*.94|0})`);g.addColorStop(1,`rgb(${v*.7|0},${v*.68|0},${v*.65|0})`);x.fillStyle=g;
   x.beginPath();x.moveTo(x0+2,y0-rh*.3);x.lineTo(x0+cw-2,y0-rh*.3);x.lineTo(x0+cw-2,y0+rh*.72);x.quadraticCurveTo(x0+cw/2,y0+rh*1.12,x0+2,y0+rh*.72);x.closePath();x.fill();
   x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=2;x.beginPath();x.moveTo(x0+cw-2,y0+rh*.72);x.quadraticCurveTo(x0+cw/2,y0+rh*1.12,x0+2,y0+rh*.72);x.stroke();
   x.fillStyle="rgba(255,255,255,.1)";x.fillRect(x0+5,y0,3,rh*.6)}
  for(let i=0;i<60;i++){x.fillStyle=`rgba(70,90,50,${r()*.12})`;x.beginPath();x.arc(r()*S,r()*S,6+r()*18,0,6.283);x.fill()}});
 T.wood=twCv(256,(x,S)=>{const r=twRnd(3);x.fillStyle="#8a7a68";x.fillRect(0,0,S,S);const n=4,pw=S/n;
  for(let i=0;i<n;i++){const v=150+r()*50;x.fillStyle=`rgb(${v},${v*.88|0},${v*.74|0})`;x.fillRect(i*pw+2,0,pw-4,S);for(let q=0;q<14;q++){x.strokeStyle=`rgba(60,40,20,${.08+r()*.12})`;x.lineWidth=1+r()*1.5;x.beginPath();const px=i*pw+4+r()*(pw-8);x.moveTo(px,0);x.bezierCurveTo(px+r()*8-4,S*.3,px+r()*8-4,S*.7,px,S);x.stroke()}
   x.fillStyle="rgba(40,25,10,.5)";x.fillRect(i*pw,0,2,S)}});
 T.fabric=twCv(256,(x,S)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?"#f4efe6":"#c8453c";x.fillRect(i*S/8,0,S/8,S)}x.fillStyle="rgba(0,0,0,.06)";for(let j=0;j<S;j+=4)x.fillRect(0,j,S,1)});
 T.fabric2=twCv(256,(x,S)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?"#f4efe6":"#3a6ec0";x.fillRect(i*S/8,0,S/8,S)}x.fillStyle="rgba(0,0,0,.06)";for(let j=0;j<S;j+=4)x.fillRect(0,j,S,1)});
 T.fabric3=twCv(256,(x,S)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?"#f6e8c0":"#4c8a4a";x.fillRect(i*S/8,0,S/8,S)}x.fillStyle="rgba(0,0,0,.06)";for(let j=0;j<S;j+=4)x.fillRect(0,j,S,1)});
 return TW.tex=T}
function twTxt(t,w,h,bg,fg,font){const cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle="rgba(255,230,170,.9)";x.lineWidth=h*.06;x.strokeRect(h*.08,h*.08,w-h*.16,h*.16>0?h-h*.16:h);
 x.fillStyle=fg;x.font=`700 ${h*.52}px ${font||'"Noto Serif TC",serif'}`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,w/2,h/2+h*.03);const T=new THREE.CanvasTexture(cv);T.encoding=THREE.sRGBEncoding;T.anisotropy=4;return T}
function twBall(){const cv=document.createElement("canvas");cv.width=cv.height=256;const x=cv.getContext("2d");x.translate(128,128);
 x.fillStyle="#1c1c22";x.beginPath();x.arc(0,0,124,0,6.283);x.fill();x.fillStyle="#e23a32";x.beginPath();x.arc(0,0,112,Math.PI,0);x.fill();x.fillStyle="#f6f2ea";x.beginPath();x.arc(0,0,112,0,Math.PI);x.fill();
 x.fillStyle="#1c1c22";x.fillRect(-114,-12,228,24);x.beginPath();x.arc(0,0,40,0,6.283);x.fill();x.fillStyle="#f6f2ea";x.beginPath();x.arc(0,0,27,0,6.283);x.fill();
 x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.ellipse(-50,-60,30,14,-.6,0,6.283);x.fill();const T=new THREE.CanvasTexture(cv);T.encoding=THREE.sRGBEncoding;return T}
function twStar(){const cv=document.createElement("canvas");cv.width=cv.height=256;const x=cv.getContext("2d");x.translate(128,128);const g=x.createRadialGradient(0,-20,10,0,0,120);g.addColorStop(0,"#fff3b0");g.addColorStop(.6,"#e8b030");g.addColorStop(1,"#a87010");
 x.fillStyle="#3a2a10";x.beginPath();x.arc(0,0,124,0,6.283);x.fill();x.fillStyle=g;x.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283-Math.PI/2,R=i%2?46:108;x.lineTo(Math.cos(a)*R,Math.sin(a)*R)}x.closePath();x.fill();x.strokeStyle="#fff3b0";x.lineWidth=5;x.beginPath();x.arc(0,0,118,0,6.283);x.stroke();const T=new THREE.CanvasTexture(cv);T.encoding=THREE.sRGBEncoding;return T}
// ---------- 6) 幾何累積器 ----------
const TWV={m:null,v:null,q:null,e:null,s:null};
function twM(x,y,z,rx,ry,rz,sx,sy,sz){if(!TWV.m){TWV.m=new THREE.Matrix4();TWV.v=new THREE.Vector3();TWV.q=new THREE.Quaternion();TWV.e=new THREE.Euler();TWV.s=new THREE.Vector3()}
 TWV.e.set(rx||0,ry||0,rz||0,"YXZ");TWV.q.setFromEuler(TWV.e);return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),TWV.q,new THREE.Vector3(sx||1,sy||1,sz||1))}
const TW_US={plaster:2.2,stone:2,roof:1.6,wood:1.2,glass:1,metal:1,fabric:1.6,fabric2:1.6,fabric3:1.6,flat:1,lamp:1,water:3,leaf:1};
function twAdd(key,geo,M,tint,ao,S){const A=TW.acc,us=TW_US[key]||1;const g=geo.index?geo.toNonIndexed():geo.clone();if(S)g.scale(S[0],S[1],S[2]);const P=g.attributes.position,Nn=g.attributes.normal,n=P.count,uv=new Float32Array(n*2);
 for(let i=0;i<n;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),ax=Math.abs(Nn.getX(i)),ay=Math.abs(Nn.getY(i)),az=Math.abs(Nn.getZ(i));let u,v;if(ay>=ax&&ay>=az){u=x;v=z}else if(ax>=az){u=z;v=y}else{u=x;v=y}uv[i*2]=u/us;uv[i*2+1]=v/us}
 g.applyMatrix4(M);const col=new Float32Array(n*3),tr=tint?tint[0]:1,tg=tint?tint[1]:1,tb=tint?tint[2]:1;
 for(let i=0;i<n;i++){const y=P.getY(i);let a=1;if(ao)a=.58+.42*Math.min(1,Math.max(0,(y-(TW.ay||0))/1.4));col[i*3]=tr*a;col[i*3+1]=tg*a;col[i*3+2]=tb*a}
 g.applyMatrix4(TW.Bm);const o=A[key]||(A[key]={p:[],n:[],u:[],c:[]});for(let i=0;i<n;i++){o.p.push(P.getX(i),P.getY(i),P.getZ(i));o.n.push(Nn.getX(i),Nn.getY(i),Nn.getZ(i));o.u.push(uv[i*2],uv[i*2+1]);o.c.push(col[i*3],col[i*3+1],col[i*3+2])}g.dispose()}
const TWG={};function twGeo(k,f){return TWG[k]||(TWG[k]=f())}
function twBox(key,sx,sy,sz,x,y,z,tint,F,rx,ry,rz,ao){const g=twGeo("b",()=>new THREE.BoxGeometry(1,1,1));twAdd(key,g,(F||new THREE.Matrix4()).clone().multiply(twM(x,y,z,rx,ry,rz)),tint,ao,[sx,sy,sz])}
function twLin(c){return[Math.pow(c[0],2.2),Math.pow(c[1],2.2),Math.pow(c[2],2.2)]}
function twWd(c){const l=(c[0]+c[1]+c[2])/3;return twLin(c.map(v=>l+(v-l)*.55))}
// ---------- 7) 房屋 ----------
// 區域座標：門在 +z 面、地面 y=0、石基 0–.45
function twFaces(W,D){return[{L:W,M:twM(0,0,D/2),f:"f"},{L:W,M:twM(0,0,-D/2,0,Math.PI,0),f:"b"},{L:D,M:twM(W/2,0,0,0,Math.PI/2,0),f:"r"},{L:D,M:twM(-W/2,0,0,0,-Math.PI/2,0),f:"l"}]}
function twWindow(F,x,y,w,h,o){const wt=o.trim,wd=o.timb,M=F.clone().multiply(twM(x,y,0));const fr=.09,dp=.12;
 twBox("glass",w-.06,h-.06,.02,0,0,.005,null,M);{const r=TW.rnd;if(r()<.6){const cc=TW.CUR[(r()*TW.CUR.length)|0];for(const s of[-1,1])twBox("flat",w*.24,h*.84,.01,s*w*.34,-.02,.022,cc,M)}}twBox("wood",w+.04,fr,dp,0,h/2,0,wt,M);twBox("wood",w+.04,fr,dp,0,-h/2,0,wt,M);twBox("wood",fr,h,dp,-w/2,0,0,wt,M);twBox("wood",fr,h,dp,w/2,0,0,wt,M);
 twBox("wood",.045,h,.05,0,0,.01,wt,M);twBox("wood",w,.045,.05,0,h*.12,.01,wt,M);twBox("stone",w+.24,.08,.2,0,-h/2-.06,.07,[.82,.8,.76],M);
 if(o.lin)twBox("stone",w+.3,.16,.12,0,h/2+.1,.03,[.8,.78,.74],M);
 if(o.shut){for(const s of[-1,1]){const S=M.clone().multiply(twM(s*(w/2+.02),0,.04,0,s*-1.35,0));twBox("wood",.05,h,w*.5,0,0,w*.25,o.shut,S);for(const q of[-.3,0,.3])twBox("wood",.06,.04,w*.46,0,q*h,w*.25,[o.shut[0]*.7,o.shut[1]*.7,o.shut[2]*.7],S)}}
 if(o.box){twBox("wood",w+.1,.2,.24,0,-h/2-.22,.16,wd,M);const r=TW.rnd,P=TW.FLC;for(let i=0;i<7;i++){const fx=-w/2+.1+i/6*(w-.2),c=P[(r()*P.length)|0];twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),M.clone().multiply(twM(fx,-h/2-.06+r()*.05,.17+(r()-.5)*.08,0,0,0,1.2,1,1.2)),[.18,.4,.12]);
   twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),M.clone().multiply(twM(fx+(r()-.5)*.05,-h/2+.01+r()*.04,.15+(r()-.5)*.06,0,0,0,.7,.6,.7)),c)}}}
function twDoor(F,x,o){const M=F.clone().multiply(twM(x,.45,0)),w=o.dw||1.1,h=o.dh||2.15,st=[.78,.76,.72],wt=o.timb;
 if(o.glassDoor){twBox("glass",w-.1,h-.08,.05,0,h/2,-.02,null,M);twBox("metal",.06,h,.1,0,h/2,0,[.5,.5,.52],M)}else{twBox("wood",w,h,.08,0,h/2,-.03,o.dcol||[.48,.3,.18],M);for(const q of[-.3,.3])twBox("metal",w*.9,.05,.04,0,h/2+q*h,.02,[.2,.2,.22],M);twBox("metal",.06,.06,.06,w*.33,h*.48,.05,[.85,.7,.3],M)}
 twBox("stone",.28,h+.22,.22,-w/2-.14,(h+.22)/2,.02,st,M);twBox("stone",.28,h+.22,.22,w/2+.14,(h+.22)/2,.02,st,M);twBox("stone",w+.6,.26,.24,0,h+.24,.03,st,M);twBox("stone",.34,.22,.28,0,h+.2,.06,[.86,.84,.8],M);
 twBox("stone",w+1,.16,.7,0,-.37,.38,st,M);twBox("stone",w+1.3,.16,1.0,0,-.53,.5,[.7,.68,.64],M);
 if(o.can){const ch=h+.55,cw=w+1.2;for(const s of[-1,1])twBox("roof",cw/2+.12,.08,1.05,s*cw*.24,ch+.24,.45,o.roof,M,0,0,s*-.42);for(const s of[-1,1])twBox("wood",.08,.08,.8,s*(cw/2-.2),ch-.05,.4,wt,M,.7,0,0)}}
function twGable(Wd,Dd,yR,o,F){// 屋脊沿 x
 const a=o.pitch||.68,ov=.42,hd=Dd/2,rise=hd*Math.tan(a),Ls=Wd+2*ov,sl=(hd+ov)/Math.cos(a),th=.16;
 for(const s of[-1,1]){const cz=s*(hd+ov)/2,cy=yR+rise-(hd+ov)/2*Math.tan(a);twBox("roof",Ls,th,sl+.06,0,cy+th/2,cz,o.roof,F,s*a,0,0)}
 const rc=[o.roof[0]*.6,o.roof[1]*.6,o.roof[2]*.6];twAdd("roof",twGeo("cyl8",()=>new THREE.CylinderGeometry(.11,.11,1,8)),F.clone().multiply(twM(0,yR+rise+.12,0,0,0,Math.PI/2,1,Ls+.04,1)),rc);
 // 山牆
 const sh=new THREE.Shape();sh.moveTo(-hd,0);sh.lineTo(0,rise);sh.lineTo(hd,0);sh.lineTo(-hd,0);const gg=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});gg.translate(0,0,-.1);
 for(const s of[-1,1]){const GM=F.clone().multiply(twM(s*(Wd/2-.1),yR,0,0,Math.PI/2,0));twAdd(o.stoneW?"stone":"plaster",gg,GM,o.wall,0);
  if(o.gt&&!o.stoneW){const GT=GM.clone().multiply(twM(0,0,s*.12));twBox("wood",.14,rise*.92,.06,0,rise*.46,0,o.timb,GT);for(const q of[-1,1])twBox("wood",.12,hd*1.0,.06,q*hd*.45,rise*.32,0,o.timb,GT,0,0,q*-1.0);twBox("wood",hd*2,.14,.06,0,.05,0,o.timb,GT)}
  // 博風板
  for(const q of[-1,1])twBox("wood",.1,.22,sl+.1,s*(Wd/2+ov-.02),yR+rise-(hd+ov)/2*Math.tan(a)+.05,q*(hd+ov)/2,o.timb,F,q*a,0,0)}
 gg.dispose();return rise}
function twHouse(o){// o:{W,D,fl,H1,H2,wall,roof,timb,trim,shut,stoneW,chim,fg,kind}
 const W=o.W,D=o.D,H1=o.H1||3,H2=o.fl>1?(o.H2||2.7):0,F0=new THREE.Matrix4(),r=TW.rnd;TW.ay=.45;
 twBox("stone",W+.24,1.45,D+.24,0,-.275,0,[.72,.7,.66],F0,0,0,0,0);
 twBox(o.stoneW?"stone":"plaster",W,H1,D,0,.45+H1/2,0,o.stoneW?[.86,.84,.8]:o.wall,F0,0,0,0,1);
 // 轉角石
 if(!o.stoneW)for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let y=.45,i=0;y<.45+H1-.2;y+=.42,i++){const L=i%2?.42:.28;twBox("stone",i%2?L:.12,.36,i%2?.12:L,sx*(W/2+.02)-(i%2?sx*L/2-sx*.06:0),y+.2,sz*(D/2+.02)-(i%2?0:sz*L/2-sz*.06),[.8,.78,.74],F0)}
 const yB=.45+H1;twBox("wood",W+.22,.22,D+.22,0,yB,0,o.timb,F0);
 let yR=yB+.11;
 if(H2){twBox("plaster",W+.24,H2,D+.24,0,yB+.11+H2/2,0,o.wall,F0,0,0,0,0);yR=yB+.11+H2;
  for(const fc of twFaces(W+.24,D+.24)){const M=fc.M.clone().multiply(twM(0,0,.035)),L=fc.L,n=Math.max(2,Math.round(L/1.25)),sp=L/n;
   for(let i=0;i<=n;i++)twBox("wood",.14,H2,.06,-L/2+i*sp,yB+.11+H2/2,0,o.timb,M);twBox("wood",L,.14,.06,0,yR-.07,0,o.timb,M);twBox("wood",L,.12,.06,0,yB+.11+H2*.36,0,o.timb,M);
   for(let i=0;i<n;i++){if((i+fc.f.length)%2)continue;const cx=-L/2+(i+.5)*sp,dl=Math.hypot(sp,H2*.36);twBox("wood",.1,dl,.05,cx,yB+.11+H2*.18,-.005,o.timb,M,0,0,Math.atan2(sp,H2*.36)*(i%4<2?1:-1))}}}
 twBox("wood",W+.3,.16,D+.3,0,yR+.04,0,o.timb,F0);
 // 窗
 for(const fc of twFaces(W,D)){const L=fc.L,n=Math.max(1,Math.floor((L-.6)/1.7)),sp=L/n;for(let fl=0;fl<(H2?2:1);fl++){const yy=fl?yB+.11+H2*.62:.45+H1*.55,ww=fl?.72:.82,hh=fl?.95:1.15;
   for(let i=0;i<n;i++){const x=-L/2+(i+.5)*sp;if(fc.f=="f"&&fl==0&&Math.abs(x)<1.1)continue;if(o.kind=="gym"&&fc.f=="f")continue;const M=fc.M.clone().multiply(twM(0,0,(fl?.12:0)+.02));
    twWindow(M,x,yy,o.kind=="pc"&&fc.f=="f"?1.25:ww,hh,{trim:o.trim,timb:o.timb,shut:o.shut&&r()<.75?o.shut:null,box:fl==1&&r()<.55||fl==0&&o.kind=="h"&&r()<.45,lin:!H2||fl==0})}}}
 // 門
 const fF=twFaces(W,D)[0].M.clone().multiply(twM(0,0,.03));twDoor(fF,0,{timb:o.timb,roof:o.roof,can:o.kind!="gym",glassDoor:o.kind=="pc"||o.kind=="shop",dw:o.kind=="pc"?1.8:o.kind=="gym"?1.8:1.1,dh:o.kind=="gym"?2.8:2.15,dcol:o.dcol});
 // 屋頂
 let rise;if(o.fg){const F=twM(0,0,0,0,Math.PI/2,0);rise=twGable(D+(H2?.24:0),W+(H2?.24:0),yR+.1,Object.assign({gt:H2>0},o),F)}else rise=twGable(W+(H2?.24:0),D+(H2?.24:0),yR+.1,Object.assign({gt:H2>0},o),F0);
 if(o.chim){const cx=W*.26*(r()<.5?-1:1),cz=-D*.18,ch=rise+1.3;twBox("stone",.62,ch,.62,cx,yR+ch/2-.1,cz,[.74,.7,.66],F0);twBox("stone",.8,.12,.8,cx,yR+ch-.05,cz,[.6,.58,.55],F0);TW.smoke.push(new THREE.Vector3(cx,yR+ch+.1,cz).applyMatrix4(TW.Bm))}
 return{top:yR+rise+.3}}
// ---------- 8) 建造整個城鎮 ----------
function twMats(){if(TW.mats)return TW.mats;const T=twTex(),M={};const L=(o)=>{const m=new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o));return m};
 M.plaster=L({map:T.plaster});M.stone=L({map:T.stone});M.roof=L({map:T.roof});M.wood=L({map:T.wood});M.metal=L({});M.leaf=L({});M.flat=L({});
 M.fabric=L({map:T.fabric,side:THREE.DoubleSide});M.fabric2=L({map:T.fabric2,side:THREE.DoubleSide});M.fabric3=L({map:T.fabric3,side:THREE.DoubleSide});
 M.glass=new THREE.MeshPhongMaterial({color:0x3c4e62,specular:0xb0c4dc,shininess:90,emissive:0x000000,vertexColors:false});
 M.lamp=new THREE.MeshLambertMaterial({color:0x9a9078,emissive:0x000000});M.flag=L({side:THREE.DoubleSide});
 return TW.mats=M}
function twBuild(){if(TW.g||!TW.on||!W3.sc)return;const c=twC(),R=TW.R,G0=new THREE.Group();G0.name="town2";W3.sc.add(G0);TW.g=G0;TW.acc={};TW.col=[];TW.box=[];TW.smoke=[];TW.rnd=twRnd(1234);TW.CUR=[[.85,.8,.7],[.75,.35,.3],[.4,.55,.7],[.85,.75,.45],[.55,.7,.5]].map(c=>[Math.pow(c[0],2.2),Math.pow(c[1],2.2),Math.pow(c[2],2.2)]);TW.lights=[];TW.sig=[];TW.FLC=[[.95,.3,.35],[1,.8,.2],[.95,.95,.98],[.7,.45,.95],[1,.55,.25]].map(twLin);
 const gy=TW.h!=null?TW.h:o3G(c,c);TW.gy=gy;TW.Bm=new THREE.Matrix4();const mats=twMats(),r=TW.rnd;
 // --- 建築 ---
 TW_B.forEach((b,bi)=>{const[k,x0,y0,w,d,ds,fl,wi,ri,fg]=b;const rot=ds==2?0:ds==0?Math.PI:ds==1?Math.PI/2:-Math.PI/2,W=ds%2?d:w,D=ds%2?w:d,cx=c+x0+w/2,cz=c+y0+d/2;let g0=1e9;for(let j=0;j<=d;j++)for(let i=0;i<=w;i++)g0=Math.min(g0,o3G(c+x0+i,c+y0+j));
  TW.Bm=twM(cx,g0,cz,0,rot,0);const s0=TW.sig.length;const wall=twLin(TW_WALL[wi%TW_WALL.length]).map(v=>v*(k=="pc"||k=="shop"?1.18:1)),roof=twLin(TW_ROOF[ri%TW_ROOF.length]),timb=twLin([.32,.22,.16]),trim=twLin(k=="h"?[.92,.9,.86]:[.95,.95,.95]);
  const o={W,D,fl,wall,roof,timb,trim,kind:k,fg,shut:k=="h"||k=="hall"?twLin(TW_SHUT[bi%TW_SHUT.length]):null,chim:k=="h"||k=="hall",stoneW:k=="gym",H1:k=="gym"?5.2:k=="pc"?4.3:k=="shop"?3.7:k=="hall"?3.2:3,H2:2.7,pitch:k=="gym"?.5:k=="pc"?.55:.68};
  const res=twHouse(o);TW.box.push([c+x0-.15,c+y0-.15,c+x0+w+.15,c+y0+d+.15,g0+res.top]);
  // 特別裝飾
  const fz=D/2+.03,F=new THREE.Matrix4();
  if(k=="pc"){TW.sig.push({t:"寶可夢中心",bg:"#c8342c",fg:"#fff6e0",w:3.6,h:.6,M:twM(0,.45+3.45,fz+.13)});TW.sig.push({ball:1,s:1.3,M:twM(0,.45+o.H1+1.05,fz+.25)});
   twBox("stone",W-.4,.22,.3,0,.45+o.H1-.15,fz+.1,[.9,.9,.9],F)}
  if(k=="shop"){TW.sig.push({t:"友好商店",bg:"#2d5aa8",fg:"#fff6e0",w:3.2,h:.58,M:twM(0,.45+3.2,fz+.13)});
   for(const s of[-1,1]){const M=twM(s*2.4,.45+2.55,fz+.55,.55,0,0);twAdd("fabric2",twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),M.clone().multiply(twM(0,0,0,-Math.PI/2,0,0,2.4,1.25,1)),[1,1,1])}
   for(let i=0;i<5;i++){const s=i<3?-1:1,px=s*(W/2-.6)-s*(i%3)*.75,isB=i%2;if(isB){twAdd("wood",twGeo("cyl10",()=>new THREE.CylinderGeometry(.32,.28,.85,10)),twM(px,.42+.42,fz+.75),twWd([.62,.44,.28]));twAdd("metal",twGeo("tor",()=>new THREE.TorusGeometry(.31,.025,4,12)),twM(px,.42+.62,fz+.75,Math.PI/2,0,0),[.2,.2,.22])}else twBox("wood",.62,.62,.62,px,.42+.31,fz+.75,twWd([.7,.55,.36]),F,0,r()*.4,0)}}
  if(k=="gym"){TW.sig.push({star:1,s:1.6,M:twM(0,.45+o.H1+.9,fz+.2)});TW.sig.push({t:"星脈道館",bg:"#3a2a1a",fg:"#f4d68a",w:3.4,h:.62,M:twM(0,.45+3.4,fz+.16)});
   for(const s of[-1,1])for(const q of[1.6,3.4]){const px=s*q;twAdd("stone",twGeo("col",()=>new THREE.CylinderGeometry(.24,.28,1,12)),twM(px,.45+2.6,fz+1.3,0,0,0,1,5.2,1),[.88,.86,.82]);twBox("stone",.7,.3,.7,px,.6,fz+1.3,[.8,.78,.74],F);twBox("stone",.7,.25,.7,px,.45+5.2,fz+1.3,[.8,.78,.74],F)}
   twBox("stone",8.2,.4,1.9,0,.45+5.5,fz+1.15,[.85,.83,.78],F);twBox("stone",8.6,.3,2.4,0,.22,fz+1.2,[.74,.72,.68],F);
   for(const s of[-1,1]){const M=twM(s*2.5,.45+3.2,fz+.08);twAdd("flag",twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),M.clone().multiply(twM(0,0,0,0,0,0,.9,2.6,1)),twLin([.62,.12,.14]));twBox("metal",1.1,.06,.06,0,1.32,.02,[.8,.65,.25],M)}
   for(const sx of[-1,1])for(const q of[1.6,3.4]){const v=new THREE.Vector3(sx*q,0,fz+1.3).applyMatrix4(TW.Bm);TW.col.push([v.x,v.z,.42])}}
  if(k=="hall"){TW.sig.push({t:"鎮公所",bg:"#4a3a28",fg:"#f4e6c0",w:2.2,h:.5,M:twM(0,.45+o.H1-.5,fz+.14)})}
  // 門口燈
  if(k!="gym"){for(const s of(k=="h"?[1]:[-1,1])){const lx=s*(o.kind=="pc"?1.55:.95),M=twM(lx,.45+2.35,fz+.18);twBox("metal",.06,.06,.25,0,.15,-.05,[.15,.15,.17],M);twBox("metal",.22,.06,.22,0,.06,.1,[.15,.15,.17],M);twBox("lamp",.16,.24,.16,0,-.1,.1,null,M);twBox("metal",.24,.05,.24,0,-.24,.1,[.15,.15,.17],M);TW.lights.push(new THREE.Vector3(lx,.45+2.25,fz+.28).applyMatrix4(TW.Bm))}}
  for(let i=s0;i<TW.sig.length;i++)if(!TW.sig[i].B)TW.sig[i].B=TW.Bm.clone()});
 // --- 擺設 ---
 TW.Bm=new THREE.Matrix4();TW.ay=gy;const at=(x,y)=>new THREE.Vector3(c+x,o3G(c+x,c+y),c+y);
 // 噴水池（八角兩層）
 {const p=at(0,0),B=twM(p.x,p.y,p.z);TW.fount=p;const st=[.84,.82,.78];twAdd("stone",twGeo("oct",()=>new THREE.CylinderGeometry(2.55,2.7,.62,8)),B.clone().multiply(twM(0,.2,0,0,Math.PI/8,0)),st);
  twAdd("stone",twGeo("oct2",()=>new THREE.CylinderGeometry(2.72,2.72,.14,8)),B.clone().multiply(twM(0,.55,0,0,Math.PI/8,0)),[.92,.9,.86]);
  twAdd("stone",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),B.clone().multiply(twM(0,.95,0,0,0,0,1,1.3,1)),st);
  twAdd("stone",twGeo("bowl",()=>new THREE.CylinderGeometry(1.25,.45,.38,16)),B.clone().multiply(twM(0,1.72,0)),[.9,.88,.84]);
  twAdd("stone",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),B.clone().multiply(twM(0,2.25,0,0,0,0,.45,.8,.45)),st);
  twAdd("stone",twGeo("bowl2",()=>new THREE.CylinderGeometry(.6,.25,.24,14)),B.clone().multiply(twM(0,2.72,0)),[.9,.88,.84]);
  twAdd("stone",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),B.clone().multiply(twM(0,2.98,0,0,0,0,1,1.6,1)),[.92,.88,.7]);TW.col.push([c,c,3.05]);TW.box.push([c-2.4,c-2.4,c+2.4,c+2.4,p.y+.9],[c-1.1,c-1.1,c+1.1,c+1.1,p.y+3.2])}
 // 長椅（面向噴水池）、花台、路燈、攤販
 const bench=(x,y,a)=>{const p=at(x,y),B=twM(p.x,p.y,p.z,0,a,0),wd=twWd([.62,.42,.26]);for(let i=0;i<3;i++)twBox("wood",1.7,.06,.14,0,.47,-.17+i*.17,wd,B);for(let i=0;i<2;i++)twBox("wood",1.7,.12,.05,0,.72+i*.18,-.3,wd,B,-.2,0,0);
  for(const s of[-.72,.72]){twBox("metal",.06,.46,.5,s,.23,0,[.16,.16,.18],B);twBox("metal",.06,.5,.06,s,.7,-.31,[.16,.16,.18],B,-.2,0,0)}TW.col.push([p.x,p.z,.8])};
 for(const a of[.45,1.55,2.7,3.6,4.75,5.85]){const R2=6.9;bench(Math.sin(a)*R2,Math.cos(a)*R2,a+Math.PI)}
 const planter=(x,y,w,dd,a)=>{const p=at(x,y),B=twM(p.x,p.y,p.z,0,a||0,0);twBox("stone",w,.5,dd,0,.25,0,[.8,.78,.72],B);twBox("stone",w+.1,.08,dd+.1,0,.52,0,[.9,.88,.84],B);twBox("flat",w-.16,.06,dd-.16,0,.5,0,twLin([.3,.22,.15]),B);
  const n=Math.round(w*dd*7);for(let i=0;i<n;i++){const v=new THREE.Vector3((r()-.5)*(w-.3),.52,(r()-.5)*(dd-.3)).applyMatrix4(B);TW.fl.push([v.x,v.y,v.z,TW.FLC[(r()*5)|0],.9+r()*.5])}
  for(let i=0;i<Math.round(w*3);i++)twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),B.clone().multiply(twM((r()-.5)*(w-.25),.6,(r()-.5)*(dd-.25),0,r()*3,0,2.2,1.6,2.2)),twLin([.25+r()*.1,.45+r()*.1,.18]));TW.col.push([p.x,p.z,Math.max(w,dd)*.55])};
 TW.fl=[];for(const a of[0,1.05,2.1,3.14,4.19,5.24]){const R2=9.4,s=Math.sin(a+.52),co=Math.cos(a+.52);if(Math.abs(s*R2)<3.5||Math.abs(co*R2)<3.5)continue;planter(s*R2,co*R2,2.6,.9,a+.52)}
 for(const[x,y,a]of[[-4.2,-15,0],[4.2,-15,0],[-4.2,15,0],[4.2,15,0],[-15,-4.2,1.57],[-15,4.2,1.57],[15,-4.2,1.57],[15,4.2,1.57]])planter(x,y,2.2,.8,a);
 // 路燈：沿四條大街兩側＋廣場外圈
 TW.lamps=[];const lamp=(x,y)=>{const p=at(x,y),B=twM(p.x,p.y,p.z),mt=[.14,.15,.17];twBox("metal",.36,.35,.36,0,.17,0,mt,B);twAdd("metal",twGeo("lp",()=>new THREE.CylinderGeometry(.05,.08,1,8)),B.clone().multiply(twM(0,1.85,0,0,0,0,1,3.1,1)),mt);
  twAdd("metal",twGeo("tor",()=>new THREE.TorusGeometry(.31,.025,4,12)),B.clone().multiply(twM(0,1.1,0,Math.PI/2,0,0,.3,.3,.3)),mt);twBox("metal",.36,.05,.36,0,3.42,0,mt,B);
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])twBox("metal",.03,.5,.03,sx*.15,3.68,sz*.15,mt,B);twBox("lamp",.26,.44,.26,0,3.68,0,null,B);
  twAdd("metal",twGeo("cap",()=>new THREE.ConeGeometry(.3,.3,4)),B.clone().multiply(twM(0,4.06,0,0,Math.PI/4,0)),mt);twAdd("metal",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),B.clone().multiply(twM(0,4.25,0,0,0,0,.3,.5,.3)),[.75,.6,.25]);TW.col.push([p.x,p.z,.32]);TW.lamps.push(new THREE.Vector3(p.x,p.y+3.68,p.z))};
 for(const t of[14,20,25.5])for(const s of[-1,1]){lamp(s*3.3,t);lamp(s*3.3,-t);lamp(t,s*3.3);lamp(-t,s*3.3)}
 for(let i=0;i<8;i++){const a=i/8*6.283+.39;lamp(Math.sin(a)*11.2,Math.cos(a)*11.2)}
 // 攤販（廣場西南、東南）
 const stall=(x,y,a,fab,goods)=>{const p=at(x,y),B=twM(p.x,p.y,p.z,0,a,0),wd=twWd([.55,.38,.24]);for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])twBox("wood",.1,sz<0?2.5:2.1,.1,sx*1.05,(sz<0?2.5:2.1)/2,sz*.55,wd,B);
  twBox("wood",2.2,.9,1,0,.45,.15,wd,B);twBox("wood",2.3,.07,1.15,0,.93,.15,twWd([.7,.52,.32]),B);
  twAdd(fab,twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),B.clone().multiply(twM(0,2.3,0,-Math.PI/2-.36,0,0,2.5,1.5,1)),[1,1,1]);
  for(let i=0;i<3;i++){const gx=-.7+i*.7;twBox("wood",.55,.2,.42,gx,1.06,.15,twWd([.66,.5,.32]),B);for(let q=0;q<15;q++){const gc=goods[(q+i)%goods.length];twAdd("leaf",twGeo("ico3",()=>new THREE.IcosahedronGeometry(.052,1)),B.clone().multiply(twM(gx+(q%5-2)*.1+(r()-.5)*.03,1.2+(q>9?.07:0)+r()*.02,.15+(Math.floor(q/5)-1)*.1)),twLin(gc.map(v=>v*(.85+r()*.25))))}}
  twBox("wood",.6,.6,.6,1.5,.3,.5,twWd([.68,.52,.34]),B,0,.3,0);twAdd("wood",twGeo("cyl10",()=>new THREE.CylinderGeometry(.32,.28,.85,10)),B.clone().multiply(twM(-1.5,.42,.4)),twWd([.6,.42,.26]));TW.col.push([p.x,p.z,1.35])};
 stall(-6.2,7.4,2.45,"fabric",[[.78,.22,.16],[.92,.56,.2],[.88,.76,.3]]);stall(6.2,7.4,-2.45,"fabric3",[[.42,.6,.24],[.6,.7,.3],[.86,.8,.4]]);stall(-7.4,-6.2,.8,"fabric2",[[.48,.3,.52],[.75,.28,.32],[.35,.45,.7]]);
 // 布告欄（寶可夢中心旁）
 {const p=at(-4.8,-12.6),B=twM(p.x,p.y,p.z,0,0,0),wd=twWd([.5,.34,.22]);for(const s of[-1,1])twBox("wood",.12,2.2,.12,s*.85,1.1,0,wd,B);twBox("wood",1.9,1.1,.08,0,1.45,0,twWd([.6,.44,.28]),B);twBox("wood",2.1,.1,.3,0,2.1,0,wd,B);
  for(let i=0;i<5;i++)twBox("flat",.32+r()*.15,.4+r()*.1,.02,-.65+i*.33,1.45+(r()-.5)*.25,.06,[.95,.92,.85],B,0,0,(r()-.5)*.2);TW.col.push([p.x,p.z,1.05])}
 // 木桶／木箱散置
 for(const[x,y]of[[-21,-19],[-19.5,-18.6],[17.6,-19],[23.2,-3.6],[-21,-4.6],[-9.6,17.4],[10.2,18.4],[-19,11.6],[18.6,10.6]]){const p=at(x,y);if(r()<.5){twAdd("wood",twGeo("cyl10",()=>new THREE.CylinderGeometry(.32,.28,.85,10)),twM(p.x,p.y+.42,p.z),twWd([.6,.42,.26]));twAdd("metal",twGeo("tor",()=>new THREE.TorusGeometry(.31,.025,4,12)),twM(p.x,p.y+.62,p.z,Math.PI/2,0,0),[.2,.2,.22])}else{twBox("wood",.62,.62,.62,p.x,p.y+.31,p.z,twWd([.7,.55,.36]),null,0,r(),0);twBox("wood",.48,.48,.48,p.x+.1,p.y+.86,p.z-.05,twWd([.66,.5,.32]),null,0,r(),0)}TW.col.push([p.x,p.z,.55])}
 // 城門（石柱＋木樑＋小屋頂＋地名牌）
 const gate=(x,y,a,t)=>{const p=at(x,y),B=twM(p.x,p.y,p.z,0,a,0),st=[.8,.78,.72];for(const s of[-1,1]){twBox("stone",.9,4.4,.9,s*3.1,2.2,0,st,B);twBox("stone",1.1,.3,1.1,s*3.1,.15,0,[.7,.68,.64],B);twBox("stone",1.1,.25,1.1,s*3.1,4.5,0,[.88,.86,.82],B);TW.col.push([...[new THREE.Vector3(s*3.1,0,0).applyMatrix4(B)].map(v=>[v.x,v.z])[0],.62])}
  twBox("wood",7.4,.4,.5,0,4.45,0,twWd([.45,.3,.2]),B);twBox("wood",7,.25,.4,0,3.9,0,twWd([.45,.3,.2]),B);for(const s of[-1,1])twBox("roof",7.9,.12,1.1,0,4.95,s*.42,twLin([.55,.25,.18]),B,s*.5,0,0);
  TW.sig.push({t,bg:"#6a2a20",fg:"#fff3d0",w:2.8,h:.5,M:twM(0,4.25,.27),B});TW.sig.push({t,bg:"#6a2a20",fg:"#fff3d0",w:2.8,h:.5,M:twM(0,4.25,-.27,0,Math.PI,0),B});
  for(const s of[-1,1]){const M=B.clone().multiply(twM(s*2.6,3.7,.3));twBox("lamp",.2,.3,.2,0,0,0,null,M);twBox("metal",.26,.05,.26,0,.17,0,[.15,.15,.17],M);TW.lights.push(new THREE.Vector3(0,0,0).applyMatrix4(M))}};
 gate(0,-TW.R+.5,0,"北口・往霜冠山脈");gate(0,TW.R-.5,Math.PI,"南口・往翠苔森林");gate(-TW.R+.5,0,Math.PI/2,"西口・往晨鐘平原");gate(TW.R-.5,0,-Math.PI/2,"東口・往東丘");
 // 彩旗串（南北大街上空）
 for(const[ya,yb]of[[-13,-19],[13,19],[-19,-25],[19,25]]){const A=at(-3.3,ya),Bp=at(3.3,ya);for(let i=0;i<18;i++){const u=(i+.5)/18,px=A.x+(Bp.x-A.x)*u,pz=A.z,py=A.y+4.55-Math.sin(u*Math.PI)*.45;
   twAdd("flag",twGeo("tri",()=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute([-.12,0,0,.12,0,0,0,-.26,0],3));g.setAttribute("normal",new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));return g}),twM(px,py,pz),twLin([[.9,.25,.2],[1,.8,.2],[.25,.5,.85],[.3,.7,.35],[.95,.95,.95]][i%5]))}
  twAdd("metal",twGeo("lp",()=>new THREE.CylinderGeometry(.05,.08,1,8)),twM(A.x+3.3,A.y+4.35,A.z,0,0,Math.PI/2,.2,6.6,.2),[.2,.2,.2])}
 try{TW.Bm=new THREE.Matrix4();twBridge3D()}catch(e){console.error('bridge',e)}
 // --- 合併成網格 ---
 for(const k in TW.acc){const a=TW.acc[k],g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(a.p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(a.n,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(a.u,2));g.setAttribute("color",new THREE.Float32BufferAttribute(a.c,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,mats[k]||mats.flat);m.castShadow=k!="glass"&&k!="lamp";m.receiveShadow=true;m.name="tw_"+k;G0.add(m)}
 TW.acc=null;
 // 招牌／徽章
 const pl=twGeo("pl",()=>new THREE.PlaneGeometry(1,1));for(const s of TW.sig){let m;if(s.ball||s.star){m=new THREE.Mesh(new THREE.CircleGeometry(.5,32),new THREE.MeshLambertMaterial({map:s.ball?twBall():twStar(),transparent:true}));m.scale.set(s.s,s.s,1)}
  else{m=new THREE.Mesh(pl,new THREE.MeshLambertMaterial({map:twTxt(s.t,512,Math.round(512*s.h/s.w),s.bg,s.fg)}));m.scale.set(s.w,s.h,1)}
  m.applyMatrix4(s.B?s.B.clone().multiply(s.M):s.M);G0.add(m)}
 twFlowers();twWater();twGlow();TW.ok=1}
// 招牌需要建築的矩陣：在 twHouse 期間記下 Bm
// 花台的花（重用野花幾何與材質）
function twFlowers(){if(!TW.fl||!TW.fl.length)return;if(!FW2.mesh&&(TW.fwT=(TW.fwT||0)+1)<30){setTimeout(twFlowers,1000);return}const geo=fw2Geo(),mat=FW2.mesh?FW2.mesh.material:fw2Mat(),I=new THREE.InstancedMesh(geo,mat,TW.fl.length),M=new THREE.Matrix4(),C=new THREE.Color();
 TW.fl.forEach((f,i)=>{const s=f[4];M.compose(new THREE.Vector3(f[0],f[1]-.05,f[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.random()*6,0)),new THREE.Vector3(s,s*.9,s));I.setMatrixAt(i,M);C.setRGB(f[3][0],f[3][1],f[3][2]);I.setColorAt(i,C)});I.receiveShadow=true;TW.g.add(I);TW.flI=I}
// 噴水池水面＋水柱
function twWater(){const p=TW.fount;if(!p)return;const cv=document.createElement("canvas");cv.width=cv.height=256;const x=cv.getContext("2d");x.fillStyle="#3a8ab8";x.fillRect(0,0,256,256);for(let i=0;i<70;i++){x.strokeStyle=`rgba(220,245,255,${.08+Math.random()*.18})`;x.lineWidth=1+Math.random()*2;x.beginPath();x.ellipse(Math.random()*256,Math.random()*256,10+Math.random()*30,4+Math.random()*8,Math.random()*3,0,6.283);x.stroke()}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.repeat.set(2,2);TW.wt=t;const wm=new THREE.MeshPhongMaterial({map:t,color:0xffffff,specular:0xddeeff,shininess:90,transparent:true,opacity:.88});
 const w1=new THREE.Mesh(new THREE.CylinderGeometry(2.42,2.42,.04,8),wm);w1.rotation.y=Math.PI/8;w1.position.set(p.x,p.y+.46,p.z);TW.g.add(w1);const w2=new THREE.Mesh(new THREE.CylinderGeometry(1.12,1.12,.04,16),wm);w2.position.set(p.x,p.y+1.86,p.z);TW.g.add(w2);
 // 水柱粒子
 const n=420,pos=new Float32Array(n*3),sd=new Float32Array(n*4);for(let i=0;i<n;i++){sd[i*4]=Math.random();sd[i*4+1]=Math.random()*6.283;sd[i*4+2]=Math.random();sd[i*4+3]=i%3}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));const dc=document.createElement("canvas");dc.width=dc.height=32;{const q=dc.getContext("2d"),gg=q.createRadialGradient(16,16,0,16,16,15);gg.addColorStop(0,"rgba(255,255,255,1)");gg.addColorStop(.4,"rgba(235,248,255,.7)");gg.addColorStop(1,"rgba(220,240,255,0)");q.fillStyle=gg;q.fillRect(0,0,32,32)}const pm=new THREE.PointsMaterial({color:0xdff4ff,size:.075,map:new THREE.CanvasTexture(dc),transparent:true,opacity:.8,depthWrite:false});const P=new THREE.Points(g,pm);P.frustumCulled=false;TW.g.add(P);TW.sp={P,pos,sd,n,p}}
// 夜晚燈光：光暈 Sprite＋地面暖光
function twGlow(){const cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,31);g.addColorStop(0,"rgba(255,230,170,1)");g.addColorStop(.35,"rgba(255,200,120,.45)");g.addColorStop(1,"rgba(255,180,90,0)");x.fillStyle=g;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(cv);
 const all=[...(TW.lamps||[]),...(TW.lights||[])];const mat=new THREE.SpriteMaterial({map:t,color:0xffffff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});TW.glowM=mat;
 for(const v of all){const s=new THREE.Sprite(mat);s.position.copy(v);s.scale.set(1.6,1.6,1);TW.g.add(s)}
 const gm=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});TW.poolM=gm;const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);
 for(const v of TW.lamps||[]){const m=new THREE.Mesh(pg,gm);m.position.set(v.x,o3G(v.x,v.z)+.06,v.z);m.scale.set(6,1,6);m.renderOrder=2;TW.g.add(m)}}
// ---------- 9) 每幀：夜燈、水、煙、碰撞 ----------
{const _w=w3Frame;w3Frame=function(tm){try{if(TW.ok&&window.W3&&W3.on&&S=="world"){const t=tm/1000,n=W3.U.uNight.value,M=TW.mats,vis=Math.hypot(OW.px-twC(),OW.py-twC())<170;TW.g.visible=vis;if(vis){
   M.glass.emissive.setRGB(n*.95,n*.62,n*.28);M.lamp.emissive.setRGB(.15+n*1.1,.1+n*.85,.05+n*.45);if(TW.glowM)TW.glowM.opacity=Math.min(1,n*1.4);if(TW.poolM)TW.poolM.opacity=n*.55;
   if(TW.wt){TW.wt.offset.x=t*.03;TW.wt.offset.y=Math.sin(t*.4)*.05}
   const sp=TW.sp;if(sp){const{pos,sd,p}=sp;for(let i=0;i<sp.n;i++){const k=i*3,lv=sd[i*4+3],ph=(t*(.55+sd[i*4+2]*.25)+sd[i*4])%1;if(lv==0){const a=sd[i*4+1],R=.15+ph*1.05,h=3.05+Math.sin(ph*Math.PI)*.45-ph*ph*1.25;pos[k]=p.x+Math.cos(a)*R;pos[k+1]=p.y+h;pos[k+2]=p.z+Math.sin(a)*R}
     else{const a=sd[i*4+1],R=1.1+ph*1.25,h=1.86+Math.sin(ph*Math.PI)*.22-ph*ph*1.35;pos[k]=p.x+Math.cos(a)*R;pos[k+1]=p.y+Math.max(.48,h);pos[k+2]=p.z+Math.sin(a)*R}}sp.P.geometry.attributes.position.needsUpdate=true}}}}catch(e){if(!TW.ferr){TW.ferr=String(e);console.error("town2 frame",e)}}return _w.apply(this,arguments)}}
// 擺設碰撞（圓形推出）
{const _u=owUpd;owUpd=function(){const r=_u.apply(this,arguments);try{if(TW.ok&&S=="world"&&!G.ow.m&&twIn(OW.px,OW.py))for(const q of TW.col){const dx=OW.px-q[0],dy=OW.py-q[1],d=Math.hypot(dx,dy),R=q[2]+.28;if(d<R&&d>1e-4){OW.px=q[0]+dx/d*R;OW.py=q[1]+dy/d*R}}}catch(e){}return r}}
// 鏡頭被房子擋住 → 拉近
{const _c=o3Cam;o3Cam=function(){_c.apply(this,arguments);try{if(!TW.ok||typeof SXR!="undefined"&&SXR.on||!twIn(OW.px,OW.py))return;const c=O3.cam,px=OW.px,pz=OW.py,py=o3G(px,pz)+1.2,dx=c.x-px,dy=c.y-py,dz=c.z-pz;let tm=1;
  for(const b of TW.box){let t0=0,t1=1;const ax=[[px,dx,b[0],b[2]],[pz,dz,b[1],b[3]],[py,dy,-1e9,b[4]]];let ok=1;for(const[o,d,lo,hi]of ax){if(Math.abs(d)<1e-6){if(o<lo||o>hi){ok=0;break}continue}let a=(lo-o)/d,bb=(hi-o)/d;if(a>bb){const q=a;a=bb;bb=q}t0=Math.max(t0,a);t1=Math.min(t1,bb);if(t0>t1){ok=0;break}}if(ok&&t0<tm)tm=t0}
  if(tm<1){const L=Math.hypot(dx,dy,dz)||1,k=Math.max(1.3/L,tm-.06);TW.ck=TW.ck==null?k:Math.min(TW.ck+.05,k)}else TW.ck=TW.ck==null?1:Math.min(1,TW.ck+.05);if(TW.ck<.999){c.x=px+dx*TW.ck;c.y=py+dy*TW.ck;c.z=pz+dz*TW.ck}}catch(e){}}}
// 民家入口（室內＝村落民家同款）
function twDoorNear(){if(!TW.ok||S!="world"||typeof inrOk!="function"||!inrOk())return null;for(const d of TW.doors){const k=d.b[0];if(k!="h"&&k!="hall")continue;if(Math.hypot(d.x-OW.px,d.y-OW.py)<1.5)return d}return null}
{const _a=actCur;actCur=function(){const d=twDoorNear();if(d){const i=TW_B.indexOf(d.b),hall=d.b[0]=="hall";return{isConnected:true,textContent:hall?"🚪 進入鎮公所":"🚪 進入星脈鎮的民家",style:{opacity:1},onclick:()=>inrEnter("house",0,{seed:9001+i*37,title:hall?"星脈鎮公所":"星脈鎮的民家",sub:"HOUSE",nm:"星脈鎮的居民",id:900+i})}}return _a.apply(this,arguments)}}

// ---------- 10) 城鎮石板花紋（廣場同心圓、街道人字錯縫） ----------
function twPave(m){if(!m||m.userData.twp||!m.userData.tg5||!TW.on)return;m.userData.twp=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey,c=twC(),R=TW.R;TW.uC={value:new THREE.Vector2(c,c)};
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);sh.uniforms.uTWC=TW.uC;const A="float wt=1.-smoothstep(";if(sh.fragmentShader.indexOf(A)<0||sh.fragmentShader.indexOf("uRoad")<0){console.warn("twPave anchor");return}
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform vec2 uTWC;").replace("#include <color_fragment>",`{vec2 tq=vWP.xz-uTWC;float inT=step(abs(tq.x),${(R+1.5).toFixed(1)})*step(abs(tq.y),${(R+1.5).toFixed(1)});
   vec4 rq2=texture2D(uRoad,vWP.xz/uRN);float pv=smoothstep(.3,.66,rq2.r)*inT;
   if(pv>0.){float d=length(tq);vec2 g,id;float band=0.;
    if(d<10.5){float a=atan(tq.y,tq.x),ring=floor(d/.42),circ=max(3.,floor(6.2832*(ring+.5)*.42/.5)),sa=(a/6.2832+.5)*circ+mod(ring,2.)*.5;g=vec2(fract(sa),fract(d/.42));id=vec2(floor(sa),ring);
     band=step(3.0,d)*step(d,3.42)+step(9.66,d);}
    else{bool ns=abs(tq.x)<abs(tq.y);vec2 u=ns?vec2(tq.x,tq.y):vec2(tq.y,tq.x);u*=vec2(1./.36,1./.64);u.y+=mod(floor(u.x),2.)*.5;g=fract(u);id=floor(u)+(ns?0.:50.);band=step(2.25,abs(ns?tq.x:tq.y))*step(abs(ns?tq.x:tq.y),2.65);}
    float e=min(min(g.x,1.-g.x),min(g.y,1.-g.y)),h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453),h2=fract(h*7.13);
    vec3 sc=mix(vec3(.21,.195,.17),vec3(.32,.29,.25),h);sc=mix(sc,vec3(.22,.235,.24),step(.8,h2)*.7);sc=mix(sc,vec3(.36,.3,.24),step(.9,fract(h*3.7))*.5);
    sc=mix(sc,sc*vec3(.62,.64,.68),band);sc*=.86+.18*w3n(vWP.xz*2.7);
    float jt=smoothstep(.025,.085,e);sc*=.5+.5*jt;sc*=.93+.07*smoothstep(.08,.3,e);
    sc=mix(sc,vec3(.1,.14,.07),(1.-jt)*.4*smoothstep(.62,.9,w3n(vWP.xz*.6+3.)));
    diffuseColor.rgb=mix(diffuseColor.rgb,sc,pv);}}
  #include <color_fragment>`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|twp";m.needsUpdate=true}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.tm&&!W3.tm.userData.twp)twPave(W3.tm)}catch(e){}return _w.apply(this,arguments)}}

// 訓練家 NPC 若落在新房子裡 → 移到最近空地
setInterval(()=>{try{if(!TW.on||typeof OW=="undefined"||!OW.E||TW.efix==OW.E)return;TW.efix=OW.E;for(const e of OW.E){if(!twIn(e.x,e.y))continue;if(!OWB(owT(Math.floor(e.x),Math.floor(e.y))))continue;
 for(let r=1;r<9;r++){let ok=0;for(let a=0;a<16;a++){const x=e.x+Math.cos(a/16*6.283)*r,y=e.y+Math.sin(a/16*6.283)*r;if(!OWB(owT(Math.floor(x),Math.floor(y)))){e.x=x;e.y=y;ok=1;break}}if(ok)break}}}catch(e){}},2000);
// base 的進門邏輯一律把人往南推 1.1 格（假設門在南面）；門朝北的道館要改成往北推
{const _d=owDoor;owDoor=function(t){try{if(TW.ok&&typeof OW!="undefined"){const y0=OW.py-1.1;for(const d of TW.doors){if(d.oy!=-1)continue;if(Math.hypot(d.x-OW.px,d.y+.95-y0)<1.3){OW.py=y0-1.1;if(G.ow){G.ow.x=OW.px;G.ow.y=OW.py}break}}}}catch(e){}return _d.apply(this,arguments)}}
// 鎮上多幾位路人（大街與廣場）
{const _p=psbInit;psbInit=function(){const had=!!PSB.L;_p.apply(this,arguments);try{if(!had&&PSB.L&&TW.on){const c=twC(),L=PSB.L;for(const[x,y,a]of[[1,-16,0],[-1,17,3],[16,1,1.6],[-17,-1,4.7],[6,-6,2],[-5,8,5]]){const X=c+x+.5,Y=c+y+.5;L.push({x:X,y:Y,hx:X,hy:Y,id:L.length,yaw:a,st:"idle",t:1+L.length%3,ok:L[0]?L[0].ok:(()=>true)})}}}catch(e){}}}
// 煙囪的煙
function twSmoke(){if(TW.smk||!TW.g||!TW.smoke)return;const cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d"),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,"rgba(235,235,235,.9)");g.addColorStop(.6,"rgba(220,220,225,.35)");g.addColorStop(1,"rgba(210,210,215,0)");x.fillStyle=g;x.fillRect(0,0,64,64);const T=new THREE.CanvasTexture(cv);
 TW.smk=[];TW.smoke.forEach(()=>{});const g0=TW.g;for(let bi=0;bi<TW.smoke.length;bi++){const s=TW.smoke[bi];for(let i=0;i<6;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:T,transparent:true,depthWrite:false,opacity:0}));g0.add(sp);TW.smk.push({sp,p:s,ph:i/6,k:bi})}}}
{const _w=w3Frame;w3Frame=function(tm){try{if(TW.ok&&TW.smoke&&TW.smoke.length&&!TW.smkW){TW.smkW=1;twSmokeW()}if(TW.smk&&TW.g&&TW.g.visible){const t=tm/1000,wx=Math.sin(t*.05)*.6+.8;for(const q of TW.smk){const u=(t*.12+q.ph+q.k*.37)%1,p=q.p;q.sp.position.set(p.x+u*u*1.6*wx,p.y+u*3.2,p.z+u*u*.5);const sc=.35+u*1.5;q.sp.scale.set(sc,sc,1);q.sp.material.opacity=Math.sin(u*Math.PI)*.45}}}catch(e){}return _w.apply(this,arguments)}}

function twSmokeW(){twSmoke()}
// ---------- 11) 城門外跨河石拱橋 ----------
function twBridges(){if(TW.brs)return TW.brs;if(typeof O3=="undefined"||!O3.hv||!OW.T)return[];const c=twC(),N=OWN,R=TW.R,L=[];const isW=(x,y)=>{const t=OW.T[(y|0)*N+(x|0)];return t==3||t==4};
 for(const[gx,gy]of[[0,-1],[0,1],[-1,0],[1,0]]){let sw=-1,se=-1;for(let s=R+1;s<R+48;s++){const x=c+gx*s+.5,y=c+gy*s+.5;const w=isW(x,y)||isW(x+gy,y+gx)||isW(x-gy,y-gx);if(sw<0){if(w)sw=s}else if(!w){let ok=1;for(let q=1;q<=2;q++)if(isW(c+gx*(s+q)+.5,c+gy*(s+q)+.5))ok=0;if(ok){se=s;break}}}
  if(sw<0||se<0||se-sw>30)continue;const s0=Math.max(R+.5,sw-3),s1=se+2.5,a=[c+gx*s0+.5,c+gy*s0+.5],b=[c+gx*s1+.5,c+gy*s1+.5];if(gx==0){a[0]=b[0]=c+.5}else{a[1]=b[1]=c+.5}
  const ha=o3G(a[0],a[1]),hb=o3G(b[0],b[1]),wl=(typeof O3WL!="undefined"?O3WL:0);const arch=Math.max(.6,Math.min(2.2,(se-sw)*.08)),mn=wl+1.6;L.push({a,b,ha:Math.max(ha,mn),hb:Math.max(hb,mn),arch:arch+Math.max(0,mn-Math.min(ha,hb))*.3,w:1.75,g:[gx,gy],x0:Math.min(a[0],b[0])-2,x1:Math.max(a[0],b[0])+2,y0:Math.min(a[1],b[1])-2,y1:Math.max(a[1],b[1])+2})}
 return TW.brs=L}
function twDeck(x,y){const L=TW.brs;if(!L)return null;for(const B of L){if(x<B.x0||x>B.x1||y<B.y0||y>B.y1)continue;const dx=B.b[0]-B.a[0],dy=B.b[1]-B.a[1],l2=dx*dx+dy*dy||1,t=((x-B.a[0])*dx+(y-B.a[1])*dy)/l2;if(t<0||t>1)continue;
  const px=B.a[0]+dx*t,py=B.a[1]+dy*t;if(Math.hypot(x-px,y-py)>B.w)continue;return B.ha+(B.hb-B.ha)*t+Math.sin(t*Math.PI)*B.arch}return null}
{const _g=o3G;o3G=function(x,y){const g=_g(x,y);if(TW.brs&&TW.brs.length){const d=twDeck(x,y);if(d!=null&&(typeof TW.pg!="number"||d-TW.pg<1.6||g>d-.3))return Math.max(d,g)}return g}}
{const _f=exFree;exFree=function(t,tx,ty){if((t==3||t==4)&&TW.brs&&twDeck(tx+.5,ty+.5)!=null)return true;return _f.apply(this,arguments)}}
if(typeof wxDeep=="function"){const _d=wxDeep;wxDeep=function(x,y){if(TW.brs&&twDeck(x,y)!=null)return false;return _d.apply(this,arguments)}}
function twBridge3D(){const L=twBridges();if(!L.length)return;const st=[.72,.7,.66];
 for(const B of L){const dx=B.b[0]-B.a[0],dy=B.b[1]-B.a[1],len=Math.hypot(dx,dy),yaw=Math.atan2(dx,dy),n=Math.max(8,Math.round(len/1.2)),seg=len/n;
  const dk=t=>B.ha+(B.hb-B.ha)*t+Math.sin(t*Math.PI)*B.arch;const wl=(typeof O3WL!="undefined"?O3WL:0);
  for(let i=0;i<n;i++){const t0=i/n,t1=(i+1)/n,tm=(t0+t1)/2,y0=dk(t0),y1=dk(t1),ym=(y0+y1)/2,x=B.a[0]+dx*tm,z=B.a[1]+dy*tm,pit=Math.atan2(y1-y0,seg);
   const M=twM(x,ym,z,-pit,yaw,0);twBox("stone",B.w*2+.2,.34,seg+.04,0,-.17,0,[.78,.76,.72],M);
   // 橋身（拱腹：中間薄、兩端厚到地面）
   const gb=Math.min(o3G(x+B.g[1]*0,z)-.4,ym-.5),under=Math.max(.5,(ym-wl+.6)*(1-Math.sin(tm*Math.PI)*.82));const by=ym-.34-under/2;twBox("stone",B.w*2-.1,under,seg+.04,0,-.34-under/2,0,st,M);
   for(const s of[-1,1]){twBox("stone",.3,.75,seg+.04,s*(B.w+.02),.37,0,[.8,.78,.74],M);twBox("stone",.4,.1,seg+.06,s*(B.w+.02),.79,0,[.88,.86,.82],M)}}
  // 兩端石柱＋燈
  for(const[t,ya]of[[0,0],[1,Math.PI]]){const x=B.a[0]+dx*t,z=B.a[1]+dy*t,y=dk(t);for(const s of[-1,1]){const M=twM(x,y,z,0,yaw,0);twBox("stone",.55,1.3,.55,s*(B.w+.05),.65,0,[.82,.8,.76],M);twBox("stone",.7,.14,.7,s*(B.w+.05),1.34,0,[.9,.88,.84],M);
   const lm=M.clone().multiply(twM(s*(B.w+.05),1.62,0));twBox("lamp",.24,.34,.24,0,0,0,null,lm);twBox("metal",.32,.06,.32,0,.2,0,[.15,.15,.17],lm);TW.lights.push(new THREE.Vector3(0,0,0).applyMatrix4(lm));TW.col.push([x+Math.cos(yaw)*s*(B.w+.05),z-Math.sin(yaw)*s*(B.w+.05),.4])}}}}
// 劇情演員不站進噴水池／擺設裡（演員位置由劇本座標決定，不經過圖塊碰撞）
function twPushAct(){if(typeof SXR=="undefined"||!SXR.act)return;const L=[];if(TW.ok)L.push(...TW.col);if(typeof VG!="undefined"&&VG.ok)L.push(...VG.col);if(!L.length)return;
 for(const k in SXR.act){const A=SXR.act[k];if(!A||A.x==null||A.fly||A.bb)continue;const r0=(A.h&&A.h>2.5)?.8:.32;for(const q of L){const dx=A.x-q[0],dy=A.y-q[1];if(Math.abs(dx)>4||Math.abs(dy)>4)continue;const d=Math.hypot(dx,dy),R=q[2]+r0;if(d<R){const ux=d>1e-3?dx/d:1,uy=d>1e-3?dy/d:0;A.x=q[0]+ux*R;A.y=q[1]+uy*R;if(A.g&&A.g.position){A.g.position.x=A.x;A.g.position.z=A.y}}}}}
{const _w=w3Frame;w3Frame=function(){try{if(typeof SXR!="undefined"&&SXR.on)twPushAct()}catch(e){}return _w.apply(this,arguments)}}
// ---------- 劇情鏡頭透視：鏡頭到焦點之間的城鎮／村落／地標建材以抖動鏤空淡出 ----------
const TWX={C:{value:null},T:{value:null},R:{value:0}};
function twXray(m){if(!m||m.userData.twx)return;m.userData.twx=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.apply(this,arguments);sh.uniforms.uXC=TWX.C;sh.uniforms.uXT=TWX.T;sh.uniforms.uXR=TWX.R;
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vXW;").replace("#include <project_vertex>","#include <project_vertex>\n{vec4 xw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nxw=instanceMatrix*xw;\n#endif\nvXW=(modelMatrix*xw).xyz;}");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vXW;uniform vec3 uXC;uniform vec3 uXT;uniform float uXR;").replace("void main() {",`void main() {
  if(uXR>0.){vec3 ab=uXT-uXC;float L=max(length(ab),.01);vec3 ap=vXW-uXC;float h=dot(ap,ab)/(L*L);
   if(h>0.&&h<1.-1.4/max(L,1.5)){float d=length(ap-ab*h);float r=uXR*(.55+.45*min(1.,h*L/2.));float a=smoothstep(r,r*.55,d)*smoothstep(0.,.08,h);
    vec2 g=floor(mod(gl_FragCoord.xy,4.));float bay=(mod(g.x+g.y*2.,4.)*4.+mod(g.y*3.+g.x,4.))/16.;if(bay<a*.96)discard;}}`)};
 m.customProgramCacheKey=function(){return(ok?ok.call(this):"")+"|twx"};m.needsUpdate=true}
{const _c=o3Cam;o3Cam=function(){_c.apply(this,arguments);try{if(!TW.mats)return;if(!TWX.C.value){TWX.C.value=new THREE.Vector3();TWX.T.value=new THREE.Vector3()}for(const k in TW.mats)twXray(TW.mats[k]);
 const on=typeof SXR!="undefined"&&SXR.on&&SXR.cc&&O3.cam;if(on){TWX.C.value.set(O3.cam.x,O3.cam.y,O3.cam.z);TWX.T.value.copy(SXR.cc.t);TWX.R.value=1.5}else if(S=="world"&&O3.cam&&window.W3&&W3.on){TWX.C.value.set(O3.cam.x,O3.cam.y,O3.cam.z);TWX.T.value.set(OW.px,o3G(OW.px,OW.py)+1.1,OW.py);TWX.R.value=.85}else TWX.R.value=0}catch(e){}}}// v307：平常遊玩時鏡頭與主角之間的路燈、攤位、牆角也網點淡出
