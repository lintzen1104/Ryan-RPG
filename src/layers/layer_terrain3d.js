// ===== v234 G1：地形立體化（陡坡岩塊群、崖頂外懸岩板、主峰尖岩、坡腳碎石帶、海岸礁岩）＋可站立 =====
// 高度場本身做不出凸出的岩塊、懸崖凹處，所以沿地形自動散佈切面低模岩塊（5 種外形），顏色依地區、頂面依地區長苔／積雪／積沙。
// 岩塊也寫進 0.5 m 解析度的「站立高度」柵格：o3G 會回傳岩塊表面，所以可以站上大石、從坡面爬過凸岩（攀爬依 o3G 坡度自動觸發）。
const RK3={on:1,L:null,r:null,ready:0,cx:-1e9,cy:-1e9,mesh:[],R:150};
// v240：岩色改成線性值，與地形岩壁著色（約 .13–.27）一致，岩塊不再像貼上去的深色磚
const RK3_HI={r:.36,g:.37,b:.4};const RK3_LIN=[[.21,.2,.18],[.23,.17,.12],[.33,.21,.13],[.15,.155,.17],[.075,.065,.065],[.16,.17,.13],[.23,.21,.21],[.19,.16,.23]];
const RK3_ROCK=["#5e5a52","#62564c","#7a5238","#40454e","#2a2624","#454a3f","#6a625e","#4a4258"],RK3_TOP=["#4f7a32","#8a5228","#b8986a","#c9d2dc","#3a2e2a","#46602c","#5a8038","#7a68a0"];
function rk3Hash(a,b,c){let h=(a*374761393+b*668265263+(c||0)*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295}
function rk3Gen(){if(RK3.L||!WP.H||!O3.hv)return;const t0=performance.now(),N=OWN,T=OW.T,L=[];
 // 不放岩石的地方：道路 3 格、城鎮、村落、地標、錨點、洞口、遺跡／地城入口
 const ban=new Uint8Array(N*N);const disk=(cx,cy,r)=>{for(let y=Math.max(0,(cy-r)|0);y<=Math.min(N-1,(cy+r)|0);y++)for(let x=Math.max(0,(cx-r)|0);x<=Math.min(N-1,(cx+r)|0);x++)if((x-cx)**2+(y-cy)**2<=r*r)ban[y*N+x]=1};
 try{for(const r of TRN.roads)for(const p of r.p)disk(p[0],p[1],r.k=="p"?2:3)}catch(e){}
 disk(N/2,N/2,36);try{for(const v of VIL)disk(v.x,v.y,17)}catch(e){}try{for(const l of(O3.lm||[]))disk(l.x,l.y,8)}catch(e){}try{for(const w of(typeof WPT!="undefined"?WPT:[]))disk(w.x,w.y,5)}catch(e){}
 try{for(const c of wpCaveSpots())disk(c.x,c.y,7)}catch(e){}try{for(const s of ruSpots())disk(s.x,s.y,9)}catch(e){}try{for(const s of dgSpots())disk(s.x,s.y,9)}catch(e){}
 for(let i=0;i<N*N;i++){const t=T[i];if(t>=11&&t<=19&&t!=17)ban[i]=1}
 const H=(x,y)=>o3H(x,y),sl=(x,y)=>{const a=H(x+1,y)-H(x-1,y),b=H(x,y+1)-H(x,y-1);return[a/2,b/2]};
 const add=(k,x,y,sx,sy,sz,em,tilt)=>{const g=H(x,y),bi=WP.bio[(y|0)*N+(x|0)]|0;L.push({k,x,y,g,sx,sy,sz,em,yaw:rk3Hash(x*7|0,y*7|0,3)*6.283,nx:tilt?tilt[0]:0,nz:tilt?tilt[1]:0,bi,hi:(g>185&&bi!=4)||(bi==3&&g>60)})};
 for(let y=6;y<N-6;y+=2)for(let x=6;x<N-6;x+=2){const i=y*N+x;if(ban[i])continue;const t=T[i],r=rk3Hash(x,y,1),bi=WP.bio[i];
  if(t==3||t==4){// 海岸礁岩：淺水、3 格內有陸地
   const h=H(x+.5,y+.5);if(h>-3.2&&h<-.25&&r<.09){let land=0;for(let k=0;k<8&&!land;k++){const a=k*.785;if(WP.land[((y+Math.sin(a)*3)|0)*N+((x+Math.cos(a)*3)|0)])land=1}if(land){const s=1+r*20;add(4,x+.5+rk3Hash(x,y,8),y+.5,s*1.2,s*.9,s,.55)}}continue}
  if(bi==7&&WP.cliff[i])continue;// 紫晶石柱林已經很密
  const[gx,gy]=sl(x+.5,y+.5),s=Math.sqrt(gx*gx+gy*gy);
  if(s>.95&&r<((bi==0||bi==1||bi==5||bi==6)?.011:bi==3?.016:.022)){// 陡坡凸岩：貼著坡面的大岩板／岩塊（像原神山壁一層層凸出的岩層），一半埋進坡裡
   if(s>2.6||(bi==2&&WP.cliff[i]))continue;// v301：近垂直的崖壁（與沙漠平頂山的柱壁）不放岩板，會像木板插在牆上
   const big=Math.min(1,(s-.95)/1.4),sz=(1.7+big*2.6+rk3Hash(x,y,4)*1.7)*(bi==3?.8:1),k=rk3Hash(x,y,5)<.5?2:rk3Hash(x,y,5)<.8?3:0;const nl=Math.sqrt(1+s*s),al=.95;
   const px=x+.5+rk3Hash(x,y,6)-.5,py=y+.5+rk3Hash(x,y,7)-.5,g0=H(px,py);let f=1,ok=0;// v288：岩板要貼得住坡面（彎曲的崖面上太大會懸空）
   for(let tr=0;tr<4&&!ok;tr++,f*=.7){const th=sz*f*(k==2?.32:.42),rr=sz*f*(k==2?.95:.6);ok=1;for(let q=0;q<8&&ok;q++){const a=q*.785,dx=Math.cos(a)*rr,dy=Math.sin(a)*rr,d=(g0+gx*dx+gy*dy-H(px+dx,py+dy))/nl;if(d>th*.55||d<-th*1.6)ok=0}}
   if(!ok)continue;f/=.7;add(k,px,py,sz*f*(k==2?1.9:1.3),sz*f*(k==2?.32:.42),sz*f*(k==2?1.3:1.05),.62,[-gx*al,-gy*al]);continue}
  if(WP.cliff[i]&&s>.5&&r<.06&&bi!=2&&bi!=4){// 崖頂外懸岩板（v301：沙漠平頂山、火山不放）：往下坡方向伸出去
   const ux=-gx/s,uy=-gy/s,sz=2.4+rk3Hash(x,y,9)*2.6,gt=H(x+.5,y+.5);add(2,x+.5+ux*.7,y+.5+uy*.7,sz*1.5,sz*.55,sz*1.1,.42);const o=L[L.length-1];o.g=Math.max(o.g,gt-sz*.05);continue}// v288：岩板固定在崖頂高度往外伸，不會掛在半空
  if(s<.45&&r<.07){// 坡腳碎石帶：附近有高 4 m 以上的陡壁
   let up=0;for(let k=0;k<6&&!up;k++){const a=k*1.047+r,qx=x+Math.cos(a)*4,qy=y+Math.sin(a)*4;if(H(qx,qy)-H(x,y)>4)up=1}
   if(up){const n=2+(rk3Hash(x,y,10)*3|0);for(let j=0;j<n;j++){const sz=.3+rk3Hash(x,y,20+j)*1.1;add(rk3Hash(x,y,30+j)<.5?4:0,x+rk3Hash(x,y,40+j)*2,y+rk3Hash(x,y,50+j)*2,sz*1.2,sz*.8,sz,.3)}}}
 }
 // 主峰與山脊尖岩（局部最高點）
 for(let y=10;y<N-10;y+=7)for(let x=10;x<N-10;x+=7){let bx=x,by=y,bh=-1e9;for(let b=0;b<7;b++)for(let a=0;a<7;a++){const h=H(x+a,y+b);if(h>bh){bh=h;bx=x+a;by=y+b}}
  if(bh<70||WP.M[by*N+bx]<.35)continue;let mx=1;for(let k=0;k<8;k++){const a=k*.785;if(H(bx+Math.cos(a)*9,by+Math.sin(a)*9)>bh-1){mx=0;break}}if(!mx||ban[by*N+bx])continue;
  const n=1+(rk3Hash(bx,by,60)*3|0);for(let j=0;j<n;j++){const hh=4+rk3Hash(bx,by,61+j)*(bh>200?9:6),w=1.8+rk3Hash(bx,by,70+j)*2;add(1,bx+(j?rk3Hash(bx,by,80+j)*4-2:0),by+(j?rk3Hash(bx,by,90+j)*4-2:0),w,hh,w*.9,.25);L[L.length-1].sp=1}}// v291：尖岩矮胖一點、顏色較深（原本細長白色針狀）
 RK3.L=L;
 // 站立高度柵格（0.5 m，單位 0.1 m，相對於當地地面）
 const RN=N*2,R=new Uint8Array(RN*RN);for(const o of L){if(o.k==4&&o.g<O3WL)continue;const top=o.sy*(1-o.em)*.92,Rr=Math.min(o.sx,o.sz)*.8;if(Rr<.35)continue;const cg=o.g,pgx=(H(o.x+1,o.y)-H(o.x-1,o.y))/2,pgy=(H(o.x,o.y+1)-H(o.x,o.y-1))/2;
  for(let Y=Math.max(0,((o.y-Rr)*2)|0);Y<=Math.min(RN-1,((o.y+Rr)*2)|0);Y++)for(let X=Math.max(0,((o.x-Rr)*2)|0);X<=Math.min(RN-1,((o.x+Rr)*2)|0);X++){const wx=X/2+.25,wy=Y/2+.25,d2=((wx-o.x)**2+(wy-o.y)**2)/(Rr*Rr);if(d2>=1)continue;
   const abs=cg+pgx*(wx-o.x)+pgy*(wy-o.y)+top*(1-d2),rel=abs-H(wx,wy);if(rel<=.05||rel>o.sy*1.3+.5)continue;const rc=Math.min(rel,o.sy*.9+.4);const v=Math.min(255,Math.round(rc*10)),k=Y*RN+X;if(v>R[k])R[k]=v}}
 RK3.r=R;RK3.RN=RN;RK3.ms=Math.round(performance.now()-t0);RK3.n=L.length}
{const _g=o3G;o3G=function(x,y){const g=_g(x,y);const R=RK3.r;if(!R)return g;const fx=x*2-.5,fy=y*2-.5,ix=Math.floor(fx),iy=Math.floor(fy),RN=RK3.RN;if(ix<0||iy<0||ix>=RN-1||iy>=RN-1)return g;const k=iy*RN+ix,a=R[k],b=R[k+1],c=R[k+RN],d=R[k+RN+1];if(!(a|b|c|d))return g;
 const u=fx-ix,v=fy-iy;return g+((a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v)/10}}
// ---------- 外形 ----------
function rk3Geo(k){// 稜角分明的切面岩（原神式：大平面＋銳利邊，不是圓滾滾的石頭）
 let g;if(k==0)g=new THREE.IcosahedronGeometry(1,0);else if(k==1)g=new THREE.CylinderGeometry(.25,1,2,5,2);else if(k==4)g=new THREE.DodecahedronGeometry(1,0);else g=new THREE.BoxGeometry(1.6,1.6,1.6,1,2,1);
 if(g.index)g=g.toNonIndexed();const p=g.attributes.position,K=new Map();
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const key=Math.round(x*50)+","+Math.round(y*50)+","+Math.round(z*50);let d=K.get(key);
  if(!d){const h=a=>rk3Hash(Math.round(x*50)+a,Math.round(y*50)+a*3,Math.round(z*50)+k*17+a*7);d=[.75+.5*h(1),.75+.5*h(2),.75+.5*h(3),(h(4)-.5)*.35,(h(5)-.5)*.35];K.set(key,d)}
  x=x*d[0]+d[3];y=y*d[1];z=z*d[2]+d[4];if(k==2){y*=.55;if(y>0){x*=.92;z*=.92}}if(k==1)y=y*1+.0;p.setXYZ(i,x,y,z)}
 g.computeVertexNormals();return g}
function rk3Mat(){const m=new THREE.MeshToonMaterial({color:0xffffff,gradientMap:typeof flGrad=="function"?flGrad():null});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 aTop;varying vec3 vTop;varying vec3 vRkN;varying vec3 vRkW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvTop=aTop;vRkN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);vRkW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;");
  s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vTop;varying vec3 vRkN;varying vec3 vRkW;float rkH3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}float rkN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rkH3(i),rkH3(i+vec3(1,0,0)),f.x),mix(rkH3(i+vec3(0,1,0)),rkH3(i+vec3(1,1,0)),f.x),f.y),mix(mix(rkH3(i+vec3(0,0,1)),rkH3(i+vec3(1,0,1)),f.x),mix(rkH3(i+vec3(0,1,1)),rkH3(i+vec3(1,1,1)),f.x),f.y),f.z);}").replace("#include <color_fragment>","#include <color_fragment>\n{float tn=rkN3(vRkW*1.4);float sn=step(.4,dot(vTop,vec3(.333)));float up=smoothstep(.42-.3*sn,.72-.32*sn,vRkN.y+.16*sin(vRkW.x*1.3+vRkW.z*.9)+.12*(tn-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vTop*(.85+.3*tn),up*.9);float f=.65*rkN3(vRkW*.55+3.)+.35*rkN3(vRkW*2.1+7.);diffuseColor.rgb*=.86+.24*f;diffuseColor.rgb*=.74+.26*smoothstep(-.6,.5,vRkN.y);}")};
 m.customProgramCacheKey=()=>"rk3";return m}
