// ===== v168 精緻化：大世界建築／天空太陽與光束／環境粒子／全介面按鈕與卡片質感／橫向對戰光影 =====
// 建築：原本每格一個方盒＋平頂＋煙囪，改成整棟繪製（石基座、木框牆、分層窗戶、拱門、斜屋頂瓦片、單一煙囪、招牌徽章）。
// 一棟建築只在「本幀有被推入的牆格中離鏡頭最近的一格」畫一次，深度排序沿用原本的格子順序。
const PB_SUN=(()=>{const v=[-.5,.75,-.42],l=Math.hypot(v[0],v[1],v[2]);return v.map(a=>a/l)})(),PB_BL={};
function pbIsB(t){return t>=11&&t<=16||t==19}
function pbBlock(tx,ty){const key=ty*OWN+tx;if(PB_BL[key])return PB_BL[key];const st=[[tx,ty]],seen=new Set([key]),L=[];
 while(st.length){const[x,y]=st.pop();L.push([x,y]);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=ny*OWN+nx;if(nx<0||ny<0||nx>=OWN||ny>=OWN||seen.has(k)||L.length>40)continue;if(pbIsB(OW.T[k])){seen.add(k);st.push([nx,ny])}}}
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,door=null,wt=19;for(const[x,y]of L){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x+1);y1=Math.max(y1,y+1);const t=OW.T[y*OWN+x];if(t==12||t==14||t==16)door=[x,y,t];else wt=t}
 let side=2;if(door){side=door[1]==y1-1?2:door[1]==y0?0:door[0]==x0?3:1}
 const b={x0,y0,x1,y1,L,door,wt,side,f:-1};for(const[x,y]of L)PB_BL[y*OWN+x]=b;return b}
const PB_ST={11:{w:[246,236,218],r:[214,64,60],tr:[122,82,56],H:2.1,nm:"pc"},13:{w:[234,238,246],r:[56,110,214],tr:[86,96,120],H:2.1,nm:"shop"},15:{w:[238,224,190],r:[200,150,44],tr:[120,84,40],H:2.4,nm:"gym"},19:{w:[178,170,160],r:[126,86,60],tr:[96,70,52],H:1.4,nm:"hut",stone:1}};
function pbCol(rgb,n,night,dd,fog,mul){const d=n?Math.max(0,n[0]*PB_SUN[0]+n[1]*PB_SUN[1]+n[2]*PB_SUN[2]):.6,l=(.6+.45*d)*(mul||1)*(1-night*.55);return o3Rgb(o3Mix([rgb[0]*l,rgb[1]*l,rgb[2]*l],fog,dd*dd*.9),1)}
function pbProj(P){const r=[];for(const p of P){const o=o3P(p[0],p[1],p[2],{});if(o.z<0)return null;r.push(o)}return r}
function pbPath(c,Q){c.beginPath();c.moveTo(Q[0].x,Q[0].y);for(let i=1;i<Q.length;i++)c.lineTo(Q[i].x,Q[i].y);c.closePath()}
function pbPoly(c,P,fill,stroke,lw){const Q=pbProj(P);if(!Q)return null;pbPath(c,Q);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke()}return Q}
function pbVis(cx,cy,cz,n){const c=O3.cam;return(cx-c.x)*n[0]+(cy-c.y)*n[1]+(cz-c.z)*n[2]<0}
// 牆面上 (u,v) → 世界座標：起點 a、水平方向 e（單位）、長度 len、底高 g
function pbW(F,u,v,out){return[F.a[0]+F.e[0]*u+F.n[0]*(out||0),F.g+v,F.a[2]+F.e[2]*u+F.n[2]*(out||0)]}
function pbRect(c,F,u0,u1,v0,v1,fill,stroke,lw,out){return pbPoly(c,[pbW(F,u0,v0,out),pbW(F,u1,v0,out),pbW(F,u1,v1,out),pbW(F,u0,v1,out)],fill,stroke,lw)}
function pbWin(c,F,u,v,w,h,night,dd,fog,t){const glow=night>.2;const gl=glow?`rgba(255,${206+30*Math.sin(t*1.7+u*3)|0},120,.96)`:pbCol([150,196,236],null,0,dd,fog,1);
 pbRect(c,F,u-w/2-.05,u+w/2+.05,v-.06,v,pbCol([90,70,58],null,night,dd,fog),null,0,.03);// 窗台
 const Q=pbRect(c,F,u-w/2,u+w/2,v,v+h,gl,pbCol(F.st.tr,null,night,dd,fog),1.4,.01);if(!Q)return;
 if(!glow){const a=Q[3],b=Q[1];const g=c.createLinearGradient(a.x,a.y,b.x,b.y);g.addColorStop(0,"rgba(255,255,255,.55)");g.addColorStop(.45,"rgba(255,255,255,0)");g.addColorStop(1,"rgba(40,70,110,.25)");pbPath(c,Q);c.fillStyle=g;c.fill()}
 else{const m=o3P(...pbW(F,u,v+h/2,.02),{});const r=Math.max(6,w*1.6*m.k);const g=c.createRadialGradient(m.x,m.y,0,m.x,m.y,r);g.addColorStop(0,`rgba(255,200,110,${.35*night})`);g.addColorStop(1,"rgba(255,200,110,0)");c.fillStyle=g;c.fillRect(m.x-r,m.y-r,r*2,r*2)}
 c.strokeStyle=pbCol(F.st.tr,null,night,dd,fog);c.lineWidth=1;const p=pbProj([pbW(F,u,v,.015),pbW(F,u,v+h,.015),pbW(F,u-w/2,v+h*.55,.015),pbW(F,u+w/2,v+h*.55,.015)]);if(p){c.beginPath();c.moveTo(p[0].x,p[0].y);c.lineTo(p[1].x,p[1].y);c.moveTo(p[2].x,p[2].y);c.lineTo(p[3].x,p[3].y);c.stroke()}
 // 窗板
 pbRect(c,F,u-w/2-.12,u-w/2-.01,v,v+h,pbCol(F.st.r,null,night,dd,fog,.8),null,0,.02);pbRect(c,F,u+w/2+.01,u+w/2+.12,v,v+h,pbCol(F.st.r,null,night,dd,fog,.8),null,0,.02)}
