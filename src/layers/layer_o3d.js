// ======== v95：3D 開放世界（阿爾宙斯式）========
// 保留 2D 世界的全部邏輯（NPC／騎乘／能量／洞窟／商店…），只替換繪圖與操作。
var O3=window.O3={yaw:.55,pit:.5,dist:9.5,fx:0,fy:1,tg:null,bt:"b",sneak:0,out:0,ball:null,toast:null,t:0,hv:null,cp:{x:0,y:0,on:0},pt:[],jy:0,dash:null,lt:0,msg:0};
var O3OC=OWC.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
var O3X=0,O3Y=0,O3WL=-.42,O3R=((navigator.hardwareConcurrency||8)<=4?13:16),O3F=300,O3W=352,O3SUN=(()=>{const a=[-.45,.8,-.4],l=Math.hypot(...a);return a.map(v=>v/l)})();
const o3cl=(v,a,b)=>v<a?a:v>b?b:v;
// ---------- 地形高度 ----------
function o3Init(){if(O3.hv)return;const N=OWN,V=N+1,tb=new Float32Array(N*N),hv=new Float32Array(V*V),wat=new Uint8Array(V*V),c=N/2;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const t=OW.T[y*N+x],n=owv(x,y,31,10)-.5,n2=owv(x,y,32,3.4)-.5,big=owv(x,y,33,30)-.5;let h=.1+big*1.7+n*.5+n2*.15;
    if(t==3)h=-.65;else if(t==4)h=-.36;else if(t==20||t==21)h=-.02;else if(t==7)h=2.5+n*3.2+Math.abs(n2)*1.6;else if(t==17)h=.4+n*1.5+big*1.4;else if(t==6)h=.3+n*1.1+big*1.2;else if(t==8)h=.1+n2*.5;else if(t==5)h=.05+big*.3;
    else if(t>=11&&t<=16||t==19)h=.05;
    const dd=Math.max(Math.abs(x-c)-10,Math.abs(y-c)-9);if(dd<5&&t!=3&&t!=4)h=.05+(h-.05)*o3cl(dd/5,0,1);
    tb[y*N+x]=h}
  const g=(x,y)=>tb[o3cl(y,0,N-1)*N+o3cl(x,0,N-1)];
  for(let j=0;j<V;j++)for(let i=0;i<V;i++){const a=OW.T[o3cl(j-1,0,N-1)*N+o3cl(i-1,0,N-1)],b=OW.T[o3cl(j-1,0,N-1)*N+o3cl(i,0,N-1)],d=OW.T[o3cl(j,0,N-1)*N+o3cl(i-1,0,N-1)],e=OW.T[o3cl(j,0,N-1)*N+o3cl(i,0,N-1)];
    const w=(a==3||a==4)&&(b==3||b==4)&&(d==3||d==4)&&(e==3||e==4);wat[j*V+i]=w?1:0;hv[j*V+i]=(g(i-1,j-1)+g(i,j-1)+g(i-1,j)+g(i,j))/4}
  const h2=new Float32Array(hv);for(let j=1;j<V-1;j++)for(let i=1;i<V-1;i++){if(wat[j*V+i])continue;let s=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s+=hv[(j+b)*V+i+a];h2[j*V+i]=hv[j*V+i]*.4+s/9*.6}
  O3.hv=h2;O3.wat=wat;O3.V=V}
function o3VH(i,j){const V=O3.V;i=o3cl(i,0,V-1);j=o3cl(j,0,V-1);return O3.hv[j*V+i]}
function o3H(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,h=o3VH(i,j)*(1-a)*(1-b)+o3VH(i+1,j)*a*(1-b)+o3VH(i,j+1)*(1-a)*b+o3VH(i+1,j+1)*a*b;return h}
function o3G(x,y){return Math.max(o3H(x,y),O3WL)}
// ---------- 相機／投影 ----------
function o3Cam(){const px=OW.px,py=OW.py,gy=o3G(px,py)+((G.ow.m==2)?1.6+(O3.alt||0):0)+(O3.gl||0)+.95,cp=Math.cos(O3.pit),sp=Math.sin(O3.pit),d=O3.dist;
  let cx=px+Math.sin(O3.yaw)*cp*d,cz=py+Math.cos(O3.yaw)*cp*d,cy=gy+sp*d;cy=Math.max(cy,o3G(cx,cz)+.7);
  let fx=px-cx,fy=gy-cy,fz=py-cz;const l=Math.hypot(fx,fy,fz);fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx;const rl=Math.hypot(rx,rz);rx/=rl;rz/=rl;
  O3.cam={x:cx,y:cy,z:cz,fx,fy,fz,rx,rz,ux:-rz*fy,uy:rz*fx-rx*fz,uz:rx*fy}}
function o3P(x,y,z,o){const c=O3.cam,dx=x-c.x,dy=y-c.y,dz=z-c.z,zz=dx*c.fx+dy*c.fy+dz*c.fz;if(zz<.35){o.z=-1;return o}const xx=dx*c.rx+dz*c.rz,yy=dx*c.ux+dy*c.uy+dz*c.uz,k=O3F/zz;o.x=O3W/2+xx*k;o.y=O3W*.56-yy*k;o.z=zz;o.k=k;return o}
// ---------- 顏色 ----------
function o3Fd(z){return o3cl((z-O3.fs)/(O3.fe-O3.fs),0,1)}
function o3Mix(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function o3Rgb(a,s){return"rgb("+Math.max(0,Math.min(255,a[0]*s|0))+","+Math.max(0,Math.min(255,a[1]*s|0))+","+Math.max(0,Math.min(255,a[2]*s|0))+")"}
function o3Sky(){const dk=OW.dk||0,n=o3cl(dk/.55,0,1),top=o3Mix([72,150,235],[6,10,30],n),hor=o3Mix([200,228,250],[28,40,84],n);return{top,hor,fog:o3Mix([186,214,236],[22,32,70],n)}}
// ---------- 野外互動 ----------
function o3Wild(){return(OW.W||[])}
function o3Near(maxd,front){let b=null,bd=maxd;for(const w of o3Wild()){const d=Math.hypot(w.x-OW.px,w.y-OW.py);if(d<bd){bd=d;b=w}}return b}
function o3Toast(t){O3.toast={t,u:performance.now()}}
function o3Ball(k){return k=="b"?["#e8433c","精靈球"]:k=="g"?["#3a7bd5","超級球"]:k=="u"?["#f2c230","高級球"]:["#a060e0","大師球"]}
function o3Cyc(){const o=["b","g","u","m"];let i=o.indexOf(O3.bt);for(let n=0;n<4;n++){i=(i+1)%4;if((G.balls[o[i]]||0)>0)break}O3.bt=o[i];o3Toast(o3Ball(O3.bt)[1]+" ×"+(G.balls[O3.bt]||0))}
function o3Throw(){if(!G.team.length||O3.ball)return;if((G.balls[O3.bt]||0)<1){o3Cyc();if((G.balls[O3.bt]||0)<1){o3Toast("沒有精靈球了！");return}}
  const w=O3.tg,o={};let x=176,y=170;if(w&&OW.W.includes(w)){o3P(w.x,o3G(w.x,w.y)+.5,w.y,o);if(o.z>0){x=o.x;y=o.y}}O3.aim={x,y,id:null}}
function o3Roll(w,k){const f=w.f,id=f.id,cr=id==808?.6:LG.includes(id)?.03:EV[id]?.55:EV[id-1]&&!EV[id]?.25:.4,mult={b:1,g:1.6,u:2.2}[k]||1,unaware=!w.al;
  const p=k=="m"?1:Math.min(.95,cr*mult*(1.15+(unaware&&O3.sneak?.5:unaware?.2:0))*(1.2-.5*(f.hp/mh(f)))*(w.al?.8:1));return Math.random()<p}
function o3Dir(sx,sy){const c=O3.cam,xx=(sx-O3W/2)/O3F,yy=(O3W*.56-sy)/O3F;let dx=c.fx+xx*c.rx+yy*c.ux,dy=c.fy+yy*c.uy,dz=c.fz+xx*c.rz+yy*c.uz;const l=Math.hypot(dx,dy,dz);return[dx/l,dy/l,dz/l]}
function o3Vel(sx,sy){const d=o3Dir(sx,sy),c=O3.cam,px=OW.px,py=OW.py,st=[px,o3G(px,py)+1.3+(G.ow.m==2?1.6+(O3.alt||0):0),py];let tp=null,bt=1.6;
  for(const w of OW.W){const wx=w.x-c.x,wy=o3G(w.x,w.y)+.6-c.y,wz=w.y-c.z,t=wx*d[0]+wy*d[1]+wz*d[2];if(t<1||t>O3.dist+16)continue;const dx=wx-d[0]*t,dy=wy-d[1]*t,dz=wz-d[2]*t,m=Math.hypot(dx,dy,dz);if(m<bt){bt=m;tp=[w.x,o3G(w.x,w.y)+.6,w.y]}}
  if(!tp)tp=[c.x+d[0]*16,c.y+d[1]*16,c.z+d[2]*16];
  let vx=tp[0]-st[0],vy=tp[1]-st[1],vz=tp[2]-st[2];const L=Math.hypot(vx,vy,vz)||1,sp=20,T=L/sp;return{st,v:[vx/L*sp,vy/L*sp+.5*5*T,vz/L*sp]}}
function o3Launch(sx,sy){const a=O3.aim;O3.aim=null;if(!a||O3.ball)return;if((G.balls[O3.bt]||0)<1)return;const V=o3Vel(sx,sy);G.balls[O3.bt]--;
  O3.ball={w:null,k:O3.bt,t:0,st:0,pos:V.st.slice(),v:V.v,sh:0}}

function o3BallEnd(b){const w=b.w,f=w.f,i=OW.W.indexOf(w);
  if(b.ok){const id=f.id,m=newMon(id,f.dl||f.L,f.s);if(f.iv)m.iv=f.iv.slice();m.hp=mh(m);const t=G.team.length<cap();if(t)G.team.push(m.u);cnt("cap");try{mgCap(id)}catch(e){}G.ls=0;owXp(30);G.dex[id]=G.dex[id]||1;
    if(i>=0)OW.W.splice(i,1);owMsg(`🎉 捕捉成功！<b>${N[id-1]}</b> Lv${m.L}（${t?"加入隊伍":"送到寄放區"}）`);O3.tg=null;for(let k=0;k<26;k++)o3Pt(w.x,o3G(w.x,w.y)+.4,w.y,"#ffe27a",3)}
  else{owMsg(`${N[f.id-1]} 掙脫了精靈球！`);w.al=1;w.t=1200;for(let k=0;k<10;k++)o3Pt(w.x,o3G(w.x,w.y)+.6,w.y,"#fff",2)}
  O3.ball=null}
function o3Battle(w){const i=OW.W.indexOf(w);if(i<0)return;stm();OW.W.splice(i,1);if(G.sta<1){owMsg("⚡體力不足，野生寶可夢不想理你（每10分鐘恢復1點）");OW.cd=5;return}STX={ow:1};start("wild",[w.f],"");if(B&&AR[w.a][2])B.hid=1}
function o3Fight(){const w=O3.tg;if(!w||!OW.W.includes(w)){o3Toast("先點選野生寶可夢");return}if(O3.dash)return;
  if(O3.out&&!(G.ow.m>0)){O3.dash={w,t:0};for(let k=0;k<12;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+.5,O3.cp.y,"#fff",2)}else o3Battle(w)}
function o3Out(){if(!G.team.length)return;const m=G.mons[G.team.find(u=>G.mons[u].hp>0)||G.team[0]];O3.out=O3.out?0:1;if(O3.out){O3.cp.x=OW.px+Math.sin(O3.yaw)*-.8;O3.cp.y=OW.py+1;O3.cp.on=1;for(let k=0;k<24;k++)o3Pt(OW.px+.8,o3G(OW.px,OW.py)+.6,OW.py,"#ff6a6a",3);owMsg(`🐾 派出了 <b>${nm?nm(m):N[m.id-1]}</b>！`)}else owMsg("🐾 收回了寶可夢")}
function o3Sneak(){O3.sneak=O3.sneak?0:1;o3Toast(O3.sneak?"🧎 潛行中（不易被發現，更容易捕捉）":"🚶 站起來了")}
function o3Pt(x,y,z,c,s){if(O3.pt.length>420)return;O3.pt.push({x,y,z,vx:(Math.random()-.5)*3,vy:Math.random()*3+1,vz:(Math.random()-.5)*3,l:0,m:.7+Math.random()*.5,c,s:s||2})}
// ---------- 輸入 ----------
function o3Ground(x,y){const c=O3.cam;return 0}
function o3Pos(e){const cv=OW.cv,r=cv.getBoundingClientRect(),k=(O3W+2*O3X)/r.width;let y=(e.clientY-r.top)*k;if(O3Y>0){y=y<O3S?y:y>O3S+2*O3Y?y-2*O3Y:y-O3Y}return[(e.clientX-r.left)*k-O3X,y]}
var O3BT=[{k:"throw",x:312,y:300,r:27,l:"🎯",f:o3Throw},{k:"cyc",x:312,y:254,r:15,l:"",f:o3Cyc},{k:"fight",x:262,y:318,r:21,l:"⚔️",f:()=>o3Fight()},{k:"out",x:266,y:268,r:19,l:"🐾",f:()=>o3Out()},{k:"sn",x:220,y:326,r:16,l:"🧎",f:o3Sneak},{k:"ride",x:312,y:208,r:19,l:"🏇",f:()=>{if(O3.fb){o3Toast("連結對戰中無法騎乘");return}owRide()}}];
function o3Setup(){const cv=OW.cv;if(!cv)return;O3.joy=null;OW.j=OW.js=null;
  cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const[x,y]=o3Pos(e);e.preventDefault();if(o3PlDn(x,y,e))return;if(O3.aim&&O3.aim.id==null&&e.pointerType=="mouse"&&!O3BT.some(b=>Math.hypot(x-b.x,y-b.y)<b.r+4)){o3Launch(x,y);return}
    if(o3FbTap(x,y))return;for(const b of O3BT)if(Math.hypot(x-b.x,y-b.y)<b.r+4){b.dn=1;b.f();if(b.k=="throw"&&O3.aim){O3.aim.id=e.pointerId;O3.aim.lx=x;O3.aim.ly=y}O3.bid=e.pointerId;return}
    if(x<O3W*.5){O3.js={ox:x,oy:y,x,y,id:e.pointerId};O3.joy={x:0,y:0}}else O3.cm={x,y,x0:x,y0:y,id:e.pointerId,t:performance.now()}};
  cv.onpointermove=e=>{const[x,y]=o3Pos(e);if(o3PlMv(x,y,e))return;const A=O3.aim;if(A&&A.id==null&&e.pointerType=="mouse"){A.x=x;A.y=y;return}if(A&&A.id==e.pointerId){A.x=o3cl(A.x+(x-A.lx)*1.6,10,342);A.y=o3cl(A.y+(y-A.ly)*1.6,10,342);A.lx=x;A.ly=y;return}const j=O3.js;if(j&&e.pointerId==j.id){let dx=x-j.ox,dy=y-j.oy;const m=Math.hypot(dx,dy)||1,R=44;if(m>R){j.ox+=dx/m*(m-R);j.oy+=dy/m*(m-R);dx=dx/m*R;dy=dy/m*R}j.x=j.ox+dx;j.y=j.oy+dy;const q=Math.min(1,Math.hypot(dx,dy)/R);O3.joy=q<.15?{x:0,y:0}:{x:dx/R,y:dy/R}}
    const c=O3.cm;if(c&&e.pointerId==c.id){O3.yaw-=(x-c.x)*.012;O3.pit=o3cl(O3.pit+(y-c.y)*.006,.15,1.15);c.x=x;c.y=y}};
  const up=e=>{if(o3PlUp(e))return;const A=O3.aim;if(A&&A.id==null&&e.pointerType=="mouse"){A.x=x;A.y=y;return}if(A&&A.id==e.pointerId){o3Launch(A.x,A.y);return}const j=O3.js;if(j&&e.pointerId==j.id){O3.js=null;O3.joy=null}const c=O3.cm;if(c&&e.pointerId==c.id){if(Math.hypot(c.x-c.x0,c.y-c.y0)<7&&performance.now()-c.t<400)o3Tap(c.x,c.y);O3.cm=null}};
  cv.onpointerup=cv.onpointercancel=up;
  cv.onwheel=e=>{O3.dist=o3cl(O3.dist+e.deltaY*.01,5,18);e.preventDefault()};
  if(!O3.kb){O3.kb=1;O3.K={};const KM={w:1,a:1,s:1,d:1,W:1,A:1,S:1,D:1,ArrowUp:1,ArrowDown:1,ArrowLeft:1,ArrowRight:1};
    addEventListener("keydown",e=>{if(S!="world")return;const k=e.key;if(KM[k]){O3.K[k.toLowerCase()]=1;e.preventDefault();return}
      if(k=="q")O3.yaw+=.25;else if(k=="e")O3.yaw-=.25;else if(k==" "||k=="Enter"){if(O3.aim)o3Launch(O3.aim.x,O3.aim.y);else o3Throw();e.preventDefault()}else if(k=="ArrowDown"&&0){}else if(k=="f"||k=="F")o3Fight();else if(k=="g"||k=="G")o3Out();else if(k=="v"||k=="V")o3Sneak();else if(k=="r"||k=="R")owRide();else if(k=="b"||k=="B")o3Cyc();else if(k=="t"||k=="T")o3Tab();else if(k>="1"&&k<="4"&&O3.fb)fbUse(+k-1)});
    addEventListener("keyup",e=>{O3.K[e.key.toLowerCase()]=0})}}