function rk3Build(){if(!window.W3||!W3.sc||!RK3.L)return;const mat=RK3.mat||(RK3.mat=rk3Mat());
 if(!RK3.mesh.length)for(let k=0;k<5;k++){const I=new THREE.InstancedMesh(rk3Geo(k),mat,4000);I.count=0;I.castShadow=true;I.receiveShadow=true;I.frustumCulled=false;
  I.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(4000*3),3);I.geometry.setAttribute("aTop",new THREE.InstancedBufferAttribute(new Float32Array(4000*3),3));I.userData.rk3=1;W3.sc.add(I);RK3.mesh.push(I)}
 const UP=new THREE.Vector3(0,1,0),NV=new THREE.Vector3(),QA=new THREE.Quaternion();const px=OW.px,py=OW.py,R=(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2)?100:RK3.R,R2=R*R,M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color(),C2=new THREE.Color(),n=[0,0,0,0,0];
 for(const o of RK3.L){const dx=o.x-px,dy=o.y-py;if(dx*dx+dy*dy>R2)continue;const I=RK3.mesh[o.k],j=n[o.k];if(j>=4000)continue;n[o.k]++;
  Q.setFromAxisAngle(UP,o.yaw);if(o.nx||o.nz){NV.set(o.nx,1,o.nz).normalize();QA.setFromUnitVectors(UP,NV);Q.premultiply(QA)}S.set(o.sx,o.sy,o.sz);P.set(o.x,(o.k==4&&o.g<O3WL?Math.max(o.g,O3WL-o.sy*.5):o.g)-o.sy*o.em+o.sy*.08,o.y);M4.compose(P,Q,S);I.setMatrixAt(j,M4);
  {const L=RK3_LIN[o.bi]||RK3_LIN[0];C.setRGB(L[0],L[1],L[2])}const v=.86+.28*rk3Hash(o.x*3|0,o.y*3|0,2);C.multiplyScalar(o.sp?v*.58:v);if(o.hi&&!o.sp)C.lerp(RK3_HI,.45);I.instanceColor.setXYZ(j,C.r,C.g,C.b);
  C2.set(o.hi?"#aeb6c2":o.k==4&&o.g<1?"#4a5a3a":RK3_TOP[o.bi]||RK3_TOP[0]).convertSRGBToLinear();I.geometry.attributes.aTop.setXYZ(j,C2.r,C2.g,C2.b)}
 for(let k=0;k<5;k++){const I=RK3.mesh[k];I.count=n[k];I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true;I.geometry.attributes.aTop.needsUpdate=true}
 RK3.cx=px;RK3.cy=py;RK3.vis=n.reduce((a,b)=>a+b,0)}
function rk3Step(){if(!RK3.on)return;if(!RK3.L){if(WP.H&&O3.hv&&TRN.roads&&WP.brOn)rk3Gen();return}if(Math.hypot(OW.px-RK3.cx,OW.py-RK3.cy)>22)rk3Build();
 const night=typeof OW!="undefined"&&OW.dk?OW.dk:0;if(RK3.mat){const c=1-night*.55;RK3.mat.color.setRGB(c,c,c*1.04)}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&typeof OW!="undefined"&&WP.on)rk3Step()}catch(e){if(!RK3.err){RK3.err=String(e);console.error("rk3",e)}}return _w.apply(this,arguments)}}