function pbDoor(c,F,u,night,dd,fog,b){const w=.56,h=.95,P=[];for(let i=0;i<=8;i++){const a=Math.PI*i/8;P.push(pbW(F,u+Math.cos(a)*w/2,h-w/2+Math.sin(a)*w/2,.02))}
 pbPoly(c,[pbW(F,u-w/2-.1,0,.02),...[...Array(9)].map((_,i)=>{const a=Math.PI*(1-i/8);return pbW(F,u+Math.cos(a)*(w/2+.1),h-w/2+Math.sin(a)*(w/2+.1),.02)}),pbW(F,u+w/2+.1,0,.02)],pbCol([150,140,128],F.n,night,dd,fog));
 const Q=pbPoly(c,[pbW(F,u+w/2,0,.03),...P.map(p=>p),pbW(F,u-w/2,0,.03)].map((p,i)=>i==0||i==10?p:[p[0]+F.n[0]*.01,p[1],p[2]+F.n[2]*.01]),pbCol([110,66,40],F.n,night,dd,fog),pbCol([60,36,22],null,night,dd,fog),1.2);
 if(Q){const m=pbProj([pbW(F,u,0,.04),pbW(F,u,h-w/2,.04)]);if(m){c.strokeStyle=pbCol([70,40,24],null,night,dd,fog);c.lineWidth=1;c.beginPath();c.moveTo(m[0].x,m[0].y);c.lineTo(m[1].x,m[1].y);c.stroke()}const k=pbProj([pbW(F,u+w*.32,.45,.05)]);if(k){c.fillStyle="#f0c860";c.beginPath();c.arc(k[0].x,k[0].y,Math.max(1,.035*k[0].k),0,6.283);c.fill()}}
 // 門前石階
 pbPoly(c,[pbW(F,u-.45,.0,.02),pbW(F,u+.45,.0,.02),pbW(F,u+.45,.0,.34),pbW(F,u-.45,.0,.34)],pbCol([168,160,150],[0,1,0],night,dd,fog));
 // 招牌
 const nm=b.st.nm,sv=h+.32;if(nm=="pc"){const C=[];for(let i=0;i<20;i++){const a=i/20*6.283;C.push(pbW(F,u+Math.cos(a)*.26,sv+Math.sin(a)*.26,.05))}const Q2=pbPoly(c,C,"#fff",pbCol([40,40,40],null,night,dd,fog),1.5);if(Q2){const T=[];for(let i=0;i<=10;i++){const a=i/10*Math.PI;T.push(pbW(F,u+Math.cos(a)*.26,sv+Math.sin(a)*.26,.055))}pbPoly(c,T,"#e8433c");pbPoly(c,[pbW(F,u-.26,sv-.025,.06),pbW(F,u+.26,sv-.025,.06),pbW(F,u+.26,sv+.025,.06),pbW(F,u-.26,sv+.025,.06)],"#333");const cc=[];for(let i=0;i<12;i++){const a=i/12*6.283;cc.push(pbW(F,u+Math.cos(a)*.08,sv+Math.sin(a)*.08,.065))}pbPoly(c,cc,"#fff","#333",1.2)}}
 else if(nm=="shop"){// 條紋遮陽棚
  for(let i=0;i<6;i++){const a=u-.6+i*.2,bb=a+.2;pbPoly(c,[pbW(F,a,h+.18,.02),pbW(F,bb,h+.18,.02),pbW(F,bb,h-.08,.5),pbW(F,a,h-.08,.5)],i%2?"#f4f4f4":pbCol([56,110,214],[F.n[0],.7,F.n[2]],night,dd,fog))}
  pbRect(c,F,u-.42,u+.42,h+.3,h+.62,pbCol([56,110,214],F.n,night,dd,fog,1.1),"#fff",1.2,.04)}
 else if(nm=="gym"){pbRect(c,F,u-.5,u+.5,h+.24,h+.6,pbCol([60,48,30],F.n,night,dd,fog),"#f2c84a",1.6,.04);const s=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i/10*6.283,r=i%2?.07:.15;s.push(pbW(F,u+Math.cos(a)*r,h+.42-Math.sin(a)*r,.06))}pbPoly(c,s,"#f2c84a");
  for(const du of[-.62,.62]){pbRect(c,F,u+du-.08,u+du+.08,0,h+.1,pbCol([236,228,210],F.n,night,dd,fog),pbCol([150,140,120],null,night,dd,fog),1,.12)}}}
