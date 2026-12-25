// ===== v227 大陸藍圖（世界擴充規範 Phase W1：地形生成核心重建）=====
// 舊世界：base 的 owGen 噪聲地圖（陸地 31%、碎島）→ layer_terrain 把山格墊高 → 山是隨機的牆。
// 新世界：先有「設計好的大陸」——海岸線、9 個地區、3 條山系（山脊線＋主峰）、台地、火山、峽谷、主河與支流、村落／遺跡／地城的預定位置，
// 再由資料生成高度場：低地起伏 → 山脊距離場（域扭曲＋脊狀噪聲）→ 台地／平頂山／火山錐 → 侵蝕（D8 匯流刻谷＋熱力崩落）→ 峽谷與河谷切割 → 地塊（tile）由高度與坡度推出。
// 存檔：地塊與高度每次開遊戲重算，不存檔。舊存檔第一次進新世界（G.ow.wpv 不同）時角色移到城鎮；任何時候角色卡在擋路格都會被移到最近可走處。
const WP={on:1,ver:1,H:null};
// 地區：[名稱, 生態區 bio, 中心 x, y, 半徑, 種類]
const WPR=[["晨鐘平原",0,372,368,125,"plain"],["霜冠山脈",3,360,118,165,"snow"],["紅葉台地",1,232,252,82,"autumn"],["翠苔山地",0,128,372,92,"forest"],
 ["霧沼低地",5,162,548,82,"swamp"],["櫻花高原",6,600,330,96,"sakura"],["赤焰火山",4,568,565,102,"volc"],["黃沙台地",2,448,636,68,"desert"],["紫晶峽谷",7,268,628,72,"crystal"],["東丘",0,646,205,70,"plain"]];
const WPCOAST=[[60,140],[130,70],[260,50],[420,40],[560,55],[670,110],[700,230],[690,360],[705,470],[660,590],[590,670],[470,700],[360,695],[250,700],[150,660],[80,570],[40,450],[55,320],[30,230]];
// 山脊：每點 [x, y, 高度 m, 半寬 m]
const WPRIDGE=[
 {n:"霜冠山脈",snow:1,p:[[92,168,70,95],[150,140,170,140],[195,122,235,160],[262,106,215,160],[330,104,330,185],[394,108,240,165],[450,113,165,130],[502,116,215,150],[560,120,255,165],[620,152,185,140],[664,205,90,100]]},
 {n:"翠脊",p:[[152,232,95,90],[140,290,150,105],[124,380,218,122],[118,442,140,100],[112,505,70,75]]},
 {n:"熔岩脊",p:[[528,590,95,52],[474,626,52,44]]},
 {n:"櫻花脊",p:[[550,282,34,30],[602,306,42,32],[634,324,30,28]]},
];
const WPPEAK=[{n:"霜冠峰",x:330,y:104},{n:"東冠",x:560,y:120},{n:"西牙",x:195,y:122},{n:"翠脊峰",x:124,y:380},{n:"赤焰火山",x:568,y:565}];
// 台地：[x, y, rx, ry, 頂高, 傾斜(每格往 +x 增加), 斷崖寬]
const WPPLAT=[[232,252,80,54,64,0,6],[600,334,84,96,56,.12,7],[262,626,62,78,66,0,6]];
const WPMESA=[[392,596,16,46],[472,652,14,60],[494,604,11,40],[420,672,10,36],[506,650,8,30]];
const WPVOL={x:568,y:565,R:150,h:262,cr:20,cd:38};
const WPCANYON=[[306,532],[294,586],[286,620],[281,662],[272,712]];
const WPRIVER=[{n:"星脈河",p:[[358,212],[372,252],[392,300],[394,360],[381,420],[370,480],[362,560],[356,632],[362,716]],w0:3.5,w1:9},
 {n:"翠溪",p:[[208,418],[262,432],[322,446],[384,452]],w0:2.5,w1:4.5}];
const WPLAKE=[[300,178,15]];
// 村落（名稱順序與 layer_w3more 的 VN 一致）、遺跡（RU 順序）、地城（DGD 順序）
const WPVIL=[[430,298],[300,214],[402,474],[234,248],[196,500],[604,350],[184,402],[442,618],[560,214],[290,404],[226,592],[502,500]];
const WPRU=[[166,306],[514,522],[106,586],[287,621],[420,158]];
const WPDG=[[326,432],[618,606],[252,166]];
const wHy=(a,b)=>Math.sqrt(a*a+b*b);
// 快速值噪聲（查表，比逐點雜湊快約 5 倍；結果固定）
let WPNT=null;function wVN(x,y,s){if(!WPNT){WPNT=new Float32Array(65536);for(let i=0;i<65536;i++)WPNT[i]=trHash(i&255,i>>8,977)}x+=s*37.17;y+=s*91.31;const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b),i0=i&255,j0=(j&255)<<8,i1=(i+1)&255,j1=((j+1)&255)<<8;
 return(WPNT[j0|i0]*(1-u)+WPNT[j0|i1]*u)*(1-v)+(WPNT[j1|i0]*(1-u)+WPNT[j1|i1]*u)*v}
