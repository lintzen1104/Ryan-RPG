// ===== v239 G5 大地圖手繪水彩化 =====
// 底圖（layer_w3more 的 1440² 地形圖）算好後再做一次「水彩」後製：
// 色塊邊緣顏料堆積（DoG 邊緣加深）、大片洗色的明暗起伏、紙紋與顏料顆粒、整體往羊皮紙色調和、
// 海岸墨線＋岸邊淡白、海面沿岸的手繪波紋線、高山墨筆山形符號、森林小點。
// 只在第一次打開地圖時算一次（約 0.3–0.6 秒），結果仍放在 MAPV.cv。
const MPA={on:1};
function mpaNoise(S,g,seed){const c=document.createElement("canvas");c.width=c.height=g;const x=c.getContext("2d"),d=x.createImageData(g,g);let s=seed|0||1;const r=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff};for(let i=0;i<g*g;i++){const v=r()*255;d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255}x.putImageData(d,0,0);
 const o=document.createElement("canvas");o.width=o.height=S;const ox=o.getContext("2d");ox.imageSmoothingEnabled=true;ox.imageSmoothingQuality="high";ox.drawImage(c,0,0,S,S);return ox.getImageData(0,0,S,S).data}
function mpaPaint(cv){const S=cv.width,N=OWN,sc=S/N,x=cv.getContext("2d");const t0=performance.now();
 const img=x.getImageData(0,0,S,S),D=img.data;
 const n1=mpaNoise(S,40,7),n2=mpaNoise(S,180,13),n3=mpaNoise(S,720,29);
 // 水域遮罩＋到海岸的距離（像素，chamfer）
 const T=OW.T,HV=O3.hv,V=O3.V,WL=O3WL,W=new Uint8Array(S*S);
 // 水域遮罩：圖塊水格做兩次 3×3 模糊再雙線性取樣，河岸／海岸變成圓滑曲線（不再有一格一格的階梯）
 const MB=new Float32Array(N*N);for(let i=0;i<N*N;i++){const t=T[i];MB[i]=t==3||t==4?1:0}
 {const tmp=new Float32Array(N*N);for(let pass=0;pass<2;pass++){for(let y=0;y<N;y++)for(let x2=0;x2<N;x2++){let v=0;for(let q=-1;q<=1;q++)v+=MB[y*N+Math.min(N-1,Math.max(0,x2+q))];tmp[y*N+x2]=v/3}
  for(let y=0;y<N;y++)for(let x2=0;x2<N;x2++){let v=0;for(let q=-1;q<=1;q++)v+=tmp[Math.min(N-1,Math.max(0,y+q))*N+x2];MB[y*N+x2]=v/3}}}
 const mb=(fx,fy)=>{fx-=.5;fy-=.5;fx=fx<0?0:fx>N-1.001?N-1.001:fx;fy=fy<0?0:fy>N-1.001?N-1.001:fy;const i=fx|0,j=fy|0,a=fx-i,b=fy-j,k=j*N+i;return MB[k]*(1-a)*(1-b)+MB[k+1]*a*(1-b)+MB[k+N]*(1-a)*b+MB[k+N+1]*a*b};
 const hb=(X,Y)=>{X=Math.min(V-1.001,Math.max(0,X));Y=Math.min(V-1.001,Math.max(0,Y));const i=X|0,j=Y|0,a=X-i,b=Y-j,k=j*V+i;return HV[k]*(1-a)*(1-b)+HV[k+1]*a*(1-b)+HV[k+V]*(1-a)*b+HV[k+V+1]*a*b};
 const bw=k=>D[k+2]>D[k]+30&&D[k+2]>=D[k+1];
 const O=new Uint8ClampedArray(D);// 原始底圖（修補時取色用）
 for(let py=0;py<S;py++)for(let px=0;px<S;px++){const X=px/sc,Y=py/sc,m=mb(X,Y),h=hb(X,Y),i=py*S+px,k=i*4,w=(m>.5||h<WL-.4)?1:0;W[i]=w;const was=bw(k);
  if(w&&!was){const dp=Math.min(1,Math.max(0,(WL-h)/1.8)),sh=Math.max(0,1-dp*6);D[k]=30+70*(1-dp)+sh*40;D[k+1]=105+80*(1-dp)+sh*30;D[k+2]=170+55*(1-dp)+sh*10}
  else if(!w&&was){const gx=mb(X+.5,Y)-mb(X-.5,Y),gy=mb(X,Y+.5)-mb(X,Y-.5),L=Math.hypot(gx,gy)||1;let qx=px,qy=py,ok=0;for(let st=0;st<14&&!ok;st++){qx-=gx/L*1.5;qy-=gy/L*1.5;const ix=Math.round(qx),iy=Math.round(qy);if(ix<0||iy<0||ix>=S||iy>=S)break;const kq=(iy*S+ix)*4;if(!bw(kq)){D[k]=O[kq];D[k+1]=O[kq+1];D[k+2]=O[kq+2];ok=1}}}}
 x.putImageData(img,0,0);
 // 模糊版（邊緣偵測與柔化）
 const b=document.createElement("canvas");b.width=b.height=S;const bx=b.getContext("2d");bx.filter=`blur(${(2.2*sc/2).toFixed(1)}px)`;bx.drawImage(cv,0,0);const B=bx.getImageData(0,0,S,S).data;
 const big=1e4,dw=new Float32Array(S*S),dl=new Float32Array(S*S);// dw：水中像素到陸地距離；dl：陸地像素到水距離
 for(let i=0;i<S*S;i++){dw[i]=W[i]?big:0;dl[i]=W[i]?0:big}
 const cham=A=>{for(let y=0;y<S;y++)for(let x2=0;x2<S;x2++){const i=y*S+x2;let v=A[i];if(!v)continue;if(x2>0)v=Math.min(v,A[i-1]+1);if(y>0){v=Math.min(v,A[i-S]+1);if(x2>0)v=Math.min(v,A[i-S-1]+1.414);if(x2<S-1)v=Math.min(v,A[i-S+1]+1.414)}A[i]=v}
  for(let y=S-1;y>=0;y--)for(let x2=S-1;x2>=0;x2--){const i=y*S+x2;let v=A[i];if(!v)continue;if(x2<S-1)v=Math.min(v,A[i+1]+1);if(y<S-1){v=Math.min(v,A[i+S]+1);if(x2<S-1)v=Math.min(v,A[i+S+1]+1.414);if(x2>0)v=Math.min(v,A[i+S-1]+1.414)}A[i]=v}};
 cham(dw);cham(dl);
 const PR=[236,224,196];// 羊皮紙
 for(let i=0;i<S*S;i++){const k=i*4;let r=D[k],g=D[k+1],bl=D[k+2];
  const L=.3*r+.59*g+.11*bl,Lb=.3*B[k]+.59*B[k+1]+.11*B[k+2],e=Math.abs(L-Lb);
  // 柔化（水彩不會有銳利像素）
  r=r*.55+B[k]*.45;g=g*.55+B[k+1]*.45;bl=bl*.55+B[k+2]*.45;
  // 邊緣顏料堆積
  const ed=1-Math.min(.28,e*.016);
  // 洗色起伏＋紙紋＋顆粒（暗處顆粒較明顯）
  const w1=(n1[k]/255-.5)*.16,w2=(n2[k]/255-.5)*.07,gr=(n3[k]/255-.5)*(.05+.09*(1-L/255));
  let m=ed*(1+w1+w2+gr);
  r*=m;g*=m;bl*=m;
  // 去飽和一點、往紙色調和
  const l2=.3*r+.59*g+.11*bl;r=l2+(r-l2)*.82;g=l2+(g-l2)*.82;bl=l2+(bl-l2)*.82;
  const pa=W[i]?.14:.2;r=r*(1-pa)+PR[0]*pa*(r/255+.35);g=g*(1-pa)+PR[1]*pa*(g/255+.35);bl=bl*(1-pa)+PR[2]*pa*(bl/255+.35);
  if(W[i]){const d=dw[i];// 海面：遠洋加深偏靛、近岸偏青綠，岸邊淡白→手繪波紋線
   {const f=Math.min(1,d/(70*sc)),wn=(n1[k]/255-.5)*.12;r*=1-.28*f+wn;g*=1-.18*f+wn;bl*=1-.06*f+wn;if(d<10*sc){const a=.18*(1-d/(10*sc));r+=(120-r)*a;g+=(200-g)*a;bl+=(200-bl)*a}}
   if(d<2.2*sc){const a=.45*(1-d/(2.2*sc));r+=(240-r)*a;g+=(244-g)*a;bl+=(240-bl)*a}
   const rp=d/(4.5*sc);if(d<16*sc){const f=Math.abs(rp-Math.round(rp));if(f<.09&&rp>.6){const a=.32*(1-d/(16*sc))*(1-f/.09);r+=(225-r)*a;g+=(236-g)*a;bl+=(240-bl)*a}}
  }else{const d=dl[i];if(d<1.6){const a=.7*(1-(d-.5)/1.1);if(a>0){r+=(62-r)*a;g+=(44-g)*a;bl+=(28-bl)*a}}}
  D[k]=r<0?0:r>255?255:r;D[k+1]=g<0?0:g>255?255:g;D[k+2]=bl<0?0:bl>255?255:bl}
 x.putImageData(img,0,0);
 // 墨筆山形：高處（相對周圍突出）畫三角山＋右側陰影排線
 try{const H=(X,Y)=>{X=Math.max(0,Math.min(V-1,X|0));Y=Math.max(0,Math.min(V-1,Y|0));return HV[Y*V+X]};const st=14;x.save();x.lineCap="round";x.lineJoin="round";let s=99;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
  for(let gy=st/2;gy<N;gy+=st)for(let gx=st/2;gx<N;gx+=st){const ox=gx+(rnd()-.5)*st*.6,oy=gy+(rnd()-.5)*st*.6,h=H(ox,oy);if(h<70)continue;
   let lo=1e9,mx=-1e9;for(let a=0;a<6;a++){const hh=H(ox+Math.cos(a)*9,oy+Math.sin(a)*9);lo=Math.min(lo,hh);mx=Math.max(mx,hh)}if(h<mx-4||h-lo<10)continue;
   const sz=Math.min(1.9,.7+(h-60)/130)*sc*6.6,X=ox*sc,Y=oy*sc,snow=h>150;
   x.fillStyle=snow?"rgba(250,250,252,.55)":"rgba(255,246,225,.22)";x.beginPath();x.moveTo(X-sz,Y+sz*.35);x.lineTo(X-sz*.08,Y-sz*.85);x.lineTo(X+sz,Y+sz*.35);x.closePath();x.fill();
   x.fillStyle="rgba(70,52,38,.28)";x.beginPath();x.moveTo(X-sz*.08,Y-sz*.85);x.lineTo(X+sz,Y+sz*.35);x.lineTo(X+sz*.15,Y+sz*.35);x.closePath();x.fill();
   x.strokeStyle="rgba(58,40,26,.75)";x.lineWidth=Math.max(1,sc*.75);x.beginPath();x.moveTo(X-sz,Y+sz*.35);x.quadraticCurveTo(X-sz*.5,Y-sz*.2,X-sz*.08,Y-sz*.85);x.quadraticCurveTo(X+sz*.45,Y-sz*.25,X+sz,Y+sz*.35);x.stroke();
   x.lineWidth=Math.max(.8,sc*.45);for(let q=1;q<=3;q++){const u=q/4;x.beginPath();x.moveTo(X-sz*.08+(sz*1.08)*u*.55,Y-sz*.85+sz*1.2*u*.55);x.lineTo(X-sz*.08+(sz*1.08)*u*.55-sz*.12,Y-sz*.85+sz*1.2*u*.55+sz*.3);x.stroke()}}
  // 森林：小圓點樹冠（森林格 2）
  for(let gy=3;gy<N;gy+=6)for(let gx=3;gx<N;gx+=6){const tx=gx+((rnd()-.5)*4|0),ty=gy+((rnd()-.5)*4|0);if(tx<0||ty<0||tx>=N||ty>=N||T[ty*N+tx]!=2)continue;const X=tx*sc,Y=ty*sc,r2=sc*(1.3+rnd()*.7);
   x.fillStyle="rgba(40,70,40,.32)";x.beginPath();x.arc(X+r2*.35,Y+r2*.35,r2,0,6.283);x.fill();x.fillStyle="rgba(120,160,95,.35)";x.beginPath();x.arc(X,Y,r2,0,6.283);x.fill();x.strokeStyle="rgba(45,60,35,.45)";x.lineWidth=Math.max(.6,sc*.35);x.stroke()}
  x.restore()}catch(e){console.error("mpa",e)}
 MPA.ms=performance.now()-t0}
{const _b=mapBase;mapBase=function(){const cv=_b.apply(this,arguments);try{if(MPA.on&&cv&&!cv._pa&&cv.width>OWN){cv._pa=1;mpaPaint(cv)}}catch(e){console.error("mapart",e)}return cv}}

