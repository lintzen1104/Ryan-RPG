// ===== v184 大世界剩下的 2D 全部 3D 化 =====
// 1) 城鎮裝飾（拱門、路燈、噴水池、長椅、花圃）→ 3D 模型；2) 地標（古代遺跡石門、極巨大冒險洞窟口、天空浮島）→ 3D；
// 3) 野外村落：o3Init 前在地圖上放 12 個小村落（每個 3–5 棟屋，圖塊 11/13/15/19，會擋路），由 bld3Build 建成 3D 房屋；
// 4) Q 版角色（沒選新角色時）也改成 3D 立牌，坐騎／夥伴一律 3D；5) 大地圖底圖改成 2 倍解析度雙線性取樣（不再有方塊）。
// ---------- 村落 ----------
const VIL=[];
function vilPlace(){if(VIL.length||!OW||!OW.T)return;const N=OWN,C=N/2,T=OW.T,g=(x,y)=>T[y*N+x];
 const clear=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const t=g(x+i,y+j);if(t!==0&&t!==1&&t!==5&&t!==6)return false}return true};
 const H=[[11,2,2],[13,2,2],[19,2,1],[15,3,2],[19,1,2]],VN=["風車村","晨霧村","石橋村","楓林村","湖畔村","星落村","鈴蘭村","古井村","蒼松村","銀穗村","霞谷村","燈籠村"];
 for(let y=40;y<N-40&&VIL.length<12;y+=7)for(let x=40;x<N-40&&VIL.length<12;x+=7){const sx=x,sy=y;if(Math.hypot(sx-C,sy-C)<60||!clear(sx,sy,1)||VIL.some(v=>Math.hypot(v.x-sx,v.y-sy)<55))continue;
  const v={x:sx+.5,y:sy+.5,n:VN[VIL.length],h:[]},A=[[-4,-4],[2,-4],[-4,2],[2,2],[-1,-6],[-7,-1],[5,-1]],ok2=(x0,y0,w,d)=>{for(let j=-1;j<=d;j++)for(let i=-1;i<=w;i++){const t=g(x0+i,y0+j);if(!(t===0||t===1||t===5||t===6||t===8||t===17))return false}return true};
  let c0=(owh(sx,sy,94)*5)|0;for(let i=0;i<A.length&&v.h.length<5;i++){const[ox,oy]=A[i],[t,w,d]=H[(i+c0)%H.length];if(!ok2(sx+ox,sy+oy,w,d))continue;for(let j=0;j<d;j++)for(let q=0;q<w;q++)T[(sy+oy+j)*N+sx+ox+q]=t;v.h.push([sx+ox,sy+oy,w,d])}
  if(v.h.length<2){for(const[x0,y0,w,d]of v.h)for(let j=0;j<d;j++)for(let q=0;q<w;q++)T[(y0+j)*N+x0+q]=0;continue}
  VIL.push(v)}}
{const _i=o3Init;o3Init=function(){if(!O3.hv)try{vilPlace()}catch(e){}return _i.apply(this,arguments)}}
// 玩家若在新屋子裡（舊存檔位置）→ 推到旁邊
setInterval(()=>{try{if(S=="world"&&VIL.length&&!owFree(OW.px,OW.py)&&!G.ow.m&&!(window.EX&&EX.gl)){for(let r=1;r<6;r++){let ok=0;for(let a=0;a<12;a++){const x=OW.px+Math.cos(a/12*6.283)*r,y=OW.py+Math.sin(a/12*6.283)*r;if(owFree(x,y)){OW.px=x;OW.py=y;ok=1;break}}if(ok)break}}}catch(e){}},1500);
// 建築：除了城鎮，也建村落
{const _b=bld3Build;bld3Build=function(){const first=!W3.bld;_b.apply(this,arguments);if(!first||!W3.bld)return;try{const seen=new Set();for(const v of VIL)for(const[x,y]of v.h){const b=pbBlock(x,y);if(!b||seen.has(b))continue;seen.add(b);bld3One(b)}}catch(e){console.error(e)}}}
// bld3Build 內部的單棟建造抽出：重用 bld3Build 的程式需要 b 陣列，這裡用最小版本（同材質、山形屋頂）
function bld3One(b){const st=PB_ST[b.wt]||PB_ST[19],w=b.x1-b.x0,d=b.y1-b.y0,cx=(b.x0+b.x1)/2,cz=(b.y0+b.y1)/2;let g0=1e9;for(const[x,y]of b.L)g0=Math.min(g0,o3G(x+.5,y+.5));const H=st.H*1.15,G0=new THREE.Group();G0.position.set(cx,g0,cz);
 const wc=new THREE.Color(st.w[0]/255,st.w[1]/255,st.w[2]/255).convertSRGBToLinear(),rc=new THREE.Color(st.r[0]/255,st.r[1]/255,st.r[2]/255).convertSRGBToLinear(),woodM=new THREE.MeshLambertMaterial({map:w3Tex("wood")});
 const box=(sx,sy,sz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G0.add(o);return o};
 box(w+.12,.4,d+.12,new THREE.MeshLambertMaterial({map:w3Tex("stone")}),0,.2,0);box(w-.04,H,d-.04,new THREE.MeshLambertMaterial({map:st.stone?w3Tex("stone"):w3Tex("plaster"),color:wc}),0,.4+H/2,0);
 for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(.12,H,.12,woodM,sx*(w/2-.04),.4+H/2,sz*(d/2-.04));
 const winM=new THREE.MeshLambertMaterial({color:0x6a8ab0});W3.winM=W3.winM||[];W3.winM.push(winM);for(let i=.5;i<w;i+=1){box(.4,.4,.05,winM,-w/2+i,.4+H*.68,d/2+.01)}box(.55,.9,.06,new THREE.MeshLambertMaterial({color:0x3a2618}),0,.85,d/2+.02);
 const long=w>=d,L=(long?w:d)+.5,S=(long?d:w)+.5,rh=S*.45,shape=new THREE.Shape();shape.moveTo(-S/2,0);shape.lineTo(0,rh);shape.lineTo(S/2,0);shape.lineTo(-S/2,0);const rg=new THREE.ExtrudeGeometry(shape,{depth:L,bevelEnabled:false});rg.translate(0,0,-L/2);
 const roof=new THREE.Mesh(rg,new THREE.MeshLambertMaterial({map:w3Tex("roof",1.5),color:rc}));roof.position.y=.4+H;if(long)roof.rotation.y=Math.PI/2;roof.castShadow=roof.receiveShadow=true;G0.add(roof);W3.bld.add(G0)}
