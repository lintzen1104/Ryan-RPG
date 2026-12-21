// ===== v225 大世界地形重建（規範 Phase 2.2／3.2 垂直尺度，參考《原神》地形規劃）=====
// 比例：1 格＝1 公尺（主角 1.75）。舊地形最高約 10 m，只是丘陵；這裡把整張高度場 O3.hv 重算成真正的多層地形：
//  ・低地：海岸沙灘→平原→起伏丘陵（城鎮、村落、道路所在，坡度平緩）。
//  ・中層台地：草原／紅葉林／櫻花區塊狀台地（單層或雙層斷崖，頂面平坦可走），沙漠平頂山（mesa）＋沙丘，海岸部分斷崖。
//  ・高山：山地格（tile 7）柔化成山塊，脊狀噪聲山峰 60–210 m，每 20 m 一層岩棚（攀爬時可以停下回體力），雪原區 ×1.5 成雪山群。
//  ・地標：火山區錐形火山（含火山口）、水晶谷「絕雲間」式石柱林（數十到一百多公尺的石柱）、各區最高峰從遠處可見。
//  ・城鎮盆地：起始城鎮四周群山環繞，出城道路（tile 10）壓成峽谷隘口；村落、建築、遺跡、錨點、地城入口周圍整平。
//  ・海：淺灘 −0.8 m、深海依離岸距離下到約 −28 m，夾雜暗礁。
// 其他系統配合：攀爬改依坡度（任何陸地坡度 >1 都是攀爬，速度沿坡面、耗體力 9/秒）、陸行坐騎不能衝上陡壁、
// 飛行改成絕對高度（高度上限 160 m）、天空浮島抬到地面上 36–60 m、遠景整島低模＋霧距隨高度拉遠＋大海面、鏡頭被山擋住時拉近。
const TRN={ver:3,ok:0};
function trHash(x,y,s){let h=(x|0)*374761393+(y|0)*668265263+(s|0)*982451653;h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967295}
function trVN(x,y,s){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),v=b*b*(3-2*b);const h00=trHash(i,j,s),h10=trHash(i+1,j,s),h01=trHash(i,j+1,s),h11=trHash(i+1,j+1,s);return(h00*(1-u)+h10*u)*(1-v)+(h01*(1-u)+h11*u)*v}
function trF(x,y,s,o){let a=.5,t=0,n=0;for(let i=0;i<(o||5);i++){t+=a*trVN(x,y,s+i*17);n+=a;x=x*2.03+11.3;y=y*2.03+7.1;a*=.5}return t/n}
function trR(x,y,s){let a=.5,t=0,n=0,w=1;for(let i=0;i<5;i++){let r=1-Math.abs(trVN(x,y,s+i*13)*2-1);r=r*r*w;w=Math.min(1,r*1.6);t+=a*r;n+=a;x=x*2.07+3.7;y=y*2.07+9.3;a*=.5}return t/n}
const trS=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
function trBFS(N,seed){const D=new Float32Array(N*N).fill(1e9),q=new Int32Array(N*N);let qh=0,qt=0;for(let i=0;i<N*N;i++)if(seed(i)){D[i]=0;q[qt++]=i}
 while(qh<qt){const i=q[qh++],x=i%N,y=(i/N)|0,d=D[i]+1;if(d>80)continue;if(x>0&&D[i-1]>d){D[i-1]=d;q[qt++]=i-1}if(x<N-1&&D[i+1]>d){D[i+1]=d;q[qt++]=i+1}if(y>0&&D[i-N]>d){D[i-N]=d;q[qt++]=i-N}if(y<N-1&&D[i+N]>d){D[i+N]=d;q[qt++]=i+N}}return D}
function trBlur(A,N,r){const B=new Float32Array(N*N),C=new Float32Array(N*N);for(let y=0;y<N;y++){let s=0;for(let x=-r;x<=r;x++)s+=A[y*N+Math.max(0,Math.min(N-1,x))];for(let x=0;x<N;x++){B[y*N+x]=s/(2*r+1);s+=A[y*N+Math.min(N-1,x+r+1)]-A[y*N+Math.max(0,x-r)]}}
 for(let x=0;x<N;x++){let s=0;for(let y=-r;y<=r;y++)s+=B[Math.max(0,Math.min(N-1,y))*N+x];for(let y=0;y<N;y++){C[y*N+x]=s/(2*r+1);s+=B[Math.min(N-1,y+r+1)*N+x]-B[Math.max(0,y-r)*N+x]}}return C}