function pbDraw(c,b,t,night,fog){const st=b.st=PB_ST[b.wt]||PB_ST[19],H=st.H,x0=b.x0+.04,x1=b.x1-.04,z0=b.y0+.04,z1=b.y1-.04;
 let g=1e9;for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1]])g=Math.min(g,o3G(x,z));const cx=(x0+x1)/2,cz=(z0+z1)/2,o=o3P(cx,g,cz,{});if(o.z<0)return;const dd=o3Fd(o.z);
 const alongX=(x1-x0)>=(z1-z0)-.01,rh=Math.min(1.25,((alongX?z1-z0:x1-x0)/2)*.95),ov=.22,eave=g+H,top=eave+rh;
 // 地面陰影（往太陽反方向拖）
 c.fillStyle=`rgba(0,0,0,${.26*(1-night*.5)})`;pbPoly(c,[[x0-.15,g+.02,z0-.15],[x1+.15,g+.02,z0-.15],[x1+.15,g+.02,z1+.15],[x1+1.05,g+.02,z1+.85],[x0+.75,g+.02,z1+.85],[x0-.15,g+.02,z1+.15]],c.fillStyle);
 // 石基座
 const pl=.22,bx0=x0-.08,bx1=x1+.08,bz0=z0-.08,bz1=z1+.08;
 const W4=[{a:[bx0,0,bz1],e:[1,0,0],n:[0,0,1],len:bx1-bx0},{a:[bx1,0,bz1],e:[0,0,-1],n:[1,0,0],len:bz1-bz0},{a:[bx1,0,bz0],e:[-1,0,0],n:[0,0,-1],len:bx1-bx0},{a:[bx0,0,bz0],e:[0,0,1],n:[-1,0,0],len:bz1-bz0}];
 for(const F of W4){F.g=g-.3;const mu=F.len/2,m=pbW(F,mu,.3);if(!pbVis(m[0],m[1],m[2],F.n))continue;pbRect(c,F,0,F.len,0,pl+.3,pbCol([142,136,130],F.n,night,dd,fog),pbCol([90,86,82],null,night,dd,fog),1)}
 pbPoly(c,[[bx0,g+pl,bz0],[bx1,g+pl,bz0],[bx1,g+pl,bz1],[bx0,g+pl,bz1]],pbCol([160,154,146],[0,1,0],night,dd,fog));
 // 牆（含山牆三角）
 const Fs=[{a:[x0,0,z1],e:[1,0,0],n:[0,0,1],len:x1-x0,s:2},{a:[x1,0,z1],e:[0,0,-1],n:[1,0,0],len:z1-z0,s:1},{a:[x1,0,z0],e:[-1,0,0],n:[0,0,-1],len:x1-x0,s:0},{a:[x0,0,z0],e:[0,0,1],n:[-1,0,0],len:z1-z0,s:3}];
 const gabF=F=>alongX?(F.s==1||F.s==3):(F.s==0||F.s==2);
 for(const F of Fs){F.g=g+pl;F.st=st;const hh=H-pl,m=pbW(F,F.len/2,hh/2);if(!pbVis(m[0],m[1],m[2],F.n))continue;
  const P=[pbW(F,0,0),pbW(F,F.len,0),pbW(F,F.len,hh)];if(gabF(F))P.push(pbW(F,F.len/2,hh+rh));P.push(pbW(F,0,hh));
  const Q=pbPoly(c,P,pbCol(st.stone?[st.w[0],st.w[1],st.w[2]]:st.w,F.n,night,dd,fog));if(!Q)continue;
  // 牆底陰影漸層（AO）
  const a0=o3P(...pbW(F,F.len/2,0),{}),a1=o3P(...pbW(F,F.len/2,.7),{});const ag=c.createLinearGradient(a0.x,a0.y,a1.x,a1.y);ag.addColorStop(0,"rgba(30,20,10,.32)");ag.addColorStop(1,"rgba(30,20,10,0)");pbPath(c,Q);c.fillStyle=ag;c.fill();
  if(st.stone){c.strokeStyle=pbCol([120,114,106],null,night,dd,fog);c.lineWidth=.8;for(let v=.25;v<hh;v+=.25){const p=pbProj([pbW(F,0,v,.005),pbW(F,F.len,v,.005)]);if(p){c.beginPath();c.moveTo(p[0].x,p[0].y);c.lineTo(p[1].x,p[1].y);c.stroke()}}}
  else{// 木框：角柱、樓層樑
   const tc=pbCol(st.tr,F.n,night,dd,fog);pbRect(c,F,0,.1,0,hh,tc,null,0,.01);pbRect(c,F,F.len-.1,F.len,0,hh,tc,null,0,.01);pbRect(c,F,0,F.len,hh-.1,hh,tc,null,0,.01);if(H>1.9)pbRect(c,F,0,F.len,hh*.5-.05,hh*.5+.05,tc,null,0,.01)}
  // 窗與門
  const isDoor=F.s==b.side&&!st.stone||F.s==2&&st.stone,nw=Math.max(1,Math.round(F.len/1.05)),fl=H>1.9?2:1;
  for(let f=0;f<fl;f++)for(let i=0;i<nw;i++){const u=(i+.5)*F.len/nw;if(isDoor&&f==0&&Math.abs(u-F.len/2)<.75)continue;pbWin(c,F,u,f?hh*.5+.22:.3,.34,.4,night,dd,fog,t)}
  if(gabF(F)&&!st.stone){const Cc=[];for(let i=0;i<14;i++){const a=i/14*6.283;Cc.push(pbW(F,F.len/2+Math.cos(a)*.16,hh+rh*.42+Math.sin(a)*.16,.01))}pbPoly(c,Cc,night>.2?"rgba(255,214,130,.95)":pbCol([150,196,236],null,0,dd,fog),pbCol(st.tr,null,night,dd,fog),1.5)}
  if(isDoor)pbDoor(c,F,F.len/2,night,dd,fog,b)}
 // 屋頂（兩斜面，出簷 ov）
 const R=alongX?[{P:[[x0-ov,eave-.1,z1+ov],[x1+ov,eave-.1,z1+ov],[x1+ov,top,cz],[x0-ov,top,cz]],n:[0,(z1-z0)/2,rh]},{P:[[x1+ov,eave-.1,z0-ov],[x0-ov,eave-.1,z0-ov],[x0-ov,top,cz],[x1+ov,top,cz]],n:[0,(z1-z0)/2,-rh]}]
  :[{P:[[x1+ov,eave-.1,z1+ov],[x1+ov,eave-.1,z0-ov],[cx,top,z0-ov],[cx,top,z1+ov]],n:[rh,(x1-x0)/2,0]},{P:[[x0-ov,eave-.1,z0-ov],[x0-ov,eave-.1,z1+ov],[cx,top,z1+ov],[cx,top,z0-ov]],n:[-rh,(x1-x0)/2,0]}];
 const vis=R.filter(f=>{const l=Math.hypot(f.n[0],f.n[1],f.n[2]);f.n=f.n.map(v=>v/l);const m=f.P.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]);return pbVis(m[0],m[1],m[2],f.n)});
 for(const f of vis){const Q=pbPoly(c,f.P,pbCol(st.r,f.n,night,dd,fog),pbCol(st.r,null,night,dd,fog,.55),1.2);if(!Q)continue;
  // 瓦片線
  c.strokeStyle=pbCol(st.r,null,night,dd,fog,.68);c.lineWidth=1;const[A,B,C2,D]=f.P,L=(p,q,s)=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s,p[2]+(q[2]-p[2])*s];
  for(let s=.16;s<1;s+=.16){const p=pbProj([L(A,D,s),L(B,C2,s)]);if(p){c.beginPath();c.moveTo(p[0].x,p[0].y);c.lineTo(p[1].x,p[1].y);c.stroke()}}
  const p2=pbProj([A,B]);if(p2){c.strokeStyle="rgba(0,0,0,.35)";c.lineWidth=2;c.beginPath();c.moveTo(p2[0].x,p2[0].y);c.lineTo(p2[1].x,p2[1].y);c.stroke()}}
 // 屋脊
 const rp=pbProj(alongX?[[x0-ov,top+.03,cz],[x1+ov,top+.03,cz]]:[[cx,top+.03,z0-ov],[cx,top+.03,z1+ov]]);if(rp){c.strokeStyle=pbCol(st.r,null,night,dd,fog,.5);c.lineWidth=Math.max(2,.09*o.k);c.lineCap="round";c.beginPath();c.moveTo(rp[0].x,rp[0].y);c.lineTo(rp[1].x,rp[1].y);c.stroke();c.lineCap="butt"}
 // 煙囪（一棟一支）＋煙
 if(!st.stone||1){const chx=alongX?x0+(x1-x0)*.78:cx+(x1-x0)*.22,chz=alongX?cz-(z1-z0)*.22:z0+(z1-z0)*.78,cy0=top-rh*.45,cy1=top+(st.stone?.25:.45),w=st.stone?.1:.16;
  const cf=[{a:[chx-w,0,chz+w],e:[1,0,0],n:[0,0,1],len:2*w},{a:[chx+w,0,chz+w],e:[0,0,-1],n:[1,0,0],len:2*w},{a:[chx+w,0,chz-w],e:[-1,0,0],n:[0,0,-1],len:2*w},{a:[chx-w,0,chz-w],e:[0,0,1],n:[-1,0,0],len:2*w}];
  for(const F of cf){F.g=cy0;const m=pbW(F,w,.3);if(pbVis(m[0],m[1],m[2],F.n))pbRect(c,F,0,2*w,0,cy1-cy0,pbCol([150,92,70],F.n,night,dd,fog),pbCol([80,50,40],null,night,dd,fog),.8)}
  pbPoly(c,[[chx-w-.03,cy1,chz-w-.03],[chx+w+.03,cy1,chz-w-.03],[chx+w+.03,cy1,chz+w+.03],[chx-w-.03,cy1,chz+w+.03]],pbCol([90,70,60],[0,1,0],night,dd,fog));
  for(let i=0;i<4;i++){const ph=(t*.35+i/4)%1,sp=o3P(chx+ph*.5+Math.sin(t+i)*.1,cy1+.1+ph*1.4,chz+ph*.2,{});if(sp.z<0)continue;c.fillStyle=`rgba(235,235,240,${(1-ph)*.45*(1-dd)})`;c.beginPath();c.arc(sp.x,sp.y,(.12+ph*.28)*sp.k,0,6.283);c.fill()}}}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){
 if(k==3){try{const tx=a&1023,ty=a>>10,b=pbBlock(tx,ty),W=O3W;let best=null,bz=1e9;
   for(const[x,y]of b.L){const tt=OW.T[y*OWN+x];if(!(tt>=11&&tt<=16&&tt%2==1||tt==19))continue;const o=o3P(x+.5,o3G(x+.5,y+.5),y+.5,{});if(o.z<0||o.x<-60-O3X||o.x>W+60+O3X)continue;if(o.z<bz){bz=o.z;best=x+y*OWN}}
   if(best!==tx+ty*OWN)return;pbDraw(c,b,t,night,sky.fog);return}catch(e){console.error(e)}}
 if(k==4){const tx=a&1023,ty=a>>10;if(pbIsB(OW.T[ty*OWN+tx])&&PB_BL[ty*OWN+tx]){const b=PB_BL[ty*OWN+tx],st=PB_ST[b.wt]||PB_ST[19],tt=OW.T[ty*OWN+tx],nm=tt==12?"寶可夢中心":tt==14?"商店":"道館",col=tt==12?"#e8433c":tt==14?"#3a7bd5":"#d9a52a";
   // 名稱牌浮在屋頂上方（原本 1.5 高會被新建築擋住）
   const cx=(b.x0+b.x1)/2,cz=(b.y0+b.y1)/2,g=o3G(cx,cz),o=o3P(cx,g+st.H+1.9+Math.sin(t*2+tx)*.06,cz,{});if(o.z<0)return;const fs=Math.max(8,.34*o.k);c.font="900 "+fs+"px system-ui,sans-serif";c.textAlign="center";const w=c.measureText(nm).width+fs*1.4,h=fs*1.55;
   c.fillStyle="rgba(14,18,30,.72)";c.beginPath();c.roundRect?c.roundRect(o.x-w/2,o.y-h/2,w,h,h/2):c.rect(o.x-w/2,o.y-h/2,w,h);c.fill();c.strokeStyle=col;c.lineWidth=1.5;c.stroke();c.fillStyle="#fff";c.textBaseline="middle";c.fillText(nm,o.x,o.y+1);c.textBaseline="alphabetic";
   c.fillStyle=col;c.beginPath();c.moveTo(o.x-4,o.y+h/2);c.lineTo(o.x+4,o.y+h/2);c.lineTo(o.x,o.y+h/2+5);c.fill();return}}
 return _o.apply(this,arguments)}}

