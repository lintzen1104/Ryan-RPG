// ===== v235 G1 第二批：十大地區巨型地標＋河岸卵石蘆葦、海灘浮木 =====
// 每個地區一座遠處就看得到的地標（原神的「蒙德風車／璃月石門」那種一眼認出地區的東西），全部程序化建模、卡通材質、有小動畫。
// 地標底座寫進岩塊站立柵格（RK3.r），可以站上去、可以爬。
const LMK={L:null,g:null,an:[],done:0};
const LMK_DEF=[
 {k:"tower",n:"晨鐘古塔",at:[410,420]},{k:"sword",n:"冰封巨劍",at:[292,122]},{k:"maple",n:"千年楓神木",at:[204,266]},{k:"roots",n:"翠苔根拱",at:[118,392]},
 {k:"sunk",n:"沉沒的觀星塔",at:[146,566]},{k:"torii",n:"浮空鳥居",at:[622,312]},{k:"hand",n:"熔岩巨像之手",at:[536,522]},{k:"head",n:"沙中巨像",at:[466,652]},
 {k:"spire",n:"紫晶天柱",at:[262,598]},{k:"sail",n:"東丘風之塔",at:[656,190]}];
function lmkFind(x0,y0){const N=OWN,T=OW.T,H=(x,y)=>o3H(x,y);let road=null;
 const near=(x,y)=>{try{for(const r of TRN.roads)for(let i=0;i<r.p.length;i+=2){const p=r.p[i];if((p[0]-x)**2+(p[1]-y)**2<49)return 1}}catch(e){}try{for(const v of VIL)if((v.x-x)**2+(v.y-y)**2<400)return 1}catch(e){}
  if((x-N/2)**2+(y-N/2)**2<45*45)return 1;try{for(const c of wpCaveSpots())if((c.x-x)**2+(c.y-y)**2<144)return 1}catch(e){}try{for(const s of ruSpots().concat(dgSpots()))if((s.x-x)**2+(s.y-y)**2<196)return 1}catch(e){}return 0};
 for(let r=0;r<=45;r+=1)for(let k=0;k<Math.max(1,r*6);k++){const a=k/Math.max(1,r*6)*6.283,x=Math.round(x0+Math.cos(a)*r),y=Math.round(y0+Math.sin(a)*r);if(x<10||y<10||x>N-10||y>N-10)continue;
  const t=T[y*N+x];if(t==3||t==4||(t>=11&&t<=19&&t!=17))continue;const h=H(x,y);if(h<.8)continue;let ok=1;for(let j=0;j<8&&ok;j++){const b=j*.785;if(Math.abs(H(x+Math.cos(b)*6,y+Math.sin(b)*6)-h)>4.5)ok=0}if(!ok||near(x,y))continue;return[x+.5,y+.5]}
 return[x0+.5,y0+.5]}