// 低地起伏（城鎮／村落整平時的目標高度也用它）
function trLow(x,y,dw){return .25+9*trS(0,22,dw)+8*(trF(x/48,y/48,11)-.45)*trS(1,10,dw)+3*(trF(x/14,y/14,12)-.5)*trS(1,6,dw)}
function trGen(){if(typeof WP!="undefined"&&WP.on&&WP.H)return wpTrGen();const N=OWN,T=OW.T,bio=O3.bio||new Uint8Array(N*N),tb=new Float32Array(N*N);
 const isW=t=>t==3||t==4;const DW=trBFS(N,i=>isW(T[i])),DS=trBFS(N,i=>!isW(T[i]));const dp=new Float32Array(N*N);for(let i=0;i<N*N;i++)dp[i]=T[i]==3?1:0;const DPB=trBlur(trBlur(dp,N,7),N,7);
 const m0=new Float32Array(N*N);for(let i=0;i<N*N;i++)m0[i]=T[i]==7?1:0;
 // 山塊：把零碎山格擴成寬厚山體（模糊→門檻），再用「離山體邊緣距離」長出山脊（沿中軸＝自然稜線）
 const Mb=trBlur(trBlur(trBlur(m0,N,12),N,12),N,8),Mm=new Float32Array(N*N);for(let i=0;i<N*N;i++)Mm[i]=isW(T[i])?0:trS(.04,.2,Mb[i]);
 const MD=trBFS(N,i=>Mm[i]<.5);const M=Mm;TRN.mm=Mm;
 // 每個山塊的主峰（地標）：各區域中 MD 最大處
 const peaks=[];{const B={};for(let i=0;i<N*N;i++){if(MD[i]<8||MD[i]>=1e8)continue;const x=i%N,y=(i/N)|0,k=((x/110)|0)+","+((y/110)|0);if(!B[k]||MD[i]>B[k].d)B[k]={x,y,d:MD[i]}}
  Object.values(B).sort((a,b)=>b.d-a.d).forEach(p=>{if(peaks.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>90))peaks.push(p)});peaks.splice(8)}TRN.peaks=peaks;
 // 火山：火山區最大群聚中心
 const vol=[];{const B={};for(let y=0;y<N;y+=3)for(let x=0;x<N;x+=3){const i=y*N+x;if(bio[i]!=4||isW(T[i]))continue;const k=((x/90)|0)+","+((y/90)|0);const o=B[k]||(B[k]={n:0,x:0,y:0});o.n++;o.x+=x;o.y+=y}
  Object.values(B).filter(o=>o.n>180).sort((a,b)=>b.n-a.n).slice(0,2).forEach(o=>vol.push({x:o.x/o.n,y:o.y/o.n,R:Math.min(62,18+Math.sqrt(o.n)*1.6)}))}TRN.vol=vol;
 // 保護區（整平目標）
 const P=new Float32Array(N*N),PH=new Float32Array(N*N);const stamp=(cx,cy,r0,r1,ht)=>{const R=Math.ceil(r1);for(let y=Math.max(0,(cy|0)-R);y<=Math.min(N-1,(cy|0)+R);y++)for(let x=Math.max(0,(cx|0)-R);x<=Math.min(N-1,(cx|0)+R);x++){const d=Math.hypot(x+.5-cx,y+.5-cy),w=1-trS(r0,r1,d);const i=y*N+x;if(w>P[i]){P[i]=w;PH[i]=ht}}};
 const c=N/2;{const ht=trLow(c,c,DW[(c|0)*N+(c|0)]);TRN.townH=ht;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dd=Math.max(Math.abs(x-c),Math.abs(y-c)),w=1-trS(16,30,dd),i=y*N+x;if(w>P[i]){P[i]=w;PH[i]=ht}}}
 try{for(const v of VIL)stamp(v.x,v.y,13,24,trLow(v.x,v.y,DW[(v.y|0)*N+(v.x|0)]))}catch(e){}
 for(let i=0;i<N*N;i++){const t=T[i];if(t>=11&&t<=19&&t!=17||t==10){const x=i%N,y=(i/N)|0;stamp(x+.5,y+.5,t==10?2.5:3,t==10?8:7,trLow(x,y,DW[i]))}}
 try{for(const l of(O3.lm||[]))stamp(l.x,l.y,6,13,trLow(l.x,l.y,DW[(l.y|0)*N+(l.x|0)]))}catch(e){}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,t=T[i],b=bio[i],dw=DW[i];let h;
  if(t==3){const ds=DS[i];h=-1.4-26*trS(0,28,ds)+(trF(x/30,y/30,41)-.5)*8;const reef=trS(.72,.8,trF(x/22,y/22,43));h=h*(1-reef)+(-2.2)*reef;tb[i]=Math.min(h,-1.1);continue}
  if(t==4){tb[i]=-.75-.45*trS(0,4,DS[i]);continue}
  const lo=trLow(x,y,dw);h=lo;let A=0;
  // 海岸斷崖（部分海岸）
  const qc=trF(x/70,y/70,31);A+=16*trS(.6,.66,qc)*trS(.5,3.5,dw)*trS(.42,.6,DPB[i]);
  if(b==0||b==1||b==6){const q=trF(x/110,y/110,21),q2=trF(x/80,y/80,22);A+=22*trS(.6,.635,q)*trS(8,16,dw)+18*trS(.72,.745,q2)*trS(.6,.63,q)*trS(12,20,dw)}
  if(b==2){const dir=x*.8+y*.6;A+=4.5*Math.pow(Math.abs(Math.sin(dir/7+trF(x/30,y/30,51)*6)),2)*trS(2,8,dw);const q=trF(x/90,y/90,52);const mesa=trS(.6,.625,q)*trS(6,12,dw);A+=mesa*(30+8*trF(x/12,y/12,53))}
  if(b==3)A+=14*trS(6,30,dw);
  if(b==5)h=.2+(lo-.2)*.3;
  if(b==7){// 絕雲間式石柱林
   const cs=19,gx=Math.floor(x/cs),gy=Math.floor(y/cs);let best=0;for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const X=gx+k,Y=gy+j,px=(X+.2+.6*trHash(X,Y,61))*cs,py=(Y+.2+.6*trHash(X,Y,62))*cs,r=4.5+4.5*trHash(X,Y,63),d=Math.hypot(x+.5-px,y+.5-py);if(trHash(X,Y,64)<.42){const w=1-trS(r*.75,r,d);if(w>0)best=Math.max(best,w*(22+38*trHash(X,Y,65))*(1+.05*Math.sin(d*2+X)))}}
   A+=best*trS(4,10,dw);h=lo*.6}
  h+=A;
  // 高山：沿山脊（離山體邊緣越遠越高）＋脊狀噪聲＋每 18 m 岩棚；每座山塊一座地標主峰
  const m=M[i];if(m>.01){const d=Math.min(MD[i]<1e8?MD[i]:0,40),wx=x+18*(trF(x/40,y/40,91)-.5),wy=y+18*(trF(x/40,y/40,92)-.5);const r=trR(wx/38,wy/38,71);
   let mh=(d*1.05+5*m)*(.8+.42*r)*(b==3?1.25:1)*(b==4?.8:1);
   for(const p of peaks){const dd=Math.hypot(x-p.x,y-p.y),R=34+p.d*1.8;if(dd<R)mh+=(36+p.d*1.05)*Math.pow(Math.max(0,1-dd/R),1.45)*(b==3?1.2:1)}mh=Math.min(mh,b==3?205:170);
   mh*=trS(0,.6,m)*(.15+.85*trS(1,9,dw));const S0=12,tt=mh/S0,f=tt-Math.floor(tt);const terr=(Math.floor(tt)+trS(.4,.88,f))*S0;const tw=.35+.3*trF(x/60,y/60,93);mh=mh*(1-tw)+terr*tw;h+=mh}
  // 火山錐
  for(const v of vol){const d=Math.hypot(x-v.x,y-v.y);if(d<v.R*1.6){const k=Math.max(0,1-d/(v.R*1.6));let ch=140*Math.pow(k,2.1)+6*(trF(x/9,y/9,81)-.5)*k;if(d<10)ch-=40*(1-trS(4,10,d));h=Math.max(h,lo+ch)}}
  // 保護區整平
  const w=P[i];if(w>0)h=h*(1-w)+PH[i]*w;
  tb[i]=Math.max(h,.12)}
 return{tb,DW}}