// ===== 天空：太陽、光暈、光束（白天） =====
let PB_SF=-1;
{const _cl=o3CloudLayer;o3CloudLayer=function(c,x,y,w,h,t,night,seed){if(PB_SF!==t){PB_SF=t;try{pbSun(c,t,night)}catch(e){}}return _cl.apply(this,arguments)}}
function pbSunPos(){const cm=O3.cam,d=[-.62,.3,-.72],l=Math.hypot(...d);return o3P(cm.x+d[0]/l*400,cm.y+d[1]/l*400,cm.z+d[2]/l*400,{})}
function pbSun(c,t,night){if(night>.6)return;const s=pbSunPos();if(s.z<0)return;const W=O3W;if(s.x<-W||s.x>2*W)return;O3.sun=s;const a=1-night/.6,ga=c.globalAlpha;c.globalAlpha=1;
 const g=c.createRadialGradient(s.x,s.y,0,s.x,s.y,W*.55);g.addColorStop(0,`rgba(255,250,225,${.85*a})`);g.addColorStop(.08,`rgba(255,236,180,${.55*a})`);g.addColorStop(.35,`rgba(255,214,150,${.16*a})`);g.addColorStop(1,"rgba(255,214,150,0)");c.fillStyle=g;c.fillRect(s.x-W*.55,s.y-W*.55,W*1.1,W*1.1);
 c.fillStyle=`rgba(255,255,244,${a})`;c.beginPath();c.arc(s.x,s.y,9,0,6.283);c.fill();c.globalAlpha=ga}