function o3Tap(x,y){let b=null,bd=34;const o={};for(const w of OW.W){o3P(w.x,o3G(w.x,w.y)+.6,w.y,o);if(o.z<0)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;b=w}}if(b){O3.tg=b;o3Toast("鎖定："+N[b.f.id-1]+" Lv"+b.f.L)}}
function o3Tab(){const L=OW.W.filter(w=>Math.hypot(w.x-OW.px,w.y-OW.py)<14).sort((a,b)=>Math.hypot(a.x-OW.px,a.y-OW.py)-Math.hypot(b.x-OW.px,b.y-OW.py));if(!L.length)return;O3.tg=L[(L.indexOf(O3.tg)+1)%L.length]}
// 每幀：把螢幕搖桿轉成「相對鏡頭」的世界方向，並處理野生寶可夢的警戒
function o3Pre(dt){if(S!="world"||!O3.hv)return;const s=dt/1000;let jx=0,jy=0;
  if(O3.joy){jx=O3.joy.x;jy=O3.joy.y}else{const K=O3.K||{};jx=((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0);jy=((K.s||K.arrowdown)?1:0)-((K.w||K.arrowup)?1:0);const m=Math.hypot(jx,jy);if(m>1){jx/=m;jy/=m}}
  const sy=Math.sin(O3.yaw),cy=Math.cos(O3.yaw);let mx=cy*jx+sy*jy,my=-sy*jx+cy*jy;const m=Math.hypot(mx,my),k=O3.sneak?.45:1;
  if(m>.08){OW.j={x:mx*k,y:my*k};O3.fx=mx/m;O3.fy=my/m}else OW.j=null;OW.js=null;
  // 野生寶可夢：靠近就警戒並追擊（潛行時距離縮短）
  const rad=O3.sneak?1.7:3.4;for(const w of OW.W){const d=Math.hypot(w.x-OW.px,w.y-OW.py);const lg=LG.includes(w.f.id);
    if(!w.al&&!(w.cool>0)&&d<rad&&G.ow.m!=2&&Math.random()<dt*.0012*(lg?.6:1)){w.al=1;w.f.al=1}
    if(w.al&&G.ow.m!=2){const sp=lg?2.3:1.8,dx=OW.px-w.x,dy=OW.py-w.y,L=Math.hypot(dx,dy)||1;w.vx=dx/L*sp;w.vy=dy/L*sp;w.t=900;if(d>8)w.al=0}
    else if(w.al&&G.ow.m==2){w.al=0}}
  if(O3.tg&&(!OW.W.includes(O3.tg)||Math.hypot(O3.tg.x-OW.px,O3.tg.y-OW.py)>16))O3.tg=null;
  if(!O3.tg){const n=o3Near(9);if(n)O3.tg=n}}
{const _u=owUpd;owUpd=function(dt){try{o3Pre(dt)}catch(e){console.error(e)}return _u.apply(this,arguments)}}
{const _i=owInit;owInit=function(){G.ow=G.ow||{};if(!G.ow.w3){G.ow.w3=1;if(G.ow.v==3){G.ow.x=G.ow.y=OWN/2+.5;G.ow.d=[];G.ow.dn={}}}O3.hv=null;_i.apply(this,arguments);try{o3Init();o3Setup()}catch(e){console.error(e)}}}
{const _m=owMsg;owMsg=function(t){_m.apply(this,arguments);try{O3.toast={t:String(t).replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,70),u:performance.now()}}catch(e){}}}
// ---------- 繪製 ----------
function o3Face(fx,fy){const sy=Math.sin(O3.yaw),cy=Math.cos(O3.yaw),a=fx*(-sy)+fy*(-cy),b=fx*cy+fy*(-sy);return a>.55?[1,0]:a<-.55?[0,0]:[2,b<0]}
function o3Sprite(c,spr,x,y,z,h,flip,al){const o={};o3P(x,y,z,o);if(o.z<0)return;const w=h*.76,k=o.k;c.imageSmoothingEnabled=false;c.globalAlpha=al==null?1:al;
  if(flip){c.save();c.translate(o.x,0);c.scale(-1,1);c.drawImage(spr,-w*k/2,o.y-h*k,w*k,h*k);c.restore()}else c.drawImage(spr,o.x-w*k/2,o.y-h*k,w*k,h*k);c.globalAlpha=1}
