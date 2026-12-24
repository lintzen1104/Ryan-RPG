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
  if(!dgW(L,x-1,y)&&!dgW(L,x+1,y)&&y%2==0){rib(cx-1,cz,cx+1,cz,3.2,.9,.28,.42);put(box,cx-.92,1.6,cz,0,0,0,.16,3.2,.42,.75);put(box,cx+.92,1.6,cz,0,0,0,.16,3.2,.42,.75)}
  else if(!dgW(L,x,y-1)&&!dgW(L,x,y+1)&&x%2==0){rib(cx,cz-1,cx,cz+1,3.2,.9,.28,.42);put(box,cx,1.6,cz-.92,0,0,0,.42,3.2,.16,.75);put(box,cx,1.6,cz+.92,0,0,0,.42,3.2,.16,.75)}}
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
// ===== 隱藏洞穴內部精緻化 =====
// 原本：平面著色十二面體岩塊＋圓點地板。改成：雜訊變形圓潤岩塊（自然岩紋貼圖）、穹頂與鐘乳石同材質、岩紋地板（主題色）、
// 地面碎石＋（綠色主題）苔蘚斑、洞頂垂苔／冰柱；光暈色依主題。
{const _c=inrBuildCave;inrBuildCave=function(g,o){const r=_c.apply(this,arguments);try{lm3RockMat();const th=WPCT[o.th]||WPCT.root,base=TW.mats.rock.map,R=twRnd(((o.id||"x").length*977)|0);
  const tex=(rx,ry)=>{const t=base.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.needsUpdate=true;return t};
  const rc=new THREE.Color(th.rock),rmN=new THREE.MeshStandardMaterial({map:tex(1.5,1.5),color:rc.clone().multiplyScalar(1.45),roughness:.95}),
   dmN=new THREE.MeshStandardMaterial({map:tex(7,3),color:rc.clone().multiplyScalar(1.2),roughness:1,side:THREE.BackSide}),
   flN=new THREE.MeshStandardMaterial({map:tex(6,7),color:new THREE.Color(th.fl).lerp(rc,.35).multiplyScalar(1.4),roughness:.95});
  const blob=dgwBlob();
  g.traverse(m=>{if(!m.isMesh||!m.geometry)return;const t=m.geometry.type;
   if(t=="DodecahedronGeometry"){const s=m.geometry.parameters.radius||1;m.geometry=blob;m.scale.multiplyScalar(s*1.08);m.material=rmN}
   else if(t=="ConeGeometry"&&m.material&&m.material.flatShading)m.material=rmN;
   else if(t=="SphereGeometry"&&m.material&&m.material.side===THREE.BackSide)m.material=dmN;
   else if(t=="PlaneGeometry"&&m.material&&m.material.map&&Math.abs(m.rotation.x+Math.PI/2)<.01)m.material=flN});
  // 地面碎石（InstancedMesh）＋苔蘚斑
  const W=INR.W||14,D=INR.D||18,n=90,pm=new THREE.InstancedMesh(blob,rmN,n),M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();let k=0;
  for(let i=0;i<n*3&&k<n;i++){const x=(R()-.5)*W*.92,z=(R()-.5)*D*.92;if(Math.hypot(x,z-D/2)<3.2||Math.hypot(x,z)<2.4)continue;const edge=Math.min(W/2-Math.abs(x),D/2-Math.abs(z));if(edge>3.5&&R()<.7)continue;
   const s=.08+R()*(edge<2?.38:.18);E.set(R()*3,R()*3,R()*3);q.setFromEuler(E);M.compose(V.set(x,s*.25,z),q,S.set(s*1.3,s*.8,s*1.1));pm.setMatrixAt(k++,M)}
  pm.count=k;pm.receiveShadow=true;g.add(pm);
  if(/root|maple|petal|mire|sea/.test(o.th)){const mm=new THREE.MeshStandardMaterial({color:o.th=="sea"?0x15281f:o.th=="petal"?0x283420:0x18300f,roughness:1}),mo=new THREE.InstancedMesh(blob,mm,40);let j=0;
   for(let i=0;i<120&&j<40;i++){const x=(R()-.5)*W*.9,z=(R()-.5)*D*.9,edge=Math.min(W/2-Math.abs(x),D/2-Math.abs(z));if(edge>3)continue;const s=.4+R()*.8;q.setFromAxisAngle(new THREE.Vector3(0,1,0),R()*6);M.compose(V.set(x,.02,z),q,S.set(s,.06,s*.8));mo.setMatrixAt(j++,M)}
   mo.count=j;g.add(mo);
   const hm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mm,30);for(let i=0;i<30;i++){const x=(R()-.5)*W*.7,z=(R()-.5)*D*.7,L=.6+R()*1.8;M.compose(V.set(x,(INR.H||7.5)*.84-L/2,z),q.identity(),S.set(.05,L,.05));hm.setMatrixAt(i,M)}g.add(hm)}
 }catch(e){console.error("cvi",e)}return r}}
