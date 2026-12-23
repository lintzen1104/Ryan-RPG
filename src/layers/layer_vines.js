// ===== v249 崖壁垂藤＋崖頂草緣（原神蒙德／璃月式：斷崖頂的草垂下來、岩壁掛著藤蔓）=====
// 只在綠色地區（平原森林 0、紅葉 1、沼澤 5、櫻花 6）。崖頂邊緣＝本身不陡、往外 3 m 掉 3.5 m 以上的格子。
// 兩個 InstancedMesh：草緣（短、密，沿崖邊一整排）、垂藤（長 2–11 m，稀疏）。貼圖用 canvas 程式畫，alphaTest，頂點著色器隨風擺（越下面擺越多）。
// 玩家移動 24 m 重建可見 130 m（低畫質 90 m）。不改地形、不碰存檔。
const VNE={L:null,on:1,R:130,cx:-1e9,cy:-1e9,mesh:[],uT:{value:0}};
function vnHash(a,b,c){let h=(a*73856093^b*19349663^(c||0)*83492791)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
function vnTex(kind){const W=128,H=kind?512:128,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
 if(!kind){// 草緣：往下垂的草葉，上密下疏
  for(let i=0;i<90;i++){const bx=Math.random()*W,len=H*(.35+Math.random()*.65),bend=(Math.random()-.5)*26,w=2+Math.random()*3.5;const g=x.createLinearGradient(0,0,0,len);
   const l=40+Math.random()*25;g.addColorStop(0,`hsl(${95+Math.random()*20},45%,${l}%)`);g.addColorStop(1,`hsl(${85+Math.random()*25},40%,${l*.7}%)`);x.fillStyle=g;
   x.beginPath();x.moveTo(bx-w,0);x.quadraticCurveTo(bx+bend*.4-w*.5,len*.6,bx+bend,len);x.quadraticCurveTo(bx+bend*.4+w*.5,len*.6,bx+w,0);x.fill()}
  x.fillStyle="hsl(100,40%,42%)";x.fillRect(0,0,W,6)}
 else{// 垂藤：幾條莖＋葉叢，往下變細變疏
  for(let s=0;s<11;s++){let px=6+Math.random()*(W-12),py=0;const len=H*(.45+Math.random()*.55);x.strokeStyle="hsl(90,35%,24%)";x.lineWidth=2.2;x.beginPath();x.moveTo(px,0);
   const pts=[];for(let k=0;k<=24;k++){py=len*k/24;px+=(Math.random()-.5)*5;x.lineTo(px,py);pts.push([px,py])}x.stroke();
   for(const[qx,qy]of pts){const d=1-qy/H,n=Math.round(1.5+d*5);for(let j=0;j<n;j++){const r=3+Math.random()*5*d+2,a=Math.random()*6.283,ox=Math.cos(a)*r*1.3,oy=Math.sin(a)*r;
    const l=30+Math.random()*28;x.fillStyle=`hsl(${88+Math.random()*30},${42+Math.random()*15}%,${l}%)`;x.beginPath();x.ellipse(qx+ox,qy+oy,r*.9,r*.55,a,0,6.283);x.fill();
    x.fillStyle=`hsla(80,60%,${l+18}%,.55)`;x.beginPath();x.ellipse(qx+ox-r*.2,qy+oy-r*.15,r*.4,r*.22,a,0,6.283);x.fill()}}}
  // 頂部一整片濃密葉叢（從崖頂長出來）
  for(let i=0;i<60;i++){const qx=Math.random()*W,qy=Math.random()*H*.12,r=5+Math.random()*7;x.fillStyle=`hsl(${92+Math.random()*24},45%,${28+Math.random()*22}%)`;x.beginPath();x.ellipse(qx,qy,r,r*.65,Math.random()*3,0,6.283);x.fill()}}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function vnGen(){if(VNE.L||!WP.H||!O3.hv)return;const t0=performance.now(),N=OWN,T=OW.T,L=[];const H=(x,y)=>o3H(x,y);
 const ban=new Uint8Array(N*N);const disk=(cx,cy,r)=>{for(let y=Math.max(0,(cy-r)|0);y<=Math.min(N-1,(cy+r)|0);y++)for(let x=Math.max(0,(cx-r)|0);x<=Math.min(N-1,(cx+r)|0);x++)if((x-cx)**2+(y-cy)**2<=r*r)ban[y*N+x]=1};
 try{for(const r of TRN.roads)for(const p of r.p)disk(p[0],p[1],2)}catch(e){}disk(N/2,N/2,30);try{for(const v of VIL)disk(v.x,v.y,12)}catch(e){}
 try{for(const w of(typeof WPT!="undefined"?WPT:[]))disk(w.x,w.y,4)}catch(e){}try{for(const c of wpCaveSpots())disk(c.x,c.y,5)}catch(e){}try{for(const s of ruSpots())disk(s.x,s.y,7)}catch(e){}
 for(let i=0;i<N*N;i++){const t=T[i];if(t>=11&&t<=19&&t!=17)ban[i]=1}
 const D8=[];for(let k=0;k<16;k++)D8.push([Math.cos(k*.3927),Math.sin(k*.3927)]);
 for(let y=4;y<N-4;y++)for(let x=4;x<N-4;x++){const i=y*N+x,bi=WP.bio[i];if(!(bi==0||bi==1||bi==5||bi==6)||ban[i]||!WP.land[i])continue;
  if((x+y*3)%2)continue;const h=H(x+.5,y+.5);if(h<1.5||h>110)continue;
  const gx=(H(x+1.5,y+.5)-H(x-.5,y+.5))/2,gy=(H(x+.5,y+1.5)-H(x+.5,y-.5))/2;if(gx*gx+gy*gy>.5)continue;
  let best=0,bd=null;for(const d of D8){const dr=h-H(x+.5+d[0]*3,y+.5+d[1]*3);if(dr>best){best=dr;bd=d}}if(best<3.5||!bd)continue;
  const d6=h-H(x+.5+bd[0]*7,y+.5+bd[1]*7);// 往外 7 m 的落差＝崖面高度估計
  // 崖邊精確位置：沿外推方向找第一個落差 >.6 m 的點
  let e=0;for(let s=.25;s<=3;s+=.25){if(h-H(x+.5+bd[0]*s,y+.5+bd[1]*s)>.6){e=s-.25;break}}
  const ex=x+.5+bd[0]*e,ey=y+.5+bd[1]*e,eh=H(ex,ey),tilt=Math.atan2(3-e,Math.max(.5,best));const r=vnHash(x,y,1),yaw=Math.atan2(bd[0],bd[1]);
  // 草緣：每個邊緣格一片（偶爾兩片）
  L.push({k:0,x:ex+bd[0]*.08,y:ey+bd[1]*.08,h:eh+.06,yaw,tilt:Math.min(.6,tilt*.6),w:1.6+r*.8,l:.45+vnHash(x,y,2)*.55,bi});
  // 垂藤：較稀疏，崖面要夠高
  if(r<(bi==5?.42:.3)&&d6>4){const l=Math.min(11,Math.max(2,d6*(.35+vnHash(x,y,3)*.55)));L.push({k:1,x:ex+bd[0]*.12,y:ey+bd[1]*.12,h:eh+.05,yaw,tilt,w:1.7+vnHash(x,y,4)*1.8,l,bi})}}
 VNE.L=L;VNE.ms=Math.round(performance.now()-t0)}
function vnMat(kind){const m=new THREE.MeshLambertMaterial({map:vnTex(kind),alphaTest:.5,side:THREE.DoubleSide});
 m.onBeforeCompile=s=>{s.uniforms.uVT=VNE.uT;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uVT;")
  .replace("#include <begin_vertex>",`#include <begin_vertex>
  {float dn=-position.y;vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float ph=ip.x*.37+ip.z*.29;
   transformed.z+=(sin(uVT*1.3+ph+dn*1.7)*.09+sin(uVT*2.9+ph*1.7)*.03)*dn*dn*${kind?".12":".5"};transformed.x+=sin(uVT*1.1+ph*2.1)*.05*dn*dn*${kind?".06":".3"};}`)
  .replace("#include <color_fragment>","#include <color_fragment>\n#ifdef USE_INSTANCING_COLOR\n#endif\n")};
 m.customProgramCacheKey=()=>"vine"+kind;return m}
const VN_COL=[[1,1,1],[1.05,.72,.42],[.78,.92,.7],[1.02,.9,.92]];// 生態區染色：平原、紅葉（帶橘）、沼澤（深綠）、櫻花（帶粉）
function vnBuild(){if(!window.W3||!W3.sc||!VNE.L)return;
 if(!VNE.mesh.length)for(let k=0;k<2;k++){const g=new THREE.PlaneGeometry(1,1,1,k?8:2);g.translate(0,-.5,0);const I=new THREE.InstancedMesh(g,vnMat(k),k?2500:6000);I.count=0;I.frustumCulled=false;I.receiveShadow=true;
  I.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array((k?2500:6000)*3),3);I.userData.vine=1;W3.sc.add(I);VNE.mesh.push(I)}
 const px=OW.px,py=OW.py,R=(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2)?90:VNE.R,R2=R*R,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,"YXZ"),S=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color(),n=[0,0],cap=[6000,2500];
 const night=OW.dk||0;
 for(const o of VNE.L){const dx=o.x-px,dy=o.y-py;if(dx*dx+dy*dy>R2)continue;const I=VNE.mesh[o.k],j=n[o.k];if(j>=cap[o.k])continue;n[o.k]++;
  E.set(-o.tilt,o.yaw,0);Q.setFromEuler(E);S.set(o.w,o.l,1);P.set(o.x,o.h,o.y);M4.compose(P,Q,S);I.setMatrixAt(j,M4);
  const c=VN_COL[o.bi==1?1:o.bi==5?2:o.bi==6?3:0],v=.85+.3*vnHash(o.x*5|0,o.y*5|0,7);C.setRGB(c[0]*v,c[1]*v,c[2]*v);I.instanceColor.setXYZ(j,C.r,C.g,C.b)}
 for(let k=0;k<2;k++){const I=VNE.mesh[k];I.count=n[k];I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}VNE.cx=px;VNE.cy=py;VNE.vis=n.slice()}
function vnStep(dt){if(!VNE.on)return;if(!VNE.L){if(WP.H&&O3.hv&&TRN.roads&&WP.brOn)vnGen();return}VNE.uT.value+=dt||.016;if(Math.hypot(OW.px-VNE.cx,OW.py-VNE.cy)>24)vnBuild();
 if(VNE.mesh.length){const c=1-(OW.dk||0)*.55;for(const I of VNE.mesh)I.material.color.setRGB(c,c,c*1.04)}}
{let lt=0;const _w=w3Frame;w3Frame=function(tm){try{if(window.W3&&W3.ok&&W3.on&&typeof OW!="undefined"&&WP.on){const dt=lt?Math.min(.1,(tm-lt)/1000):.016;lt=tm;vnStep(dt)}}catch(e){if(!VNE.err){VNE.err=String(e);console.error("vine",e)}}return _w.apply(this,arguments)}}
