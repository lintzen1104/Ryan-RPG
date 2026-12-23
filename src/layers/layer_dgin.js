// ===== v270 地城內部精緻化（接在 layer_dgate 後）=====
// 房間：沿短邊每 4 m 一道石砌肋拱（橢圓拱，牆面起拱 3.0 m、頂 4.35 m）＋牆上壁柱（門洞處不放）＋拱腳托石；走廊每 4 m 一道小拱。
// 主題：水道＝拱下垂苔＋牆面水痕；古墓＝拱下冰柱；熔岩＝拱縫餘燼光。火把改暖色（水道），光照衰減加強（火把之間比較暗、有明暗節奏）。
try{DG_TH.sewer.tl=0xffb070;DG_TH.sewer.fl2="#ffc080"}catch(e){}
function dgiArch(L,T,R){const box=[],cone=[],glow=[],moss=[],GW=L.GW,M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),Sv=new THREE.Vector3();
 const put=(arr,x,y,z,rx,ry,rz,sx,sy,sz,c)=>{E.set(rx,ry,rz,"YXZ");q.setFromEuler(E);M.compose(V.set(x,y,z),q,Sv.set(sx,sy,sz));arr.push([M.clone(),c])};
 const rib=(ax,az,bx,bz,y0,rise,th,dp)=>{// ax,az → bx,bz 牆到牆
  const dx=bx-ax,dz=bz-az,S=Math.hypot(dx,dz),ry=Math.atan2(dx,dz),N=Math.max(7,Math.round(S*1.6));let px=null,py=null;
  for(let i=0;i<=N;i++){const u=i/N,a=Math.PI*(1-u),x=ax+dx*u,z=az+dz*u,y=y0+Math.sin(a)*rise;if(px!=null){const mx=(px[0]+x)/2,mz=(px[1]+z)/2,my=(py+y)/2,len=Math.hypot(x-px[0],z-px[1],y-py)+.04,tilt=Math.atan2(y-py,Math.hypot(x-px[0],z-px[1]));
    put(box,mx,my,mz,0,ry,0,1,1,1,null);const m=box.pop()[0].multiply(new THREE.Matrix4().makeRotationX(-tilt)).multiply(new THREE.Matrix4().makeScale(dp,th,len));box.push([m,.86+R()*.14])}px=[x,z];py=y}
  return{ry,S}};
 for(const r of L.rooms){const X0=r.x0*2,X1=(r.x1+1)*2,Z0=r.y0*2,Z1=(r.y1+1)*2,W=X1-X0,H=Z1-Z0,alongZ=W<=H;
  const span=alongZ?W:H,len=alongZ?H:W,n=Math.max(1,Math.floor(len/4));
  for(let k=1;k<=n;k++){const t=(alongZ?Z0:X0)+len*k/(n+1);
   if(alongZ){rib(X0+.05,t,X1-.05,t,3.0,1.35,.34,.5);for(const[s,x,tx]of[[1,X0,r.x0-1],[-1,X1,r.x1+1]]){const ty=Math.floor(t/2);if(!dgW(L,tx,ty)){put(box,x+s*.17,1.5,t,0,0,0,.34,3,.62,.8);put(box,x+s*.25,3.02,t,0,0,0,.5,.2,.74,.7);put(box,x+s*.2,.15,t,0,0,0,.42,.3,.74,.7)}}}
   else{rib(t,Z0+.05,t,Z1-.05,3.0,1.35,.34,.5);for(const[s,z,ty]of[[1,Z0,r.y0-1],[-1,Z1,r.y1+1]]){const tx=Math.floor(t/2);if(!dgW(L,tx,ty)){put(box,t,1.5,z+s*.17,0,0,0,.62,3,.34,.8);put(box,t,3.02,z+s*.25,0,0,0,.74,.2,.5,.7);put(box,t,.15,z+s*.2,0,0,0,.74,.3,.42,.7)}}}
   // 主題：拱下垂物
   for(let j=0;j<6;j++){const u=.12+R()*.76,a=Math.PI*(1-u),y=3.0+Math.sin(a)*1.35-.1,L2=.25+R()*.7;const x=alongZ?X0+W*u:t,z=alongZ?t:Z0+H*u;
    if(T=="ice")put(cone,x,y-L2/2,z,Math.PI,0,0,.07,L2,.07,null);else if(T=="sewer")put(moss,x,y-L2/2,z,0,R()*3,0,.05,L2*1.4,.05,null);else if(T=="lava"&&R()<.5)put(glow,x,y+.05,z,0,alongZ?Math.PI/2:0,0,.04,.04,.4,null)}}}
 // 走廊小拱
 for(let y=0;y<GW;y++)for(let x=0;x<GW;x++){if(dgW(L,x,y)!=2)continue;const cx=x*2+1,cz=y*2+1;
  if(!dgW(L,x-1,y)&&!dgW(L,x+1,y)&&y%2==0){rib(cx-1,cz,cx+1,cz,3.2,.9,.28,.42);put(box,cx-.86,1.6,cz,0,0,0,.28,3.2,.46,.75);put(box,cx+.86,1.6,cz,0,0,0,.28,3.2,.46,.75)}
  else if(!dgW(L,x,y-1)&&!dgW(L,x,y+1)&&x%2==0){rib(cx,cz-1,cx,cz+1,3.2,.9,.28,.42);put(box,cx,1.6,cz-.86,0,0,0,.46,3.2,.28,.75);put(box,cx,1.6,cz+.86,0,0,0,.46,3.2,.28,.75)}}
 return{box,cone,glow,moss}}