function o3Shadow(c,x,z,r,a){const o={};o3P(x,o3G(x,z)+.02,z,o);if(o.z<0)return;c.fillStyle="rgba(0,0,0,"+(a||.3)+")";c.beginPath();c.ellipse(o.x,o.y,r*o.k,r*o.k*.38,0,0,6.283);c.fill()}
function o3CloudLayer(c,x,y,w,h,t,night,seed){
  const drift=Math.sin(t*.055+seed*2.7)*w*.035,breath=1+Math.sin(t*.22+seed)*.018;
  x+=drift;w*=breath;
  c.save();
  // soft atmospheric shadow beneath the cloud
  let g=c.createRadialGradient(x,y+h*.42,2,x,y+h*.42,w*.72);
  g.addColorStop(0,`rgba(35,55,88,${.12*(1-night*.45)})`);g.addColorStop(1,'rgba(35,55,88,0)');
  c.fillStyle=g;c.beginPath();c.ellipse(x,y+h*.42,w*.78,h*.5,0,0,6.283);c.fill();
  const lobes=[[-.48,.08,.34,.46],[-.22,-.12,.34,.65],[.08,-.2,.42,.78],[.38,-.04,.34,.58],[.58,.12,.25,.4]];
  for(let i=0;i<lobes.length;i++){
    const [dx,dy,rx,ry]=lobes[i],cx=x+dx*w,cy=y+dy*h,rr=w*rx,hh=h*ry;
    const gg=c.createRadialGradient(cx-rr*.22,cy-hh*.32,1,cx,cy,Math.max(rr,hh)*1.2);
    gg.addColorStop(0,`rgba(${night?190:255},${night?205:255},${night?238:255},${night?.18:.78})`);
    gg.addColorStop(.48,`rgba(${night?128:242},${night?151:248},${night?190:255},${night?.16:.66})`);
    gg.addColorStop(1,`rgba(${night?64:170},${night?82:198},${night?125:230},0)`);
    c.fillStyle=gg;c.beginPath();c.ellipse(cx,cy,rr,hh,0,0,6.283);c.fill();
  }
  // luminous upper rim, kept subtle so it does not look like outlined bubbles
  c.globalAlpha=night?.16:.24;c.strokeStyle=night?'#b8c9ff':'#ffffff';c.lineWidth=1.1;
  c.beginPath();c.ellipse(x-w*.12,y-h*.08,w*.47,h*.38,0,Math.PI*1.08,Math.PI*1.92);c.stroke();
  c.restore();
}
function o3Draw(tm){const c=OW.cx;if(!c||!O3.hv)return;const W=O3W,t=tm/1000,dt=Math.min(.05,t-(O3.lt||t));O3.lt=t;O3.t=t;OW.dk=Math.max(0,Math.sin(Date.now()/1000/300*6.2832)-.2)*.55;if(O3.fixdk!=null)OW.dk=O3.fixdk;
  const dk=OW.dk,night=o3cl(dk/.55,0,1),sky=o3Sky(),px=OW.px,py=OW.py;o3Cam();O3.fs=O3.dist+3.5;O3.fe=O3.dist+O3R*.95;const cam=O3.cam,hor=W*.56-O3F*Math.tan(O3.pit)*.98;
  const w3=window.W3&&W3.on;let g;
  // 天空（v179：真 3D 地形開啟時由 three.js 畫天空／地形／水面，這裡只清空）
  if(w3)c.clearRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y);else{
  g=c.createLinearGradient(0,0,0,Math.max(40,hor+30));g.addColorStop(0,o3Rgb(sky.top,1));g.addColorStop(1,o3Rgb(sky.hor,1));c.fillStyle=g;c.fillRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y);
  const sa=O3.yaw;if(night<.6){const sx=((-sa*160+W*.8)%(W*3)+W*3)%(W*3)-W;c.globalAlpha=.9*(1-night);g=c.createRadialGradient(sx,hor-50,0,sx,hor-50,90);g.addColorStop(0,"rgba(255,250,220,1)");g.addColorStop(.12,"rgba(255,240,170,.95)");g.addColorStop(.14,"rgba(255,235,160,.35)");g.addColorStop(1,"rgba(255,235,160,0)");c.fillStyle=g;c.fillRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y);c.globalAlpha=1}
  if(night>.2){c.fillStyle="#fff";for(let i=0;i<50;i++){const x=((owh(i,1,5)*W*3-sa*160)%(W*3)+W*3)%(W*3)-W*.5,y=owh(i,2,5)*Math.max(30,hor-20);c.globalAlpha=night*(.4+.5*Math.sin(t*2+i));c.fillRect(x,y,1.5,1.5)}c.globalAlpha=1}
  // layered volumetric clouds: near/far layers move at different speeds for parallax
  for(let layer=0;layer<2;layer++)for(let i=0;i<(layer?5:7);i++){
    const seed=i+layer*13,span=W*3,drift=t*(layer?2.2:5.2)-sa*(layer?105:165);
    const x=((owh(seed,3,6)*span+drift)%(span)+span)%(span)-W*.72;
    const y=owh(seed,4,6)*Math.max(24,hor*(layer?.48:.64))+8+layer*10;
    const w=(38+owh(seed,5,6)*(layer?65:100))*(layer?.72:1),h=w*(.17+owh(seed,6,6)*.045);
    c.globalAlpha=(layer?.34:.78)*(1-night*.72);o3CloudLayer(c,x,y,w,h,t,night,seed);
  }c.globalAlpha=1;
  // 遠山剪影
  for(let L=0;L<2;L++){c.fillStyle=o3Rgb(o3Mix(sky.hor,[70,100,150],.35+L*.25),1-night*.55);c.beginPath();c.moveTo(0,hor+4);for(let x=0;x<=W;x+=8){const a=(x-W/2)/O3F+sa*(1+L*.3),h=(Math.sin(a*3.1+L*2)+Math.sin(a*7.3+L)*.5+Math.sin(a*1.3)*.7+1.4)*(10+L*8);c.lineTo(x,hor+4-h)}c.lineTo(W,hor+20);c.lineTo(0,hor+20);c.fill()}
  g=c.createLinearGradient(0,hor-4,0,W);g.addColorStop(0,o3Rgb(sky.fog,1));g.addColorStop(.4,o3Rgb(sky.fog,.92));g.addColorStop(1,o3Rgb(sky.fog,.7));c.fillStyle=g;c.fillRect(0,hor+3,W,W-hor);}
  // 地形
  const R=O3R,ix=Math.floor(px),iy=Math.floor(py),n=2*R+2,VX=o3Draw.VX||(o3Draw.VX=new Float32Array(n*n)),VY=o3Draw.VY||(o3Draw.VY=new Float32Array(n*n)),VZ=o3Draw.VZ||(o3Draw.VZ=new Float32Array(n*n)),VH=o3Draw.VH||(o3Draw.VH=new Float32Array(n*n));
  const o={},x0=ix-R,y0=iy-R,wv=O3.V;
  if(!w3)for(let j=0;j<n;j++)for(let i=0;i<n;i++){const gx=x0+i,gy=y0+j;let h=o3VH(gx,gy),wvx=gx>=0&&gy>=0&&gx<wv&&gy<wv&&O3.wat[gy*wv+gx];if(wvx||h<O3WL)h=O3WL+Math.sin(t*1.7+gx*.9+gy*.6)*.035+Math.sin(t*2.3-gx*.5+gy*1.1)*.025;const k=j*n+i;VH[k]=h;o3P(gx,h,gy,o);VX[k]=o.x;VY[k]=o.y;VZ[k]=o.z}
  const Kq=[],Zq=[],Tq=[];const push=(z,k,a)=>{Zq.push(z);Tq.push(k);Kq.push(a)};
  const fogC=sky.fog,fe=R-1.5,SUN=O3SUN,nm=1-night*.62;
  if(!w3)for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,d=a+n,e=d+1;if(VZ[a]<0||VZ[b]<0||VZ[d]<0||VZ[e]<0)continue;const z=(VZ[a]+VZ[b]+VZ[d]+VZ[e])/4;if(z>O3.dist+R+6)continue;
    const mnx=Math.min(VX[a],VX[b],VX[d],VX[e]),mxx=Math.max(VX[a],VX[b],VX[d],VX[e]),mny=Math.min(VY[a],VY[b],VY[d],VY[e]);if(mxx<-10-O3X||mnx>W+10+O3X||mny>W+10+O3Y)continue;push(z,0,a|(i<<12)|(j<<20))}
  // 物件
  const tr=Math.floor(R*.92);for(let j=-tr;j<=tr;j++)for(let i=-tr;i<=tr;i++){const tx=ix+i,ty=iy+j;if(tx<0||ty<0||tx>=OWN||ty>=OWN)continue;if(i*i+j*j>tr*tr)continue;const tt=OW.T[ty*OWN+tx],h1=owh(tx,ty,41);let kind=0;
    if(tt==2)kind=1;else if((tt==0||tt==1)&&(h1<(tt==1?.42:.2)||h1>.975))kind=2;else if(tt>=11&&tt<=16&&tt%2==1||tt==19)kind=3;else if(tt==12||tt==14||tt==16)kind=4;else if(tt==18)kind=10;else if((tt==6||tt==8)&&h1<.16)kind=12;else if(tt==9&&h1<.3)kind=13;else if(tt==17&&h1<.12)kind=1;else if(tt==5&&h1<.05)kind=12;else if((tt==0||tt==1||tt==6||tt==8||tt==17||tt==5)&&h1>.5&&h1<.63&&window.o3BioId&&!kind)kind=15;else if(tt==7&&h1<.09)kind=12;else if(tt==10&&owTown(tx,ty)&&h1<.04)kind=2;
    if(!kind||w3&&(kind==1||kind==2||kind==12))continue;const wx=tx+.5+(kind==3||kind==4||kind==10?0:(owh(tx,ty,42)-.5)*.6),wy=ty+.5+(kind==3||kind==4||kind==10?0:(owh(tx,ty,43)-.5)*.6);o3P(wx,o3G(wx,wy),wy,o);if(o.z<0)continue;if(o.x<-60-O3X||o.x>W+60+O3X)continue;push(o.z-(kind==3?.45:.0),kind,tx|(ty<<10))}
  if(window.o3SitePush)o3SitePush(push,o,px,py);
  // 實體
  const E=OW.E;for(const e of E){if(owGone(e))continue;const dx=e.x-px,dy=e.y-py;if(dx*dx+dy*dy>R*R*.8)continue;o3P(e.x,o3G(e.x,e.y),e.y,o);if(o.z>0)push(o.z,e.it?9:5,e)}
  for(const w of OW.W){o3P(w.x,o3G(w.x,w.y),w.y,o);if(o.z>0)push(o.z,6,w)}
  o3P(px,o3G(px,py)+.7,py,o);O3.psx=o.x;O3.psy=o.y;const pz=o.z;O3.pz=pz;push(pz,7,0);
  if(O3.out&&!(G.ow.m>0)){o3P(O3.cp.x,o3G(O3.cp.x,O3.cp.y),O3.cp.y,o);if(o.z>0)push(o.z,8,0)}
  if(O3.ball){const b=O3.ball;const bp=b.pos;if(bp){o3P(bp[0],bp[1],bp[2],o);if(o.z>0)push(o.z,11,b)}}
  const idx=Zq.map((_,i)=>i).sort((a,b)=>Zq[b]-Zq[a]);
  for(const q of idx){const k=Tq[q],a=Kq[q];
    if(k==0){const ai=a&4095,i=(a>>12)&255,j=(a>>20)&255,b=ai+1,d=ai+n,e=d+1,gx=x0+i,gy=y0+j,tt=OW.T[o3cl(gy,0,OWN-1)*OWN+o3cl(gx,0,OWN-1)],z=Zq[q];let col=O3OC[tt]?O3OC[tt].slice():[90,160,80];
      const h00=VH[ai],h10=VH[b],h01=VH[d],h11=VH[e],nx=(h00+h01-h10-h11)*.5,nz=(h00+h10-h01-h11)*.5,nl=Math.hypot(nx,1,nz),sh=(nx*SUN[0]+SUN[1]+nz*SUN[2])/nl;let lit=.52+.62*sh;
      const hv=(owv(gx,gy,3,4)-.5)*1.5+(owh(gx,gy,3)-.5)*.22,reg=owv(gx,gy,51,40)-.5;
      if(tt==0||tt==1||tt==2){col[0]+=hv*16-reg*26;col[1]+=hv*20+reg*12;col[2]+=hv*10+reg*16}
      if(window.o3BioCol&&(tt==0||tt==1||tt==2||tt==5||tt==6||tt==8||tt==17))col=o3BioCol(col,gx,gy,hv,tt,t);
      else if(tt==3||tt==4){const sh2=(owv(gx,gy,52,2)-.5)*18+Math.sin(t*1.4+gx*.8+gy*.5)*8;col[0]+=sh2*.5;col[1]+=sh2*.8;col[2]+=sh2;let nearL=0;for(const[da,db]of[[1,0],[-1,0],[0,1],[0,-1]]){const q2=owT(gx+da,gy+db);if(q2!=3&&q2!=4&&q2!=20&&q2!=21)nearL=1}if(nearL){col=o3Mix(col,[200,235,245],.38)}else if(tt==3){col=o3Mix(col,[20,70,140],.25)}lit=.92+Math.sin(t*1.6+gx+gy*.7)*.05}
      else if(tt==7){const hh=(h00+h10+h01+h11)/4;col=hh>3.6?o3Mix(col,[245,248,255],o3cl((hh-3.6)/1.2,0,1)):hh<1.2?o3Mix(col,[70,96,60],.55):o3Mix(col,[120,112,108],.2);col[0]+=hv*22;col[1]+=hv*22;col[2]+=hv*22;lit+=.05*hh/4}
      else if(tt==17){col[0]+=hv*8;col[1]+=hv*8;col[2]+=hv*6}
      else if(tt==5){col[0]+=hv*14;col[1]+=hv*12;col[2]+=hv*6}
      else if(tt==10){col[0]+=hv*18;col[1]+=hv*14;col[2]+=hv*10}
      else if(tt==20||tt==21){col[0]+=hv*18;col[1]+=hv*10}
      else if(tt==18){col=o3Mix(col,[255,60,160],.35+.25*Math.sin(t*3))}
      else if(tt==9){col[0]+=hv*20+Math.sin(t*2+gx)*8;col[2]+=hv*24}
      const slope=o3cl(Math.hypot(nx,nz)*.9,0,1);if(slope>.45&&tt!=3&&tt!=4)col=o3Mix(col,[116,96,78],(slope-.45)*.7);
      lit=o3cl(lit,.25,1.25)*nm;const dd=o3Fd(z);col=o3Mix(col,fogC,dd*dd);if(night>0&&tt!=18)col=o3Mix(col,[24,36,84],night*.35*(1-dd));
      if(z<O3.dist+5&&tt!=3&&tt!=4&&tt!=7){const P=[],hh=(u,v)=>h00*(1-u)*(1-v)+h10*u*(1-v)+h01*(1-u)*v+h11*u*v+((u==.5&&v==.5)?(owh(gx,gy,61)-.5)*.16:0);let ok=1;for(let q=0;q<3&&ok;q++)for(let p2=0;p2<3;p2++){const u=p2/2,v=q/2,pp=o3P(gx+u,hh(u,v),gy+v,{});if(pp.z<0){ok=0;break}P.push(pp)}
        if(ok){for(let q=0;q<2;q++)for(let p2=0;p2<2;p2++){const i0=q*3+p2,v=(owv(gx+p2*.5,gy+q*.5,62,3)-.5)*1.5+(owh(gx*2+p2,gy*2+q,62)-.5)*.2,cc=[col[0]+v*14,col[1]+v*18,col[2]+v*8],hs=(P[i0+4].y-P[i0].y);const ss=o3Rgb(cc,lit*(1+v*.16)+(q==0?.03:0));c.fillStyle=ss;c.strokeStyle=ss;c.lineWidth=.8;c.beginPath();c.moveTo(P[i0].x,P[i0].y);c.lineTo(P[i0+1].x,P[i0+1].y);c.lineTo(P[i0+4].x,P[i0+4].y);c.lineTo(P[i0+3].x,P[i0+3].y);c.closePath();c.fill();c.stroke()}}
        else{const s0=o3Rgb(col,lit);c.fillStyle=s0;c.fill()}}
      else{const s=o3Rgb(col,lit);c.fillStyle=s;c.strokeStyle=s;c.lineWidth=.9;c.beginPath();c.moveTo(VX[ai],VY[ai]);c.lineTo(VX[b],VY[b]);c.lineTo(VX[e],VY[e]);c.lineTo(VX[d],VY[d]);c.closePath();c.fill();c.stroke()}
      if(tt==10&&((gx*7+gy*13)%5==0)){c.strokeStyle="rgba(90,60,30,.22)";c.lineWidth=1;c.stroke()}
      if(tt==3||tt==4){const E4=[[0,-1,ai,b],[1,0,b,e],[0,1,d,e],[-1,0,ai,d]];for(const[da,db,p0,p1]of E4){const q2=owT(gx+da,gy+db);if(q2!=3&&q2!=4&&q2!=20&&q2!=21){c.strokeStyle="rgba(255,255,255,"+(.5+.3*Math.sin(t*2+gx+gy))+")";c.lineWidth=2.2;c.beginPath();c.moveTo(VX[p0],VY[p0]);c.lineTo(VX[p1],VY[p1]);c.stroke()}}}
      if((tt==3||tt==4)&&owh(gx,gy,53)<.1&&Math.sin(t*3+gx*2+gy)>.4){c.strokeStyle="rgba(255,255,255,.6)";c.lineWidth=1.2;c.beginPath();const mx=(VX[ai]+VX[e])/2,my=(VY[ai]+VY[e])/2,ww=(VX[b]-VX[ai])*.25;c.moveTo(mx-ww,my);c.lineTo(mx+ww,my);c.stroke()}}
    else o3Obj(c,k,a,t,night,sky,fe)}
  // 粒子、特效
  o3Fx(c,dt,t,night);
  // 天氣
  if(O3.rain!==0&&owh(Math.floor(Date.now()/150000),0,5)<.25){c.fillStyle="rgba(20,30,60,.22)";c.fillRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y);c.strokeStyle="rgba(200,225,255,.5)";c.lineWidth=1;c.beginPath();for(let i=0;i<70;i++){const x=(i*53+t*190)%W,y=(i*97+t*700)%W;c.moveTo(x,y);c.lineTo(x-2,y+10)}c.stroke()}
  if(night>0){const gg=c.createRadialGradient(W/2,W*.55,40,W/2,W*.55,W*.75);gg.addColorStop(0,"rgba(6,12,40,"+night*.05+")");gg.addColorStop(1,"rgba(6,12,40,"+Math.min(.7,night*.9)*(w3?.55:1)+")");c.fillStyle=gg;c.fillRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y)}
  const vg=c.createRadialGradient(W/2,W/2,W*.38,W/2,W/2,W*.78);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.45)");c.fillStyle=vg;c.fillRect(-O3X,-O3Y,W+2*O3X,W+2*O3Y);
  o3HudX(c,t)}