// ---------- 城鎮裝飾 3D ----------
function txtTex(t,w,h,bg,fg){const cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle="#c8a060";x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);x.fillStyle=fg;x.font=`700 ${h*.5}px "Noto Serif TC",serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,w/2,h/2+2);const T=new THREE.CanvasTexture(cv);T.encoding=THREE.sRGBEncoding;return T}
function td3Build(){if(W3.td||typeof tdList!="function")return;const g=new THREE.Group();W3.sc.add(g);W3.td=g;W3.tdL=[];const stone=new THREE.MeshLambertMaterial({map:w3Tex("stone")}),wood=new THREE.MeshLambertMaterial({map:w3Tex("wood")}),iron=new THREE.MeshLambertMaterial({color:0x2a2a30}),
  glass=new THREE.MeshLambertMaterial({color:0xffe6a0,emissive:0x000000});W3.lampM=glass;const water=new THREE.MeshLambertMaterial({color:0x4aa8e8,transparent:true,opacity:.85,emissive:0x0a2a40});
 const mk=(geo,m,x,y,z,G)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 for(const d of tdList()){const G=new THREE.Group();G.position.set(d.x,o3G(d.x,d.y),d.y);g.add(G);
  if(d.k=="fount"){mk(new THREE.CylinderGeometry(1.7,1.8,.5,24),stone,0,.25,0,G);mk(new THREE.CylinderGeometry(1.45,1.45,.06,24),water,0,.5,0,G);mk(new THREE.CylinderGeometry(.18,.25,1.3,10),stone,0,1.1,0,G);mk(new THREE.CylinderGeometry(.6,.3,.18,16),stone,0,1.75,0,G);const jet=mk(new THREE.ConeGeometry(.35,1,12,1,true),new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.5,depthWrite:false}),0,2.3,0,G);jet.castShadow=false;W3.tdL.push(["jet",jet])}
  else if(d.k=="lamp"){mk(new THREE.CylinderGeometry(.06,.09,2.4,8),iron,0,1.2,0,G);mk(new THREE.BoxGeometry(.32,.4,.32),glass,0,2.55,0,G);mk(new THREE.ConeGeometry(.28,.25,4),iron,0,2.88,0,G).rotation.y=Math.PI/4}
  else if(d.k=="bench"){mk(new THREE.BoxGeometry(1.5,.08,.45),wood,0,.45,0,G);mk(new THREE.BoxGeometry(1.5,.4,.06),wood,0,.7,-.2,G);for(const s of[-.65,.65])mk(new THREE.BoxGeometry(.08,.45,.4),iron,s,.22,0,G)}
  else if(d.k=="flow"){const w=d.w||2.4;mk(new THREE.BoxGeometry(w,.35,.9),stone,0,.17,0,G);mk(new THREE.BoxGeometry(w-.15,.08,.75),new THREE.MeshLambertMaterial({color:0x5a3a24}),0,.36,0,G);
   const cols=[0xff6a8a,0xffd23c,0xffffff,0x9ac8ff,0xc89aff];for(let i=0;i<Math.round(w*5);i++){const f=mk(new THREE.SphereGeometry(.09,6,4),new THREE.MeshLambertMaterial({color:cols[i%5]}),-w/2+.15+Math.random()*(w-.3),.47,-.3+Math.random()*.6,G);f.castShadow=false}}
  else if(d.k=="arch"){for(const s of[-1.6,1.6])mk(new THREE.BoxGeometry(.5,3.4,.5),stone,s,1.7,0,G);mk(new THREE.BoxGeometry(4,.4,.6),wood,0,3.5,0,G);const sg=mk(new THREE.PlaneGeometry(2.8,.55),new THREE.MeshBasicMaterial({map:txtTex(d.t||"",512,100,"#7a2a22","#fff3d0"),side:THREE.DoubleSide}),0,3.05,.31,G);sg.castShadow=false;
   const dx=d.x-OWN/2,dy=d.y-OWN/2;G.rotation.y=Math.abs(dx)>Math.abs(dy)?Math.PI/2:0}}}
// ---------- 地標 3D ----------
function portalMat(col){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:W3.U.uT,uC:{value:new THREE.Color(col)}},vertexShader:"varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform float uT;uniform vec3 uC;varying vec2 vU;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=sin(a*5.+r*12.-uT*3.)*.5+.5;float m=smoothstep(1.,.75,r);vec3 c=mix(uC,vec3(1.),smoothstep(.35,0.,r)*.8+s*.25);gl_FragColor=vec4(c,m*(.55+.35*s));}"})}
function lm3Build(){if(W3.lm3)return;const g=new THREE.Group();W3.sc.add(g);W3.lm3=g;W3.lmA=[];const stone=new THREE.MeshLambertMaterial({map:w3Tex("stone")}),rock=new THREE.MeshLambertMaterial({color:0x6a6458,flatShading:true});
 const mk=(geo,m,x,y,z,G)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 // 遺跡石門
 try{ruSpots();for(const r of RU){if(!r.x)continue;const G=new THREE.Group();G.position.set(r.x,o3G(r.x,r.y),r.y);g.add(G);for(let i=0;i<3;i++)mk(new THREE.BoxGeometry(5-i*.8,.3,2.2-i*.4),stone,0,.15+i*.3,1.2-i*.25,G);
  for(const s of[-1.7,1.7]){mk(new THREE.CylinderGeometry(.35,.42,4.2,10),stone,s,2.6,0,G);mk(new THREE.BoxGeometry(1,.4,1),stone,s,.6,0,G)}mk(new THREE.BoxGeometry(4.6,.6,.9),stone,0,4.9,0,G);
  const pm=mk(new THREE.PlaneGeometry(3,3.8),portalMat(r.col||"#9ae"),0,2.6,0,G);pm.castShadow=false;
  for(let i=0;i<3;i++){const c=mk(new THREE.OctahedronGeometry(.3),new THREE.MeshBasicMaterial({color:new THREE.Color(r.col||"#9ae")}),0,6+i*.6,0,G);c.castShadow=false;W3.lmA.push(["cry",c,i])}
  const dx=OWN/2-r.x,dy=OWN/2-r.y;G.rotation.y=Math.atan2(dx,dy)}}catch(e){}
 // 極巨大冒險洞窟口
 try{const L=LMS&&LMS[0];if(L&&L.x!=null){const x=L.x+.5,y=L.y-1.2,G=new THREE.Group();G.position.set(x,o3G(x,y),y);g.add(G);for(let i=0;i<9;i++){const a=i/9*Math.PI-Math.PI,r=2.6+Math.random()*.6;const s=mk(new THREE.DodecahedronGeometry(1.3+Math.random()*.9,0),rock,Math.cos(a)*r,1+Math.sin(-a)*1.6,-.6-Math.random()*.8,G);s.rotation.set(Math.random(),Math.random(),Math.random())}
  mk(new THREE.DodecahedronGeometry(3.2,0),rock,0,2.2,-2.2,G);const pm=mk(new THREE.CircleGeometry(1.5,32),portalMat("#ff4aa8"),0,1.6,.2,G);pm.castShadow=false;
  for(let i=0;i<4;i++)mk(new THREE.ConeGeometry(.3,1.4,5),new THREE.MeshLambertMaterial({color:0xd890ff,emissive:0x40205a}),-2.4+i*1.6,.6,1.2,G)}}catch(e){}
 // 天空浮島
 try{if(typeof islFind=="function")islFind();for(const s of ISL){if(s.x==null)continue;const G=new THREE.Group(),gy=o3G(s.x,s.y)+s.h;G.position.set(s.x,gy,s.y);g.add(G);mk(new THREE.ConeGeometry(4,7,9,1),rock,0,-3.6,0,G).rotation.x=Math.PI;
  mk(new THREE.CylinderGeometry(4.1,4,.6,9),new THREE.MeshLambertMaterial({color:0x5aa84a}),0,.1,0,G);for(let i=0;i<4;i++){const a=i*1.7;mk(new THREE.ConeGeometry(.8,2.2,7),new THREE.MeshLambertMaterial({color:0x3a8a3a}),Math.cos(a)*2.4,1.5,Math.sin(a)*2.4,G)}
  const wf=mk(new THREE.PlaneGeometry(1,8),new THREE.MeshBasicMaterial({color:0xcfeaff,transparent:true,opacity:.55,depthWrite:false}),3.9,-3.5,0,G);wf.rotation.y=Math.PI/2;wf.castShadow=false;
  const beam=mk(new THREE.CylinderGeometry(.3,.6,30,8,1,true),new THREE.MeshBasicMaterial({color:new THREE.Color(s.c||"#9ae"),transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false}),0,15,0,G);beam.castShadow=false;W3.lmA.push(["isl",G,s])}}catch(e){}}
{const _w=w3Frame;w3Frame=function(tm){try{if(W3.ok&&W3.on&&S=="world"){td3Build();lm3Build();const t=tm/1000,n=W3.U.uNight.value;if(W3.lampM)W3.lampM.emissive.setRGB(n*1.2,n*.9,n*.4);
  for(const a of W3.tdL)if(a[0]=="jet"){a[1].scale.y=1+Math.sin(t*6)*.12}for(const a of W3.lmA){if(a[0]=="cry")a[1].position.y=6+a[2]*.6+Math.sin(t*1.4+a[2])*.2,a[1].rotation.y=t;else if(a[0]=="isl")a[1].position.y=o3G(a[2].x,a[2].y)+a[2].h+Math.sin(t*.6+a[2].x)*.15}}}catch(e){console.error("w3m",e)}return _w.apply(this,arguments)}}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){if(window.W3&&W3.on&&((k==21&&W3.td)||(k==20||k==22||k==23)&&W3.lm3))return;return _o.apply(this,arguments)}}
// ---------- Q 版角色也 3D 化（坐騎／夥伴一律 3D）----------
const QT=new WeakMap();
{const _s=w3ObjStep;w3ObjStep=function(tm){const hs0=heroSel;try{if(!heroSel()&&!(typeof akOn=="function"&&akOn()))heroSel=()=>true,W3O.q=1;else W3O.q=0}catch(e){}try{return _s.apply(this,arguments)}finally{heroSel=hs0}}}
{const _i=heroImg;heroImg=function(i,v){if(W3O.q){try{const cs=owCs(),fr=o3Face(O3.fx||0,O3.fy||1),mv=OW.moving&&!G.ow.m,an=Math.floor(OW.an/140)%2?1:2,c=owSpr(cs[2],v=="b"?1:v=="f"?0:2,mv?an:0);if(c&&(c.width||c.naturalWidth)){if(!c.naturalWidth){c.naturalWidth=c.width;c.naturalHeight=c.height}if(!c.src)c.src="q"+cs[2].join()+v+(mv?an:0);c.complete=true;return c}}catch(e){}return null}return _i.apply(this,arguments)}}
{const _t=heroTex;heroTex=function(im){if(im instanceof HTMLCanvasElement){let t=QT.get(im);if(!t){t=new THREE.CanvasTexture(im);t.encoding=THREE.sRGBEncoding;t.magFilter=THREE.NearestFilter;QT.set(im,t)}return t}return _t.apply(this,arguments)}}
// ---------- 大地圖底圖：逐像素重算（2 倍解析度），顏色雙線性混合＋邊界扭曲、高度雙線性 hillshade、水深漸層、等高線 → 沒有方塊 ----------
{const _b=mapBase;mapBase=function(){if(MAPV.cv&&MAPV.cv.width>OWN)return MAPV.cv;const N=OWN,S=N*2,V=O3.V,HV=O3.hv,T=OW.T,WL=O3WL;
 let CD=window.W3&&W3.cd;if(!CD){CD=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=typeof w3TileCol=="function"?w3TileCol(x,y):(O3OC[T[y*N+x]]||[90,160,80]),k=(y*N+x)*4;CD[k]=c[0];CD[k+1]=c[1];CD[k+2]=c[2]}}
 {const B=new Float32Array(N*N*3),K=[.06,.24,.4,.24,.06];for(let c=0;c<3;c++){const tmp=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(let q=-2;q<=2;q++){const xx=Math.min(N-1,Math.max(0,x+q));v+=CD[(y*N+xx)*4+c]*K[q+2]}tmp[y*N+x]=v}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;for(let q=-2;q<=2;q++){const yy=Math.min(N-1,Math.max(0,y+q));v+=tmp[yy*N+x]*K[q+2]}B[(y*N+x)*3+c]=v}}const C2=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++){C2[i*4]=B[i*3];C2[i*4+1]=B[i*3+1];C2[i*4+2]=B[i*3+2]}CD=C2}
 const WM=new Float32Array(N*N);for(let i=0;i<N*N;i++)WM[i]=(T[i]==3||T[i]==4)?1:0;const wm=(fx,fy)=>{fx-=.5;fy-=.5;fx=fx<0?0:fx>N-1.001?N-1.001:fx;fy=fy<0?0:fy>N-1.001?N-1.001:fy;const i=fx|0,j=fy|0,a=fx-i,b=fy-j,k=j*N+i;return WM[k]*(1-a)*(1-b)+WM[k+1]*a*(1-b)+WM[k+N]*(1-a)*b+WM[k+N+1]*a*b};
 const hv=(x,y)=>{x=x<0?0:x>V-1.001?V-1.001:x;y=y<0?0:y>V-1.001?V-1.001:y;const i=x|0,j=y|0,a=x-i,b=y-j,k=j*V+i;return HV[k]*(1-a)*(1-b)+HV[k+1]*a*(1-b)+HV[k+V]*(1-a)*b+HV[k+V+1]*a*b};
 const cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d"),d=x.createImageData(S,S),D=d.data,col=[0,0,0];
 const tc=(fx,fy)=>{fx-=.5;fy-=.5;fx=fx<0?0:fx>N-1.001?N-1.001:fx;fy=fy<0?0:fy>N-1.001?N-1.001:fy;const i=fx|0,j=fy|0,a=fx-i,b=fy-j,k=(j*N+i)*4,k2=k+4,k3=k+N*4,k4=k3+4;for(let c=0;c<3;c++)col[c]=CD[k+c]*(1-a)*(1-b)+CD[k2+c]*a*(1-b)+CD[k3+c]*(1-a)*b+CD[k4+c]*a*b};
 for(let py=0;py<S;py++){const y=py/2;for(let px=0;px<S;px++){const X=px/2,wx=X+Math.sin(y*.37+X*.11)*.35+Math.sin(X*.53-y*.21)*.25,wy=y+Math.sin(X*.41+y*.13)*.35+Math.sin(y*.47+X*.19)*.25;
  const h=hv(X,y),w=wm(wx,wy),k=(py*S+px)*4;
  if(w>.5||h<WL){const dp=Math.min(1,Math.max(0,(WL-h)/1.8)),sh=Math.max(0,1-dp*6);D[k]=30+70*(1-dp)+sh*40;D[k+1]=105+80*(1-dp)+sh*30;D[k+2]=170+55*(1-dp)+sh*10}
  else{tc(wx,wy);const gx=hv(X+.5,y)-hv(X-.5,y),gy=hv(X,y+.5)-hv(X,y-.5),nl=Math.hypot(gx*2.2,1,gy*2.2),l=(gx*2.2*.6+.7+gy*2.2*.5)/nl/1.05;let sh=.58+.62*l;const f=(h*2.2)%1;if(h>.6&&(f<.04||f>.96))sh*=.85;D[k]=Math.min(255,col[0]*sh);D[k+1]=Math.min(255,col[1]*sh);D[k+2]=Math.min(255,col[2]*sh)}
  D[k+3]=255}}
 x.putImageData(d,0,0);MAPV.cv=cv;return cv}}
{const _m=mapPOI;mapPOI=function(){const P=_m.apply(this,arguments);for(const v of VIL)P.push({x:v.x,y:v.y,ic:"🏘️",n:v.n,c:"#ffe2a0",k:"vil"});return P}}
