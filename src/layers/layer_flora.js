// ===== v226 原神風畫面：卡通逐像素光影、立體樹木、切面岩石（規範 4.x 美術品質）=====
// ・FLG 色階（柔和明暗交界：亮面 1.0、陰影 0.6，交界約 0.12 寬），地形／樹／岩石共用 MeshToonMaterial。
// ・地形（layer_world3d 的 tm 已改 MeshToonMaterial）：逐像素法線擾動（草地細微起伏、陡坡較強），交界線柔和。
// ・樹：tree／pine／snow／autumn／sakura／swamp 立牌改成程序化 3D 樹（樹幹＋樹冠團，樹冠法線取「團中心→頂點」與整冠方向的混合 → 蓬鬆柔光；
//   頂部亮、底部暗的頂點色；每棵色相微變；風吹擺動只作用在樹冠；擋在鏡頭與主角之間的會網點透明）。
//   沿用 w3Props 的擺放（讀回立牌實例矩陣再清空立牌），所以密度／生態區／坡度規則不變。
// ・岩石（trRocks）改切面卡通材質。
function flGrad(){if(window.FLG)return FLG;const n=64,d=new Uint8Array(n*4);for(let i=0;i<n;i++){const t=i/(n-1);const v=.52+.48*(t<.4?0:t>.52?1:((t-.4)/.12)*((t-.4)/.12)*(3-2*(t-.4)/.12));const b=Math.round(v*255);d[i*4]=b;d[i*4+1]=b;d[i*4+2]=b;d[i*4+3]=255}
 const T=new THREE.DataTexture(d,n,1,THREE.RGBAFormat);T.minFilter=T.magFilter=THREE.LinearFilter;T.generateMipmaps=false;T.needsUpdate=true;window.FLG=T;return T}
// 地形法線擾動（注入到 tm 的 onBeforeCompile 之後）
const FL_NRM=`{vec2 q=vWP.xz;float e=.22;float sl2=1.-vWN.y;
 #define FLB(p) (w3n((p)*.9)*.55+w3n((p)*3.7)*.18+w3n((p)*11.)*.05)
 float g0=FLB(q),gx=FLB(q+vec2(e,0.)),gz=FLB(q+vec2(0.,e));
 float rkm=smoothstep(.36,.6,sl2)*step(-.3,vWP.y);
 vec3 nw=normalize(vWN+vec3(-(gx-g0)/e,0.,-(gz-g0)/e)*(1.-rkm)*.34);
 if(rkm>.01){vec3 vc=w3v(w3ruv(vWP,vWN));float ly=vWP.y+w3n(vWP.xz*.03)*7.;float bd=fract(ly/8.5);
  vec3 t=vec3((vc.y-.5)*1.1,(vc.z-.5)*.9,(w3h(vec2(vc.y,vc.z)*31.)-.5)*1.1);
  float lip=smoothstep(.025,.04,bd)*(1.-smoothstep(.04,.09,bd));
  nw=normalize(mix(nw,normalize(vWN+t*1.0+vec3(0.,lip*1.4-(1.-smoothstep(0.,.025,bd))*.6,0.)),rkm));}
 normal=normalize((viewMatrix*vec4(nw,0.)).xyz);}`;
// ---------- 立體樹 ----------
const FL_KIND={tree0:"broad",tree1:"broad",tree2:"broad",pine0:"pine",pine1:"pine",snow0:"snowp",snow1:"snowp",autumn0:"autumn",autumn1:"autumn",sakura0:"sakura",sakura1:"sakura",swamp0:"swamp"};
// 樹冠色：[底部陰影色, 頂部受光色]
const FLR={geo:{},mesh:{},mat:null,col:{broad:[[.06,.19,.06],[.27,.5,.13]],pine:[[.05,.16,.09],[.16,.34,.14]],snowp:[[.05,.15,.1],[.15,.3,.16]],autumn:[[.5,.13,.04],[.96,.5,.1]],sakura:[[.78,.4,.55],[1,.8,.87]],swamp:[[.07,.15,.06],[.22,.33,.11]]}};
// 葉片卡貼圖：一叢一叢的小葉（白色＋透明，顏色由頂點色決定），邊緣不規則 → 樹冠輪廓蓬鬆
function flLeafTex(){if(FLR.lt)return FLR.lt;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),R=inrRng(4242);
 for(let i=0;i<150;i++){const a=R()*6.283,d=Math.pow(R(),.7)*50,px=64+Math.cos(a)*d,py=64+Math.sin(a)*d*.9,l=7+R()*8,w=l*.45,ro=a+(R()-.5)*1.2;const v=Math.round(170+85*(1-d/55)*(.6+.4*R()));
  x.save();x.translate(px,py);x.rotate(ro);x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(0,0,l,w,0,0,6.283);x.fill();x.restore()}
 const T=new THREE.CanvasTexture(c);T.anisotropy=4;return FLR.lt=T}