function lmkMat(c,o){const m=new THREE.MeshToonMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),gradientMap:typeof flGrad=="function"?flGrad():null},o||{}));return m}
function lmkBuild1(d,x,y){const g=new THREE.Group(),gy=o3H(x,y);g.position.set(x,gy,y);const S=[];// S：站立實心 [dx,dy,半徑,高]
 const M=(geo,m,px,py,pz,rx,ry,rz,sx,sy,sz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px||0,py||0,pz||0);o.rotation.set(rx||0,ry||0,rz||0);if(sx)o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const glow=(c,s,px,py,pz,a)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:wpRadTex(),color:c,transparent:true,opacity:a||.8,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(s,s,1);sp.position.set(px,py,pz);g.add(sp);return sp};
 const stone=lmkMat("#9a948a"),dark=lmkMat("#4a4640"),wood=lmkMat("#5a3e28");
 if(d.k=="tower"){// 三層石塔＋開放鐘樓＋尖頂旗
  M(new THREE.CylinderGeometry(7,8.5,3,12),dark,0,1.2);[[6.4,7,12,1.5],[5.4,6.2,11,13.5],[4.6,5.2,8,24.5]].forEach(([a,b,h,y0])=>{M(new THREE.CylinderGeometry(a,b,h,12),stone,0,y0+h/2);M(new THREE.CylinderGeometry(a+.5,a+.5,.8,12),dark,0,y0+h)});
  for(let i=0;i<12;i++){const a=i/12*6.283;M(new THREE.BoxGeometry(1.2,2.2,.5),lmkMat("#2a2622"),Math.cos(a)*5.75,19,Math.sin(a)*5.75,0,-a+Math.PI/2);M(new THREE.BoxGeometry(1,1.2,1),stone,Math.cos(a)*6.2,25.6,Math.sin(a)*6.2,0,-a)}
  for(let i=0;i<4;i++){const a=i/4*6.283+.785;M(new THREE.BoxGeometry(1,7,1),stone,Math.cos(a)*3.6,36,Math.sin(a)*3.6)}M(new THREE.ConeGeometry(5.6,8,4),lmkMat("#3a4a5a"),0,43.5,0,0,.785);
  const bell=M(new THREE.CylinderGeometry(1.1,2.1,2.6,16,1,true),new THREE.MeshStandardMaterial({color:0xc09040,metalness:.7,roughness:.35,side:THREE.DoubleSide}),0,36.2);LMK.an.push(t=>{bell.rotation.z=Math.sin(t*.8)*.12});
  M(new THREE.CylinderGeometry(.12,.12,6,6),wood,0,50.5);const fl=M(new THREE.PlaneGeometry(4,1.8),lmkMat("#c8a040",{side:THREE.DoubleSide}),2,52.6);LMK.an.push(t=>{fl.rotation.y=Math.sin(t*1.7)*.35;fl.scale.x=1+.08*Math.sin(t*5)});
  S.push([0,0,8,2.4],[0,0,6.5,13.5],[0,0,6,24.5],[0,0,5.2,25.5])}
 else if(d.k=="sword"){// 插在冰河裡的巨劍
  const ice=lmkMat("#9ad0f0",{transparent:true,opacity:.85,emissive:new THREE.Color("#2a6aa0"),emissiveIntensity:.35}),steel=new THREE.MeshStandardMaterial({color:0xb8c4d0,metalness:.85,roughness:.25,emissive:0x203040});
  const sw=new THREE.Group();sw.rotation.set(.18,.4,.12);g.add(sw);const B=(geo,m,py,sx,sy,sz)=>{const o=new THREE.Mesh(geo,m);o.position.y=py;if(sx)o.scale.set(sx,sy,sz);o.castShadow=true;sw.add(o);return o};
  B(new THREE.BoxGeometry(4.2,34,.9),steel,14);B(new THREE.ConeGeometry(2.97,6,4),steel,-6,1,1,.3).rotation.y=.785;B(new THREE.BoxGeometry(.5,32,1.05),lmkMat("#6a7a8c"),14);
  B(new THREE.BoxGeometry(14,1.8,2),lmkMat("#4a3a2a"),31.5);B(new THREE.CylinderGeometry(.8,.8,8,8),lmkMat("#3a2a1e"),36.5);B(new THREE.IcosahedronGeometry(1.6,0),lmkMat("#6ac0ff",{emissive:new THREE.Color("#2a90ff"),emissiveIntensity:.9}),41.5);
  const gl=glow(0x8ad0ff,12,0,40,0,.6);LMK.an.push(t=>{gl.material.opacity=.4+.25*Math.sin(t*1.4)});
  for(let i=0;i<14;i++){const a=i/14*6.283+Math.random()*.3,r=4+Math.random()*7,h=3+Math.random()*9;M(new THREE.ConeGeometry(.6+Math.random()*1.4,h,5),ice,Math.cos(a)*r,h/2-1,Math.sin(a)*r,(Math.random()-.5)*.5,0,(Math.random()-.5)*.5)}
  M(new THREE.CylinderGeometry(9,11,2.4,10),lmkMat("#c8dce8"),0,.2);S.push([0,0,10,1.4],[0,0,2.5,24])}
 else if(d.k=="maple"||d.k=="sakura"){// 神木：主幹＋分枝＋樹冠團＋飄葉
  const bark=lmkMat("#4a3426"),leafC=d.k=="maple"?["#c8402a","#e06a2a","#a8282a","#e8902a"]:["#f0a8c0","#f8c0d0","#e890b0"];
  M(new THREE.CylinderGeometry(2.2,4.2,22,9),bark,0,11);for(let i=0;i<6;i++){const a=i/6*6.283+.3;M(new THREE.CylinderGeometry(.5,1.4,14,7),bark,Math.cos(a)*4.5,24,Math.sin(a)*4.5,Math.sin(a)*.8,0,-Math.cos(a)*.8)}
  for(let i=0;i<5;i++){const a=i/5*6.283;M(new THREE.CylinderGeometry(.6,1.8,7,7),bark,Math.cos(a)*4.2,1.2,Math.sin(a)*4.2,Math.sin(a)*1.1,0,-Math.cos(a)*1.1)}
  {const LM=leafC.map(c=>lmkMat(c));for(let i=0;i<96;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*16,h=25+Math.random()*12-r*.45;const top=(h-20)/18;const m=M(new THREE.IcosahedronGeometry(2.8+Math.random()*2.6,1),LM[(i+(top>.6?1:0))%LM.length],Math.cos(a)*r,h,Math.sin(a)*r);if(m&&m.scale)m.scale.y=.72}}
  const P=new Float32Array(240*3);for(let i=0;i<240;i++){P[i*3]=(Math.random()-.5)*36;P[i*3+1]=Math.random()*34;P[i*3+2]=(Math.random()-.5)*36}const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(P,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:new THREE.Color(leafC[1]),size:.45,transparent:true,opacity:.9,depthWrite:false}));g.add(pts);
  LMK.an.push((t,dt)=>{const a=pg.attributes.position;for(let i=0;i<a.count;i++){let yy=a.getY(i)-dt*1.6;if(yy<0)yy=34;a.setY(i,yy);a.setX(i,a.getX(i)+Math.sin(t+i)*dt*.8)}a.needsUpdate=true});S.push([0,0,4.2,20])}
 else if(d.k=="roots"){// 巨大樹根拱門＋立石環
  const bark=lmkMat("#4a3a2c"),moss=lmkMat("#4a7a34");for(let i=0;i<3;i++){const t=new THREE.TorusGeometry(12-i*1.5,1.6-i*.3,8,18,Math.PI);M(t,i==2?moss:bark,(i-1)*2.4,0,0,0,i*.4,0)}
  for(let i=0;i<9;i++){const a=i/9*6.283;M(new THREE.BoxGeometry(2,6+Math.random()*4,1.4),lmkMat("#7a786a"),Math.cos(a)*17,3,Math.sin(a)*17,(Math.random()-.5)*.15,-a,(Math.random()-.5)*.15)}
  const gl=glow(0x9aff7a,6,0,2,0,.5);LMK.an.push(t=>{gl.material.opacity=.3+.2*Math.sin(t*2)});S.push([-11.5,0,1.8,2],[11.5,0,1.8,2])}
 else if(d.k=="sunk"){// 傾斜半沉的觀星塔
  const tw=new THREE.Group();tw.rotation.set(.22,0,.16);g.add(tw);const T2=(geo,m,py)=>{const o=new THREE.Mesh(geo,m);o.position.y=py;o.castShadow=true;tw.add(o);return o};
  T2(new THREE.CylinderGeometry(5,6,30,10),lmkMat("#6a7466"),10);T2(new THREE.CylinderGeometry(5.6,5.6,1,10),dark,25);for(let i=0;i<5;i++)T2(new THREE.BoxGeometry(1.4,3,1.4),lmkMat("#6a7466"),27).position.set(Math.cos(i*1.25)*4.6,27,Math.sin(i*1.25)*4.6);
  const dome=T2(new THREE.SphereGeometry(4.2,12,8,0,4.2,0,1.5),lmkMat("#8aa0a8",{side:THREE.DoubleSide}),25.5);dome.rotation.z=.4;for(let i=0;i<6;i++)T2(new THREE.BoxGeometry(1.2,2.4,.4),lmkMat("#1a1e1a"),6+i*3).position.set(0,6+i*3.2,5.2);
  const gl=glow(0xbff0ff,5,0,28,0,.5);LMK.an.push(t=>{gl.material.opacity=.25+.25*Math.max(0,Math.sin(t*.7))});S.push([0,0,6,6])}
 else if(d.k=="torii"){// 浮空鳥居（上下浮動）＋石台
  M(new THREE.CylinderGeometry(7,8,1.4,16),stone,0,.5);const fg=new THREE.Group();fg.position.y=8;g.add(fg);const red=lmkMat("#c8302a"),blk=lmkMat("#1e1a1a");
  const F=(geo,m,px,py,pz,ry)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);if(ry)o.rotation.y=ry;o.castShadow=true;fg.add(o)};
  for(const s of[-1,1]){F(new THREE.CylinderGeometry(.55,.65,10,10),red,s*4.5,5);F(new THREE.CylinderGeometry(.75,.75,.8,10),blk,s*4.5,.4)}F(new THREE.BoxGeometry(12,.8,.9),red,0,8.2);F(new THREE.BoxGeometry(14.5,.7,1.3),blk,0,10.4);F(new THREE.BoxGeometry(13.5,.6,1.1),red,0,9.8);F(new THREE.BoxGeometry(1,1.6,.3),lmkMat("#d8b040"),0,9,.5);
  const gl=glow(0xffc0d8,10,0,13,0,.4);LMK.an.push(t=>{fg.position.y=8+Math.sin(t*.6)*.8;fg.rotation.y=Math.sin(t*.25)*.06;gl.position.y=13+Math.sin(t*.6)*.8});S.push([0,0,7.5,1.2])}
 else if(d.k=="hand"){// 從地底伸出的熔岩巨像之手
  const bas=lmkMat("#2a2422"),lava=new THREE.MeshBasicMaterial({color:0xff6a1a});const hd=new THREE.Group();hd.rotation.set(-.15,.5,.1);g.add(hd);const H2=(geo,m,px,py,pz,rx,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.rotation.set(rx||0,0,rz||0);o.castShadow=true;hd.add(o);return o};
  H2(new THREE.BoxGeometry(9,12,4),bas,0,4);H2(new THREE.BoxGeometry(9.4,1,4.2),lava,0,-1.2);[-3.3,-1.1,1.1,3.3].forEach((fx,i)=>{const L=[7,8,7.4,6][i];H2(new THREE.BoxGeometry(1.9,L,2),bas,fx,10+L/2,.4,-.2,0);H2(new THREE.BoxGeometry(1.8,L*.7,1.9),bas,fx,10+L+L*.3,1.8,-.6,0);H2(new THREE.BoxGeometry(2,.25,2.1),lava,fx,10+L,.6)});
  H2(new THREE.BoxGeometry(2.2,7,2.2),bas,-6,7,.5,0,.7);for(let i=0;i<5;i++)H2(new THREE.BoxGeometry(.25,9,.25),lava,-3+i*1.5,4,2.05,0,(Math.random()-.5)*.4);
  const pool=M(new THREE.CircleGeometry(9,20),lava,0,.15,0,-Math.PI/2);const gl=glow(0xff6020,16,0,4,0,.55);LMK.an.push(t=>{gl.material.opacity=.4+.2*Math.sin(t*2.3);pool.material.color.setHSL(.05,1,.45+.08*Math.sin(t*1.7))});S.push([0,0,5,8])}
 else if(d.k=="head"){// 半埋在沙裡的古代巨像頭
  const sand=lmkMat("#c8a070"),sd=lmkMat("#9a7a50");const hd=new THREE.Group();hd.rotation.set(-.12,.8,.22);hd.position.y=-2;g.add(hd);const A=(geo,m,px,py,pz,sx,sy,sz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);if(sx)o.scale.set(sx,sy,sz);o.castShadow=o.receiveShadow=true;hd.add(o);return o};
  A(new THREE.IcosahedronGeometry(9,1),sand,0,6,0,1,1.25,1);A(new THREE.BoxGeometry(13,1.6,3),sd,0,10,7.6);A(new THREE.ConeGeometry(1.8,5,4),sand,0,6.5,9,1,1,.8).rotation.x=Math.PI/2.2;
  for(const s of[-1,1]){A(new THREE.BoxGeometry(3,1.2,1),lmkMat("#2a2218"),s*3.6,8.4,8.4);A(new THREE.BoxGeometry(2,8,3),sd,s*9.6,5,0)}A(new THREE.BoxGeometry(5,.8,1),lmkMat("#3a2e22"),0,2.4,8.4);
  for(let i=0;i<7;i++){const a=-1.2+i*.4;A(new THREE.ConeGeometry(1.6,6,4),lmkMat("#d8b060"),Math.sin(a)*8,17,Math.cos(a)*3-2)}M(new THREE.CylinderGeometry(14,17,2,14),lmkMat("#d8b888"),0,-.4);S.push([0,0,10,7])}
 else if(d.k=="spire"){// 紫晶天柱
  const cm=new THREE.MeshToonMaterial({color:0xb48aff,emissive:0x6a3aff,emissiveIntensity:.7,gradientMap:typeof flGrad=="function"?flGrad():null,transparent:true,opacity:.9});
  M(new THREE.CylinderGeometry(3.4,4,46,6),cm,0,23);M(new THREE.ConeGeometry(3.4,8,6),cm,0,50);for(let i=0;i<9;i++){const a=i/9*6.283,h=10+Math.random()*22,r=4+Math.random()*3;const o=M(new THREE.CylinderGeometry(1,1.3,h,6),cm,Math.cos(a)*r,h/2-1,Math.sin(a)*r,Math.sin(a)*.3,0,-Math.cos(a)*.3);const tip=new THREE.Mesh(new THREE.ConeGeometry(1,2.6,6),cm);tip.position.y=h/2+1.3;o.add(tip)}
  M(new THREE.CylinderGeometry(8,9,1.6,10),lmkMat("#4a4258"),0,.3);const gl=glow(0xb08aff,22,0,46,0,.55);LMK.an.push(t=>{cm.emissiveIntensity=.55+.25*Math.sin(t*1.1);gl.material.opacity=.35+.2*Math.sin(t*1.1)});S.push([0,0,8.5,1.1])}
 else if(d.k=="sail"){// 東丘風之塔（巨大風帆緩轉）
  M(new THREE.CylinderGeometry(4,6,26,10),lmkMat("#d8cfb8"),0,13);M(new THREE.CylinderGeometry(6.4,6.4,1,10),wood,0,8);M(new THREE.ConeGeometry(5.2,7,10),lmkMat("#4a6a8a"),0,29.5);const hub=new THREE.Group();hub.position.set(0,24,4.4);g.add(hub);
  for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=i*Math.PI/2;hub.add(arm);const bm=new THREE.Mesh(new THREE.BoxGeometry(.6,16,.4),wood);bm.position.y=8;arm.add(bm);const sl=new THREE.Mesh(new THREE.BoxGeometry(3.6,12,.15),lmkMat("#efe6d0",{side:THREE.DoubleSide}));sl.position.set(1.8,9.5,.2);sl.castShadow=true;arm.add(sl)}
  LMK.an.push((t,dt)=>{hub.rotation.z+=dt*.35});M(new THREE.BoxGeometry(2,3.4,.3),dark,0,1.7,5.7);S.push([0,0,6,8],[0,0,5,22])}
 W3.sc.add(g);return{g,S,x,y,gy}}