function wF(x,y,s,o){let a=.5,t=0,n=0;for(let i=0;i<(o||5);i++){t+=a*wVN(x,y,s+i*17);n+=a;x=x*2.03+11.3;y=y*2.03+7.1;a*=.5}return t/n}
function wR(x,y,s){let a=.5,t=0,n=0,w=1;for(let i=0;i<5;i++){let r=1-Math.abs(wVN(x,y,s+i*13)*2-1);r=r*r*w;w=Math.min(1,r*1.6);t+=a*r;n+=a;x=x*2.07+3.7;y=y*2.07+9.3;a*=.5}return t/n}
function wpPoly(x,y,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[xi,yi]=P[i],[xj,yj]=P[j];if((yi>y)!=(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function wpDT(N,src){const D=new Float32Array(N*N),Q=1.41421;for(let i=0;i<N*N;i++)D[i]=src(i)?0:1e9;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;let v=D[i];if(!v)continue;if(x>0&&D[i-1]+1<v)v=D[i-1]+1;if(y>0){if(D[i-N]+1<v)v=D[i-N]+1;if(x>0&&D[i-N-1]+Q<v)v=D[i-N-1]+Q;if(x<N-1&&D[i-N+1]+Q<v)v=D[i-N+1]+Q}D[i]=v}
 for(let y=N-1;y>=0;y--)for(let x=N-1;x>=0;x--){const i=y*N+x;let v=D[i];if(!v)continue;if(x<N-1&&D[i+1]+1<v)v=D[i+1]+1;if(y<N-1){if(D[i+N]+1<v)v=D[i+N]+1;if(x<N-1&&D[i+N+1]+Q<v)v=D[i+N+1]+Q;if(x>0&&D[i+N-1]+Q<v)v=D[i+N-1]+Q}D[i]=v}return D}
// 折線最近點：回傳 [距離, 參數 t(0..1 全線), 段索引, 段內 u]
function wpSeg(x,y,P){let bd=1e9,bi=0,bu=0;for(let i=0;i<P.length-1;i++){const ax=P[i][0],ay=P[i][1],bx=P[i+1][0],by=P[i+1][1],dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let u=L?((x-ax)*dx+(y-ay)*dy)/L:0;u=u<0?0:u>1?1:u;const ex=ax+dx*u-x,ey=ay+dy*u-y,d=ex*ex+ey*ey;if(d<bd){bd=d;bi=i;bu=u}}return[Math.sqrt(bd),bi,bu]}
function wpBuild(){const N=OWN,c=N/2,S=trS,F=wF;const t0=performance.now();WP.tm={};let tq=t0;const mk=k=>{const t=performance.now();WP.tm[k]=Math.round(t-tq);if(window.WPDBG&&k!='land'){let n=0,st=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!land[i])continue;n++;if(Math.hypot(H[i+1]-H[i-1],H[i+N]-H[i-N])*.5>1)st++}WP.tm[k+'_st']=+(st/n*100).toFixed(1)}tq=performance.now()};
 // ---- 陸地與地區 ----
 const land=new Uint8Array(N*N),reg=new Uint8Array(N*N),bio=new Uint8Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const wx=x+78*(F(x/120,y/120,701,4)-.5)+22*(F(x/30,y/30,702,3)-.5),wy=y+78*(F(x/120,y/120,703,4)-.5)+22*(F(x/30,y/30,704,3)-.5);
  if(x<4||y<4||x>N-5||y>N-5)continue;if(wpPoly(wx,wy,WPCOAST))land[y*N+x]=1;
  let best=0,bs=1e9;const qx=x+30*(F(x/70,y/70,705,3)-.5),qy=y+30*(F(x/70,y/70,706,3)-.5);for(let r=0;r<WPR.length;r++){const R=WPR[r],s=wHy(qx-R[2],qy-R[3])/R[4];if(s<bs){bs=s;best=r}}reg[y*N+x]=best;bio[y*N+x]=WPR[best][1]}
 // 近海小島
 for(const[ix,iy,ir]of[[700,560,10],[612,690,8],[40,610,9],[24,330,7],[650,40,9],[96,30,8]])for(let y=iy-ir-4;y<=iy+ir+4;y++)for(let x=ix-ir-4;x<=ix+ir+4;x++){if(x<4||y<4||x>N-5||y>N-5)continue;if(wHy(x-ix,y-iy)<ir*(.8+.4*F(x/8,y/8,707)))land[y*N+x]=1}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(Math.max(Math.abs(x-c),Math.abs(y-c))<70)land[y*N+x]=1;
 const DS=wpDT(N,i=>!land[i]),DL=wpDT(N,i=>land[i]);mk('land');
 // ---- 高度 ----
 const H=new Float32Array(N*N),M=new Float32Array(N*N),cliff=new Uint8Array(N*N);
 const RB=WPRIDGE.map(r=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,wm=0;for(const p of r.p){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1]);wm=Math.max(wm,p[3])}return[x0-wm-30,y0-wm-30,x1+wm+30,y1+wm+30]});
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(!land[i])continue;const ds=DS[i],rg=WPR[reg[i]][5];
  // 低地：海岸→平原；平原有緩丘
  let lo=.8+5.2*S(0,34,ds)+3.2*(F(x/55,y/55,711,4)-.5)*S(2,22,ds)+1.2*(F(x/12,y/12,712,2)-.5)*S(1,8,ds);
  const hl=F(x/85,y/85,713,3);lo+=24*S(.52,.78,hl)*S(14,40,ds)*(rg=="plain"?1:rg=="forest"?1.25:rg=="swamp"?.15:.7);
  if(rg=="swamp")lo=.6+(lo-.6)*.35;
  let h=lo,m=0;
  // 山脊
  for(let r=0;r<WPRIDGE.length;r++){const b=RB[r];if(x<b[0]||y<b[1]||x>b[2]||y>b[3])continue;const R=WPRIDGE[r];
   const wx=x+18*(F(x/85,y/85,720+r)-.5),wy=y+18*(F(x/85,y/85,730+r)-.5);const[d,si,u]=wpSeg(wx,wy,R.p);const A=R.p[si],B=R.p[si+1];
   const hr=A[2]+(B[2]-A[2])*u,w=A[3]+(B[3]-A[3])*u;const q=d/w;if(q>=1)continue;
   const rn=wR(wx/75,wy/75,740+r);let v=hr*(.38*Math.pow(1-q,1.2)+.62*Math.pow(Math.max(0,1-q/.36),1.5)*(.8+.32*rn));
   v+=3*(F(x/16,y/16,750)-.5)*(1-q);if(v>m)m=v}
  // 台地
  for(const[px,py,rx,ry,top,tilt,cw]of WPPLAT){if(Math.abs(x-px)>rx*1.12+10||Math.abs(y-py)>ry*1.12+10)continue;const wx=x+16*(F(x/30,y/30,761)-.5),wy=y+16*(F(x/30,y/30,762)-.5),e=wHy((wx-px)/rx,(wy-py)/ry);if(e>1.1)continue;
   const ed=1-S(1-cw/Math.min(rx,ry),1,e);if(ed<=0)continue;const th=top+tilt*(x-px)+7*(F(x/40,y/40,763)-.5);const ph=lo+(th-lo)*ed;if(ph>h){h=ph;if(ed>.08&&ed<.94)cliff[i]=1}}
  // 平頂山
  for(const[mx,my,mr,mh]of WPMESA){if(Math.abs(x-mx)>mr+9||Math.abs(y-my)>mr+9)continue;const d=wHy(x-mx,y-my)+4*(F(x/9,y/9,771)-.5);if(d>mr+6)continue;const ed=1-S(mr-3,mr+3,d);const ph=lo+(mh-lo)*ed;if(ph>h){h=ph;if(ed>.06&&ed<.94)cliff[i]=1}}
  if(rg=="desert")h+=2.6*Math.pow(Math.abs(Math.sin((x*.8+y*.6)/8+F(x/30,y/30,772)*6)),2)*S(4,12,ds);
  // 火山
  {const d=wHy(x-WPVOL.x,y-WPVOL.y);if(d<WPVOL.R){const k=1-d/WPVOL.R;let vh=WPVOL.h*(.6*Math.pow(k,1.15)+.4*Math.pow(Math.max(0,(k-.62)/.38),1.35))+6*(F(x/10,y/10,781)-.5)*k;if(d<WPVOL.cr+8)vh-=WPVOL.cd*(1-S(WPVOL.cr-8,WPVOL.cr+4,d));if(vh>m)m=vh}}
  // 海蝕崖
  if(rg=="forest"||rg=="snow"||rg=="autumn"||rg=="crystal"||rg=="sakura"){const q=F(x/52,y/52,791);const ch=(rg=="snow"?34:24)*S(.42,.56,q)*S(1.5,6,ds);if(ch>2&&lo+ch>h){h=Math.max(h,lo+ch);if(ds<6)cliff[i]=1}}
  M[i]=S(4,40,m);h=Math.max(h,lo+m);H[i]=h}
 mk('height');// 海蝕柱（近岸海中的岩柱）
 for(const[sx,sy,sr,sh]of[[46,300,5,34],[34,352,4,26],[70,150,4,30],[118,52,5,38],[22,470,4,24],[660,640,5,28],[698,420,4,22]]){for(let y=sy-sr-3;y<=sy+sr+3;y++)for(let x=sx-sr-3;x<=sx+sr+3;x++){if(x<4||y<4||x>N-5||y>N-5)continue;const i=y*N+x,d=wHy(x-sx,y-sy)+1.6*(F(x/5,y/5,881)-.5);if(d<sr){land[i]=1;H[i]=Math.max(H[i],sh*(1-.25*S(sr*.6,sr,d))+3*(F(x/4,y/4,882)-.5));cliff[i]=1;reg[i]=3}}}
 // 主峰保證高度
 for(const p of WPPEAK){if(p.n=="赤焰火山")continue;let mx=0,mi=-1;for(let y=p.y-14;y<=p.y+14;y++)for(let x=p.x-14;x<=p.x+14;x++){const i=y*N+x;if(H[i]>mx){mx=H[i];mi=i}}p.ix=mi%N;p.iy=(mi/N)|0;p.h=mx}
 // ---- 侵蝕：D8 匯流刻谷（兩輪）＋熱力崩落 ----
 const idx=new Int32Array(N*N),A=new Float32Array(N*N);
 for(let it=0;it<2;it++){const B=4096,cnt=new Int32Array(B+1);let hmax=1;for(let i=0;i<N*N;i++)if(land[i]&&H[i]>hmax)hmax=H[i];const bk=i=>Math.min(B-1,Math.max(0,(H[i]/hmax*(B-1))|0));
  for(let i=0;i<N*N;i++)if(land[i])cnt[bk(i)+1]++;for(let b=0;b<B;b++)cnt[b+1]+=cnt[b];const st=cnt.slice();let n=0;for(let i=0;i<N*N;i++)if(land[i]){idx[st[bk(i)]++]=i;n++}
  A.fill(0);for(let k=n-1;k>=0;k--){const i=idx[k];A[i]+=1;const x=i%N,y=(i/N)|0;let bj=-1,bh=H[i];for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N)continue;const j=Y*N+X;const dh=(H[j]-H[i])/(a&&b?1.414:1);if(H[i]+dh*0<bh&&H[j]<bh){bh=H[j];bj=j}}if(bj>=0)A[bj]+=A[i]}
  const CU=new Float32Array(N*N);for(let i=0;i<N*N;i++){if(!land[i]||cliff[i])continue;const m=M[i];if(m<.05)continue;CU[i]=Math.min(7,.38*Math.sqrt(A[i]))*m*S(6,30,H[i])}
  const CB=trBlur(trBlur(CU,N,2),N,2);for(let i=0;i<N*N;i++)if(land[i]&&!cliff[i])H[i]-=CB[i]*.8
  const H2=Float32Array.from(H);for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!land[i]||cliff[i]||M[i]<.05)continue;H2[i]=H[i]*.7+(H[i-1]+H[i+1]+H[i-N]+H[i+N])*.075}H.set(H2)}
 for(let it=0;it<10;it++){const D=new Float32Array(N*N);for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const i=y*N+x;if(!land[i]||cliff[i])continue;const T0=M[i]>.3?1.25+H[i]/70:.9;
   for(const j of[i+1,i+N]){if(!land[j]||cliff[j])continue;const d=H[i]-H[j];if(d>T0){const mv=(d-T0)*.22;D[i]-=mv;D[j]+=mv}else if(-d>T0){const mv=(-d-T0)*.22;D[i]+=mv;D[j]-=mv}}}for(let i=0;i<N*N;i++)H[i]+=D[i]}
 mk('erosion');// ---- 山腰岩棚：山核的陡坡分段，每 18–24 m 一層可以走的平台（原神璃月式層疊山壁）----
 for(let i=0;i<N*N;i++){if(!land[i]||cliff[i])continue;const m=M[i],h=H[i];if(m<.25||h<26)continue;const x=i%N,y=(i/N)|0;const st=19+6*F(x/90,y/90,871,2),t=h/st,fl=Math.floor(t),f=t-fl;
  const sh=(fl+S(.34,.94,f))*st;const w=S(.25,.55,m)*S(26,44,h)*(.45+.55*S(.3,.7,F(x/46,y/46,872,3)));H[i]=h*(1-w)+sh*w}
 // ---- 峽谷 ----
 {const P=WPCANYON;for(let y=500;y<N;y++)for(let x=200;x<380;x++){const i=y*N+x;if(!land[i])continue;const wx=x+5*(F(x/14,y/14,801)-.5);const[d,si,u]=wpSeg(wx,y,P);const t=(si+u)/(P.length-1),hw=12+3*F(x/20,y/20,802),fl=7-6*t;
   const basin=wHy(x-287,y-621);const hw2=basin<26?Math.max(hw,26-basin*.2):hw;if(d<hw2){const k=Math.pow(S(hw2*.35,hw2,d),2.2);const nh=fl+(H[i]-fl)*k;if(nh<H[i]){H[i]=nh;if(k>.05&&k<.95)cliff[i]=1}}}}
 // ---- 冰蝕谷（U 型）：從冰湖往北切進霜冠山脈 ----
 {const P=[[300,196],[297,156],[291,116],[286,78]];for(let y=50;y<230;y++)for(let x=240;x<350;x++){const i=y*N+x;if(!land[i])continue;const wx=x+6*(F(x/22,y/22,861)-.5);const[d,si,u]=wpSeg(wx,y,P);const t=(si+u)/(P.length-1),hw=26-6*t,fl=70+95*Math.pow(t,1.3);
   if(d<hw){const k=Math.pow(S(hw*.45,hw,d),.75);const nh=fl+(H[i]-fl)*k;if(nh<H[i])H[i]=nh}}}
 // ---- 河流：河道切到海平面以下，兩岸成河谷（上游較窄較陡＝瀑布口）----
 const riv=new Uint8Array(N*N);WP.riv=riv;
 for(const R of WPRIVER){const P=R.p;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of P){x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])}
  for(let y=Math.max(1,y0-30);y<Math.min(N-1,y1+30);y++)for(let x=Math.max(1,x0-30);x<Math.min(N-1,x1+30);x++){const i=y*N+x;const wx=x+6*(F(x/18,y/18,811)-.5),wy=y+6*(F(x/18,y/18,812)-.5);const[d,si,u]=wpSeg(wx,wy,P);const t=(si+u)/(P.length-1);
   const hw=R.w0+(R.w1-R.w0)*t,bank=7+14*S(0,.35,t);if(d>hw+bank)continue;if(t<.02&&d>hw)continue;
   if(d<hw){H[i]=-1.1-1.2*(1-d/hw)*S(.1,.4,t);riv[i]=d<hw*.55&&hw>4?2:1;land[i]=0}else{const k=S(0,bank,d-hw);const tg=.6;if(H[i]>tg)H[i]=tg+(H[i]-tg)*Math.pow(k,t<.1?.6:1.3)}}}
 mk('rivers');// 冰湖（凍結）
 for(const[lx,ly,lr]of WPLAKE){let s=0,n=0;for(let y=ly-3;y<=ly+3;y++)for(let x=lx-3;x<=lx+3;x++){s+=H[y*N+x];n++}const lh=s/n;WP.lakeH=lh;for(let y=ly-lr-12;y<=ly+lr+12;y++)for(let x=lx-lr-12;x<=lx+lr+12;x++){const i=y*N+x,d=wHy(x-lx,y-ly)+3*(F(x/7,y/7,821)-.5);if(d<lr)H[i]=lh;else if(d<lr+12){const k=S(lr,lr+12,d);H[i]=lh+(H[i]-lh)*k}}}
 // 沼澤水塘
 for(let i=0;i<N*N;i++){if(!land[i]||WPR[reg[i]][5]!="swamp")continue;const x=i%N,y=(i/N)|0;if(H[i]<5&&F(x/13,y/13,831)>.6&&wHy(x-WPVIL[4][0],y-WPVIL[4][1])>14&&DS[i]>4){H[i]=-.9;land[i]=0;riv[i]=1}}
 // 海床
 for(let i=0;i<N*N;i++){if(land[i]||riv[i])continue;const x=i%N,y=(i/N)|0,dl=DL[i];let h=-1.2-30*S(0,40,dl)+(F(x/30,y/30,841)-.5)*7;const reef=S(.7,.78,F(x/22,y/22,842))*S(4,20,dl);h=h*(1-reef)-2.4*reef;H[i]=Math.min(h,-1.05)}
 mk('sea');// ---- 地塊 ----
 const T=new Uint8Array(N*N);const sl=i=>{const x=i%N,y=(i/N)|0;if(x<1||y<1||x>N-2||y>N-2)return 0;return wHy(H[i+1]-H[i-1],H[i+N]-H[i-N])*.5};
 for(let i=0;i<N*N;i++){const x=i%N,y=(i/N)|0;if(riv[i]){T[i]=riv[i]==2?3:4;continue}if(!land[i]){T[i]=DL[i]<4.5?4:3;continue}
  const rg=WPR[reg[i]][5],s=sl(i),h=H[i],f=F(x/22,y/22,851),g2=F(x/9,y/9,852),dc=wHy(x-c,y-c);let t=0;
  if(s>1.12)t=7;else if(DS[i]<3.5&&h<3.2&&s<.5&&rg!="snow")t=5;
  else if(rg=="snow")t=h>22||s>.5?17:(f>.62?2:0);
  else if(rg=="desert")t=s>.55?6:5;else if(rg=="volc")t=s>.5||h>20?6:(f>.7?2:0);
  else if(rg=="crystal")t=g2>.58?9:(s>.55?6:0);
  else{const fd=rg=="forest"?.5:rg=="autumn"?.58:rg=="sakura"?.64:rg=="swamp"?.6:.72;if(M[i]>.35&&s>.55)t=6;else if(f>fd&&dc>48)t=2;else if(g2>.66)t=1;else t=0}
  T[i]=t}
 // 河邊、城鎮周圍不要森林
 for(const[lx,ly,lr]of WPLAKE)for(let y=ly-lr-2;y<=ly+lr+2;y++)for(let x=lx-lr-2;x<=lx+lr+2;x++)if(wHy(x-lx,y-ly)<lr+1.2)T[y*N+x]=10;
 const DR=wpDT(N,i=>riv[i]>0);for(let i=0;i<N*N;i++)if(T[i]==2&&DR[i]<5)T[i]=0;
 WP.H=H;WP.M=M;mk('tiles');WP.cliff=cliff;WP.reg=reg;WP.bio=bio;WP.land=land;WP.DS=DS;WP.ms=Math.round(performance.now()-t0);
 for(const p of WPPEAK){const i=p.iy*N+p.ix;p.h=H[i]}
 return T}