function flMerge(parts){parts.sort((a,b)=>(a.card?1:0)-(b.card?1:0));let n=0,ns=0;for(const p of parts){n+=p.g.attributes.position.count;if(!p.card)ns+=p.g.attributes.position.count}
 const P=new Float32Array(n*3),Nn=new Float32Array(n*3),C=new Float32Array(n*3),W=new Float32Array(n),UV=new Float32Array(n*2);let o=0;
 for(const p of parts){const g=p.g,a=g.attributes.position,nr=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<a.count;i++){const j=o+i;P[j*3]=a.getX(i);P[j*3+1]=a.getY(i);P[j*3+2]=a.getZ(i);Nn[j*3]=nr.getX(i);Nn[j*3+1]=nr.getY(i);Nn[j*3+2]=nr.getZ(i);
  const c=p.c(a.getX(i),a.getY(i),a.getZ(i),nr.getY(i));C[j*3]=c[0];C[j*3+1]=c[1];C[j*3+2]=c[2];W[j]=p.w?p.w(a.getY(i)):0;if(p.card&&uv){UV[j*2]=uv.getX(i);UV[j*2+1]=uv.getY(i)}else{UV[j*2]=.5;UV[j*2+1]=.5}}o+=a.count}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(Nn,3));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setAttribute("aW",new THREE.BufferAttribute(W,1));g.setAttribute("uv",new THREE.BufferAttribute(UV,2));
 g.addGroup(0,ns,0);g.addGroup(ns,n-ns,1);g.computeBoundingSphere();return g}
const flSoftN=(x,y,z,cx,cy,cz,lx,ly,lz,k)=>{const ox=x-cx,oy=y-cy,oz=z-cz,L=Math.hypot(ox,oy,oz)||1;let vx=lx*(1-k)+ox/L*k,vy=ly*(1-k)+oy/L*k+.12,vz=lz*(1-k)+oz/L*k;const l=Math.hypot(vx,vy,vz)||1;return[vx/l,vy/l,vz/l]};
function flBlob(cx,cy,cz,r,sy,seed,soft){const g=new THREE.IcosahedronGeometry(r,1).toNonIndexed();const a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.86+.22*trHash(Math.round(x*7)+seed,Math.round(y*7),Math.round(z*7));a.setXYZ(i,cx+x*k,cy+y*k*sy,cz+z*k)}
 const nr=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);let lx=X-cx,ly=(Y-cy)/sy,lz=Z-cz;const l=Math.hypot(lx,ly,lz)||1;const n=flSoftN(X,Y,Z,soft[0],soft[1],soft[2],lx/l,ly/l,lz/l,.6);nr[i*3]=n[0];nr[i*3+1]=n[1];nr[i*3+2]=n[2]}
 g.setAttribute("normal",new THREE.BufferAttribute(nr,3));return g}
