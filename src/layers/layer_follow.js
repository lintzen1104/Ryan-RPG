// ===== v220 寶可夢跟隨系統（規範 3.8）=====
// 原本派出的夥伴直線飛向玩家身後一點（會穿牆、穿水、穿過玩家，14 格外瞬移）。改成：
// ・沿著玩家走過的足跡（麵包屑，每 .25 格一點）走到身後約 1.7 格，所以只走玩家走過的可走路線，不會卡進牆或山。
// ・速度：一般跟上玩家速度，落後越多越快（最多 ×1.8），靠近時減速，不會衝過頭；最少保持 .95 格，靠太近就往側邊讓開。
// ・停留行為：玩家停下 1.2 秒後，夥伴在玩家 1.4–2.6 格內找空地閒逛（每 3–6 秒換點）、停下時轉頭看玩家，偶爾看向附近的野生寶可夢。
// ・防卡住：2 秒沒有前進且離玩家 >3.5 格、或距離 >11 格、或玩家騎乘／游泳／傳送／進出室內 → 光點特效，瞬移回玩家身後的空地。
// ・朝向：把移動方向（停下時看向玩家／目標）寫入 p.vx/p.vy，3D 模型（w3obj atPose）會依此轉身。
// 衝刺攻擊（O3.dash）、指定站位（p.stay）、騎乘時仍交給原本邏輯。不新增存檔欄位。
const FL={tr:[],stuck:0,lastD:0,idle:0,wt:null,wtT:0,lpx:null,lpy:null,ok:0};
function flFree(x,y){try{const t=owT(Math.floor(x),Math.floor(y));if(OWB(t))return false;if(t===3&&!(typeof RD!="undefined"&&RD.brT&&RD.brT.size&&rdDeck(x,y)!=null))return false;return true}catch(e){return false}}
function flBehind(){const p={x:OW.px,y:OW.py};for(const r of[1.6,1.2,2.2,.9,2.8])for(let a=0;a<12;a++){const ang=(O3.yaw||0)+a*.5236*(a%2?1:-1)*.5,x=OW.px+Math.sin(ang)*r,y=OW.py+Math.cos(ang)*r;if(flFree(x,y))return{x,y}}return p}
function flWarp(p,why){const q=flBehind();try{for(let k=0;k<18;k++)o3Pt(p.x,o3G(p.x,p.y)+.5,p.y,"#e8f6ff",2.4)}catch(_){}p.x=q.x;p.y=q.y;FL.tr.length=0;FL.stuck=0;
 try{for(let k=0;k<22;k++)o3Pt(p.x,o3G(p.x,p.y)+.5,p.y,"#ffffff",2.6)}catch(_){}}