// ---------- 接上 base 的 owGen：保留城鎮本體，其餘換成藍圖 ----------
{const _g=owGen;owGen=function(){const T0=_g.apply(this,arguments);if(!WP.on)return T0;try{const N=OWN,c=N/2,T=wpBuild();
  for(let y=c-12;y<=c+11;y++)for(let x=c-13;x<=c+13;x++){const t=T0[y*N+x];T[y*N+x]=(t>=10&&t<=16)?t:0}
  try{owExtra(T)}catch(e){}
  try{if(G.ow&&G.ow.wpv!==WP.ver){G.ow.wpv=WP.ver;G.ow.x=c+.5;G.ow.y=c-1.5;WP.moved=1}}catch(e){}
  return T}catch(e){console.error("worldplan",e);WP.on=0;return T0}}}
// 城鎮四向開路：藍圖已有道路規劃，不再直線開山
{const _t=townRoads;townRoads=function(){if(WP.on&&WP.H)return;return _t.apply(this,arguments)}}
// ---------- 地形層接口：高度直接用藍圖，再做城鎮／村落／建築整平 ----------
function wpTrGen(){const N=OWN,T=OW.T,H=WP.H,tb=new Float32Array(N*N),c=N/2;O3.bio=WP.bio;
 const isW=t=>t==3||t==4;const DW=trBFS(N,i=>isW(T[i]));TRN.mm=WP.M;
 TRN.peaks=WPPEAK.filter(p=>p.n!="赤焰火山").map(p=>({x:p.ix,y:p.iy,d:40,n:p.n,h:p.h}));TRN.vol=[{x:WPVOL.x,y:WPVOL.y,R:WPVOL.R}];
 for(let i=0;i<N*N;i++)tb[i]=H[i];
 const avg=(x,y,r)=>{let s=0,n=0;for(let b=-r;b<=r;b+=2)for(let a=-r;a<=r;a+=2){const X=Math.max(0,Math.min(N-1,(x|0)+a)),Y=Math.max(0,Math.min(N-1,(y|0)+b)),k=Y*N+X;if(isW(T[k]))continue;s+=H[k];n++}return n?s/n:1};
 const P=new Float32Array(N*N),PH=new Float32Array(N*N);const stamp=(cx,cy,r0,r1,ht)=>{const R=Math.ceil(r1);for(let y=Math.max(0,(cy|0)-R);y<=Math.min(N-1,(cy|0)+R);y++)for(let x=Math.max(0,(cx|0)-R);x<=Math.min(N-1,(cx|0)+R);x++){const d=wHy(x+.5-cx,y+.5-cy),w=1-trS(r0,r1,d);const i=y*N+x;if(w>P[i]){P[i]=w;PH[i]=ht}}};
 {const ht=Math.max(1.6,avg(c,c,22));TRN.townH=ht;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dd=Math.max(Math.abs(x-c),Math.abs(y-c)),w=1-trS(18,34,dd),i=y*N+x;if(w>P[i]){P[i]=w;PH[i]=ht}}}
 try{for(const v of VIL)stamp(v.x,v.y,12,22,Math.max(1.4,avg(v.x,v.y,10)))}catch(e){}
 for(let i=0;i<N*N;i++){const t=T[i];if(t>=11&&t<=19&&t!=17&&t!=18){const x=i%N,y=(i/N)|0;stamp(x+.5,y+.5,3,7,Math.max(1.2,avg(x,y,4)))}}
 try{for(const l of(O3.lm||[]))stamp(l.x,l.y,6,13,Math.max(1.2,avg(l.x,l.y,6)))}catch(e){}
 // 水晶谷石柱林（只在台地頂面與峽谷外）
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;if(WP.bio[i]!=7||isW(T[i]))continue;const cs=17,gx=Math.floor(x/cs),gy=Math.floor(y/cs);let best=0;
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const X=gx+k,Y=gy+j,px=(X+.2+.6*trHash(X,Y,61))*cs,py=(Y+.2+.6*trHash(X,Y,62))*cs,r=3.5+3.5*trHash(X,Y,63),d=wHy(x+.5-px,y+.5-py);if(trHash(X,Y,64)<.35){const w=1-trS(r*.75,r,d);if(w>0)best=Math.max(best,w*(18+34*trHash(X,Y,65)))}}
  if(best>0){tb[i]+=best;WP.cliff[i]=1}}
 for(let i=0;i<N*N;i++){const w=P[i];if(w>0&&!isW(T[i]))tb[i]=tb[i]*(1-w)+PH[i]*w;if(!isW(T[i]))tb[i]=Math.max(tb[i],.12)}
 return{tb,DW}}