// 葉片卡：位於樹冠表面、面朝外（略為隨機傾斜），法線＝整冠柔光方向
function flCards(pts,soft,sz,R){const P=[],N=[],U=[];const up=new THREE.Vector3(),t1=new THREE.Vector3(),t2=new THREE.Vector3(),d=new THREE.Vector3();
 for(const p of pts){d.set(p[0]-soft[0],(p[1]-soft[1])*1.2,p[2]-soft[2]).normalize();d.x+=(R()-.5)*.7;d.y+=(R()-.5)*.7;d.z+=(R()-.5)*.7;d.normalize();up.set(0,1,0);if(Math.abs(d.y)>.9)up.set(1,0,0);t1.crossVectors(up,d).normalize();t2.crossVectors(d,t1).normalize();
  const ro=R()*6.283,c=Math.cos(ro),s=Math.sin(ro),a=t1.clone().multiplyScalar(c).addScaledVector(t2,s),b=t1.clone().multiplyScalar(-s).addScaledVector(t2,c),S=sz*(p[3]||1)*(.8+.4*R());
  const V=[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,-1,0,0],[1,1,1,1],[-1,1,0,1]];for(const[u,v,tu,tv]of V){const x=p[0]+(a.x*u+b.x*v)*S,y=p[1]+(a.y*u+b.y*v)*S,z=p[2]+(a.z*u+b.z*v)*S;P.push(x,y,z);const n=flSoftN(x,y,z,soft[0],soft[1],soft[2],d.x,d.y,d.z,.55);N.push(...n);U.push(tu,tv)}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));return g}
function flTreeGeo(k){if(FLR.geo[k])return FLR.geo[k];const parts=[],C=FLR.col[k],R=inrRng(k.length*97+3),bark=[.22,.15,.1],barkD=[.13,.09,.06];
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 const leafC=(y0,y1)=>(x,y,z)=>{const t=Math.max(0,Math.min(1,(y-y0)/(y1-y0)));return lerp(C[0],C[1],Math.pow(t,.8)*.9+.1*trHash(Math.round(x*5),Math.round(y*5),Math.round(z*5)))};
 const barkC=(x,y)=>lerp(barkD,bark,Math.min(1,y*3)*.7+.3*trHash(Math.round(x*40),Math.round(y*40),3));
 if(k=="pine"||k=="snowp"){const tr=new THREE.CylinderGeometry(.022,.045,.5,8).translate(0,.25,0).toNonIndexed();parts.push({g:tr,c:barkC});
  const cen=[0,.55,0],L=8;const snowC=(c,y,ny,x,z)=>{if(k!="snowp")return c;const h=trHash(Math.round(x*22),Math.round(y*22),Math.round(z*22));const t=Math.max(0,Math.min(1,(ny-.62)*5))*(h>.45?1:.25);return lerp(c,[.72,.77,.84],t*.72)};
  for(let i=0;i<L;i++){const t=i/(L-1),y=.2+t*.72,r=.3*(1-t*.82)+.02,h=.2*(1-t*.4);const g=new THREE.ConeGeometry(r,h,14,2,true).translate(0,y,0).toNonIndexed();const a=g.attributes.position;
   for(let j=0;j<a.count;j++){const yy=a.getY(j),x=a.getX(j),z=a.getZ(j);if(yy<y-h*.3){const an=Math.atan2(z,x),wv=1+.16*Math.sin(an*7+i*1.3);a.setXYZ(j,x*wv,yy-.03*(1+Math.sin(an*5+i)),z*wv)}}
   // 法線：整棵樹圓錐外形方向（柔和），不用每片切面
   const nr=new Float32Array(a.count*3);for(let j=0;j<a.count;j++){const x=a.getX(j),yy=a.getY(j),z=a.getZ(j),l=Math.hypot(x,z)||1;const n=flSoftN(x,yy,z,0,.45,0,x/l*.85,.55,z/l*.85,.35);nr.set(n,j*3)}g.setAttribute("normal",new THREE.BufferAttribute(nr,3));
   parts.push({g,c:(x,yy,z,ny)=>snowC(leafC(.18,1)(x,yy,z),yy,ny,x,z),w:yy=>Math.max(0,yy-.3)});
   const pts=[];for(let q=0;q<10;q++){const an=q/10*6.283+R()*.4;pts.push([Math.cos(an)*r*.95,y-h*.4,Math.sin(an)*r*.95,.9])}
   parts.push({card:1,g:flCards(pts,[0,.45,0],.07*(1-t*.5)+.03,R),c:(x,yy,z,ny)=>snowC(leafC(.18,1)(x,yy,z),yy,ny+.1,x,z),w:yy=>Math.max(0,yy-.3)})}}
 else{const sw=k=="swamp",tt=sw?.42:.46,tr=new THREE.CylinderGeometry(.035,.07,tt,8).translate(0,tt/2,0).toNonIndexed();
  {const a=tr.attributes.position;for(let j=0;j<a.count;j++){const y=a.getY(j);a.setX(j,a.getX(j)+Math.sin(y*9)*.012)}}parts.push({g:tr,c:barkC});
  for(let b=0;b<3;b++){const an=b*2.1+.4,br=new THREE.CylinderGeometry(.014,.026,.24,6).toNonIndexed();br.rotateZ(.75);br.rotateY(an);br.translate(Math.cos(an)*.07,tt*.86,-Math.sin(an)*.07);parts.push({g:br,c:barkC})}
  const cy=sw?.6:.68,cen=[0,cy,0],RR=k=="sakura"?.34:k=="autumn"?.31:.3,n=sw?7:9;const blobs=[];
  for(let i=0;i<n;i++){let x,y,z,r;if(i==0){x=0;y=cy+.06;z=0;r=RR*.9}else if(i<n-2){const a=i/(n-2)*6.283+R()*.5,rr=RR*.62;x=Math.cos(a)*rr;z=Math.sin(a)*rr;y=cy-.04+(R()-.5)*.14;r=RR*(.5+.18*R())}else{const a=R()*6.283;x=Math.cos(a)*RR*.25;z=Math.sin(a)*RR*.25;y=cy+RR*.55;r=RR*.52}
   blobs.push([x,y,z,r]);parts.push({g:flBlob(x,y,z,r,sw?1.2:.82,i*13+k.length,cen),c:leafC(cy-RR*.9,cy+RR*.9),w:yy=>Math.max(0,yy-.4)})}
  // 葉片卡：每團冠表面上半部
  const pts=[];for(const[bx,by,bz,br]of blobs){const m=sw?5:7;for(let q=0;q<m;q++){const u=R()*6.283,v=Math.acos(1-R()*1.35);const dx=Math.sin(v)*Math.cos(u),dy=Math.cos(v),dz=Math.sin(v)*Math.sin(u);pts.push([bx+dx*br*1.0,by+dy*br*1.0*(sw?1.2:.82),bz+dz*br*1.0,1])}}
  parts.push({card:1,g:flCards(pts,cen,RR*.36,R),c:(x,y,z)=>leafC(cy-RR*.9,cy+RR*.9)(x,y+.05,z),w:yy=>Math.max(0,yy-.4)});
  if(sw){const pts2=[];for(let i=0;i<10;i++){const a=i/10*6.283+R()*.3,g=new THREE.CylinderGeometry(.01,.003,.3+R()*.12,4).translate(Math.cos(a)*RR*.95,cy-.24,Math.sin(a)*RR*.95).toNonIndexed();parts.push({g,c:()=>C[0],w:()=>.45})}}}
 return FLR.geo[k]=flMerge(parts)}