// ---------- 道路先行規劃（原神式：路沿山腰開鑿、山口切隘口、跨河架橋）----------
function trHeap(){const K=[],V=[];return{n:()=>V.length,push(k,v){K.push(k);V.push(v);let i=K.length-1;while(i>0){const p=(i-1)>>1;if(K[p]<=K[i])break;[K[p],K[i]]=[K[i],K[p]];[V[p],V[i]]=[V[i],V[p]];i=p}},
 pop(){const r=V[0],rk=K[0],lk=K.pop(),lv=V.pop();if(K.length){K[0]=lk;V[0]=lv;let i=0;for(;;){const l=2*i+1,rr=l+1;let m=i;if(l<K.length&&K[l]<K[m])m=l;if(rr<K.length&&K[rr]<K[m])m=rr;if(m===i)break;[K[m],K[i]]=[K[i],K[m]];[V[m],V[i]]=[V[i],V[m]];i=m}}this.k=rk;return r}}}
// 粗網格多目標最短路：net 為既有路網；回傳每個目標的格子路徑
function trPlan(G,cost,edge,net,src){const D=new Float64Array(G*G),P=new Int32Array(G*G),out=[];
 for(const t of src){const s0=t.c;if(net[s0]){out.push(null);continue}D.fill(1e18);P.fill(-1);const h=trHeap();D[s0]=0;h.push(0,s0);let hit=-1;
  while(h.n()){const k=h.pop();if(h.k>D[k]+1e-6)continue;if(net[k]){hit=k;break}const i=k%G,j=k/G|0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){if(!a&&!b)continue;const I=i+a,J=j+b;if(I<0||J<0||I>=G||J>=G)continue;const q=J*G+I;if(cost[q]>=1e8)continue;const nd=D[k]+edge(k,q,a&&b)*(net[q]?.3:1);if(nd<D[q]){D[q]=nd;P[q]=k;h.push(nd,q)}}}
  if(hit<0){out.push(null);continue}const pth=[];for(let k=hit;k>=0;k=P[k]){pth.push(k);if(k==s0)break}for(const k of pth)net[k]=1;out.push(pth)}return out}