// 物件繪製
function o3Tree(c,x,z,t,night,fog,sc,kind,h1){const o={},o2={},gy=o3G(x,z);o3P(x,gy,z,o);if(o.z<0)return;const k=o.k,sw=Math.sin(t*1.3+x*.7)*.06;
  const dd=o3Fd(o.z),L=(a)=>o3Rgb(o3Mix(a,fog,dd*dd),1-night*.5);
  o3Shadow(c,x+.15,z+.1,.7*sc,.28);const near=o.z<O3.pz-.8&&Math.abs(o.x-O3.psx)<.9*sc*k+30&&o.y>O3.psy-30;if(near)c.globalAlpha=.3;
  if(kind=="cactus"){const hh=(1.1+h1*.8)*sc,gx=o.x;c.fillStyle=L([58,130,66]);c.fillRect(gx-.1*k*sc,o.y-hh*k,.2*k*sc,hh*k);o3P(x-.3*sc,gy+hh*.55,z,o2);c.fillRect(o2.x-.07*k*sc,o2.y-.35*k*sc,.14*k*sc,.35*k*sc);c.fillRect(o2.x,o2.y-.07*k*sc,gx-o2.x,.14*k*sc);o3P(x+.3*sc,gy+hh*.7,z,o2);c.fillRect(o2.x-.07*k*sc,o2.y-.3*k*sc,.14*k*sc,.3*k*sc);c.fillRect(gx,o2.y-.07*k*sc,o2.x-gx,.14*k*sc);c.globalAlpha=1;return}
  const snow=kind=="snow",pine=snow||h1>.55;
  const tw=.12*sc*k,th=(pine?.9:1.2)*sc*k;c.fillStyle=L([96,66,40]);c.fillRect(o.x-tw/2,o.y-th,tw,th);
  if(pine){const cols=snow?[[230,240,250],[210,226,242]]:[[38,110,64],[48,132,72],[62,150,84]];for(let i=0;i<3;i++){const by=gy+(.7+i*.62)*sc,w=(1.0-i*.22)*sc;o3P(x+sw*i,by+.8*sc*(1-i*.12),z,o2);o3P(x+sw*i,by-.05,z,o);const hh=(o.y-o2.y),ww=w*k*.62;c.fillStyle=L(cols[i%cols.length]);c.beginPath();c.moveTo(o2.x,o2.y-hh*.05);c.lineTo(o.x+ww,o.y);c.lineTo(o.x-ww,o.y);c.closePath();c.fill()}}
  else{const cols=(window.O3TC&&O3TC[kind])||[[44,132,62],[64,160,76],[88,184,92]];const cx=x+sw,cyy=gy+1.55*sc;for(let i=0;i<3;i++){const px2=cx+(i-1)*.28*sc,py2=cyy+(i==1?.35:0)*sc;o3P(px2,py2,z,o2);const rr=(0.78-(i==1?.06:0))*sc*o2.k;c.fillStyle=L(cols[i]);c.beginPath();c.arc(o2.x,o2.y,rr,0,6.283);c.fill()}o3P(cx-.2*sc,cyy+.5*sc,z,o2);c.fillStyle="rgba(255,255,255,.14)";c.beginPath();c.arc(o2.x,o2.y,.34*sc*o2.k,0,6.283);c.fill();
    if(h1>.3&&h1<.4){c.fillStyle="#ff5a6a";for(let i=0;i<4;i++){o3P(cx+(owh(x*3|0,i,8)-.5)*1.1*sc,cyy+(owh(z*3|0,i,9)-.2)*sc,z,o2);c.beginPath();c.arc(o2.x,o2.y,1.6,0,6.283);c.fill()}}}c.globalAlpha=1}