// ---------- 地點：依地區放 ----------
function wpNear(x0,y0,ok,R){for(let r=0;r<=(R||28);r++)for(let k=0;k<Math.max(1,r*8);k++){const a=k/Math.max(1,r*8)*6.283,x=Math.round(x0+Math.cos(a)*r),y=Math.round(y0+Math.sin(a)*r);if(x<4||y<4||x>OWN-5||y>OWN-5)continue;if(ok(x,y))return[x,y]}return null}
function vilPlace(){if(VIL.length||!OW||!OW.T)return;const N=OWN,T=OW.T,g=(x,y)=>T[y*N+x];
 const clear=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const t=g(x+i,y+j);if(t!==0&&t!==1&&t!==5&&t!==6&&t!==9&&t!==17)return false}return true};
 const H=[[11,2,2],[13,2,2],[19,2,1],[15,3,2],[19,1,2]],VN=["風車村","晨霧村","石橋村","楓林村","湖畔村","星落村","鈴蘭村","古井村","蒼松村","銀穗村","霞谷村","燈籠村"];
 WPVIL.forEach(([bx,by],vi)=>{const p=wpNear(bx,by,(x,y)=>clear(x,y,3),34);if(!p)return;const[sx,sy]=p;
  // 村落區域先清成草地（森林、岩地改掉），房子才放得下
  for(let j=-8;j<=8;j++)for(let i=-9;i<=9;i++){const k=(sy+j)*N+sx+i,t=T[k];if(t==2||t==6||t==7&&Math.abs(i)<7&&Math.abs(j)<7)T[k]=t==7?6:0}
  const v={x:sx+.5,y:sy+.5,n:VN[vi],h:[]},A=[[-4,-4],[2,-4],[-4,2],[2,2],[-1,-6],[-7,-1],[5,-1]],ok2=(x0,y0,w,d)=>{for(let j=-1;j<=d;j++)for(let i=-1;i<=w;i++){const t=g(x0+i,y0+j);if(!(t===0||t===1||t===5||t===6||t===8||t===9||t===17))return false}return true};
  let c0=(owh(sx,sy,94)*5)|0;for(let i=0;i<A.length&&v.h.length<5;i++){const[ox,oy]=A[i],[t,w,d]=H[(i+c0)%H.length];if(!ok2(sx+ox,sy+oy,w,d))continue;for(let j=0;j<d;j++)for(let q=0;q<w;q++)T[(sy+oy+j)*N+sx+ox+q]=t;v.h.push([sx+ox,sy+oy,w,d])}
  if(v.h.length<2){for(const[x0,y0,w,d]of v.h)for(let j=0;j<d;j++)for(let q=0;q<w;q++)T[(y0+j)*N+x0+q]=0;return}
  VIL.push(v)})}
function ruSpots(){if(RU.ok)return;RU.ok=1;RU.forEach((r,i)=>{const b=WPRU[i]||[OWN/2+40,OWN/2];const p=wpNear(b[0],b[1],(x,y)=>{for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){const t=owT(x+k,y+j);if(!(t in OWA)||t==2||t==3||t==4||t==7)return false}return i!=4||!WP.H||WP.H[y*OWN+x]>120},40)||b;r.x=p[0]+.5;r.y=p[1]+.5})}
function dgSpots(){if(DG.sp)return DG.sp;const out=[];DGD.forEach((d,i)=>{const b=WPDG[i];if(!b)return;const p=wpNear(b[0],b[1],(x,y)=>{for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(!flFree(x+k,y+j))return false;try{for(const r of RU)if(r.x&&wHy(r.x-x,r.y-y)<16)return false}catch(e){}try{for(const v of VIL)if(wHy(v.x-x,v.y-y)<16)return false}catch(e){}return true},36);if(p)out.push({x:p[0]+.5,y:p[1]+.5,i})});return DG.sp=out}
// 浮島：至少比下方地形最高處高 35 m
{const _f=islFind;islFind=function(){const r=_f.apply(this,arguments);try{if(WP.H&&O3.hv)ISL.forEach((s,i)=>{let mx=-9;for(let y=-24;y<=24;y+=4)for(let x=-24;x<=24;x+=4)mx=Math.max(mx,o3G(s.x+x,s.y+y));const g=o3G(s.x,s.y);s.h=Math.max(s.h||36,mx-g+35+(i%3)*12)})}catch(e){}return r}}
// ---------- 舊存檔位置與卡住保護 ----------
function wpUnstick(){try{if(typeof OW=="undefined"||!OW.T)return;const x=OW.px,y=OW.py,t=owT(Math.floor(x),Math.floor(y));if(!OWB(t)&&t!=3)return;const p=wpNear(x,y,(a,b)=>{const q=owT(a,b);return!OWB(q)&&q!=3&&q!=4},60);if(p){OW.px=p[0]+.5;OW.py=p[1]+.5;try{G.ow.x=OW.px;G.ow.y=OW.py}catch(e){}}}catch(e){}}
{const _i=o3Init;o3Init=function(){const had=!!O3.hv;const r=_i.apply(this,arguments);try{if(!had&&WP.H){if(WP.moved){OW.px=G.ow.x;OW.py=G.ow.y;WP.moved=0;setTimeout(()=>{try{owMsg("🗺️ 世界地形已全面重建：大陸、山脈、河流都換新了，你回到了起始城鎮")}catch(e){}},2500)}wpUnstick()}}catch(e){}return r}}
// 飛行高度上限配合新山高
try{if(typeof ALT_MAX!="undefined")ALT_MAX=440}catch(e){}
// ---------- 看得見遠山：霧距拉長＋藍色空氣透視、預設鏡頭略拉遠 ----------
{const _l=w3Light;w3Light=function(){const r=_l.apply(this,arguments);try{if(WP.on&&WP.H&&W3.sc&&W3.sc.fog){const F=W3.sc.fog,lo=typeof W3LO!="undefined"&&W3LO;const wx=typeof WX!="undefined"&&WX.p?WX.p:null,thick=wx?Math.max(wx.fog||0,(wx.rain||0)*.6,(wx.sand||0)*.8,(wx.snow||0)*.5):0;
  const near=(lo?110:150)*(1-thick*.7),far=(lo?620:920)*(1-thick*.75);F.near=Math.max(F.near,near);F.far=Math.max(F.far,far);
  // 遠景偏藍：白天把霧色往天空藍拉
  const dk=typeof OW!="undefined"?OW.dk||0:0;if(!thick&&dk<.3){F.color.lerp(new THREE.Color(.62,.74,.9),.35*(1-dk/.3))}
  if(W3.wm){W3.wm.uniforms.uFN.value=F.near;W3.wm.uniforms.uFF.value=F.far}}}catch(e){}return r}}