function trDense(pts){const o=[];for(let i=0;i<pts.length;i++){const[a,b]=pts[i];if(!o.length){o.push([a,b]);continue}let[x,y]=o[o.length-1];while(x!=a||y!=b){const dx=Math.sign(a-x),dy=Math.sign(b-y);if(Math.abs(a-x)>=Math.abs(b-y)*2)x+=dx;else if(Math.abs(b-y)>=Math.abs(a-x)*2)y+=dy;else{x+=dx;y+=dy}o.push([x,y])}}return o}
// 路面高度：沿路平滑＋限制坡度（主路 0.3、山徑 0.55），兩側 1.6 格完全貼路面、7 格內漸變（開鑿／路堤）
function trCarve(tb,N,path,gmax,r0,r1){const T=OW.T,isW=t=>t==3||t==4,L=path.length;if(L<2)return;const H=new Float32Array(L);
 for(let i=0;i<L;i++){const[x,y]=path[i];H[i]=isW(T[y*N+x])?NaN:tb[y*N+x]}
 // 水上段：兩岸內插
 for(let i=0;i<L;i++)if(isNaN(H[i])){let a=i-1;while(a>=0&&isNaN(H[a]))a--;let b=i;while(b<L&&isNaN(H[b]))b++;const ha=a>=0?H[a]:(b<L?H[b]:.3),hb=b<L?H[b]:ha;for(let k=i;k<b;k++)H[k]=ha+(hb-ha)*(k-a)/(b-a);i=b}
 const W0=tb._w,pin=new Uint8Array(L);for(let i=0;i<L;i++){const[x,y]=path[i];if(W0&&W0[y*N+x]>=.99)pin[i]=1}
 const S=new Float32Array(L);for(let i=0;i<L;i++){if(pin[i]){S[i]=H[i];continue}let s=0,n=0;for(let k=-5;k<=5;k++){const j=i+k;if(j<0||j>=L)continue;s+=H[j];n++}S[i]=s/n}
 for(let it=0;it<4;it++){for(let i=1;i<L;i++)if(!pin[i])S[i]=Math.min(Math.max(S[i],S[i-1]-gmax),S[i-1]+gmax);for(let i=L-2;i>=0;i--)if(!pin[i])S[i]=Math.min(Math.max(S[i],S[i+1]-gmax),S[i+1]+gmax)}
 const R=Math.ceil(r1);for(let i=0;i<L;i++){const[x,y]=path[i];for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N)continue;const k=Y*N+X;if(isW(T[k]))continue;const d=Math.hypot(a,b),w=1-trS(r0,r1,d);if(w<=0)continue;
   const t=T[k];if(t>=11&&t<=19&&t!=17)continue;const cur=tb[k],tg=S[i];const ww=w*(cur>tg?1:.85);const nv=cur*(1-ww)+tg*ww;if(!tb._w)tb._w=new Float32Array(N*N);if(tb._w[k]<.99&&w>tb._w[k]){tb._w[k]=w;tb[k]=nv}}}
 for(const[x,y]of path){const k=y*N+x,t=T[k];if(t==2||t==7||t==5&&false)T[k]=t==7?10:0}}