function o3Obj(c,k,a,t,night,sky,fe){const o={},o2={},fog=sky.fog,W=O3W;
  if(k==1){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,44),tt=OW.T[ty*OWN+tx];o3Tree(c,tx+.5+(owh(tx,ty,42)-.5)*.3,ty+.5+(owh(tx,ty,43)-.5)*.3,t,night,fog,.85+h1*.5,tt==17?"snow":(window.o3BioKind?o3BioKind(tx,ty):""),h1)}
  else if(k==2){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,41),x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6,gy=o3G(x,z);o3P(x,gy,z,o);if(o.z<0)return;const k2=o.k,dd=o3Fd(o.z),al=1-dd*.8;c.globalAlpha=al;
    if(h1>.975){const col=["#ff6a8a","#ffd23c","#fff","#9cf","#c9f"][Math.floor(owh(tx,ty,45)*5)];c.strokeStyle="#2f7a2f";c.lineWidth=1.2;c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x,o.y-.35*k2);c.stroke();c.fillStyle=col;c.beginPath();c.arc(o.x,o.y-.38*k2,.13*k2,0,6.283);c.fill();c.fillStyle="#ffe27a";c.beginPath();c.arc(o.x,o.y-.38*k2,.05*k2,0,6.283);c.fill()}
    else if(h1<.06&&OW.T[ty*OWN+tx]==0){c.fillStyle=night>.3?"#3a5a3a":"#2c8a3c";c.beginPath();c.arc(o.x,o.y-.28*k2,.36*k2,Math.PI,0);c.closePath();c.fill();c.fillStyle="rgba(255,255,255,.12)";c.beginPath();c.arc(o.x-.1*k2,o.y-.34*k2,.12*k2,0,6.283);c.fill()}
    else{const tall=OW.T[ty*OWN+tx]==1,sw=Math.sin(t*2+tx*.9+ty*.5)*.07;c.strokeStyle=tall?"#2e8a3c":"#4a9a44";c.lineWidth=Math.max(1,.05*k2);for(let i=0;i<(tall?6:4);i++){const dx=(i-2.5)*.1,hh=(tall?.55:.3)*(.7+owh(tx+i,ty,46)*.6);c.beginPath();c.moveTo(o.x+dx*k2,o.y);c.lineTo(o.x+(dx+sw+dx*.6)*k2,o.y-hh*k2);c.stroke()}}
    c.globalAlpha=1}
  else if(k==3){const tx=a&1023,ty=a>>10,tt=OW.T[ty*OWN+tx],H=tt==19?1.4:2.1,wc=tt==11?[242,230,205]:tt==13?[226,230,244]:tt==15?[232,214,164]:[176,182,192],rc=tt==11?[220,86,86]:tt==13?[70,120,220]:tt==15?[218,170,40]:[130,150,170];
    const gy=o3G(tx+.5,ty+.5),y1=gy+H,Q=(x,y,zz)=>o3P(x,y,zz,{}),cs=[[tx,ty],[tx+1,ty],[tx+1,ty+1],[tx,ty+1]],ps0=cs.map(p=>o3P(p[0],o3G(p[0],p[1]),p[1],{})),ps1=cs.map(p=>o3P(p[0],y1,p[1],{}));if(ps0.some(p=>p.z<0)||ps1.some(p=>p.z<0))return;
    const dd=o3Fd(ps0[0].z),wL=(s)=>o3Rgb(o3Mix(wc,fog,dd*dd),s*(1-night*.5)),rL=(s)=>o3Rgb(o3Mix(rc,fog,dd*dd),s*(1-night*.5)),cam=O3.cam;
    const same=(dx,dy)=>{const q=owT(tx+dx,ty+dy);return(q>=11&&q<=15&&q%2==1)||q==19||q==12||q==14||q==16&&0};
    const faces=[[0,1,-1,0,.82],[1,2,0,-1,.92],[2,3,1,0,.7],[3,0,0,1,.85]];// edge a->b, neighbour dir  (n: top edge y-1, right x+1...)
    const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
    for(let f=0;f<4;f++){const dx=dirs[f][0],dy=dirs[f][1],nb=owT(tx+dx,ty+dy);if(nb>=11&&nb<=15&&nb%2==1||nb==19)continue;const ex=tx+.5+dx*.5-cam.x,ez=ty+.5+dy*.5-cam.z;if(ex*dx+ez*dy>0)continue;const a0=cs[f],b0=cs[(f+1)%4],p0=ps0[f],p1=ps0[(f+1)%4],p2=ps1[(f+1)%4],p3=ps1[f];
      c.fillStyle=wL([.82,.95,.7,.86][f]);c.strokeStyle=c.fillStyle;c.lineWidth=.8;c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);c.lineTo(p2.x,p2.y);c.lineTo(p3.x,p3.y);c.closePath();c.fill();c.stroke();
      if(owh(tx,ty,47)<.8&&f==2){const mx=(p0.x+p1.x)/2,my=(p0.y+p1.y)/2,ww=(p1.x-p0.x),hh=(p3.y-p0.y);c.fillStyle=night>.25?"rgba(255,224,120,.95)":"rgba(120,170,220,.8)";c.fillRect(mx-ww*.18,my+hh*.3,ww*.36,-hh*.35);c.strokeStyle="rgba(60,40,30,.8)";c.lineWidth=1;c.strokeRect(mx-ww*.18,my+hh*.3,ww*.36,-hh*.35)}
      if(nb==12||nb==14||nb==16){}}
    const ov=.18,rs=cs.map(p=>[p[0]+(p[0]==tx?-ov:ov)*0,p[1]]),q0=o3P(tx-.06,y1+.1,ty-.06,{}),q1=o3P(tx+1.06,y1+.1,ty-.06,{}),q2=o3P(tx+1.06,y1+.1,ty+1.06,{}),q3=o3P(tx-.06,y1+.1,ty+1.06,{});if(q0.z<0||q1.z<0||q2.z<0||q3.z<0)return;
    c.fillStyle=rL(1);c.strokeStyle=rL(.7);c.lineWidth=1;c.beginPath();c.moveTo(q0.x,q0.y);c.lineTo(q1.x,q1.y);c.lineTo(q2.x,q2.y);c.lineTo(q3.x,q3.y);c.closePath();c.fill();c.stroke();
    if(tt==13&&owh(tx,ty,48)<.5||tt==11){const sm=o3P(tx+.8,y1+.1,ty+.3,{}),s2=o3P(tx+.8,y1+.9,ty+.3,{});c.fillStyle="#6b4a3a";c.fillRect(sm.x-2.5,s2.y,5,sm.y-s2.y);c.fillStyle="rgba(255,255,255,.4)";c.beginPath();c.arc(sm.x+Math.sin(t*2)*3,s2.y-((t*30)%12),3.5,0,6.283);c.fill()}}
  else if(k==4){const tx=a&1023,ty=a>>10,tt=OW.T[ty*OWN+tx],ic=tt==12?"🏥":tt==14?"🛒":"🏟️",nm=tt==12?"寶可夢中心":tt==14?"商店":"道館";o3P(tx+.5,o3G(tx+.5,ty+.5),ty+.5,o);if(o.z<0)return;const o3b=o3P(tx+.5,o3G(tx+.5,ty+.5)+1.5+Math.sin(t*2+tx)*.05,ty+.5,{});c.fillStyle=tt==12?"rgba(255,120,120,.35)":tt==14?"rgba(120,160,255,.35)":"rgba(255,210,90,.35)";c.beginPath();c.ellipse(o.x,o.y,.45*o.k,.18*o.k,0,0,6.283);c.fill();c.font=Math.max(10,.7*o.k)+"px sans-serif";c.textAlign="center";c.fillText(ic,o3b.x,o3b.y);c.font="bold "+Math.max(7,.28*o.k)+"px sans-serif";c.lineWidth=2.5;c.strokeStyle="rgba(0,0,0,.7)";c.strokeText(nm,o3b.x,o3b.y+.4*o.k);c.fillStyle="#fff";c.fillText(nm,o3b.x,o3b.y+.4*o.k)}
  else if(k==10){const tx=a&1023,ty=a>>10,x=tx+.5,z=ty+.5,gy=o3G(x,z);o3P(x,gy,z,o);o3P(x,gy+7,z,o2);if(o.z<0||o2.z<0)return;const w=.9*o.k,gr=c.createLinearGradient(0,o2.y,0,o.y);gr.addColorStop(0,"rgba(255,70,190,0)");gr.addColorStop(1,"rgba(255,90,200,.75)");c.fillStyle=gr;c.fillRect(o.x-w,o2.y,w*2,o.y-o2.y);c.fillStyle="rgba(255,200,240,.55)";c.fillRect(o.x-w*.3,o2.y,w*.6,o.y-o2.y);c.strokeStyle="rgba(255,120,210,.7)";c.lineWidth=2;c.beginPath();c.ellipse(o.x,o.y,w*1.6,w*.6,0,0,6.283);c.stroke()}
  else if(k==12){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,44),x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6;o3P(x,o3G(x,z),z,o);if(o.z<0)return;const s=(.2+h1*.3)*o.k;o3Shadow(c,x,z,.35,.2);c.fillStyle="#8a8f9a";c.beginPath();c.moveTo(o.x-s,o.y);c.lineTo(o.x-s*.7,o.y-s*.9);c.lineTo(o.x+s*.2,o.y-s*1.2);c.lineTo(o.x+s,o.y-s*.4);c.lineTo(o.x+s*.9,o.y);c.closePath();c.fill();c.fillStyle="rgba(255,255,255,.2)";c.beginPath();c.moveTo(o.x-s*.7,o.y-s*.9);c.lineTo(o.x+s*.2,o.y-s*1.2);c.lineTo(o.x,o.y-s*.5);c.closePath();c.fill()}
  else if(k==13){const tx=a&1023,ty=a>>10,x=tx+.5,z=ty+.5;o3P(x,o3G(x,z),z,o);if(o.z<0)return;const s=.22*o.k,gl=.5+.5*Math.sin(t*2+tx);c.fillStyle="rgba(190,120,255,"+(.2+.2*gl)+")";c.beginPath();c.arc(o.x,o.y-s,s*2,0,6.283);c.fill();c.fillStyle="#b57cff";c.beginPath();c.moveTo(o.x,o.y-s*2.8);c.lineTo(o.x+s*.7,o.y);c.lineTo(o.x-s*.7,o.y);c.closePath();c.fill();c.fillStyle="#e4c8ff";c.beginPath();c.moveTo(o.x,o.y-s*2.8);c.lineTo(o.x+s*.2,o.y);c.lineTo(o.x-s*.4,o.y);c.closePath();c.fill()}
  else if(k==5){const e=a,gy=o3G(e.x,e.y);o3Shadow(c,e.x,e.y,.45,.3);const fc=e.dir==3?[-1,0]:e.dir==2?[1,0]:e.dir==1?[0,-1]:[0,1],fr=o3Face(fc[0],fc[1]),spr=owSpr(e.pal,fr[0],e.st==2?(Math.floor(t*7)%2?1:2):0);const art=e.rare?o3Npc(e,e.st==2&&Math.floor(t*6)%2):null;
    if(art&&art.complete&&art.naturalWidth){const q={};o3P(e.x,gy,e.y,q);if(q.z>0){const h=1.35*q.k,w=h*art.naturalWidth/art.naturalHeight,fl=(e.st==2?(OW.px<e.x):(e.dir==3));c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';if(fl){c.save();c.translate(q.x,0);c.scale(-1,1);c.drawImage(art,-w/2,q.y-h,w,h);c.restore()}else c.drawImage(art,q.x-w/2,q.y-h,w,h)}}else o3Sprite(c,spr,e.x,gy,e.y,1.25,fr[1]);if(e.st==1){o3P(e.x,gy+1.7,e.y,o);if(o.z>0){c.font=Math.max(10,.7*o.k)+"px serif";c.textAlign="center";c.fillText("❗",o.x,o.y)}}}
  else if(k==9){const e=a,gy=o3G(e.x,e.y),b=Math.sin(t*3+e.id)*.1;o3Shadow(c,e.x,e.y,.35,.25);
    if(e.ch){o3P(e.x,gy+.45+b,e.y,o);if(o.z<0)return;const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,.9*o.k);g.addColorStop(0,"rgba(255,224,138,.55)");g.addColorStop(1,"rgba(255,224,138,0)");c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,.9*o.k,0,6.283);c.fill();const w=.5*o.k,h=.36*o.k;c.fillStyle="#8a5a2a";c.fillRect(o.x-w,o.y-h,w*2,h);c.fillStyle="#ffd34a";c.fillRect(o.x-w,o.y-h,w*2,h*.32);c.fillRect(o.x-w*.12,o.y-h*.7,w*.24,h*.5)}
    else{o3P(e.x,gy+.55+b,e.y,o);if(o.z<0)return;const r=.24*o.k,g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*2.4);g.addColorStop(0,"rgba(255,224,138,.6)");g.addColorStop(1,"rgba(255,224,138,0)");c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,r*2.4,0,6.283);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(o.x,o.y,r,0,6.283);c.fill();c.fillStyle="#e33";c.beginPath();c.arc(o.x,o.y,r,Math.PI,6.283);c.fill();c.fillStyle="#222";c.fillRect(o.x-r,o.y-r*.12,r*2,r*.24);c.fillStyle="#fff";c.beginPath();c.arc(o.x,o.y,r*.28,0,6.283);c.fill()}}
  else if(k==6){const w=a,f=w.f,lg=LG.includes(f.id),im=owIm(f.id,f.s?1:0),gy=o3G(w.x,w.y),mv=(w.vx||w.vy),bob=mv?Math.abs(Math.sin(t*9+w.x))*.12:Math.sin(t*2+w.x)*.03,sz=(lg?1.7:1.15)*(w.king?5:1),fl=(w.vx||0)<0;
    o3Shadow(c,w.x,w.y,sz*.4,.32);o3P(w.x,gy+.4,w.y,o);if(o.z<0)return;
    if(lg||f.s||w.king){const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,sz*.9*o.k);g.addColorStop(0,w.king?"rgba(255,70,120,.55)":lg?"rgba(255,220,90,.5)":"rgba(160,230,255,.45)");g.addColorStop(1,"rgba(255,220,90,0)");c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,sz*.9*o.k,0,6.283);c.fill()}
    o3P(w.x,gy+bob,w.y,o);if(im.complete&&im.naturalWidth){c.imageSmoothingEnabled=true;const W2=sz*o.k;if(fl){c.save();c.translate(o.x,0);c.scale(-1,1);c.drawImage(im,-W2/2,o.y-W2,W2,W2);c.restore()}else c.drawImage(im,o.x-W2/2,o.y-W2,W2,W2)}else{c.fillStyle="#f55";c.beginPath();c.arc(o.x,o.y-.4*o.k,.3*o.k,0,6.283);c.fill()}
    o3P(w.x,gy+sz+.15,w.y,o2);if(o2.z>0){c.font="bold "+Math.max(8,.3*o2.k)+"px sans-serif";c.textAlign="center";c.lineWidth=2.5;c.strokeStyle="#000";const tx="Lv"+f.L+(f.s?"✨":"")+(w.al?" ❗":"");c.strokeText(tx,o2.x,o2.y);c.fillStyle=w.al?"#ffb0a0":"#fff";c.fillText(tx,o2.x,o2.y)}}
  else if(k==7)o3Player(c,t);
  else if(k==8)o3Comp(c,t);
  else if(k==14)o3Site(c,a,t,night,fog);
  else if(k==15)o3Decor(c,a,t,night,fog);
  else if(k==16)o3DenFar(c,a,t,night,fog);
  else if(k==19)o3LmFar(c,a,t,night,fog);
  else if(k==20)o3DaCave(c,a,t,night,fog);
  else if(k==21)o3TownDeco(c,a,t,night,fog);
  else if(k==22)o3Isle(c,a,t,night,fog);
  else if(k==18)o3GimDraw(c,a,t,night,fog);
  else if(k==17)o3Glint(c,a,t,night,fog);
  else if(k==11){const b=a,bp=b.pos,col=o3Ball(b.k)[0];o3P(bp[0],bp[1],bp[2],o);if(o.z<0)return;const r=Math.max(3,.2*o.k);c.save();c.translate(o.x,o.y);c.rotate(b.t*14);c.fillStyle="#fff";c.beginPath();c.arc(0,0,r,0,6.283);c.fill();c.fillStyle=col;c.beginPath();c.arc(0,0,r,Math.PI,6.283);c.fill();c.fillStyle="#222";c.fillRect(-r,-r*.1,r*2,r*.2);c.fillStyle="#fff";c.beginPath();c.arc(0,0,r*.3,0,6.283);c.fill();c.restore();if(b.sh>0){c.fillStyle="rgba(255,255,255,"+b.sh+")";c.beginPath();c.arc(o.x,o.y,r*3,0,6.283);c.fill()}}}