setInterval(()=>{try{if(WP.on&&S=="world"&&G.ow&&G.ow.cam186&&!G.ow.cam227){G.ow.cam227=1;O3.dist=Math.max(O3.dist||0,5);O3.pit=Math.max(O3.pit||0,.22)}}catch(e){}},900);
// ===== v228 Phase W2：山路工程（消除台階、石階、護欄、天然石橋）=====
// 1) wpRoadFix：所有道路最後再沿路取樣一次高度，前後夾坡度（幹道 .28／支線 .34／山徑 .5），把路面兩側頂點寫成路面高度；山徑先做、幹道最後（交叉口以幹道為準）。
function wpRoadFix(){if(!TRN.roads||!O3.hv)return;const V=O3.V,hv=O3.hv,N=OWN,T=OW.T;const isB=(x,y)=>{const t=T[Math.max(0,Math.min(N-1,y))*N+Math.max(0,Math.min(N-1,x))];return t>=11&&t<=19&&t!=17&&t!=18};
 const pin=new Uint8Array(V*V);const ord=TRN.roads.slice().sort((a,b)=>({m:0,t:1,p:2}[a.k])-({m:0,t:1,p:2}[b.k]));
 for(const r of ord){const P=r.p,L=P.length;if(L<3)continue;const gm=r.k=="m"?.28:r.k=="t"?.34:.85,R0=r.k=="m"?2:r.k=="t"?1.6:1.1,R1=R0+(r.k=="p"?1.6:3);
  const S=new Float32Array(L),fix=new Uint8Array(L);for(let i=0;i<L;i++){const[x,y]=P[i],t=T[y*N+x];S[i]=o3H(x+.5,y+.5);if(t==3||t==4||pin[Math.round(y+.5)*V+Math.round(x+.5)])fix[i]=1}
  {const up=Float32Array.from(S),lo=Float32Array.from(S);for(let i=1;i<L;i++){up[i]=Math.min(up[i],up[i-1]+gm);lo[i]=Math.max(lo[i],lo[i-1]-gm)}for(let i=L-2;i>=0;i--){up[i]=Math.min(up[i],up[i+1]+gm);lo[i]=Math.max(lo[i],lo[i+1]-gm)}
   const F=Float32Array.from(S);for(let i=0;i<L;i++)if(!fix[i])F[i]=(up[i]+lo[i])/2;{const uf=new Float32Array(L).fill(1e9),lf=new Float32Array(L).fill(-1e9);for(let i=0;i<L;i++)if(fix[i]){uf[i]=lf[i]=S[i]}for(let i=1;i<L;i++){uf[i]=Math.min(uf[i],uf[i-1]+gm);lf[i]=Math.max(lf[i],lf[i-1]-gm)}for(let i=L-2;i>=0;i--){uf[i]=Math.min(uf[i],uf[i+1]+gm);lf[i]=Math.max(lf[i],lf[i+1]-gm)}for(let i=0;i<L;i++)if(!fix[i]&&lf[i]<=uf[i])F[i]=Math.min(Math.max(F[i],lf[i]),uf[i])}for(let i=2;i<L-2;i++)if(!fix[i]&&!fix[i-1]&&!fix[i+1])S[i]=(F[i-2]+F[i-1]*2+F[i]*3+F[i+1]*2+F[i+2])/9;else S[i]=F[i];S[0]=F[0];S[1]=F[1];S[L-1]=F[L-1];S[L-2]=F[L-2]}
  const best=new Map();for(let i=0;i<L;i++){const[x,y]=P[i],t=T[y*N+x];if(t==3||t==4)continue;const R=Math.ceil(R1);for(let b=-R;b<=R+1;b++)for(let a=-R;a<=R+1;a++){const X=x+a,Y=y+b;if(X<1||Y<1||X>=V-1||Y>=V-1)continue;const k=Y*V+X;if(O3.wat[k]||pin[k])continue;if(isB(X,Y)||isB(X-1,Y-1))continue;
    const d=Math.hypot(X-(x+.5),Y-(y+.5));if(d>=R1)continue;const o=best.get(k);if(!o||d<o[0])best.set(k,[d,S[i]])}}
  for(const[k,[d,v]]of best){const w=1-trS(R0,R1,d);hv[k]=hv[k]*(1-w)+v*w;if(w>.98)pin[k]=1}}}
// 2) 天然石橋：跨紫晶峽谷（可走；只有角色本來就在橋面高度附近時才踩在橋上，谷底的人照樣從橋下穿過）
const WPBR=[{a:[275,573],b:[319,577],w:2.6}];
function wpBrInit(){for(const B of WPBR){B.ha=o3H(B.a[0],B.a[1]);B.hb=o3H(B.b[0],B.b[1])}}
function wpDeck(x,y){for(const B of WPBR){if(B.ha==null)continue;const dx=B.b[0]-B.a[0],dy=B.b[1]-B.a[1],L2=dx*dx+dy*dy,t=((x-B.a[0])*dx+(y-B.a[1])*dy)/L2;if(t<0||t>1)continue;const px=B.a[0]+dx*t,py=B.a[1]+dy*t;if(Math.hypot(x-px,y-py)>B.w)continue;return B.ha+(B.hb-B.ha)*t+1.2*Math.sin(t*Math.PI)}return null}
{const _g=o3G;o3G=function(x,y){const g=_g(x,y);try{if(WP.brOn&&typeof OW!="undefined"&&x===OW.px&&y===OW.py){const d=wpDeck(x,y);if(d!=null&&d>g&&(WP.pg==null||WP.pg>d-4))return d}}catch(e){}return g}}
{const _u=owUpd;owUpd=function(){const r=_u.apply(this,arguments);try{if(WP.brOn&&typeof OW!="undefined")WP.pg=o3G(OW.px,OW.py)}catch(e){}return r}}
// 3) 3D：石階（山徑陡段）、護欄（外側落差 >3 m）、石橋
function wpRoad3D(){if(WP.r3||!window.W3||!W3.sc||!TRN.roads)return;WP.r3=1;const g=new THREE.Group();W3.sc.add(g);WP.r3g=g;
 const stone=new THREE.MeshToonMaterial({color:new THREE.Color(.42,.4,.37),gradientMap:typeof flGrad=="function"?flGrad():null});const wood=new THREE.MeshToonMaterial({color:new THREE.Color(.36,.24,.14),gradientMap:typeof flGrad=="function"?flGrad():null});
 const stepG=new THREE.BoxGeometry(1,1,1),postG=new THREE.BoxGeometry(.16,1,.16),railG=new THREE.BoxGeometry(1,.1,.1);const steps=[],posts=[],rails=[];
 for(const r of TRN.roads){const P=r.p;const half=r.k=="m"?1.9:r.k=="t"?1.5:1.05;let acc=0,lastY=null;
  for(let i=1;i<P.length-1;i++){const x=P[i][0]+.5,y=P[i][1]+.5,h0=o3G(P[i-1][0]+.5,P[i-1][1]+.5),h1=o3G(P[i+1][0]+.5,P[i+1][1]+.5),gr=Math.abs(h1-h0)/2;const dx=P[i+1][0]-P[i-1][0],dy=P[i+1][1]-P[i-1][1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
   const t=OW.T[P[i][1]*OWN+P[i][0]];if(t==3||t==4)continue;const h=o3G(x,y);
   if(r.k!="m"&&gr>.26&&(lastY==null||Math.abs(h-lastY)>.22)){lastY=h;steps.push([x,h-.12,y,Math.atan2(ux,uy),half*2,.3,.55])}
   // 護欄：路的左右各看 3 格外
   if((acc+=1)%3==0)for(const sd of[-1,1]){const ox=-uy*sd,oy=ux*sd,qx=x+ox*(half+.4),qy=y+oy*(half+.4),out=o3G(x+ox*(half+3.2),y+oy*(half+3.2));if(h-out>3&&!(OW.T[(qy|0)*OWN+(qx|0)]>=11&&OW.T[(qy|0)*OWN+(qx|0)]<=19)){posts.push([qx,o3G(qx,qy),qy]);rails.push([qx,o3G(qx,qy)+.78,qy,Math.atan2(ux,uy)])}}}}
 const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sv=new THREE.Vector3(),Pv=new THREE.Vector3();
 const mk=(geo,mat,arr,f)=>{if(!arr.length)return;const I=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((a,i)=>{f(a);I.setMatrixAt(i,M4)});I.castShadow=I.receiveShadow=true;g.add(I);return I};
 mk(stepG,stone,steps,a=>{E.set(0,a[3],0);Q.setFromEuler(E);Sv.set(a[4],a[5],a[6]);Pv.set(a[0],a[1],a[2]);M4.compose(Pv,Q,Sv)});
 mk(postG,wood,posts,a=>{Q.identity();Sv.set(1,1,1);Pv.set(a[0],a[1]+.45,a[2]);M4.compose(Pv,Q,Sv)});
 mk(railG,wood,rails,a=>{E.set(0,a[3]+Math.PI/2,0);Q.setFromEuler(E);Sv.set(3.1,1,1);Pv.set(a[0],a[1],a[2]);M4.compose(Pv,Q,Sv)});
 // 石橋：沿跨距放樣的拱形岩體（上緣＝橋面，下緣＝拱）
 const rockM=TRN.rm||stone;for(const B of WPBR){if(B.ha==null)continue;const n=40,m=12,dx=B.b[0]-B.a[0],dy=B.b[1]-B.a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux,P=[],I=[];
  for(let k=0;k<=n;k++){const t=k/n,cx=B.a[0]+dx*t,cy=B.a[1]+dy*t,top=B.ha+(B.hb-B.ha)*t+1.2*Math.sin(t*Math.PI)-.05,th=1.8+10*Math.pow(Math.abs(t-.5)*2,2.4),hw=B.w*1.25+(1-Math.sin(t*Math.PI))*2.2;
   for(let j=0;j<m;j++){const a=j/m*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);const r=1+.12*(trHash(k,j,77)-.5);const side=ca*hw*r,up=sa>0?sa*.15:sa*th*r;P.push(cx+nx*side,top+up,cy+ny*side)}}
  for(let k=0;k<n;k++)for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m,c2=(k+1)*m+j,d=(k+1)*m+(j+1)%m;I.push(a,c2,b,b,c2,d)}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(P,3));geo.setIndex(I);geo.computeVertexNormals();const me=new THREE.Mesh(geo,rockM);me.castShadow=me.receiveShadow=true;g.add(me)}
 WP.r3n={steps:steps.length,posts:posts.length}}