function flStep(p,dt){const px=OW.px,py=OW.py;
 // 足跡
 const T=FL.tr,last=T[T.length-1];if(!last||Math.hypot(px-last[0],py-last[1])>.25){T.push([px,py]);if(T.length>80)T.shift()}
 const pj=FL.lpx==null?0:Math.hypot(px-FL.lpx,py-FL.lpy);FL.lpx=px;FL.lpy=py;
 const dP=Math.hypot(p.x-px,p.y-py),mv=OW.moving;
 if(pj>3||dP>11||!flFree(p.x,p.y)&&dP>1.5){flWarp(p);return}
 let tx,ty,sp;const pspd=Math.min(9,pj/Math.max(dt,.001));
 if(mv){FL.idle=0;FL.wt=null;
  // 沿足跡往回找離玩家 1.7 格的點
  let acc=0,tgt=null;for(let i=T.length-1;i>0;i--){acc+=Math.hypot(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]);if(acc>=1.7){tgt=T[i-1];break}}
  if(!tgt){const dd=Math.hypot(p.x-px,p.y-py);if(dd>1.7){tx=px+(p.x-px)/dd*1.7;ty=py+(p.y-py)/dd*1.7}else{tx=p.x;ty=p.y}}else{tx=tgt[0];ty=tgt[1]}const lag=Math.hypot(tx-p.x,ty-p.y);sp=Math.max(1.2,pspd)*(1+Math.min(.8,lag*.35));
  // 刪掉已經走過的足跡點
  while(T.length>2&&Math.hypot(T[0][0]-p.x,T[0][1]-p.y)<.35)T.shift()}
 else{FL.idle+=dt;if(FL.idle<1.2){tx=p.x;ty=p.y;sp=0}
  else{FL.wtT-=dt;if(!FL.wt||FL.wtT<=0){FL.wtT=3+Math.random()*3;let ok=null;for(let k=0;k<10&&!ok;k++){const a=Math.random()*6.283,r=1.4+Math.random()*1.2,x=px+Math.cos(a)*r,y=py+Math.sin(a)*r;if(flFree(x,y)&&flLine(p.x,p.y,x,y))ok={x,y}}FL.wt=ok||{x:p.x,y:p.y};FL.wt.look=Math.random()<.3}
   tx=FL.wt.x;ty=FL.wt.y;sp=1.3}}
 // 目標不靠近玩家 1.1 格內
 {const qx=tx-px,qy=ty-py,qd=Math.hypot(qx,qy);if(qd<1.1){const ux=qd>.01?qx/qd:p.x-px,uy=qd>.01?qy/qd:p.y-py,ul=Math.hypot(ux,uy)||1;tx=px+ux/ul*1.1;ty=py+uy/ul*1.1}}
 // 移動
 let dx=tx-p.x,dy=ty-p.y,L=Math.hypot(dx,dy);p.mv=L>.12&&sp>0;
 if(p.mv){const st=Math.min(L,sp*dt),nx=p.x+dx/L*st,ny=p.y+dy/L*st;
  if(flFree(nx,ny)){p.x=nx;p.y=ny}else if(flFree(nx,p.y))p.x=nx;else if(flFree(p.x,ny))p.y=ny;p.fl=dx<0;p.vx=dx/L;p.vy=dy/L}
 // 不要穿過／貼著玩家
 const ex=p.x-px,ey=p.y-py,ed=Math.hypot(ex,ey);if(ed<.95){const k=(.95-ed)*Math.min(1,dt*10),ux=ed>.01?ex/ed:Math.sin(O3.yaw||0),uy=ed>.01?ey/ed:Math.cos(O3.yaw||0);for(const[a,b]of[[ux,uy],[-uy,ux],[uy,-ux]]){const nx=p.x+a*k,ny=p.y+b*k;if(flFree(nx,ny)){p.x=nx;p.y=ny;break}}if(ed<.3&&!flFree(p.x,p.y))flWarp(p)}
 // 停下時朝向
 if(!p.mv){let lx=px,ly=py;if(FL.wt&&FL.wt.look&&OW.W&&OW.W.length){let b=null,bd=7;for(const w of OW.W){const d=Math.hypot(w.x-p.x,w.y-p.y);if(d<bd){bd=d;b=w}}if(b){lx=b.x;ly=b.y}}const fx=lx-p.x,fy=ly-p.y,fl=Math.hypot(fx,fy)||1;p.vx=fx/fl*.5;p.vy=fy/fl*.5;p.fl=fx<0}
 // 卡住偵測
 const dN=Math.hypot(p.x-px,p.y-py);if(mv&&dN>3.5&&dN>=FL.lastD-.02)FL.stuck+=dt;else FL.stuck=Math.max(0,FL.stuck-dt*2);FL.lastD=dN;if(FL.stuck>2)flWarp(p)}
function flLine(x0,y0,x1,y1){const n=Math.ceil(Math.hypot(x1-x0,y1-y0)/.3);for(let i=1;i<=n;i++){const u=i/n;if(!flFree(x0+(x1-x0)*u,y0+(y1-y0)*u))return false}return true}
{const _f=o3Fx;o3Fx=function(c,dt,t,night){const p=O3.cp,use=O3.out&&p&&!O3.dash&&!p.stay&&!G.ow.m&&!(typeof N12!="undefined"&&N12.swim);let sx,sy;if(use){sx=p.x;sy=p.y}
 const r=_f.apply(this,arguments);
 if(use){p.x=sx;p.y=sy;try{flStep(p,Math.min(.05,dt||.016))}catch(e){console.error("follow",e)}FL.ok=1}else if(O3.out&&p&&(G.ow.m||(typeof N12!="undefined"&&N12.swim))){FL.tr.length=0;FL.wasRide=1}
 if(use&&FL.wasRide){FL.wasRide=0;flWarp(p)}return r}}