function flMatPatch(m,key){const U=W3.U;m.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.uniforms.uPl=U.uPl;sh.uniforms.uCm=U.uCm;sh.uniforms.uDw=U.uDw||(U.uDw={value:1.3});sh.uniforms.uDk=U.uDk||(U.uDk={value:.02});sh.uniforms.uDf=U.uDf||(U.uDf={value:0});
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nattribute float aW;uniform float uT;varying vec3 vIP;varying float vW;varying float vIS;varying vec3 vWP;").replace("#include <begin_vertex>",`#include <begin_vertex>
   {vec3 ip=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float ph=ip.x*.37+ip.z*.29;transformed.x+=sin(uT*1.4+ph)*aW*.07+sin(uT*3.3+ph*2.+position.y*9.)*aW*.02;transformed.z+=cos(uT*1.1+ph)*aW*.05;vIP=ip;vW=aW;vIS=length(instanceMatrix[0].xyz);vWP=(instanceMatrix*vec4(transformed,1.)).xyz;}`);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform vec2 uPl,uCm;uniform float uDw,uDk,uDf;varying vec3 vIP;varying float vW;varying float vIS;varying vec3 vWP;").replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
   {if(distance(vWP,cameraPosition)<(uDf>.5?2.6:1.1))discard;float cd=length(vIP.xz-cameraPosition.xz);bool ck=mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.;vec2 ab=uPl-uCm;float L=dot(ab,ab);float k=L>0.?dot(vIP.xz-uCm,ab)/L:0.;vec2 cp=uCm+ab*clamp(k,0.,1.);
    if(k>uDk&&k<1.05&&length(vIP.xz-cp)<uDw+1.8+vIS*.32*uDf&&(uDf>.5||cd<7.||ck))discard;if(cd<2.6||cd<4.2&&ck)discard;}`)
   .replace("#include <output_fragment>",`{float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);outgoingLight+=diffuseColor.rgb*rim*.3*step(.01,vW);}
   #include <output_fragment>`)};m.customProgramCacheKey=()=>key}