// 未探索區：羊皮紙＋淡淡的地形剪影（取代深藍雲霧，像未完成的古地圖）
function mpaFogTex(){if(MPA.ft)return MPA.ft;const S=OWN,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d");x.imageSmoothingEnabled=true;x.drawImage(mapBase(),0,0,S,S);
 const d=x.getImageData(0,0,S,S),D=d.data,n=mpaNoise(S,60,51),n2=mpaNoise(S,240,77);
 for(let i=0;i<S*S;i++){const k=i*4,L=(.3*D[k]+.59*D[k+1]+.11*D[k+2])/255,w=D[k+2]>D[k]+35&&D[k+2]>D[k+1]-5;// 水
  const v=.84+.3*(L-.5)+(n[k]/255-.5)*.1+(n2[k]/255-.5)*.05;let r=222*v,g=206*v,b=168*v;if(w){r*=.8;g*=.86;b*=.9}
  D[k]=r;D[k+1]=g;D[k+2]=b;D[k+3]=255}
 x.putImageData(d,0,0);
 // 柔化（避免水域邊界鋸齒）
 const h=document.createElement("canvas");h.width=h.height=S/3|0;const hx=h.getContext("2d");hx.imageSmoothingEnabled=true;hx.drawImage(c,0,0,h.width,h.height);x.globalAlpha=.6;x.imageSmoothingEnabled=true;x.drawImage(h,0,0,S,S);x.globalAlpha=1;MPA.ft=c;return c}
{const _f=fogCanvas;fogCanvas=function(){const was=FOGM.cv&&!FOGM.dirty;const cv=_f.apply(this,arguments);if(was&&cv._pa)return cv;try{const c=cv.getContext("2d");c.save();c.globalCompositeOperation="source-atop";c.globalAlpha=.97;c.drawImage(mpaFogTex(),0,0,cv.width,cv.height);c.restore();{const S=cv.width,d=c.getImageData(0,0,S,S),D=d.data;for(let k=0;k<S*S*4;k+=4){const a=D[k+3];if(a>20&&a<225){const e=1-Math.abs(a-120)/105,m=1-.42*e;D[k]*=m;D[k+1]*=m*.95;D[k+2]*=m*.85;D[k+3]=Math.min(255,a+70*e)}}c.putImageData(d,0,0)}cv._pa=1}catch(e){console.error("mpaFog",e)}return cv}}
// ===== 區域進入標題（原神式）：走進新地區／村落時畫面上方淡入地名 =====
// 第一次發現：「發現新區域」＋大字地名＋金色細線；之後再進入（間隔 4 分鐘以上）只顯示地名。存檔新欄位 G.ow.rgs（已發現地區索引）。
const RGT={cur:-1,cand:-1,ct:0,last:{},vil:-1};
function rgtShow(name,sub,first){if(typeof SXR!="undefined"&&SXR.on)return;let el=document.getElementById("rgT");if(!el){el=document.createElement("div");el.id="rgT";document.body.appendChild(el);
  const st=document.createElement("style");st.textContent=`#rgT{position:fixed;left:50%;top:14vh;transform:translateX(-50%);z-index:150;pointer-events:none;text-align:center;opacity:0;transition:opacity 1.1s;font-family:"Noto Serif TC",serif;color:#fff8e6;text-shadow:0 2px 10px rgba(0,0,0,.65),0 0 2px rgba(0,0,0,.8)}
#rgT .s{font-size:12px;letter-spacing:.5em;color:#f1d9a0;margin-bottom:6px}#rgT .n{font-size:30px;letter-spacing:.35em;font-weight:700;padding-left:.35em}#rgT .l{height:1px;width:0;margin:8px auto 0;background:linear-gradient(90deg,transparent,#e8cf8e,transparent);transition:width 1.6s ease-out}#rgT.on .l{width:280px}#rgT .d{font-size:11px;color:#e6dcc4;letter-spacing:.2em;margin-top:6px;opacity:.85}
@media (max-width:600px){#rgT .n{font-size:24px}}`;document.head.appendChild(st)}
 el.innerHTML=`${first?'<div class="s">發現新區域</div>':''}<div class="n">${name}</div><div class="l"></div>${sub?`<div class="d">${sub}</div>`:''}`;el.classList.remove("on");void el.offsetWidth;el.classList.add("on");el.style.opacity=1;clearTimeout(RGT.to);RGT.to=setTimeout(()=>{el.style.opacity=0;el.classList.remove("on")},first?4200:3000)}