function lmkStamp(o){if(!RK3.r)return;const R=RK3.r,RN=RK3.RN;for(const[dx,dy,r,h]of o.S){const cx=o.x+dx,cy=o.y+dy;for(let Y=Math.max(0,((cy-r)*2)|0);Y<=Math.min(RN-1,((cy+r)*2)|0);Y++)for(let X=Math.max(0,((cx-r)*2)|0);X<=Math.min(RN-1,((cx+r)*2)|0);X++){const wx=X/2+.25,wy=Y/2+.25;if((wx-cx)**2+(wy-cy)**2>r*r)continue;
  const rel=o.gy+h-o3H(wx,wy);if(rel<=.05)continue;const v=Math.min(255,Math.round(rel*10)),k=Y*RN+X;if(v>R[k])R[k]=v}}}
// ---------- 河岸卵石、蘆葦、海灘浮木 ----------
function lmkShore(){const N=OWN,T=OW.T,L=[],reed=[],drift=[];const isW=t=>t==3||t==4;
 for(let y=4;y<N-4;y+=2)for(let x=4;x<N-4;x+=2){const i=y*N+x,t=T[i];if(isW(t)||(t>=10&&t<=19&&t!=17))continue;const h=o3H(x+.5,y+.5);if(h>8)continue;let w=0;for(let k=0;k<8&&!w;k++){const a=k*.785;if(isW(T[((y+Math.sin(a)*2.2)|0)*N+((x+Math.cos(a)*2.2)|0)]))w=1}if(!w)continue;
  const r=rk3Hash(x,y,200),bi=WP.bio[i];if(bi==2&&r<.03){drift.push([x+r*30,y,rk3Hash(x,y,201)*6.28,2+rk3Hash(x,y,202)*3])}
  else if((bi==0||bi==5||bi==3)&&h<3&&r<.22)reed.push([x+rk3Hash(x,y,203)*2,y+rk3Hash(x,y,204)*2,.8+rk3Hash(x,y,205)*.9]);
  else if(r<.3&&bi!=5)for(let j=0;j<3;j++)L.push([x+rk3Hash(x,y,210+j)*2,y+rk3Hash(x,y,220+j)*2,.12+rk3Hash(x,y,230+j)*.28]);
  if(t==5&&r>.97)drift.push([x,y,rk3Hash(x,y,206)*6.28,2.5+rk3Hash(x,y,207)*3])}
 LMK.sh={L,reed,drift}}