function trRoadPlan(tb,DW){const N=OWN,S=3,G=N/S|0,T=OW.T,c=N/2;const cost=new Float32Array(G*G),ch=new Float32Array(G*G);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){let blk=0,w3=0,w4=0,bld=0,hs=0;for(let b=0;b<S;b++)for(let a=0;a<S;a++){const k=Math.min(N-1,j*S+b)*N+Math.min(N-1,i*S+a),tt=T[k];if(tt==3)w3++;else if(tt==4)w4++;else if(tt>=11&&tt<=19&&tt!=17)bld++;else if(OWB(tt)&&tt!=10&&tt!=2&&tt!=7)blk++;hs+=tb[k]}
  const q=j*G+i;ch[q]=hs/(S*S);cost[q]=bld>=3||blk>=5?1e9:w3>=5?40:w4+w3>=5?16:1+(T[(j*S+1)*N+i*S+1]==2?1.5:0)+(T[(j*S+1)*N+i*S+1]==7?2:0)}
 const edge=(k,q,dg)=>{const L=dg?1.414:1,gr=Math.abs(ch[q]-ch[k])/(S*L);return((cost[k]+cost[q])*.5+gr*gr*10+(gr>.9?30:0))*L};
 const net=new Uint8Array(G*G),cell=(x,y)=>Math.max(0,Math.min(G-1,y/S|0))*G+Math.max(0,Math.min(G-1,x/S|0));net[cell(c,c+3)]=1;
 const tg=[];const add=(x,y,k)=>{if(x==null)return;tg.push({x,y,k,c:cell(x,y)})};
 try{for(const v of VIL)add(v.x,v.y+2.5,"m")}catch(e){}try{for(const r of RU)if(r.x)add(r.x,r.y,"m")}catch(e){}try{for(const l of(O3.lm||[]))add(l.x,l.y,"m")}catch(e){}
 try{for(const w of(typeof WPT!="undefined"&&WPT?WPT:[]))if(w.i)add(w.x,w.y,w.big?"m":"t")}catch(e){}try{if(typeof dgSpots=="function")for(const s of dgSpots())add(s.x,s.y,"t")}catch(e){}
 tg.sort((a,b)=>Math.hypot(a.x-c,a.y-c)-Math.hypot(b.x-c,b.y-c));const res=trPlan(G,cost,edge,net,tg);const roads=[];
 res.forEach((pth,i)=>{if(!pth)return;const pts=pth.map(k=>[(k%G)*S+1,(k/G|0)*S+1]);const P=trDense(pts);let run=0,bad=0;for(const[x,y]of P){const t=T[y*N+x];if(t==3||t==4){run++;if(run>22)bad=1}else run=0}if(bad)return;trCarve(tb,N,P,.32,1.7,7);roads.push({k:tg[i].k,p:P})});
 TRN.roads=roads;TRN.net=net;TRN.G=G;TRN.rw=tb._w?Float32Array.from(tb._w):null;return roads}
// 山徑：從路網到觀景點（高山頂），坡度二次懲罰 → 自然之字形；較窄、可較陡
function trTrails(){const N=OWN,V=O3.V,hv=O3.hv,S=(typeof WP!="undefined"&&WP.H)?3:2,G=N/S|0,T=OW.T;if(!TRN.net)return;const ch=new Float32Array(G*G),cost=new Float32Array(G*G);
 for(let j=0;j<G;j++)for(let i=0;i<G;i++){const x=i*S+1,y=j*S+1,t=T[y*N+x],q=j*G+i;ch[q]=hv[y*V+x];cost[q]=t==3?1e9:t==4?14:(t>=11&&t<=19&&t!=17)?1e9:1}
 const net=new Uint8Array(G*G);const CG=TRN.G,CS=N/CG;for(let k=0;k<CG*CG;k++)if(TRN.net[k]){const x=(k%CG)*CS+1,y=(k/CG|0)*CS+1;net[Math.min(G-1,y/S|0)*G+Math.min(G-1,x/S|0)]=1}
 const edge=(k,q,dg)=>{const L=dg?1.414:1,gr=Math.abs(ch[q]-ch[k])/(S*L);return((cost[k]+cost[q])*.5+gr*gr*16+(gr>1.1?80:0)+((typeof WP!="undefined"&&WP.H&&gr>1.0)?1e7:0))*L};
 let vp=[];try{vp=vpList()}catch(e){}const tg=vp.map(v=>({x:v.x,y:v.y,c:Math.min(G-1,v.y/S|0)*G+Math.min(G-1,v.x/S|0)}));const res=trPlan(G,cost,edge,net,tg);
 const tb=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)tb[y*N+x]=o3H(x+.5,y+.5);const tb0=Float32Array.from(tb);if(TRN.rw)tb._w=Float32Array.from(TRN.rw);let n=0;
 res.forEach(pth=>{if(!pth)return;const P=trDense(pth.map(k=>[(k%G)*S+1,(k/G|0)*S+1]).reverse());trCarve(tb,N,P,.6,.9,3.2);TRN.roads.push({k:"p",p:P});n++});
 if(tb._w){const ch2=(k)=>tb[k]!==tb0[k];for(let j=1;j<V-1;j++)for(let i=1;i<V-1;i++){if(O3.wat[j*V+i])continue;const k1=(j-1)*N+i-1,k2=(j-1)*N+Math.min(N-1,i),k3=Math.min(N-1,j)*N+i-1,k4=Math.min(N-1,j)*N+Math.min(N-1,i);if(!(ch2(k1)||ch2(k2)||ch2(k3)||ch2(k4)))continue;const a=tb._w[k1]||0,b=tb._w[k2]||0,c2=tb._w[k3]||0,d=tb._w[k4]||0;const w=Math.max(a,b,c2,d);if(w>0){const t=(tb[(j-1)*N+i-1]+tb[(j-1)*N+Math.min(N-1,i)]+tb[Math.min(N-1,j)*N+i-1]+tb[Math.min(N-1,j)*N+Math.min(N-1,i)])/4;hv[j*V+i]=hv[j*V+i]*(1-w)+t*w}}}TRN.trails=n}