// 光束＋環境粒子（花粉／螢火蟲）：在物件之後、天氣與暗角之前
const PB_MO=[];
{const _fx=o3Fx;o3Fx=function(c,dt,t,night){_fx.apply(this,arguments);try{pbAmb(c,dt,t,night)}catch(e){}}}
function pbAmb(c,dt,t,night){const W=O3W,px=OW.px,py=OW.py,s=O3.sun;
 const rain=O3.rain!==0&&owh(Math.floor(Date.now()/150000),0,5)<.25;if(!rain&&s&&s.z>0&&night<.5&&s.y<W*.6&&s.x>-W*.3&&s.x<W*1.3){const a=(1-night*2)*.07;c.save();c.globalCompositeOperation="lighter";for(let i=0;i<5;i++){const an=1.0+i*.22+Math.sin(t*.15+i)*.04,len=W*1.3,sp=.05+(i%2)*.03;const g=c.createLinearGradient(s.x,s.y,s.x+Math.cos(an)*len,s.y+Math.sin(an)*len);g.addColorStop(0,`rgba(255,230,170,${a})`);g.addColorStop(1,"rgba(255,230,170,0)");c.fillStyle=g;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x+Math.cos(an-sp)*len,s.y+Math.sin(an-sp)*len);c.lineTo(s.x+Math.cos(an+sp)*len,s.y+Math.sin(an+sp)*len);c.closePath();c.fill()}c.restore()}
 O3.sun=null;
 const n=night>.3?34:22;while(PB_MO.length<n)PB_MO.push({x:px+(Math.random()-.5)*16,z:py+(Math.random()-.5)*16,h:.3+Math.random()*2.2,p:Math.random()*6.28,v:.2+Math.random()*.3});if(PB_MO.length>n)PB_MO.length=n;
 const fd=night>.3;c.save();c.globalCompositeOperation="lighter";for(const m of PB_MO){m.p+=dt*m.v*2;m.x+=Math.sin(m.p)*dt*.25;m.z+=Math.cos(m.p*.7)*dt*.25;m.h+=Math.sin(m.p*1.3)*dt*.15;if(Math.hypot(m.x-px,m.z-py)>9){m.x=px+(Math.random()-.5)*16;m.z=py+(Math.random()-.5)*16}
  const o=o3P(m.x,o3G(m.x,m.z)+m.h,m.z,{});if(o.z<0||o.z>O3.fe)continue;const bl=fd?.5+.5*Math.sin(t*3+m.p*3):.8,r=Math.min(fd?3:2.2,Math.max(1.2,(fd?.06:.035)*o.k));
  c.globalAlpha=fd?.9*bl:.5*bl;c.drawImage(pbDot(fd),o.x-r*4,o.y-r*4,r*8,r*8)}c.globalAlpha=1;c.restore()}