function lmkShore3D(){if(!LMK.sh)return;const g=new THREE.Group();W3.sc.add(g);LMK.sg=g;const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3();
 const mk=(geo,mat,arr,f,sh)=>{if(!arr.length)return;const I=new THREE.InstancedMesh(geo,mat,arr.length);arr.forEach((a,i)=>{f(a);I.setMatrixAt(i,M4)});I.castShadow=!!sh;I.receiveShadow=true;g.add(I);return I};
 const peb=new THREE.DodecahedronGeometry(1,0);mk(peb,lmkMat("#8a8478"),LMK.sh.L,a=>{E.set(rk3Hash(a[0]*9|0,a[1]*9|0,1)*3,rk3Hash(a[0]*9|0,a[1]*9|0,2)*3,0);Q.setFromEuler(E);S.set(a[2]*1.3,a[2]*.6,a[2]);P.set(a[0],o3H(a[0],a[1])+a[2]*.15,a[1]);M4.compose(P,Q,S)});
 // 蘆葦：三片交叉細葉＋穗（頂點色上深下淺）
 const rg=new THREE.BufferGeometry(),pos=[],col=[];for(let b=0;b<7;b++){const a=b/7*6.283,r=.12+(b%3)*.08,hh=1+(b%4)*.25,lx=Math.cos(a)*r,lz=Math.sin(a)*r,bx=Math.cos(a+1.57)*.03,bz=Math.sin(a+1.57)*.03;
  pos.push(lx-bx,0,lz-bz,lx+bx,0,lz+bz,lx*1.6,hh,lz*1.6);col.push(.25,.35,.18,.25,.35,.18,.72,.68,.4)}rg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));rg.setAttribute("color",new THREE.Float32BufferAttribute(col,3));rg.computeVertexNormals();
 const rm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});rm.onBeforeCompile=s=>{s.uniforms.uT=LMK.uT||(LMK.uT={value:0});s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nuniform float uT;").replace("#include <begin_vertex>","#include <begin_vertex>\nvec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);transformed.x+=sin(uT*1.8+ip.x*.4+ip.z*.3)*.12*position.y;transformed.z+=cos(uT*1.5+ip.x*.3)*.06*position.y;")};
 mk(rg,rm,LMK.sh.reed,a=>{Q.setFromAxisAngle(new THREE.Vector3(0,1,0),a[0]*7%6.28);S.set(a[2],a[2]*(.9+(a[1]*3%1)*.4),a[2]);P.set(a[0],o3H(a[0],a[1]),a[1]);M4.compose(P,Q,S)});
 mk(new THREE.CylinderGeometry(.22,.3,1,7),lmkMat("#8a7a62"),LMK.sh.drift,a=>{E.set(Math.PI/2,a[2],.1);Q.setFromEuler(E);S.set(1,a[3],1);P.set(a[0],o3H(a[0],a[1])+.15,a[1]);M4.compose(P,Q,S)},1)}