function trApply(){const N=OWN,V=N+1,{tb,DW}=trGen(),hv=new Float32Array(V*V),wat=O3.wat;{const fl=(x,y,r0,r1)=>{const R=Math.ceil(r1),cx=x|0,cy=y|0;let sm=0,n=0;for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){const k=Math.max(0,Math.min(N-1,cy+b))*N+Math.max(0,Math.min(N-1,cx+a));sm+=tb[k];n++}const tg=sm/n;
   for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++){const X=cx+a,Y=cy+b;if(X<0||Y<0||X>=N||Y>=N)continue;const k=Y*N+X,t=OW.T[k];if(t==3||t==4)continue;const w=1-trS(r0,r1,Math.hypot(a,b));if(w>0)tb[k]=tb[k]*(1-w)+tg*w}};
  try{for(const q of RU)if(q.x)fl(q.x,q.y,5,10)}catch(e){}try{for(const w of(typeof WPT!="undefined"&&WPT?WPT:[]))fl(w.x,w.y,3,6)}catch(e){}try{if(typeof dgSpots=="function")for(const q of dgSpots())fl(q.x,q.y,6,12)}catch(e){}}
 try{trRoadPlan(tb,DW)}catch(e){console.error("roadplan",e)}const g=(x,y)=>tb[Math.max(0,Math.min(N-1,y))*N+Math.max(0,Math.min(N-1,x))];
 for(let j=0;j<V;j++)for(let i=0;i<V;i++)hv[j*V+i]=(g(i-1,j-1)+g(i,j-1)+g(i-1,j)+g(i,j))/4;
 const h2=new Float32Array(hv);for(let j=1;j<V-1;j++)for(let i=1;i<V-1;i++){if(wat[j*V+i])continue;let s=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)s+=hv[(j+b)*V+i+a];h2[j*V+i]=hv[j*V+i]*.55+s/9*.45}
 h2._x=1;h2._tr=TRN.ver;O3.hv=h2}
// 已知地點周圍整平（遺跡、錨點、地城入口）：在高度場建好之後、3D 建好之前算一次並快取
function trFlat(x,y,r0,r1){const V=O3.V,hv=O3.hv,c=o3H(x,y);const R=Math.ceil(r1);for(let j=Math.max(1,(y|0)-R);j<=Math.min(V-2,(y|0)+R);j++)for(let i=Math.max(1,(x|0)-R);i<=Math.min(V-2,(x|0)+R);i++){if(O3.wat[j*V+i])continue;const d=Math.hypot(i-x,j-y),w=1-trS(r0,r1,d);if(w>0)hv[j*V+i]=hv[j*V+i]*(1-w)+c*w}}
{const _i=o3Init;o3Init=function(){const had=!!O3.hv;const r=_i.apply(this,arguments);try{if(!had&&O3.hv&&O3.hv._tr!==TRN.ver){const t0=performance.now();try{if(typeof ruSpots=="function")ruSpots()}catch(e){}try{if(typeof wpFind=="function")wpFind()}catch(e){}try{if(typeof dgSpots=="function")dgSpots()}catch(e){}trApply();try{trTrails()}catch(e){console.error("trail",e)}
  try{if(typeof GM!="undefined")for(const g of GM)trFlat(g.x+.5,g.y+.5,1.5,3.5)}catch(e){}
  TRN.ok=1;TRN.ms=Math.round(performance.now()-t0)}}catch(e){console.error("terrain",e)}return r}}