try{INR_B.cave=inrBuildCave}catch(e){}
// ===== v272 地城牆面／地面細節貼花 =====
// 牆腳地面接觸陰影（每段牆內側一條漸層，增加空間深度）、牆面主題貼花：水道＝往下流的水痕與青苔、熔岩＝焦痕＋發光裂縫、古墓＝牆腳與牆頂霜花；
// 水道水窪壓暗、更像積水。全部 InstancedMesh＋canvas 透明貼圖（不寫深度、polygonOffset）。
function dgiDecalTex(k){DGI_T=window.DGI_T||{};if(DGI_T[k])return DGI_T[k];const cv=document.createElement("canvas");cv.width=128;cv.height=256;const x=cv.getContext("2d"),R=twRnd(k.length*31+7);
 if(k=="ao"){cv.height=64;const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,"rgba(0,0,0,.75)");g.addColorStop(.45,"rgba(0,0,0,.25)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,128,64)}
 else if(k=="stain"){for(let i=0;i<9;i++){const px=8+R()*112,w=3+R()*10,L=60+R()*190;const g=x.createLinearGradient(0,0,0,L);g.addColorStop(0,"rgba(10,16,14,.5)");g.addColorStop(.7,"rgba(10,16,14,.22)");g.addColorStop(1,"rgba(10,16,14,0)");x.fillStyle=g;x.beginPath();x.moveTo(px-w/2,0);x.quadraticCurveTo(px+(R()-.5)*8,L*.5,px,L);x.quadraticCurveTo(px+(R()-.5)*8,L*.5,px+w/2,0);x.fill()}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(40,70,30,${.15+R()*.3})`;x.beginPath();x.ellipse(R()*128,R()*30,3+R()*10,2+R()*6,0,0,6.3);x.fill()}}
 else if(k=="soot"){for(let i=0;i<5;i++){const px=R()*128,py=120+R()*120,g=x.createRadialGradient(px,py,0,px,py,30+R()*50);g.addColorStop(0,"rgba(8,4,2,.55)");g.addColorStop(1,"rgba(8,4,2,0)");x.fillStyle=g;x.fillRect(0,0,128,256)}}
 else if(k=="crack"){x.lineCap="round";for(let j=0;j<2;j++){x.strokeStyle=j?"rgba(255,220,140,1)":"rgba(255,110,30,.55)";x.lineWidth=j?1.2:4;for(let i=0;i<3;i++){const r2=twRnd(i*17+3);let px=20+r2()*88,py=250;x.beginPath();x.moveTo(px,py);for(let s=0;s<9;s++){px+=(r2()-.5)*26;py-=14+r2()*14;x.lineTo(px,py)}x.stroke()}}}
 else if(k=="frost"){for(let i=0;i<420;i++){const py=R()<.6?254-Math.pow(R(),3)*80:Math.pow(R(),3)*50,px=R()*128,s=.6+R()*1.8;x.fillStyle=`rgba(235,248,255,${.12+R()*.35})`;x.beginPath();x.arc(px,py,s,0,6.3);x.fill()}
  x.strokeStyle="rgba(240,250,255,.5)";x.lineWidth=1;for(let i=0;i<30;i++){const px=R()*128,py=230+R()*24;x.beginPath();x.moveTo(px,py);x.lineTo(px+(R()-.5)*14,py-6-R()*20);x.stroke()}}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return DGI_T[k]=t}
{const _b=dgBuild;dgBuild=function(sc){const r=_b.apply(this,arguments);try{const L=DG.L,GW=L.GW,th=DGD[DG.i].th,R=twRnd((dgRun().seed|0)^4242);
  const walls=[];for(let y=0;y<GW;y++)for(let x=0;x<GW;x++){if(!dgW(L,x,y))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(dgW(L,x+dx,y+dy))continue;walls.push([x*2+1+dx*.79,y*2+1+dy*.79,Math.atan2(-dx,-dy),x,y])}}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
  const mk=(tex,n,blend)=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...(blend||{})}),n);sc.add(m);return m};
  // 牆腳接觸陰影（平躺在地上、靠牆）
  {const m=mk(dgiDecalTex("ao"),walls.length);walls.forEach(([x,z,ry],i)=>{const fx=Math.sin(ry),fz=Math.cos(ry);E.set(-Math.PI/2,ry,0,"YXZ");q.setFromEuler(E);M.compose(V.set(x+fx*.38,.012,z+fz*.38),q,S.set(2.05,.8,1));m.setMatrixAt(i,M)});m.material.color.setRGB(1,1,1)}
  // 牆面主題貼花
  const pick=walls.filter(()=>R()<.45);
  if(th=="sewer"){const m=mk(dgiDecalTex("stain"),pick.length);pick.forEach(([x,z,ry],i)=>{E.set(0,ry,0);q.setFromEuler(E);const w=1+R()*.9,h=2.4+R()*1.6;M.compose(V.set(x+Math.cos(ry)*(R()-.5)*.6,4.4-h/2,z-Math.sin(ry)*(R()-.5)*.6),q,S.set(w,h,1));m.setMatrixAt(i,M)})}
  if(th=="lava"){const m=mk(dgiDecalTex("soot"),pick.length);pick.forEach(([x,z,ry],i)=>{E.set(0,ry,0);q.setFromEuler(E);M.compose(V.set(x,1.8,z),q,S.set(2,3.4,1));m.setMatrixAt(i,M)});
   const pc=walls.filter(()=>R()<.18),c=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:dgiDecalTex("crack"),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}),pc.length);
   pc.forEach(([x,z,ry],i)=>{E.set(0,ry,0);q.setFromEuler(E);const h=1.4+R()*1.6;M.compose(V.set(x+Math.cos(ry)*(R()-.5)*.8,h/2,z-Math.sin(ry)*(R()-.5)*.8),q,S.set(.7+R()*.4,h,1));c.setMatrixAt(i,M)});sc.add(c);DG.anim.push(t=>{c.material.opacity=.7+.3*Math.sin(t*1.3)})}
  if(th=="ice"){const m=mk(dgiDecalTex("frost"),walls.length);walls.forEach(([x,z,ry],i)=>{E.set(0,ry,0);q.setFromEuler(E);M.compose(V.set(x,2.2,z),q,S.set(2.05,4.4,1));m.setMatrixAt(i,M)})}
  // 水窪壓暗
  sc.traverse(o=>{if(o.isMesh&&o.geometry&&o.geometry.type=="CircleGeometry"&&o.material&&o.material.transparent&&o.material.color&&o.material.color.getHex()==0x2a5a66){o.material.color.setHex(0x0e2228);o.material.opacity=.82;o.material.metalness=.7;o.material.roughness=.03}
   if(o.isMesh&&o.geometry&&o.geometry.type=="PlaneGeometry"&&o.material&&o.material.emissive&&o.material.color&&o.material.color.getHex()==0x1f4a55){o.material.emissive.setHex(0x020809);o.material.color.setHex(0x0c1e22)}});
 }catch(e){console.error("dgi2",e)}return r}}
// ===== 室內：牆腳接觸陰影＋暖色調 =====
{const _e=inrEnter;inrEnter=async function(){const r=await _e.apply(this,arguments);try{const sc=INR.sc,W=INR.W,D=INR.D;if(sc&&W&&D&&INR.k!="cave"){const tex=dgiDecalTex("ao"),m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0x000000,opacity:.55,polygonOffset:true,polygonOffsetFactor:-2});
   const add=(x,z,ry,len)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(len,.9),m);p.rotation.set(-Math.PI/2,0,0);p.rotation.order="YXZ";p.rotation.y=ry;p.position.set(x,.008,z);sc.add(p)};
   add(0,-D/2+.45,0,W);add(0,D/2-.45,Math.PI,W);add(-W/2+.45,0,Math.PI/2,D);add(W/2-.45,0,-Math.PI/2,D);
   if(INR.R)INR.R.toneMappingExposure=(INR.R.toneMappingExposure||1)*.94}}catch(e){console.warn("inr ao",e)}return r}}