function o3Player(c,t){const o={},rd=G.ow.m||0,px=OW.px,py=OW.py,gy=o3G(px,py),cs=owCs(),fr=o3Face(O3.fx,O3.fy),mv=OW.moving&&!(G.ow.m),an=Math.floor(OW.an/140)%2?1:2,mt=rd&&MT.find(x=>x[0]==G.ow.ma);
  let lift=(rd==2?1.5+(O3.alt||0)+Math.sin(t*3)*.12:0)+(O3.gl||0)+(O3.clb||0),rideH=0;
  if(rd==2)o3Shadow(c,px,py,.55,.28);else o3Shadow(c,px,py,.45,.3);
  if(rd==1){const q=(t*1.5)%1;o3P(px,gy,py,o);if(o.z>0){c.strokeStyle="rgba(255,255,255,"+(.7-q*.6)+")";c.lineWidth=1.5;c.beginPath();c.ellipse(o.x,o.y,(.7+q*.8)*o.k,(.7+q*.8)*o.k*.38,0,0,6.283);c.stroke()}}
  if(cs[3]){o3P(px,gy+lift+.7,py,o);if(o.z>0){const g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,.9*o.k);g.addColorStop(0,cs[3]+"88");g.addColorStop(1,cs[3]+"00");c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,.9*o.k,0,6.283);c.fill()}}
  if(mt){const im=owMImg(mt[0]),W2=rd==2?1.9:1.7,bob=rd==2?0:(mv?Math.abs(Math.sin(OW.an/140))*.08:0);o3P(px,gy+lift+bob,py,o);if(o.z>0&&im.complete&&im.naturalWidth){const h=W2*im.naturalHeight/im.naturalWidth,fl=O3.fx*Math.cos(O3.yaw)-O3.fy*Math.sin(O3.yaw)<0?false:true;c.imageSmoothingEnabled=true;const w=W2*o.k,hh=h*o.k;if(!fl){c.save();c.translate(o.x,0);c.scale(-1,1);c.drawImage(im,-w/2,o.y-hh,w,hh);c.restore()}else c.drawImage(im,o.x-w/2,o.y-hh,w,hh);rideH=h*.62}else rideH=.8}
  if(!(typeof akOn=="function"&&akOn()&&o3Ak(c,px,gy+lift+rideH,py,fr,mv?an:0)))o3Sprite(c,owSpr(cs[2],fr[0],mv?an:0),px,gy+lift+rideH,py,1.25,fr[1]);
  if(O3.sneak&&!rd){}}
function o3Comp(c,t){const p=O3.cp,id=o3CM();if(!id)return;const im=owIm(id.id,id.s?1:0,id.fm),gy=o3G(p.x,p.y),bob=Math.abs(Math.sin(t*8+1))*(p.mv?.1:0),o={};o3Shadow(c,p.x,p.y,.4,.3);o3P(p.x,gy+bob,p.y,o);if(o.z<0)return;if(im.complete&&im.naturalWidth){c.imageSmoothingEnabled=true;const dmx=o3Dm(id),W2=(dmx?2.1:1.15)*o.k,fl=p.fl;if(dmx){const gg=c.createRadialGradient(o.x,o.y-W2*.5,0,o.x,o.y-W2*.5,W2*.9);gg.addColorStop(0,"rgba(255,60,90,0)");gg.addColorStop(.7,"rgba(255,60,110,"+(.28+.14*Math.sin(t*6))+")");gg.addColorStop(1,"rgba(255,60,110,0)");c.fillStyle=gg;c.beginPath();c.arc(o.x,o.y-W2*.5,W2*.9,0,6.283);c.fill()}if(fl){c.save();c.translate(o.x,0);c.scale(-1,1);c.drawImage(im,-W2/2,o.y-W2,W2,W2);c.restore()}else c.drawImage(im,o.x-W2/2,o.y-W2,W2,W2)}}
// 粒子／空中特效／球的動畫
function o3Fx(c,dt,t,night){const o={},px=OW.px,py=OW.py,W=O3W;
  // 同伴跟隨
  if(O3.out){const p=O3.cp,d=O3.dash;let tx=px-O3.fx*1.1+O3.fy*.5,ty=py-O3.fy*1.1-O3.fx*.5;if(p.stay&&!d){tx=p.x;ty=p.y}if(d){const w=d.w;d.t+=dt;if(!OW.W.includes(w)){O3.dash=null}else{tx=w.x;ty=w.y;if(d.t>.55||Math.hypot(p.x-w.x,p.y-w.y)<.9){for(let k=0;k<20;k++)o3Pt(w.x,o3G(w.x,w.y)+.5,w.y,"#fff",3);O3.dash=null;o3Battle(w)}}}
    const sp=d?14:Math.min(8,Math.hypot(tx-p.x,ty-p.y)*3);const dx=tx-p.x,dy=ty-p.y,L=Math.hypot(dx,dy);p.mv=L>.25;if(L>.12){p.x+=dx/L*Math.min(L,sp*dt);p.y+=dy/L*Math.min(L,sp*dt);p.fl=dx<0}
    if(L>14){p.x=px;p.y=py}}
  const b=O3.ball;if(b){b.t+=dt;
    if(b.st==0){const p=b.pos,v=b.v;v[1]-=5*dt;p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;let hit=null;for(const w of OW.W){const dx=p[0]-w.x,dz=p[2]-w.y,gyw=o3G(w.x,w.y);if(Math.hypot(dx,dz)<(LG.includes(w.f.id)?1.3:1.05)*(w.king?4.5:1)&&p[1]>gyw-.2&&p[1]<gyw+(w.king?9:2.1)){hit=w;break}}
      if(hit){b.w=hit;b.ok=o3Roll(hit,b.k);b.wob=b.ok?3:1+Math.floor(Math.random()*2);b.st=1;b.t=0;b.sh=1;hit.vx=hit.vy=0;hit.t=3000;O3.tg=hit}
      else if(p[1]<o3G(p[0],p[2])+.1||b.t>3){owMsg("沒有投中… 精靈球滾走了");for(const w of OW.W)if(Math.hypot(w.x-p[0],w.y-p[2])<3.5){w.al=1}for(let k=0;k<8;k++)o3Pt(p[0],p[1],p[2],"#fff",2);O3.ball=null}}
    else{const w=b.w,gx=w.x,gz=w.y;w.vx=w.vy=0;w.t=3000;
      if(b.st==1){b.sh=Math.max(0,1-b.t*5);b.pos=[gx,o3G(gx,gz)+.25+Math.abs(Math.sin(b.t*6))*Math.max(0,.4-b.t),gz];if(b.t>.45){b.st=2;b.t=0;b.n=0}}
      else if(b.st==2){b.pos=[gx,o3G(gx,gz)+.25,gz];const ph=b.t/.55;if(ph>=1){b.t=0;b.n++;if(b.n>=b.wob){b.st=b.ok?3:4}}}
      else if(b.st==3){b.sh=Math.min(1,b.t*3);if(b.t>.5)o3BallEnd(b)}
      else if(b.st==4){b.sh=Math.min(1,b.t*5);if(b.t>.25)o3BallEnd(b)}}}
  for(const q of O3.pt){q.l+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vy-=7*dt}O3.pt=O3.pt.filter(q=>q.l<q.m);
  for(const q of O3.pt){o3P(q.x,q.y,q.z,o);if(o.z<0)continue;c.globalAlpha=Math.max(0,1-q.l/q.m);c.fillStyle=q.c;const s=Math.max(1.5,q.s*.1*o.k);c.fillRect(o.x-s/2,o.y-s/2,s,s)}c.globalAlpha=1;
  // 環境：蝴蝶／螢火蟲／花粉
  for(let i=0;i<14;i++){const a=t*.3+i*1.7,x=px+Math.sin(a+i)*9+Math.cos(a*.7)*3,z=py+Math.cos(a*.9+i*2)*9,tt=owT(Math.floor(x),Math.floor(z));if(tt==3||tt==4||tt==7)continue;const y=o3G(x,z)+.8+Math.sin(t*2+i)*.4;o3P(x,y,z,o);if(o.z<0)continue;
    if(night>.35){c.fillStyle="rgba(255,244,140,"+(.4+.5*Math.sin(t*3+i))+")";c.beginPath();c.arc(o.x,o.y,Math.max(1.2,.06*o.k),0,6.283);c.fill()}
    else if(i<6){const f=Math.abs(Math.sin(t*9+i*3))*.18*o.k;c.fillStyle=["#ffb347","#fff","#9cf","#ff8ab8","#ffe27a","#c9f"][i];c.fillRect(o.x-f,o.y,f,3);c.fillRect(o.x+1,o.y,f,3)}}}