// ---------- 天空浮島：抬到地面上 36–60 m ----------
{if(typeof islFind=="function"){const _f=islFind;islFind=function(){const r=_f.apply(this,arguments);try{ISL.forEach((s,i)=>{if(s.h<20)s.h=36+(i%3)*12})}catch(e){}return r}}}
// ---------- 鏡頭：被地形擋住就往角色拉近 ----------
{const _c=o3Cam;o3Cam=function(){_c.apply(this,arguments);try{if(typeof SXR!="undefined"&&SXR.on)return;const c=O3.cam,px=OW.px,py=OW.py;const ty=o3G(px,py)+((G.ow.m==2)?1.6+(O3.alt||0):0)+.95;
  const dx=c.x-px,dy=c.y-ty,dz=c.z-py,L=Math.hypot(dx,dy,dz);if(L<.6)return;let hit=1;for(let s=1;s<=14;s++){const k=s/14,x=px+dx*k,y=ty+dy*k,z=py+dz*k;if(o3G(x,z)+.35>y){hit=Math.max(.12,(s-1.2)/14);break}}
  if(hit<1){const k=hit;TRN.ck=TRN.ck==null?k:Math.min(TRN.ck+.04,k);}else TRN.ck=TRN.ck==null?1:Math.min(1,TRN.ck+.04);
  const k=TRN.ck;if(k<.999){c.x=px+dx*k;c.y=ty+dy*k;c.z=py+dz*k;c.y=Math.max(c.y,o3G(c.x,c.z)+.45)}}catch(e){}}}
// ---------- 陸行坐騎不能衝上陡壁 ----------
{const _u=owUpd;owUpd=function(){const x0=OW.px,y0=OW.py;const r=_u.apply(this,arguments);try{if(S=="world"&&G.ow.m==3){const g0=o3G(x0,y0),g1=o3G(OW.px,OW.py),d=Math.hypot(OW.px-x0,OW.py-y0);if(d>1e-4&&d<2&&(g1-g0)/d>1.35){OW.px=x0;OW.py=y0;if(!TRN.mw||performance.now()-TRN.mw>4000){TRN.mw=performance.now();try{owMsg("🐎 太陡了，坐騎上不去——下來用爬的，或改騎飛行坐騎")}catch(e){}}}}}catch(e){}return r}}
// ---------- 遠景：整島低模＋霧距隨高度拉遠＋大海面 ----------
function trFar(){if(TRN.far||!window.W3||!W3.tm||!O3.hv)return;const N=OWN,st=4,n=N/st+1,P=new Float32Array(n*n*3),UV=new Float32Array(n*n*2),I=[];
 const vh=(i,j)=>typeof w3VH=="function"?w3VH(i,j):o3VH(i,j);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const k=j*n+i,x=i*st,y=j*st;let h=-1e9;for(let b=0;b<=0;b++)h=vh(x,y);P[k*3]=x;P[k*3+1]=h-.35;P[k*3+2]=y;UV[k*2]=x/N;UV[k*2+1]=y/N}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;I.push(a,a+n,a+1,a+1,a+n,a+n+1)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("uv",new THREE.BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
 const m=typeof flGrad=="function"?new THREE.MeshToonMaterial({map:W3.tm.map,side:THREE.FrontSide,gradientMap:flGrad()}):new THREE.MeshLambertMaterial({map:W3.tm.map,side:THREE.FrontSide});const U={uFP:{value:new THREE.Vector2()},uFR:{value:100}};TRN.fu=U;
 m.onBeforeCompile=sh=>{try{W3.tm.onBeforeCompile(sh)}catch(e){}Object.assign(sh.uniforms,U);sh.fragmentShader=sh.fragmentShader.replace("void main() {","uniform vec2 uFP;uniform float uFR;\nvoid main() {\n if(distance(vWP.xz,uFP)<uFR)discard;")};
 m.customProgramCacheKey=()=>"w3far";const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=-1;W3.sc.add(me);TRN.far=me}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on){trFar();if(TRN.fu){TRN.fu.uFP.value.set(OW.px,OW.py);TRN.fu.uFR.value=Math.max(40,W3Q.dr-6)}if(W3.wp&&!TRN.wps){TRN.wps=1;const s=3200/(W3Q.dr*2+60);W3.wp.scale.set(s,1,s)}}}catch(e){console.error("trfar",e)}return _w.apply(this,arguments)}}
{const _l=w3Light;w3Light=function(){const r=_l.apply(this,arguments);try{const cy=O3.cam?O3.cam.y:0,hh=Math.max(0,cy-O3WL);const k=1+Math.min(3.8,hh/36);const F=W3.sc.fog;F.near*=k*.9;F.far*=k*1.35;if(W3.wm){W3.wm.uniforms.uFN.value=F.near;W3.wm.uniforms.uFF.value=F.far}}catch(e){}return r}}