function lmkStep(){if(!LMK.done){if(!RK3.r)return;LMK.done=1;const t0=performance.now();LMK.L=[];for(const d of LMK_DEF){try{const[x,y]=lmkFind(d.at[0],d.at[1]);const o=lmkBuild1(d,x,y);o.d=d;LMK.L.push(o);lmkStamp(o)}catch(e){console.error("lmk",d.k,e)}}
  try{lmkShore();lmkShore3D()}catch(e){console.error("shore",e)}LMK.ms=Math.round(performance.now()-t0)}
 const t=performance.now()/1000,dt=Math.min(.05,t-(LMK.lt||t));LMK.lt=t;if(LMK.uT)LMK.uT.value=t;for(const f of LMK.an)try{f(t,dt)}catch(e){}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&W3.sc&&typeof OW!="undefined"&&WP.on)lmkStep()}catch(e){if(!LMK.err){LMK.err=String(e);console.error("lmk",e)}}return _w.apply(this,arguments)}}
// 大地圖：地標名（已探索才顯示）
{if(typeof mapOver=="function"){const _o=mapOver;mapOver=function(c,ox,oy,z,dpr){const r=_o.apply(this,arguments);try{if(LMK.L)for(const o of LMK.L){if(typeof fogHas=="function"&&!fogHas(o.x,o.y))continue;const X=ox+o.x*z,Y=oy+o.y*z;c.save();c.fillStyle="rgba(255,236,180,.95)";c.strokeStyle="rgba(40,30,20,.8)";c.lineWidth=3*dpr;c.font=`${12*dpr}px 'Noto Serif TC',serif`;c.textAlign="center";c.beginPath();c.arc(X,Y,3.5*dpr,0,6.283);c.fill();c.strokeText(o.d.n,X,Y-8*dpr);c.fillText(o.d.n,X,Y-8*dpr);c.restore()}}catch(e){}return r}}}