// 村落平台：整村一塊平地（避免村落坐在谷底斜坡、房子各自一個高度，路接進村時出現落差）
function wpVilFlat(){if(typeof VIL=="undefined"||!O3.hv)return;const V=O3.V,hv=O3.hv;WP.vf=[];
 for(const v of VIL){const a=[];for(let b=-5;b<=5;b++)for(let c=-5;c<=5;c++){const X=Math.round(v.x)+c,Y=Math.round(v.y)+b,k=Y*V+X;if(c*c+b*b>25||O3.wat[k])continue;a.push(hv[k])}if(!a.length)continue;a.sort((p,q)=>p-q);const ht=Math.max(1.4,a[a.length>>1]);
  const r0=10,r1=19;for(let Y=Math.round(v.y-r1);Y<=Math.round(v.y+r1);Y++)for(let X=Math.round(v.x-r1);X<=Math.round(v.x+r1);X++){if(X<1||Y<1||X>=V-1||Y>=V-1)continue;const k=Y*V+X;if(O3.wat[k])continue;const d=Math.sqrt((X-v.x)**2+(Y-v.y)**2);if(d>=r1)continue;const w=1-trS(r0,r1,d);hv[k]=hv[k]*(1-w)+ht*w}WP.vf.push(Math.round(ht))}}
{const _i=o3Init;o3Init=function(){const had=!!O3.hv;const r=_i.apply(this,arguments);try{if(!had&&WP.H){const t0=performance.now();try{wpVilFlat()}catch(e){console.error("vilflat",e)}wpRoadFix();WP.rf=Math.round(performance.now()-t0);wpBrInit();WP.brOn=1}}catch(e){console.error("roadfix",e)}return r}}
{const _w=w3Frame;w3Frame=function(){try{if(WP.on&&WP.H&&window.W3&&W3.ok&&W3.on)wpRoad3D()}catch(e){console.error("road3d",e)}return _w.apply(this,arguments)}}
// ===== v229 Phase W3：各地區特色 =====
// 火山煙柱（遠處可見的地標）、紫晶谷晶簇（半透明自發光六角晶柱，跟著玩家分區生成）、冰湖冰面、霧沼低霧、雪山飄雪由天氣系統負責。
function wpRadTex(){if(WP.rt)return WP.rt;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.5,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128);return WP.rt=new THREE.CanvasTexture(c)}
function wpRegion3D(){if(WP.g3||!window.W3||!W3.sc||!O3.hv)return;const g=new THREE.Group();W3.sc.add(g);WP.g3=g;
 // ---- 火山煙柱 ----
 {const top=o3H(WPVOL.x+WPVOL.cr,WPVOL.y),n=26,pl=[];for(let i=0;i<n;i++){const m=new THREE.SpriteMaterial({map:wpRadTex(),color:new THREE.Color(.34,.31,.3),transparent:true,depthWrite:false,opacity:.5,fog:true});const s=new THREE.Sprite(m);g.add(s);pl.push({s,ph:i/n,sd:trHash(i,4,9)})}
  WP.plume={pl,top}}
 // ---- 冰湖 ----
 for(const[lx,ly,lr]of WPLAKE){const h=o3H(lx,ly)+.06,geo=new THREE.CircleGeometry(lr+3.2,48);geo.rotateX(-Math.PI/2);const m=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0}}]),
   vertexShader:`varying vec3 vP;
#include <fog_pars_vertex>
void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(vP,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
   fragmentShader:`varying vec3 vP;uniform float uT;
#include <fog_pars_fragment>
${W3N}
void main(){vec3 c=vec3(.62,.8,.92);vec3 v=w3v(vP.xz*.35);c=mix(c*1.08,vec3(.32,.5,.66),smoothstep(.06,0.,v.x)*.7);c*=.92+.16*v.y;float r=1.-smoothstep(${(lr*.85).toFixed(1)},${(lr+3.2).toFixed(1)},distance(vP.xz,vec2(${lx.toFixed(1)},${ly.toFixed(1)})));
 vec3 V=normalize(cameraPosition-vP);float fr=pow(1.-max(V.y,0.),3.);c=mix(c,vec3(.85,.92,1.),fr*.6);gl_FragColor=vec4(c,.92*r+.05);
#include <fog_fragment>
}`});const me=new THREE.Mesh(geo,m);me.position.set(lx,h,ly);me.renderOrder=2;g.add(me)}
 // ---- 霧沼低霧 ----
 {const R=WPR.find(r=>r[5]=="swamp");if(R){const mats=[];for(let i=0;i<16;i++){const sz=40+30*trHash(i,1,5),geo=new THREE.PlaneGeometry(sz,sz);geo.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({map:wpRadTex(),color:new THREE.Color(.86,.9,.88),transparent:true,opacity:.5,depthWrite:false,fog:true});const me=new THREE.Mesh(geo,m);
   {const mx=R[2]+(trHash(i,2,5)-.5)*R[4]*1.4,my=R[3]+(trHash(i,3,5)-.5)*R[4]*1.4;me.position.set(mx,Math.max(1.2,o3H(mx,my))+1.6+(i%4)*.5,my)};me.renderOrder=3;g.add(me);mats.push(me)}WP.mist=mats}}
 // ---- 紫晶晶簇材質 ----
 const cg=new THREE.CylinderGeometry(.5,.5,1,6,1);cg.translate(0,.5,0);const tip=new THREE.ConeGeometry(.5,.6,6);tip.translate(0,1.3,0);
 const merge=(a,b)=>{const A=a.toNonIndexed(),B=b.toNonIndexed(),P=new Float32Array(A.attributes.position.array.length+B.attributes.position.array.length);P.set(A.attributes.position.array);P.set(B.attributes.position.array,A.attributes.position.array.length);const G2=new THREE.BufferGeometry();G2.setAttribute("position",new THREE.BufferAttribute(P,3));G2.computeVertexNormals();return G2};
 WP.cgeo=merge(cg,tip);WP.cmat=new THREE.ShaderMaterial({transparent:true,fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uT:{value:0},uN:{value:0}}]),
  vertexShader:`varying vec3 vN,vP;varying float vY;