// ---------- 山體岩塊：坡面散石、崖頂落石、陡壁巨岩（打破光滑山體） ----------
function trRockGeo(seed,det){const g=new THREE.IcosahedronGeometry(1,det);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=.72+.5*trHash(Math.round(x*9)+seed*31,Math.round(y*9),Math.round(z*9)+seed);p.setXYZ(i,x*k*(1+.25*trHash(seed,1,2)),y*k*.72,z*k)}g.computeVertexNormals();return g}
function trRocks(px,py){if(!window.W3||!W3.sc||!O3.hv)return;const key=(px/14|0)+","+(py/14|0);if(TRN.rk==key)return;TRN.rk=key;
 if(!TRN.rm){const m=new THREE.MeshLambertMaterial({color:new THREE.Color(.2,.18,.16),flatShading:true});m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vRP;").replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nvRP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
   sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vRP;\n"+W3N).replace("#include <map_fragment>","#include <map_fragment>\n{float n=w3f(vRP.xz*1.3+vRP.y*.7),m2=w3n(vRP.xy*3.1);diffuseColor.rgb*=.62+.5*n+.12*m2;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.22,.1),smoothstep(.62,.8,w3n(vRP.xz*.7))*.55);}")};
  m.customProgramCacheKey=()=>"trRock";TRN.rm=m;TRN.rg=[trRockGeo(1,1),trRockGeo(2,1),trRockGeo(3,0)];TRN.ri=TRN.rg.map(g=>{const I=new THREE.InstancedMesh(g,m,900);I.castShadow=true;I.receiveShadow=true;I.count=0;I.frustumCulled=false;W3.sc.add(I);return I})}
 const N=OWN,R=W3LO?85:115,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sv=new THREE.Vector3(),P=new THREE.Vector3(),cnt=[0,0,0],ix=px|0,iy=py|0;
 for(let y=Math.max(1,iy-R);y<Math.min(N-1,iy+R);y++)for(let x=Math.max(1,ix-R);x<Math.min(N-1,ix+R);x++){const dx=x-ix,dy=y-iy;if(dx*dx+dy*dy>R*R)continue;const t=OW.T[y*N+x];if(t==3||t==4||t>=10&&t<=19&&t!=17)continue;
  const h=trHash(x,y,301);if(h>.06)continue;const cx=x+.5,cy=y+.5,g=o3G(cx,cy),sl=Math.hypot(o3G(cx+.6,cy)-o3G(cx-.6,cy),o3G(cx,cy+.6)-o3G(cx,cy-.6))/1.2;
  let sz=0;if(sl>2.2&&h<.012)sz=2.2+3.5*trHash(x,y,302);else if(sl>.7&&sl<=2.2&&h<.016)sz=.5+1.4*trHash(x,y,303);else if(sl<=.7&&TRN.mm&&TRN.mm[y*N+x]>.4&&h<.01)sz=.4+1*trHash(x,y,304);else if(t==7&&h<.008)sz=.6+1.2*trHash(x,y,305);if(!sz)continue;
  const k=(trHash(x,y,306)*3)|0;if(cnt[k]>=900)continue;E.set(trHash(x,y,307)*.6,trHash(x,y,308)*6.28,trHash(x,y,309)*.6);Q.setFromEuler(E);Sv.set(sz,sz*(.7+.5*trHash(x,y,310)),sz);P.set(cx+(trHash(x,y,311)-.5),g-sz*.28,cy+(trHash(x,y,312)-.5));M4.compose(P,Q,Sv);TRN.ri[k].setMatrixAt(cnt[k]++,M4)}
 TRN.ri.forEach((I,k)=>{I.count=cnt[k];I.instanceMatrix.needsUpdate=true})}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&typeof OW!="undefined")trRocks(OW.px,OW.py)}catch(e){console.error("trrock",e)}return _w.apply(this,arguments)}}
