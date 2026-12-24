// ===== v260 地標精緻化（晨鐘古塔重建）=====
// 用城鎮的幾何累積器（twAdd／twBox：世界尺度 UV、頂點色染色×AO，依材質合併）重建地標，取代原本素面圓柱。
function twKit(fn,B){const sa=TW.acc,sb=TW.Bm,sy=TW.ay,sr=TW.rnd;TW.acc={};TW.Bm=B||new THREE.Matrix4();TW.ay=0;TW.rnd=TW.rnd||twRnd(77);const g=new THREE.Group();let extra=null;try{extra=fn(g)}finally{}
 const mats=twMats();for(const k in TW.acc){const a=TW.acc[k],geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(a.p,3));geo.setAttribute("normal",new THREE.Float32BufferAttribute(a.n,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(a.u,2));geo.setAttribute("color",new THREE.Float32BufferAttribute(a.c,3));geo.computeBoundingSphere();
  const m=new THREE.Mesh(geo,mats[k]||mats.flat);m.castShadow=k!="glass"&&k!="lamp";m.receiveShadow=true;g.add(m)}TW.acc=sa;TW.Bm=sb;TW.ay=sy;TW.rnd=sr;return g}
function lmkTower(g,S){const st=[.86,.84,.8],dk=[.62,.6,.57],R=TW.rnd=twRnd(901);const F=new THREE.Matrix4();const oct=(r0,r1,h,y,tint,key)=>twAdd(key||"stone",twGeo("o8_"+r0+"_"+r1,()=>new THREE.CylinderGeometry(r1,r0,1,8)),twM(0,y+h/2,0,0,Math.PI/8,0),tint,1,[1,h,1]);
 const face=(r,i)=>{const a=i/8*6.283,ap=r*Math.cos(Math.PI/8);return twM(Math.cos(a)*ap,0,Math.sin(a)*ap,0,Math.atan2(Math.cos(a),Math.sin(a)),0)};
 // 台基＋階梯
 oct(9.6,9.15,8,-8.55,dk.map(c=>c*.85));oct(9.2,8.6,1.4,-.6,dk);oct(8.4,8.1,1,.8,[.78,.76,.72]);for(let i=0;i<4;i++){const a=i/4*6.283,M=twM(Math.cos(a)*9.2,0,Math.sin(a)*9.2,0,Math.atan2(Math.cos(a),Math.sin(a)),0);for(let s=0;s<3;s++)twBox("stone",3.4,.3,.9,0,.15+s*.3,1.6-s*.55,[.8,.78,.74],M)}
 // 第一層
 const T1=[6.6,1.8,12.5];oct(6.9,6.6,T1[2],T1[1],st);oct(7.25,7.25,.55,T1[1]+T1[2]-.1,dk);oct(7.1,7.1,.5,T1[1],dk);
 for(let i=0;i<8;i++){const M=face(6.78,i);const a=(i+.5)/8*6.283,ap=6.85;// 轉角扶壁
  const bm=twM(Math.cos(a)*ap,0,Math.sin(a)*ap,0,Math.atan2(Math.cos(a),Math.sin(a)),0);twBox("stone",.9,T1[2]*.8,.8,0,T1[1]+T1[2]*.4,0,[.8,.78,.74],bm);twBox("stone",.7,1.2,.6,0,T1[1]+T1[2]*.8+.4,-.1,[.8,.78,.74],bm,-.5,0,0);
  for(const yy of[5,10.2]){twWindow(M.clone().multiply(twM(0,0,.03)),0,T1[1]+yy-1.8+.9,.9,1.6,{trim:[.6,.58,.54],timb:[.3,.22,.16],lin:1});twBox("stone",1.3,.5,.18,0,T1[1]+yy-1.8+1.95,.05,[.8,.78,.74],M)}
  if(i==1){twDoor(M.clone().multiply(twM(0,T1[1]-.45,.03)),0,{timb:[.3,.22,.16],roof:[.3,.36,.44],can:0,dw:1.6,dh:2.8,dcol:[.4,.26,.16]})}}
 // 第二層
 const y2=T1[1]+T1[2]+.45,T2=[5.6,11];oct(5.9,5.6,T2[1],y2,st);oct(6.3,6.3,.5,y2+T2[1]-.1,dk);
 for(let i=0;i<8;i++){const M=face(5.78,i);twWindow(M.clone().multiply(twM(0,0,.03)),0,y2+5.5,.8,1.8,{trim:[.6,.58,.54],timb:[.3,.22,.16],lin:1});twBox("stone",1.2,.5,.18,0,y2+6.7,.05,[.8,.78,.74],M);
  for(let k=-1;k<=1;k++)twBox("stone",.4,.5,.5,k*1.2,y2+T2[1]-.55,.2,dk,M)}// 托架
 // 陽台＋欄杆
 const y3=y2+T2[1]+.4;oct(6.6,6.6,.4,y3-.4,dk);for(let i=0;i<32;i++){const a=i/32*6.283;twBox("stone",.16,.9,.16,Math.cos(a)*6.25,y3+.45,Math.sin(a)*6.25,[.82,.8,.76],F)}for(let i=0;i<8;i++){const M=face(6.2,i);twBox("stone",4.9,.16,.3,0,y3+.95,0,[.9,.88,.84],M)}
 // 鐘樓：八根柱＋拱
 const T3=7.5;oct(4.9,4.9,.4,y3,dk);for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;twAdd("stone",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),twM(Math.cos(a)*4.55,y3+T3/2,Math.sin(a)*4.55,0,0,0,.9,T3,.9),st);
  const M=face(4.4,i);twBox("stone",3.4,.9,.7,0,y3+T3-.45,0,[.84,.82,.78],M)}oct(5.4,5.4,.6,y3+T3,dk);
 // 屋頂（八角錐瓦）
 const yR=y3+T3+.6;twAdd("roof",twGeo("o8cone",()=>new THREE.ConeGeometry(6.2,1,8,1,true)),twM(0,yR+5,0,0,Math.PI/8,0),[.26,.32,.42],0,[1,10,1]);twAdd("roof",twGeo("o8cone2",()=>new THREE.CylinderGeometry(6.2,6.6,1,8,1,true)),twM(0,yR+.1,0,0,Math.PI/8,0),[.26,.32,.42],0,[1,.6,1]);
 twAdd("metal",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),twM(0,yR+10.2,0,0,0,0,2.2,2.2,2.2),[.8,.62,.24]);twAdd("metal",twGeo("lp",()=>new THREE.CylinderGeometry(.05,.08,1,8)),twM(0,yR+12.6,0,0,0,0,1.4,4.6,1.4),[.3,.3,.32]);
 // 藤蔓（第一層兩面）
 for(let i=0;i<70;i++){const a=(R()*2.2+3.6),h=T1[1]+R()*R()*9,ap=6.68;twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),twM(Math.cos(a)*ap,h,Math.sin(a)*ap,0,R()*3,0,4+R()*4,3+R()*3,2.2),[.07+R()*.04,.2+R()*.08,.05])}
 S.push([0,0,9,2.2],[0,0,7,y2],[0,0,6.6,y3],[0,0,5.6,y3+.4]);return{yb:y3+3.4,yf:yR+14.6}}
{const _b=lmkBuild1;lmkBuild1=function(d,x,y){if(d.k!="tower"||!TW||!twMats)return _b.apply(this,arguments);try{const gy=o3H(x,y),S=[];let info=null;const kit=twKit(g=>{info=lmkTower(g,S)});const g=new THREE.Group();g.position.set(x,gy,y);g.add(kit);
  const bell=new THREE.Mesh(new THREE.CylinderGeometry(1.1,2,2.6,16,1,true),new THREE.MeshStandardMaterial({color:0xc09040,metalness:.7,roughness:.35,side:THREE.DoubleSide}));bell.position.y=info.yb;g.add(bell);LMK.an.push(t=>{bell.rotation.z=Math.sin(t*.8)*.12});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(3.6,1.6),lmkMat("#c8a040",{side:THREE.DoubleSide}));fl.position.set(1.85,info.yf,0);g.add(fl);LMK.an.push(t=>{fl.rotation.y=Math.sin(t*1.7)*.35;fl.scale.x=1+.08*Math.sin(t*5)});
  g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});W3.sc.add(g);return{g,S,x,y,gy}}catch(e){console.error("tower2",e);return _b.apply(this,arguments)}}}
// 地標周圍 13 m 內的散石移除（岩塊在地標前就產生了）
setInterval(()=>{try{if(LMK2F||!LMK.done||!LMK.L||!RK3.L)return;LMK2F=1;const P=LMK.L.map(o=>[o.x,o.y]);RK3.L=RK3.L.filter(o=>!P.some(p=>(o.x-p[0])**2+(o.y-p[1])**2<169));RK3.cx=-1e9;
 if(RK3.r){const RN=OWN*2;for(const[x,y]of P)for(let Y=Math.max(0,((y-13)*2)|0);Y<=Math.min(RN-1,((y+13)*2)|0);Y++)for(let X=Math.max(0,((x-13)*2)|0);X<=Math.min(RN-1,((x+13)*2)|0);X++)if((X/2-x)**2+(Y/2-y)**2<169)RK3.r[Y*RN+X]=0;for(const o of LMK.L)try{lmkStamp(o)}catch(e){}}}catch(e){}},1500);let LMK2F=0;