const RGT_SUB={plain:"風車與鐘聲的原野",snow:"終年不化的白色山脊",autumn:"紅葉覆蓋的台地",forest:"苔與古木的山地",swamp:"霧氣低垂的濕地",sakura:"花瓣飄落的高原",volc:"大地仍在燃燒",desert:"被風磨平的黃沙",crystal:"紫晶生長的深谷"};
setInterval(()=>{try{if(typeof S=="undefined"||S!="world"||typeof WP=="undefined"||!WP.reg||typeof OW=="undefined")return;if(typeof SXR!="undefined"&&SXR.on)return;
 const N=OWN,x=OW.px|0,y=OW.py|0;if(x<0||y<0||x>=N||y>=N)return;const r=WP.reg[y*N+x],now=Date.now();
 // 村落（12 格內）
 let vi=-1;if(typeof VIL!="undefined")for(let i=0;i<VIL.length;i++){if(Math.hypot(VIL[i].x-OW.px,VIL[i].y-OW.py)<13){vi=i;break}}
 if(vi!=RGT.vil){RGT.vil=vi;if(vi>=0&&(!RGT.last["v"+vi]||now-RGT.last["v"+vi]>240000)){RGT.last["v"+vi]=now;rgtShow(VIL[vi].n,"",0);return}}
 if(r==null||!WPR[r])return;if(r!=RGT.cand){RGT.cand=r;RGT.ct=now;return}if(r==RGT.cur||now-RGT.ct<1800)return;
 const prev=RGT.cur;RGT.cur=r;if(prev<0&&!G.ow.rgs){G.ow.rgs=[r];return}// 第一次載入：只記下目前地區
 const seen=G.ow.rgs||(G.ow.rgs=[]),first=seen.indexOf(r)<0;if(first)seen.push(r);
 if(first||!RGT.last[r]||now-RGT.last[r]>240000){RGT.last[r]=now;rgtShow(WPR[r][0],RGT_SUB[WPR[r][5]]||"",first)}}catch(e){}},700);