#include <fog_pars_vertex>
void main(){vY=position.y;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix*instanceMatrix)*normal);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`varying vec3 vN,vP;varying float vY;uniform float uT,uN;
#include <fog_pars_fragment>
void main(){vec3 V=normalize(cameraPosition-vP),n=normalize(vN);float fr=pow(1.-abs(dot(n,V)),2.2);float l=max(dot(n,normalize(vec3(.4,.8,.3))),0.);
 vec3 base=mix(vec3(.36,.2,.62),vec3(.62,.5,.95),vY/1.6);vec3 c=base*(.55+.45*l)+vec3(.75,.7,1.)*fr*.8+vec3(.5,.3,.9)*(.25+.35*uN)*(.6+.4*sin(uT*1.3+vP.x*.4+vP.z*.3));
 gl_FragColor=vec4(c,.78+.2*fr);
#include <fog_fragment>
}`});WP.cmesh=new THREE.InstancedMesh(WP.cgeo,WP.cmat,1400);WP.cmesh.count=0;WP.cmesh.frustumCulled=false;g.add(WP.cmesh)}
function wpCrystals(px,py){if(!WP.cmesh)return;const key=(px/16|0)+","+(py/16|0);if(WP.ck==key)return;WP.ck=key;const N=OWN,R=110,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sv=new THREE.Vector3(),P=new THREE.Vector3();let n=0;
 for(let y=Math.max(2,(py|0)-R);y<Math.min(N-2,(py|0)+R);y+=2)for(let x=Math.max(2,(px|0)-R);x<Math.min(N-2,(px|0)+R);x+=2){if(n>=1390)break;const i=y*N+x;if(WP.bio[i]!=7)continue;const t=OW.T[i];if(t==3||t==4||t>=10&&t<=19&&t!=17)continue;const h=trHash(x,y,911);
  const big=WP.cliff[i]&&h<.05,sm=(t==9&&h<.22)||(h<.018);if(!big&&!sm)continue;const k=big?2+3*trHash(x,y,912):.35+.9*trHash(x,y,913);const cl=big?3:2+(trHash(x,y,914)*3|0);
  for(let c=0;c<cl&&n<1390;c++){const ox=(trHash(x,y,920+c)-.5)*k*1.4,oy=(trHash(x,y,930+c)-.5)*k*1.4,s=k*(.6+.6*trHash(x,y,940+c));E.set((trHash(x,y,950+c)-.5)*.9,trHash(x,y,960+c)*6.28,(trHash(x,y,970+c)-.5)*.9);Q.setFromEuler(E);Sv.set(s*.55,s*(1.4+trHash(x,y,980+c)),s*.55);const qx=x+.5+ox,qy=y+.5+oy,g0=o3G(qx,qy),sl=Math.max(Math.abs(o3G(qx+.8,qy)-o3G(qx-.8,qy)),Math.abs(o3G(qx,qy+.8)-o3G(qx,qy-.8)))/1.6;if(sl>.75)continue;P.set(qx,g0-(.15+.25*sl)*s,qy);M4.compose(P,Q,Sv);WP.cmesh.setMatrixAt(n++,M4)}}
 WP.cmesh.count=n;WP.cmesh.instanceMatrix.needsUpdate=true}
function wpRegionStep(){if(!WP.g3)return;const t=performance.now()/1000,night=typeof OW!="undefined"?Math.min(1,(OW.dk||0)*2.2):0;
 if(WP.plume){const{pl,top}=WP.plume;for(const p of pl){const k=(t*.035+p.ph)%1,s=p.s;s.position.set(WPVOL.x+Math.sin(k*5+p.sd*6)*(4+k*26)+k*30,top+4+k*170,WPVOL.y+Math.cos(k*4+p.sd*5)*(4+k*22));const sc=16+k*80;s.scale.set(sc,sc,1);s.material.opacity=.8*Math.sin(Math.PI*Math.min(1,k*1.15))*(1-night*.4);s.material.color.setRGB(.32+.25*(1-k)*night,.29,.28)}}
 if(WP.cmat){WP.cmat.uniforms.uT.value=t;WP.cmat.uniforms.uN.value=night}
 if(WP.mist)WP.mist.forEach((m,i)=>{m.position.x+=Math.sin(t*.05+i)*.01;m.material.opacity=.42+.12*Math.sin(t*.2+i)+.15*night});
 try{wpCrystals(OW.px,OW.py)}catch(e){}}
{const _w=w3Frame;w3Frame=function(){try{if(WP.on&&WP.H&&window.W3&&W3.ok&&W3.on){wpRegion3D();wpRegionStep()}}catch(e){console.error("region3d",e)}return _w.apply(this,arguments)}}
// ===== v230 Phase W4：隱藏洞穴（不在地圖上標記，靠觀察山壁上的洞口發現）=====
// 每個地區一處：洞口＝山壁腳下的 3D 岩拱＋黑暗洞口＋微光；✋ 進入可走的洞穴室內（INR 引擎的 cave 建造），裡面有主題造景、寶箱（每處一次，存 G.ow.cav[id]）與石碑記述。
const WPCAVE=[{id:"ice",n:"霜冠冰洞",th:"ice",at:[262,176]},{id:"root",n:"翠苔樹根洞",th:"root",at:[160,330]},{id:"lava",n:"赤焰熔岩管",th:"lava",at:[515,595]},{id:"geode",n:"紫晶晶洞",th:"geode",at:[250,655]},
 {id:"sea",n:"西岸海蝕洞",th:"sea",at:[72,330]},{id:"sand",n:"黃沙風蝕洞",th:"sand",at:[400,585]},{id:"maple",n:"紅葉崖洞",th:"maple",at:[176,262]},{id:"petal",n:"櫻花岩窟",th:"petal",at:[525,350]},{id:"mire",n:"霧沼沉窟",th:"mire",at:[120,520]}];
const WPCT={ice:{rock:"#8a9aaa",light:0x9ad8ff,fl:"#b8c8d8",acc:0xbfe8ff,lore:"冰壁裡封著一層層的細沙，像是很久以前這裡曾經是一片溫暖的湖。"},root:{rock:"#5a5040",light:0x9ae07a,fl:"#4a4434",acc:0x7ac05a,lore:"巨大的樹根從頂上垂下來，根上掛著褪色的布條，像是有人在這裡祈願過。"},
 lava:{rock:"#3a2e2c",light:0xff7a2a,fl:"#2a2220",acc:0xff5a1a,lore:"岩壁上有被熱氣燻黑的手印，大小和人類差不多。"},geode:{rock:"#5a4a70",light:0xb08aff,fl:"#3a3048",acc:0xc09aff,lore:"晶簇排列得太整齊了，看起來不像自然長成的。"},
 sea:{rock:"#5a6a6e",light:0x7ad0e0,fl:"#7a8a80",acc:0x6ac0d0,lore:"潮水退去後，石壁上露出一行被磨平的刻字，只剩幾個字還看得出來。"},sand:{rock:"#a07850",light:0xffc070,fl:"#c8a070",acc:0xffb060,lore:"風把沙子吹成一圈圈的紋路，中央埋著一只生鏽的旅行水壺。"},
 maple:{rock:"#7a5a44",light:0xffa050,fl:"#6a4a34",acc:0xff8a3a,lore:"洞頂的縫隙透進紅色的光，地上鋪滿了不知道哪一年落下的楓葉。"},petal:{rock:"#8a7a80",light:0xffb0d0,fl:"#7a6a70",acc:0xff9ac0,lore:"花瓣被風帶進洞裡，在角落堆成一座小小的丘。"},
 mire:{rock:"#3e4a3a",light:0x8ad0a0,fl:"#2e3a2a",acc:0x6ab08a,lore:"水面下沉著一座小小的石像，表情看起來很溫和。"}};
function wpCaveSpots(){if(WP.cs)return WP.cs;const out=[];for(const c of WPCAVE){const p=wpNear(c.at[0],c.at[1],(x,y)=>{const t=owT(x,y);if(OWB(t)||t==3||t==4||t>=10&&t<=19)return false;const g=o3G(x+.5,y+.5);let best=null;for(let a=0;a<16;a++){const an=a/16*6.283,dx=Math.cos(an),dy=Math.sin(an),g2=o3G(x+.5+dx*3,y+.5+dy*3);if(g2-g>6&&(!best||g2>best[1]))best=[an,g2]}if(!best)return false;c._an=best[0];return true},40);
  if(p)out.push({id:c.id,n:c.n,th:c.th,x:p[0]+.5,y:p[1]+.5,an:c._an})}return WP.cs=out}