// HUD
function o3Hud(c,t){const W=O3W,px=OW.px,py=OW.py;
  c.globalAlpha=.88;c.drawImage(OW.mm,0,0,OWN,OWN,264,8,80,80);c.globalAlpha=1;c.strokeStyle="#3df0ff";c.lineWidth=1;c.strokeRect(264,8,80,80);const mx=264+px*80/OWN,my=8+py*80/OWN;
  for(const w of OW.W){c.fillStyle=w.al?"#ff5a5a":LG.includes(w.f.id)?"#ffd23c":"#fff";c.fillRect(264+w.x*80/OWN-1,8+w.y*80/OWN-1,2,2)}
  c.fillStyle="#fff";c.beginPath();c.arc(mx,my,2.5,0,6.283);c.fill();c.strokeStyle="#ff0";c.lineWidth=1.2;c.beginPath();c.moveTo(mx,my);c.lineTo(mx-Math.sin(O3.yaw)*9,my-Math.cos(O3.yaw)*9);c.stroke();
  // 鎖定目標
  const w=O3.tg;if(w&&OW.W.includes(w)){const o={};o3P(w.x,o3G(w.x,w.y)+.5,w.y,o);if(o.z>0){const r=.7*o.k,a=t*2;c.strokeStyle=w.al?"#ff5a5a":"#7df";c.lineWidth=2;for(let i=0;i<4;i++){const s=a+i*1.5708;c.beginPath();c.arc(o.x,o.y,r,s,s+.7);c.stroke()}c.fillStyle=w.al?"#ff5a5a":"#7df";c.beginPath();c.moveTo(o.x,o.y-r-12);c.lineTo(o.x-5,o.y-r-20);c.lineTo(o.x+5,o.y-r-20);c.closePath();c.fill()}
    const d=Math.hypot(w.x-px,w.y-py),f=w.f;c.fillStyle="rgba(10,16,34,.78)";c.fillRect(6,46,128,34);c.strokeStyle=w.al?"#ff7a6a":"#5ad";c.strokeRect(6,46,128,34);c.font="bold 11px sans-serif";c.textAlign="left";c.fillStyle="#fff";c.fillText((w.king?"👑擬王種・":"")+(N[f.id-1]||"?")+(f.s?" ✨":"")+"  Lv"+f.L,12,60);c.font="9px sans-serif";c.fillStyle=w.al?"#ffb0a0":"#9fd";c.fillText((w.al?"警戒中！":"尚未發現你")+"　距離 "+d.toFixed(1),12,73)}
  const A=O3.aim;if(A){const V=o3Vel(A.x,A.y);let p=V.st.slice(),v=V.v;c.fillStyle="rgba(255,255,255,.85)";for(let i=0;i<34;i++){v[1]-=5*.05;p[0]+=v[0]*.05;p[1]+=v[1]*.05;p[2]+=v[2]*.05;if(p[1]<o3G(p[0],p[2]))break;const q={};o3P(p[0],p[1],p[2],q);if(q.z>0&&i%2==0){c.beginPath();c.arc(q.x,q.y,Math.max(1,2.2-i*.04),0,6.283);c.fill()}}
    c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(A.x,A.y,16,0,6.283);c.moveTo(A.x-24,A.y);c.lineTo(A.x-8,A.y);c.moveTo(A.x+8,A.y);c.lineTo(A.x+24,A.y);c.moveTo(A.x,A.y-24);c.lineTo(A.x,A.y-8);c.moveTo(A.x,A.y+8);c.lineTo(A.x,A.y+24);c.stroke();c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.fillText("拖曳瞄準・放開丟出（電腦：移動滑鼠點擊／空白鍵）",176,300)}
  // 按鈕
  for(const b of O3BT){const on=b.k=="sn"&&O3.sneak||b.k=="out"&&O3.out,dis=b.k=="fight"&&!w;c.fillStyle=on?"rgba(255,210,80,.85)":"rgba(10,16,34,.62)";c.strokeStyle=dis?"rgba(255,255,255,.2)":"rgba(255,255,255,.75)";c.lineWidth=2;c.beginPath();c.arc(b.x,b.y,b.r,0,6.283);c.fill();c.stroke();
    if(b.k=="cyc"){const bi=o3Ball(O3.bt);c.fillStyle="#fff";c.beginPath();c.arc(b.x,b.y,9,0,6.283);c.fill();c.fillStyle=bi[0];c.beginPath();c.arc(b.x,b.y,9,Math.PI,6.283);c.fill();c.fillStyle="#222";c.fillRect(b.x-9,b.y-1,18,2);c.font="bold 9px sans-serif";c.textAlign="center";c.lineWidth=2.5;c.strokeStyle="#000";c.strokeText("×"+(G.balls[O3.bt]||0),b.x,b.y+25);c.fillStyle="#fff";c.fillText("×"+(G.balls[O3.bt]||0),b.x,b.y+25)}
    else{c.font=b.r>24?"22px sans-serif":"15px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.globalAlpha=dis?.45:1;c.fillText(b.l,b.x,b.y+(b.r>24?8:5.5));c.globalAlpha=1}}
  const rd=G.ow.m||0;if(rd){c.font="bold 9px sans-serif";c.textAlign="center";c.fillStyle="#fc3";c.fillText(rd==2?"飛行中":rd==1?"衝浪中":"騎乘中",312,232)}
  // 搖桿
  const j=O3.js;if(j){c.strokeStyle="rgba(255,255,255,.4)";c.lineWidth=3;c.beginPath();c.arc(j.ox,j.oy,44,0,6.283);c.stroke();c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.arc(j.x,j.y,20,0,6.283);c.fill()}
  else{c.fillStyle="rgba(255,255,255,.55)";c.font="10px sans-serif";c.textAlign="center";if(!(O3.toast&&performance.now()-O3.toast.u<3200)){c.font="9px sans-serif";c.fillText("左半移動・右半轉視角",120,346)}}
  const T=O3.toast;if(T&&performance.now()-T.u<3200){/* v148：提示移到畫面下緣、最多兩行，不擋路 */c.font="bold 9px sans-serif";const maxW=128,ln=[];let cur="";for(const ch of T.t){if(c.measureText(cur+ch).width>maxW){ln.push(cur);cur=ch;if(ln.length==2)break}else cur+=ch}if(ln.length<2&&cur)ln.push(cur);else if(ln.length==2&&cur)ln[1]=ln[1].slice(0,-1)+"…";
    const wd=Math.max(...ln.map(t=>c.measureText(t).width))+14,hh=ln.length*11+6,x0=136-wd/2,y0=349-hh,al=Math.min(1,(3200-(performance.now()-T.u))/400);c.globalAlpha=al;c.fillStyle="rgba(10,16,34,.92)";c.beginPath();c.roundRect(x0,y0,wd,hh,6);c.fill();c.fillStyle="#fff";c.textAlign="center";ln.forEach((t,k)=>c.fillText(t,136,y0+12+k*11));c.globalAlpha=1}}

function o3Npc(e,walk){const ks=["m1","m2","m3","m4","m5","f1","f2","f3","f4","f5"],k=ks[Math.floor(owh(e.id,7,3)*10)],key=(walk?"dw_":"dq_")+k,src=OWB0[key];if(!src)return null;O3.ni=O3.ni||{};if(!O3.ni[key]){const im=new Image();im.src=src;O3.ni[key]=im}return O3.ni[key]}

// ================= 野外即時對戰（阿爾宙斯式）=================
function fbStart(w){if(O3.fb||!OW.W.includes(w))return;stm();
  if(G.sta<1){owMsg("⚡體力不足，野生寶可夢不想理你（每10分鐘恢復1點）");OW.cd=5;w.al=0;return}
  const cm=o3CM();if(!cm){owMsg("沒有可以戰鬥的寶可夢");OW.cd=5;return}const u=cm.u;
  G.sta=Math.max(0,G.sta-1);const m=G.mons[u];
  if(!O3.out){O3.out=1;O3.cp.x=OW.px+Math.sin(O3.yaw)*-.8;O3.cp.y=OW.py+1;for(let k=0;k<20;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+.5,O3.cp.y,"#ff6a6a",3)}
  O3.cp.on=1;O3.dash=null;O3.aim=null;
  const hid=OW.W.filter(x=>x!=w);OW.W=[w];const f=w.f;if(!(f.hp>0))f.hp=mh(f);
  const mv=o3Mv({m,dm:o3Dm(m)});O3.fb={w,u,hid,mv,cd:mv.map(_=>0),mx:mv.map(x=>1.3+x[2]/75),pr:[],fl:[],tel:null,fcd:2.4,inv:0,dcd:0,t:0,str:0,sh:0};
  O3.tg=w;w.al=1;w.f.al=1;OW.lock=1;o3BtLbl(1);
  owMsg(`🔗 與 <b>${nm(m)}</b> 連結！周圍的野生寶可夢暫時退開了`);o3Toast("⚔️ 對戰開始！點右側招式，💨 回避")}
function o3BtLbl(on){for(const b of O3BT){if(b.k=="ride")b.x=on?-100:312;if(b.k=="fight")b.l=on?"💨":"⚔️";if(b.k=="out")b.l=on?"🏳":"🐾"}}
function fbEnd(why){const b=O3.fb;if(!b)return;O3.fb=null;OW.lock=0;o3BtLbl(0);OW.cd=3;
  for(const h of b.hid)if(!OW.W.includes(h))OW.W.push(h);
  if(OW.W.includes(b.w)){b.w.al=why=="flee"?0:b.w.al;b.w.t=1500;b.w.vx=b.w.vy=0}
  O3.tg=null;if(why=="faint"||why=="flee"){O3.out=0;O3.cp.on=0}
  if(why=="flee")owMsg("🏳 收回了寶可夢，結束連結");}
function fbWin(b){const w=b.w,f=w.f,m=G.mons[b.u],i=OW.W.indexOf(w);if(i>=0)OW.W.splice(i,1);
  const g=Math.round(f.L*10*(G.team.some(u=>hld(G.mons[u],"mc"))?1.25:1));G.money+=g;cnt("wild");G.ls=0;owXp(20);G.dex[f.id]=G.dex[f.id]||1;
  const L=[];addXp(m,Math.round(f.L*9+25),L);G.team.forEach(u=>{if(u!=b.u&&G.mons[u].hp>0)addXp(G.mons[u],Math.round(f.L*3+8),L)});try{SQ.length=0}catch(e){}
  let ex="";if(Math.random()<.06*(maxL()>50?.2:1)){const c=addCandy(1);if(c.tot)ex+="　獲得"+c.txt+"！"}
  if(Math.random()<.1){G.items.gt=(G.items.gt||0)+1;ex+="　獲得抽獎券 x1！"}if(Math.random()<.1){G.items.me++;ex+="　獲得招式能量 x1！"}
  owMsg(`🏆 擊敗了 <b>${N[f.id-1]}</b>！獲得 $${g}${ex}`+(L.length?"<br>"+L.join(" "):""));for(let k=0;k<30;k++)o3Pt(w.x,o3G(w.x,w.y)+.5,w.y,TC[b.mv[0]?b.mv[0][1]:0],3);fbEnd("win")}
function fbUse(i){const b=O3.fb;if(!b||b.cd[i]>0||!b.mv[i]||b.end)return;const mv=b.mv[i],p=O3.cp,w=b.w;b.cd[i]=b.mx[i];
  const gy=o3G(p.x,p.y)+.7;b.pr.push({x:p.x,y:gy,z:p.y,mv,t:0,ty:mv[1],h:[],sp:mv[2]>=90?11:15,big:mv[2]>=80});b.lun=.25;p.fl=w.x<p.x}
function fbDodge(){const b=O3.fb;if(!b||b.dcd>0)return;b.dcd=1.1;b.inv=.65;const p=O3.cp,w=b.w,dx=w.x-p.x,dy=w.y-p.y,L=Math.hypot(dx,dy)||1,sg=Math.random()<.5?1:-1;b.dv={x:-dy/L*sg*9,y:dx/L*sg*9,t:.32};for(let k=0;k<8;k++)o3Pt(p.x,o3G(p.x,p.y)+.4,p.y,"#fff",2)}
function o3FbTap(x,y){const b=O3.fb;if(!b)return 0;for(let i=0;i<b.mv.length;i++){const bx=266,by=134+i*26;if(x>=bx&&x<=bx+80&&y>=by&&y<=by+24){fbUse(i);O3.bid=-1;return 1}}return 0}
// 野生方 AI（在 owUpd 之前設定速度）
function fbPre(dt){const b=O3.fb;if(!b)return;const w=b.w,m=G.mons[b.u],s=dt/1000;
  if(!OW.W.includes(w)){fbEnd("cap");return}
  OW.W=OW.W.filter(x=>x==w);OW.lock=1;w.t=900;
  if(O3.ball&&O3.ball.w==w){w.vx=w.vy=0;return}
  const p=O3.cp,dx=p.x-w.x,dy=p.y-w.y,d=Math.hypot(dx,dy)||1;w.fl=dx<0;
  if(b.tel){w.vx=w.vy=0}else if(d>3.4){w.vx=dx/d*2.5;w.vy=dy/d*2.5}else{const sg=(Math.floor(b.t/3)%2)?1:-1;w.vx=-dy/d*1.3*sg;w.vy=dx/d*1.3*sg}
  if(Math.hypot(w.x-OW.px,w.y-OW.py)>20){fbEnd("flee");owMsg("離戰鬥太遠了，連結解除");}}
function fbStep(dt){const b=O3.fb;if(!b||b.end)return;const w=b.w,f=w.f,m=G.mons[b.u],p=O3.cp;b.t+=dt;b.cd=b.cd.map(x=>Math.max(0,x-dt));b.dcd=Math.max(0,b.dcd-dt);b.inv=Math.max(0,b.inv-dt);b.lun=Math.max(0,(b.lun||0)-dt);b.sh=Math.max(0,b.sh-dt);
  if(!OW.W.includes(w)){fbEnd("cap");return}
  // 同伴站位：維持在野生與玩家之間 3.3 格，被追太近就退
  const dxp=OW.px-w.x,dyp=OW.py-w.y,lp=Math.hypot(dxp,dyp)||1,ds=Math.hypot(p.x-w.x,p.y-w.y);
  if(b.dv){p.x+=b.dv.x*dt;p.y+=b.dv.y*dt;b.dv.t-=dt;if(b.dv.t<=0)b.dv=null}
  else if(ds>5.2||ds<1.8||Math.hypot(p.x-OW.px,p.y-OW.py)>9){const tx=w.x+dxp/lp*3.4,ty=w.y+dyp/lp*3.4,ex=tx-p.x,ey=ty-p.y,L=Math.hypot(ex,ey)||1;if(L>.3){p.x+=ex/L*Math.min(L,6*dt);p.y+=ey/L*Math.min(L,6*dt);p.mv=1}}else p.mv=0;
  // 投射物
  for(const q of b.pr){q.t+=dt;const tx=w.x,yy=o3G(w.x,w.y)+.8,tz=w.y,dx=tx-q.x,dy=yy-q.y,dz=tz-q.z,L=Math.hypot(dx,dy,dz)||1,v=q.sp*dt;q.h.push([q.x,q.y,q.z]);if(q.h.length>9)q.h.shift();
    if(L<=v+.5||q.t>3){q.dead=1;const dmg=owDmg({m},{m:f},q.mv),e=eff(q.mv[1],ty(f.id));f.hp=Math.max(0,f.hp-dmg);b.str++;b.fl.push({x:w.x,y:yy+.6,z:w.y,t:0,txt:"-"+dmg+(e>=2?" ▲絕佳":e<1&&e>0?" ▼不佳":e==0?" ✕無效":""),c:e>=2?"#ff8a4a":e<1?"#8ac4ff":"#fff"});
      for(let k=0;k<(q.big?26:14);k++)o3Pt(w.x,yy,w.y,k%3?TC[q.ty]:"#fff",q.big?4:3);w.vx=w.vy=0;if(f.hp<=0){b.end=1;fbWin(b);return}}
    else{q.x+=dx/L*v;q.y+=dy/L*v;q.z+=dz/L*v;if(Math.random()<.6)o3Pt(q.x,q.y,q.z,TC[q.ty],2)}}
  b.pr=b.pr.filter(q=>!q.dead);
  // 野生攻擊：預警圈 → 命中判定
  if(!(O3.ball&&O3.ball.w==w)){b.fcd-=dt;
    if(!b.tel&&b.fcd<=0&&ds<7){const fm=mvs(f).filter(x=>x[2]>0);const mv=fm.length?fm[Math.floor(Math.random()*Math.min(4,fm.length))]:["撞擊",0,40];b.tel={x:p.x,y:p.y,t:0,dur:.85+mv[2]/220,mv,r:1.7};b.fcd=2.4+Math.random()*2.2;o3Toast(`${N[f.id-1]} 使出 ${mv[0]}！快回避！`)}
    if(b.tel){b.tel.t+=dt;if(b.tel.t>=b.tel.dur){const T=b.tel;b.tel=null;for(let k=0;k<14;k++)o3Pt(T.x,o3G(T.x,T.y)+.2,T.y,TC[T.mv[1]],4);
      if(b.inv<=0&&Math.hypot(p.x-T.x,p.y-T.y)<T.r){const dmg=Math.max(1,Math.round(owDmg({m:f},{m},T.mv)*.8));m.hp=Math.max(0,m.hp-dmg);b.sh=.3;b.fl.push({x:p.x,y:o3G(p.x,p.y)+1.1,z:p.y,t:0,txt:"-"+dmg,c:"#ff6a6a"});
        if(m.hp<=0){b.end=1;owMsg(`💫 <b>${nm(m)}</b> 倒下了…已收回寶可夢`);fbEnd("faint");return}}
      else b.fl.push({x:p.x,y:o3G(p.x,p.y)+1.1,z:p.y,t:0,txt:"回避！",c:"#9fe"})}}}
  for(const q of b.fl)q.t+=dt;b.fl=b.fl.filter(q=>q.t<1.1)}
function fbDraw(c,t){const b=O3.fb;if(!b)return;const o={};
  if(b.tel){const T=b.tel,gy=o3G(T.x,T.y)+.05,k=T.t/T.dur,n=28;c.strokeStyle="rgba(255,"+Math.round(90+120*(1-k))+",70,"+(.55+.4*Math.sin(t*20))+")";c.lineWidth=2;c.fillStyle="rgba(255,60,40,"+(.12+.22*k)+")";c.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283;o3P(T.x+Math.cos(a)*T.r,gy,T.y+Math.sin(a)*T.r,o);if(o.z<0)continue;if(i==0)c.moveTo(o.x,o.y);else c.lineTo(o.x,o.y)}c.fill();c.stroke();
    c.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,r=T.r*k;o3P(T.x+Math.cos(a)*r,gy,T.y+Math.sin(a)*r,o);if(o.z<0)continue;if(i==0)c.moveTo(o.x,o.y);else c.lineTo(o.x,o.y)}c.stroke()}
  for(const q of b.pr){const col=TC[q.ty]||"#fff";for(let i=0;i<q.h.length;i++){o3P(q.h[i][0],q.h[i][1],q.h[i][2],o);if(o.z<0)continue;c.globalAlpha=i/q.h.length*.6;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,Math.max(1,(q.big?.34:.22)*o.k*i/q.h.length),0,6.283);c.fill()}c.globalAlpha=1;
    o3P(q.x,q.y,q.z,o);if(o.z<0)continue;const r=(q.big?.55:.36)*o.k,g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,r*1.8);g.addColorStop(0,"#fff");g.addColorStop(.35,col);g.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,r*1.8,0,6.283);c.fill();
    if(q.ty==4){c.strokeStyle="#fff7a0";c.lineWidth=1.6;c.beginPath();c.moveTo(o.x-r*2,o.y);for(let i=1;i<=4;i++)c.lineTo(o.x-r*2+i*r,o.y+(i%2?-r:r));c.stroke()}}
  for(const q of b.fl){o3P(q.x,q.y+q.t*.9,q.z,o);if(o.z<0)continue;c.globalAlpha=Math.min(1,(1.1-q.t)*2);c.font="bold 13px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";c.strokeText(q.txt,o.x,o.y);c.fillStyle=q.c;c.fillText(q.txt,o.x,o.y);c.globalAlpha=1}}