function flMat(){if(FLR.mat)return FLR.mat;const a=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:flGrad()});flMatPatch(a,"flTreeA");
 const b=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:flGrad(),map:flLeafTex(),alphaTest:.5,side:THREE.DoubleSide});flMatPatch(b,"flTreeB");
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:flLeafTex(),alphaTest:.5});
 return FLR.mat=[a,b,d]}
function flMesh(k,cap){let M=FLR.mesh[k];if(M&&M.cap>=cap)return M;if(M){W3.sc.remove(M.m);M.m.dispose()}const mt=flMat(),m=new THREE.InstancedMesh(flTreeGeo(k),[mt[0],mt[1]],cap);m.customDepthMaterial=mt[2];m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.count=0;
 m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3);W3.sc.add(m);return FLR.mesh[k]={m,cap}}
function flSync(){if(!W3.PM)return;const L={},M4=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 for(const n in FL_KIND){const P=W3.PM[n];if(!P||!P.m.count)continue;const k=FL_KIND[n],a=L[k]||(L[k]=[]);for(let i=0;i<P.m.count;i++){P.m.getMatrixAt(i,M4);M4.decompose(p,q,s);a.push(p.x,o3G(p.x,p.z),p.z,s.y)}P.m.count=0;P.m.instanceMatrix.needsUpdate=true}
 for(const k in FLR.mesh)FLR.mesh[k].m.count=0;const E=new THREE.Euler(),c=new THREE.Color();
 for(const k in L){const a=L[k],n=a.length/4,Mx=flMesh(k,Math.ceil(n*1.3/64)*64);for(let i=0;i<n;i++){const x=a[i*4],y=a[i*4+1],z=a[i*4+2],h=a[i*4+3]*.9,hs=trHash(x*7|0,z*7|0,881);E.set((hs-.5)*.08,hs*6.283,(trHash(x*3|0,z*3|0,882)-.5)*.08);q.setFromEuler(E);const w=h*(.95+.25*trHash(x|0,z|0,883));s.set(w,h,w);p.set(x,y-.05,z);M4.compose(p,q,s);Mx.m.setMatrixAt(i,M4);
  const v=.86+.24*trHash(x*5|0,z*5|0,884);c.setRGB(v*(1+(hs-.5)*.08),v,v*(1-(hs-.5)*.08));Mx.m.setColorAt(i,c)}Mx.m.count=n;Mx.m.instanceMatrix.needsUpdate=true;if(Mx.m.instanceColor)Mx.m.instanceColor.needsUpdate=true}}
{const _p=w3Props;w3Props=function(){const b=W3.lastP;const r=_p.apply(this,arguments);try{if(W3.lastP!==b||!FLR.done){FLR.done=1;flSync()}}catch(e){console.error("flora",e)}return r}}
// 岩石改切面卡通材質
{const _r=typeof trRocks=="function"?trRocks:null;if(_r)trRocks=function(){const r=_r.apply(this,arguments);try{if(TRN.rm&&!TRN.rm.isMeshToonMaterial){const o=TRN.rm,m=new THREE.MeshToonMaterial({color:o.color,gradientMap:flGrad()});m.flatShading=true;m.onBeforeCompile=o.onBeforeCompile;m.customProgramCacheKey=()=>"trRockT";TRN.ri.forEach(I=>I.material=m);TRN.rm=m}}catch(e){}return r}}