function dgiStoneTex(c1,c2){const cv=document.createElement("canvas");cv.width=cv.height=128;const x=cv.getContext("2d");x.fillStyle=c1;x.fillRect(0,0,128,128);const R=twRnd(9);
 for(let i=0;i<500;i++){x.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?0:255},${R()<.5?0:255},${.03+R()*.05})`;const s=2+R()*10;x.fillRect(R()*128,R()*128,s,s*.6)}
 x.strokeStyle=c2;x.lineWidth=2;for(let i=0;i<4;i++){x.beginPath();x.moveTo(0,i*32+R()*4);x.lineTo(128,i*32+R()*4);x.stroke()}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t}
{const _b=dgBuild;dgBuild=function(sc){const r=_b.apply(this,arguments);try{const L=DG.L,th=DGD[DG.i].th,T=DG_TH[th],R=twRnd((dgRun().seed|0)^991),A=dgiArch(L,th,R);
  const sm=new THREE.MeshStandardMaterial({map:dgiStoneTex(T.wall,T.w2),roughness:.9,metalness:0});
  if(A.box.length){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),sm,A.box.length),c=new THREE.Color();A.box.forEach(([M,k],i)=>{m.setMatrixAt(i,M);c.setRGB(k||.85,k||.85,k||.85);m.setColorAt(i,c)});m.castShadow=true;m.receiveShadow=true;sc.add(m)}
  if(A.cone.length){const m=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,5),new THREE.MeshStandardMaterial({color:0xcfeeff,emissive:0x2a6a98,emissiveIntensity:.5,roughness:.1,transparent:true,opacity:.88}),A.cone.length);A.cone.forEach(([M],i)=>m.setMatrixAt(i,M));sc.add(m)}
  if(A.moss.length){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x1a2a14,roughness:1}),A.moss.length);A.moss.forEach(([M],i)=>m.setMatrixAt(i,M));sc.add(m)}
  if(A.glow.length){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xff6a20}),A.glow.length);A.glow.forEach(([M],i)=>m.setMatrixAt(i,M));sc.add(m)}
  // 光照：火把衰減加強、環境光降低
  DG.lights.forEach(l=>{l.distance=9;l.decay=2});sc.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.15});
  // 水道：水渠不再發亮
  if(th=="sewer")DG.anim=DG.anim.filter(f=>!/emissive\.setRGB\(\.04/.test(String(f)));
 }catch(e){console.error("dgi",e)}return r}}
{const _e=dgEnter;dgEnter=async function(){const r=await _e.apply(this,arguments);try{if(DG.sc)DG.sc.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=.15});if(DG.R)DG.R.toneMappingExposure=DGD[DG.i].th=="ice"?.8:1.0}catch(e){}return r}}