function wpCave3D(){if(WP.cv3||!window.W3||!W3.sc||!O3.hv)return;WP.cv3=1;const g=new THREE.Group();W3.sc.add(g);const rock=TRN.rm||new THREE.MeshToonMaterial({color:0x605850});const dark=new THREE.MeshBasicMaterial({color:0x050505});
 for(const s of wpCaveSpots()){const gy=o3G(s.x,s.y),ux=Math.cos(s.an),uy=Math.sin(s.an),px=s.x+ux*1.6,py=s.y+uy*1.6,ang=Math.atan2(ux,uy);const G1=new THREE.Group();G1.position.set(px,gy,py);G1.rotation.y=ang;g.add(G1);
  const mouth=new THREE.Mesh(new THREE.CircleGeometry(1.7,20,0,Math.PI),dark);mouth.scale.set(1,1.5,1);mouth.position.set(0,0,.2);mouth.rotation.y=Math.PI;G1.add(mouth);
  for(let k=0;k<11;k++){const a=k/10*Math.PI,r=2.3+.5*trHash(k,5,9),m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),rock);m.position.set(Math.cos(a)*r,Math.sin(a)*r*1.35,-.2+trHash(k,6,9)*.6);m.scale.set(.9+.6*trHash(k,7,9),.8+.5*trHash(k,8,9),1.2);m.rotation.set(trHash(k,1,9)*3,trHash(k,2,9)*3,0);m.castShadow=true;G1.add(m)}
  const L=new THREE.PointLight(WPCT[s.th].light,.9,7,2);L.position.set(0,1.2,-.4);G1.add(L);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:wpRadTex(),color:WPCT[s.th].light,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(3,3,1);sp.position.set(0,1.2,-.6);G1.add(sp)}}
function wpCavG(){G.ow.cav=G.ow.cav||{};return G.ow.cav}
function inrBuildCave(g,o){const th=WPCT[o.th]||WPCT.root,W=14,D=18,H=7.5,R=inrRng((o.id||"x").length*131+7);INR.W=W;INR.D=D;INR.H=H;
 const ft=inrTex(256,256,(x,w,h)=>{x.fillStyle=th.fl;x.fillRect(0,0,w,h);for(let i=0;i<500;i++){const r=1+R()*6;{const v=R()<.55?0:255;x.fillStyle=`rgba(${v},${v},${v},${(.04+R()*.08).toFixed(3)})`};x.beginPath();x.arc(R()*w,R()*h,r,0,6.3);x.fill()}},[W/4,D/4]);
 inrAdd(g,new THREE.PlaneGeometry(W+6,D+6),inrM(0xffffff,{map:ft,roughness:.95}),0,0,0,{rx:-Math.PI/2,ns:1});
 const rm=inrM(new THREE.Color(th.rock),{roughness:.95,flatShading:true});
 // 洞頂穹窿（內面朝內、頂點擾動）
 {const geo=new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.82+.3*R();p.setXYZ(i,x*k,y*k,z*k)}geo.computeVertexNormals();const dome=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:new THREE.Color(th.rock),roughness:1,side:THREE.BackSide,flatShading:true}));dome.scale.set(W*.72,H,D*.7);g.add(dome)}
 // 牆邊岩塊（視覺＋碰撞）
 for(let i=0;i<34;i++){const t=i/34,peri=2*(W+D);let d=t*peri,x,z;if(d<W){x=-W/2+d;z=-D/2}else if((d-=W)<D){x=W/2;z=-D/2+d}else if((d-=D)<W){x=W/2-d;z=D/2}else{d-=W;x=-W/2;z=D/2-d}if(z>D/2-2.5&&Math.abs(x)<2.2)continue;
  const s=1.4+R()*1.8,m=inrAdd(g,new THREE.DodecahedronGeometry(s,0),rm,x*.96,s*.55,z*.96);m.rotation.set(R()*3,R()*3,R()*3);m.scale.y=1.4+R()}
 // 鐘乳石＋石筍
 for(let i=0;i<26;i++){const x=(R()-.5)*W*.8,z=(R()-.5)*D*.8,h=.6+R()*1.8;const st=inrAdd(g,new THREE.ConeGeometry(.18+R()*.25,h,6),rm,x,H*.86-h/2,z);st.rotation.x=Math.PI;if(i%3==0&&Math.hypot(x,z-D/2)>4&&Math.hypot(x,z+D/2-2)>3){const h2=.4+R()*.9;inrAdd(g,new THREE.ConeGeometry(.2+R()*.2,h2,6),rm,x,h2/2,z);INR.cir.push([x,z,.4])}}
 // 主題發光物
 const em=inrM(th.acc,{emissive:th.acc,emissiveIntensity:.8,roughness:.2,transparent:true,opacity:.92});
 for(let i=0;i<14;i++){const side=i%2?1:-1,x=side*(W/2-1.2-R()*1.5),z=(R()-.5)*D*.8,s=.3+R()*.6;const c=inrAdd(g,o.th=="root"||o.th=="maple"||o.th=="petal"||o.th=="mire"?new THREE.SphereGeometry(s*.6,10,8):new THREE.OctahedronGeometry(s,0),em,x,s*(o.th=="root"?2.5:1),z);c.scale.y=o.th=="geode"||o.th=="ice"?2.2:1}
 for(const[x,z]of[[-3,-3],[3,2],[0,-6]]){const L=new THREE.PointLight(th.light,1.1,10,1.6);L.position.set(x,2.2,z);g.add(L);INR.anim.push(t=>{L.intensity=1+.2*Math.sin(t*1.7+x)})}
 if(o.th=="sea"||o.th=="ice"||o.th=="mire"){const pool=inrAdd(g,new THREE.CircleGeometry(2.6,24),inrM(o.th=="ice"?0xbfe8ff:o.th=="mire"?0x2a4a3a:0x2a7a8a,{roughness:.05,metalness:.3,transparent:true,opacity:.85}),-2.5,.03,-1,{rx:-Math.PI/2,ns:1});INR.cir.push([-2.5,-1,2.4])}
 // 寶箱
 const cg=wpCavG(),done=!!cg[o.id],cz=-D/2+2.2;const wood=inrM(0x6a4424,{roughness:.8}),gold=inrM(0xd8b060,{metalness:.6,roughness:.3});inrBox(g,1.2,.6,.8,wood,0,.3,cz,1);const lid=inrAdd(g,new THREE.BoxGeometry(1.24,.3,.84),wood,0,.75,cz);inrAdd(g,new THREE.BoxGeometry(.14,.2,.06),gold,0,.55,cz+.42);if(done)lid.rotation.x=-1.1;
 INR.act.push({x:0,z:cz+1.1,r:1.3,lab:done?"📦 空寶箱":"📦 打開寶箱",fn:()=>{const c=wpCavG();if(c[o.id])return inrSay("","寶箱已經空了。");c[o.id]=1;let k=0;INR.anim.push(t=>{if(k<1){k=Math.min(1,k+.04);lid.rotation.x=-1.1*k}});const m=60000,sd=150;try{G.money=(G.money||0)+m}catch(e){}try{if(G.ss)G.ss.sd+=sd}catch(e){}G.ow.wf=Math.round(((G.ow.wf||0)+.3)*10)/10;let rel="";try{if(typeof bdRelic=="function"){bdRelic(null,4);rel="・四星遺珍"}}catch(e){}
   const n=Object.keys(c).length;if(n>=WPCAVE.length){try{G.ss&&(G.ss.ti=G.ss.ti||[]).push&&G.ss.ti.push("洞窟探險家")}catch(e){}}try{save()}catch(e){}inrSay("",`寶箱裡有：💰 ${m.toLocaleString()}・✨ 星之砂 ${sd}・🌟 祈願碎片 +0.3${rel}\n（已發現的隱藏洞穴：${n}／${WPCAVE.length}）`)}});
 INR.act.push({x:2.6,z:-D/2+3,r:1.2,lab:"📜 調查石壁",fn:()=>inrSay("",th.lore)});inrBox(g,.8,1.4,.3,rm,2.6,.7,-D/2+2.2,1);
 {let dn=0;INR.anim.push(()=>{if(dn)return;dn=1;const SC=INR.room&&INR.room.parent;SC&&SC.traverse(q=>{if(q.isHemisphereLight)q.intensity=.13;if(q.isDirectionalLight)q.intensity*=.2;if(q.isAmbientLight)q.intensity=.05})})}
 INR.title=[o.n||"洞穴",o.th.toUpperCase()+" CAVE"];INR.spawn=[0,D/2-1.6]}
INR_B.cave=inrBuildCave;
{const _a=actCur;actCur=function(){const r=_a.apply(this,arguments);if(r||S!="world")return r;try{if(WP.on&&inrOk())for(const s of wpCaveSpots())if(Math.hypot(OW.px-s.x,OW.py-s.y)<3.2)return{isConnected:true,textContent:`🕳 進入${s.n}${wpCavG()[s.id]?"（已探索）":""}`,style:{opacity:1},onclick:()=>inrEnter("cave",0,{id:s.id,th:s.th,n:s.n})}}catch(e){}return r}}
{const _w=w3Frame;w3Frame=function(){try{if(WP.on&&WP.H&&window.W3&&W3.ok&&W3.on)wpCave3D()}catch(e){console.error("cave3d",e)}return _w.apply(this,arguments)}}