function fbHud(c,t){const b=O3.fb;if(!b)return;const w=b.w,f=w.f,m=G.mons[b.u];if(!m)return;
  // 野生血條（上方中央）
  c.fillStyle="#0a1022";c.fillRect(6,46,128,34);c.strokeStyle="#ff7a6a";c.lineWidth=1.5;c.strokeRect(6,46,128,34);c.font="bold 11px sans-serif";c.textAlign="left";c.fillStyle="#fff";c.fillText(N[f.id-1]+(f.s?" ✨":"")+" Lv"+f.L,12,59);
  const r=Math.max(0,f.hp/mh(f));c.fillStyle="#222";c.fillRect(12,65,116,7);c.fillStyle=r>.5?"#5c5":r>.2?"#ec4":"#e44";c.fillRect(12,65,116*r,7);c.font="8px sans-serif";c.fillStyle="#fbb";c.fillText(Math.max(0,f.hp)+"/"+mh(f),12,78);
  // 我方
  c.fillStyle="rgba(10,16,34,.8)";c.fillRect(6,84,128,32);c.strokeStyle="#5ad";c.strokeRect(6,84,128,32);c.fillStyle="#fff";c.font="bold 11px sans-serif";c.fillText(nm(m)+" Lv"+m.L,12,97);
  const r2=Math.max(0,m.hp/mh(m));c.fillStyle="#222";c.fillRect(12,102,116,6);c.fillStyle=r2>.5?"#5c5":r2>.2?"#ec4":"#e44";c.fillRect(12,102,116*r2,6);c.font="8px sans-serif";c.fillStyle="#cde";c.fillText(m.hp+"/"+mh(m),12,113);
  // 招式按鈕（阿爾宙斯式：右側直列）
  for(let i=0;i<b.mv.length;i++){const mv=b.mv[i],bx=266,by=134+i*26,rdy=b.cd[i]<=0,k=b.mx[i]?b.cd[i]/b.mx[i]:0;c.fillStyle="rgba(10,16,34,.82)";c.fillRect(bx,by,80,24);c.fillStyle=TC[mv[1]]||"#888";c.globalAlpha=rdy?.9:.35;c.fillRect(bx,by,6,24);c.fillRect(bx,by+21,80,3);c.globalAlpha=1;
    if(!rdy){c.fillStyle="rgba(0,0,0,.55)";c.fillRect(bx+6,by,74*k,24)}
    c.strokeStyle=rdy?"rgba(255,255,255,.8)":"rgba(255,255,255,.25)";c.lineWidth=1.5;c.strokeRect(bx,by,80,24);c.fillStyle=rdy?"#fff":"#889";c.font="bold 10px sans-serif";c.textAlign="left";c.fillText(mv[0].slice(0,6),bx+10,by+12);c.font="8px sans-serif";c.fillStyle=rdy?"#fc8":"#778";c.fillText("威力"+mv[2]+"  ["+(i+1)+"]",bx+10,by+21)}
  if(b.dcd>0){c.fillStyle="rgba(0,0,0,.5)";c.beginPath();c.moveTo(262,318);c.arc(262,318,21,-1.5708,-1.5708+6.283*(b.dcd/1.1));c.closePath();c.fill()}}
{const _p=o3Pre;o3Pre=function(dt){_p(dt);if(S!="world")return;try{
  if(O3.fb){fbPre(dt)}else if(!O3.ball&&OW.cd<=0&&G.ow.m!=2&&G.ow.m!=1){for(const w of OW.W)if(w.al&&Math.hypot(w.x-OW.px,w.y-OW.py)<1.6){fbStart(w);break}}}catch(e){console.error(e)}}}
{const _f=o3Fx;o3Fx=function(c,dt,t,night){try{fbStep(dt)}catch(e){console.error(e)}_f(c,dt,t,night);try{fbDraw(c,t)}catch(e){console.error(e)}}}
{const _h=o3Hud;o3Hud=function(c,t){_h(c,t);try{fbHud(c,t)}catch(e){console.error(e)}}}
o3Battle=function(w){fbStart(w)};
{const _o=o3Out;o3Out=function(){if(O3.fb){fbEnd("flee");return}_o()}}
{const _fi=o3Fight;o3Fight=function(){if(O3.fb){fbDodge();return}_fi()}}