const PB_DOT=[];function pbDot(fd){const i=fd?1:0;if(PB_DOT[i])return PB_DOT[i];const c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d"),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,fd?"rgb(210,255,120)":"rgb(255,250,210)");g.addColorStop(.3,fd?"rgba(210,255,120,.5)":"rgba(255,250,210,.4)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,32,32);return PB_DOT[i]=c}

// ===== 全介面質感：按鈕光澤／按壓回饋、卡片層次、頁面淡入；橫向對戰光影 =====
(function(){const st=document.createElement("style");st.textContent=`
button{background-image:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 48%,rgba(0,0,0,.14));box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 2px 5px rgba(0,0,0,.32);transition:transform .08s,filter .12s,box-shadow .12s;text-shadow:0 1px 1px rgba(0,0,0,.35)}
button:active{transform:translateY(1px) scale(.97);filter:brightness(1.15);box-shadow:inset 0 2px 4px rgba(0,0,0,.35)}
button:disabled{filter:grayscale(.6)}
.card{background-image:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,0) 40%);box-shadow:inset 0 0 0 1px rgba(150,180,255,.08),0 4px 14px rgba(0,0,0,.28)}

@keyframes pbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.bar,.hb{box-shadow:inset 0 1px 2px rgba(0,0,0,.5)}.bar i{background-image:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 60%)}
.svS::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:4;background:radial-gradient(ellipse 120% 90% at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.38) 100%),linear-gradient(115deg,rgba(255,240,200,.16) 0%,rgba(255,240,200,0) 38%);mix-blend-mode:normal}
`;document.head.appendChild(st)})();
// 草原裝飾石：原本兩個灰色橢圓（遠看像月牙），改用 Blender 岩石立牌
{const _d=o3Decor;o3Decor=function(c,a,t,night,fog){try{const tx=a&1023,ty=a>>10,b=o3BioId(tx,ty);if(b==0||b==1||b==5||b==6){const hh=owh(tx,ty,51);const P=hh<.3?null:hh<.48?["flower"+(owh(tx,ty,52)>.5?1:0),.6,1]:hh<.6?["mush0",.55,0]:hh<.72?["stump0",.7,0]:hh<.83?["log0",.7,0]:hh<.93?["pillar0",.95,0]:["lantern0",.8,0];if(P&&(b!=1||hh>.48)&&wpImg(P[0])){const x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6;o3Shadow(c,x,z,.35*P[1]/.6,.2);if(wpDraw(c,P[0],x,z,P[1],t,night,fog,P[2]))return}}if(b==0||b==4){const n="rock"+(owh(tx,ty,44)>.5?1:0);if(wpImg(n)){const x=tx+.5+(owh(tx,ty,42)-.5)*.7,z=ty+.5+(owh(tx,ty,43)-.5)*.7,sz=.8+owh(tx,ty,44)*.6;o3Shadow(c,x,z,.4*sz,.22);
  if(wpDraw(c,n,x,z,.55*sz,t,Math.max(night,b==4?.5:0),fog,0))return}}}catch(e){}return _d.apply(this,arguments)}}
// 3D 競技場：電影感暗角＋上下壓暗（插在 3D 畫布和 2D HUD 畫布之間，HUD 不受影響）
{const _i=atInit;atInit=function(){const r=_i.apply(this,arguments);try{if(AT.cv&&!AT.vg){const d=document.createElement("div");d.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 110% 85% at 50% 48%,rgba(0,0,0,0) 52%,rgba(0,0,0,.5) 100%),linear-gradient(180deg,rgba(0,0,0,.22),rgba(0,0,0,0) 22%,rgba(0,0,0,0) 80%,rgba(0,0,0,.28))";AT.cv.after(d);AT.vg=d}}catch(e){}return r}}
{const _k=atKill;atKill=function(){try{if(AT.vg){AT.vg.remove();AT.vg=null}}catch(e){}return _k.apply(this,arguments)}}
