// ===== 3D 競技場 PokéBorne 化：three.js 即時 3D（地城場景、3D 寶可夢模型、即時光影、雨／霧） =====
// 地形高度／地面種類／裝飾位置沿用 layer_a3d.js 的資料；鏡頭與 a3Cam/a3P 完全一致，所以 2D 的特效、傷害數字、HUD 直接疊在上面。
const AT={on:0,R:null};
// 五個區域 → 地城主題（青草原＝苔蘚遺跡、礫石岩場＝燭光大廳、蒼藍海岸＝雨中石城、幽暗沼澤＝紫晶地窖、熔岩火山＝熔爐）
const AT_KIT=[
 {n:"ruins",st:[[100,110,94],[74,84,72]],mort:[34,40,34],wall:[92,100,88],fog:0x26302c,fd:.02,hemi:[0xa8c4d8,0x26301e,.85],sun:[0xffe2b8,2.2],sky:[0x121a22,0x34443e],accent:0x7adf8a,candles:1},
 {n:"hall",st:[[132,104,82],[104,80,64]],mort:[48,36,30],wall:[120,86,66],fog:0x3a2418,fd:.011,hemi:[0xffd8b0,0x3a2418,1.05],sun:[0xffc890,1.7],sky:[0x2a1810,0x6a4030],accent:0xffb060,candles:1},
 {n:"rain",st:[[86,100,136],[66,78,112]],mort:[30,36,54],wall:[76,88,124],fog:0x1c2640,fd:.024,hemi:[0x9ab8ff,0x1a2238,.95],sun:[0xc8d8ff,1.3],sky:[0x141c34,0x3a4a70],accent:0x8ac8ff,rain:1},
 {n:"crypt",st:[[82,70,104],[62,52,82]],mort:[28,22,40],wall:[74,62,98],fog:0x241a3a,fd:.022,hemi:[0xb8a0ff,0x1a1028,1.0],sun:[0xc8b0ff,1.2],sky:[0x0e0a1c,0x3a2a5a],accent:0xc89aff,candles:1},
 {n:"forge",st:[[96,64,58],[70,46,44]],mort:[30,16,14],wall:[86,56,50],fog:0x3a120c,fd:.02,hemi:[0xffa080,0x2a0a06,1.0],sun:[0xff9a60,1.6],sky:[0x1a0604,0x6a2010],accent:0xff7a3a,lava:1,candles:1}];
function atKit(r){const Z=a3Zone(r);if(Z.rift){const k=Object.assign({},AT_KIT[3]);const c=new THREE.Color(TC[Z.t]||"#a8f");k.accent=c.getHex();k.fog=c.clone().multiplyScalar(.18).getHex();return k}return AT_KIT[r.zi%AT_KIT.length]}
// 石磚貼圖（canvas，可平鋪）
function atStoneTex(K){const N=512,c=document.createElement("canvas");c.width=c.height=N;const x=c.getContext("2d");let s=K.n.length*977;const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
 x.fillStyle=`rgb(${K.mort})`;x.fillRect(0,0,N,N);const rows=4,rh=N/rows;
 for(let j=0;j<rows;j++){const off=(j%2)*rh*.55;let xx=-off;while(xx<N){const w=rh*(.85+R()*.7),t=R(),a=K.st[0],b=K.st[1],col=a.map((v,i)=>Math.round(b[i]+(v-b[i])*t));
   for(const ox of[0,N])if(xx+w-ox>0&&xx-ox<N){const X=xx-ox+3,Y=j*rh+3,W2=w-6,H2=rh-6;const g=x.createLinearGradient(X,Y,X,Y+H2);g.addColorStop(0,`rgb(${col.map(v=>Math.min(255,v+14))})`);g.addColorStop(1,`rgb(${col.map(v=>v-12)})`);x.fillStyle=g;x.beginPath();x.roundRect?x.roundRect(X,Y,W2,H2,6):x.rect(X,Y,W2,H2);x.fill();
    // 斑點與裂紋
    for(let k=0;k<40;k++){x.fillStyle=`rgba(${R()<.5?"0,0,0":"255,255,255"},${.03+R()*.05})`;x.beginPath();x.arc(X+R()*W2,Y+R()*H2,2+R()*9,0,6.283);x.fill()}
    if(R()<.35){x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.5;x.beginPath();let px=X+R()*W2,py=Y+R()*H2;x.moveTo(px,py);for(let k=0;k<6;k++){px+=(R()-.5)*30;py+=(R()-.5)*30;x.lineTo(px,py)}x.stroke()}}
   xx+=w}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
// ---------- 初始化 ----------
function atInit(){const r=A3.run,K=atKit(r),root=A3.root,cv=document.createElement("canvas");cv.className="a3gl";cv.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block";root.insertBefore(cv,root.firstChild);
 let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"})}catch(e){cv.remove();AT.bad=1;return}
 R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.setPixelRatio(Math.min(1.6,devicePixelRatio||1));
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.2,160);cam.matrixAutoUpdate=false;
 Object.assign(AT,{on:1,R,sc,cam,cv,run:r,K,ents:new Map(),models:0,zi:r.zi,dirty:1,t:0});
 sc.fog=new THREE.FogExp2(K.fog,K.fd);sc.background=new THREE.Color(K.fog);
 sc.add(new THREE.HemisphereLight(K.hemi[0],K.hemi[1],K.hemi[2]));
 const sun=new THREE.DirectionalLight(K.sun[0],K.sun[1]);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);const s2=sun.shadow.camera;s2.left=-26;s2.right=26;s2.top=26;s2.bottom=-26;s2.near=1;s2.far=90;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sc.add(sun);sc.add(sun.target);AT.sun=sun;
 const rim=new THREE.DirectionalLight(K.accent,.55);rim.position.set(-30,20,-40);sc.add(rim);
 // 地形（低多邊形，平面著色＋石磚貼圖＋地面種類染色）
 const N=A3N,L=(N-1)*A3C,g=new THREE.PlaneGeometry(L,L,N-1,N-1);g.rotateX(-Math.PI/2);g.translate(L/2,0,L/2);const ng=g.toNonIndexed();g.dispose();AT.tg=ng;
 const col=new Float32Array(ng.attributes.position.count*3);ng.setAttribute("color",new THREE.BufferAttribute(col,3));const uv=ng.attributes.uv;for(let i=0;i<uv.count;i++){const p=ng.attributes.position;uv.setXY(i,p.getX(i)/4,p.getZ(i)/4)}
 AT.stone=atStoneTex(K);const tm=new THREE.MeshStandardMaterial({map:AT.stone,vertexColors:true,flatShading:true,roughness:.92,metalness:0});const terr=new THREE.Mesh(ng,tm);terr.receiveShadow=true;sc.add(terr);AT.terr=terr;atTerrain();
 // 水／熔岩面
 const wm=K.lava?new THREE.MeshStandardMaterial({color:0xff5a1a,emissive:0xff3a08,emissiveIntensity:1.6,roughness:.5}):new THREE.MeshStandardMaterial({color:K.n=="rain"?0x2a4a7a:0x2a6a9a,transparent:true,opacity:.78,roughness:.08,metalness:.3});
 const wt=new THREE.Mesh(new THREE.PlaneGeometry(L,L),wm);wt.rotation.x=-Math.PI/2;wt.position.set(L/2,-.42,L/2);sc.add(wt);AT.water=wt;
 atWalls(K,L);atDeco(K);atFx(K);atSize()}
function atTerrain(){const r=A3.run,N=A3N,g=AT.tg,P=g.attributes.position,C=g.attributes.color,K=AT.K,Z=a3Zone(r);
 for(let i=0;i<P.count;i++){const gx=Math.round(P.getX(i)/A3C),gz=Math.round(P.getZ(i)/A3C),gi=Math.max(0,Math.min(N*N-1,gz*N+gx));P.setY(i,r.H[gi])}
 // 每個三角形依地面種類與坡度上色（平面著色＝低多邊形）
 for(let i=0;i<P.count;i+=3){let gx=0,gz=0,y0=1e9,y1=-1e9;for(let k=0;k<3;k++){gx+=P.getX(i+k);gz+=P.getZ(i+k);const y=P.getY(i+k);y0=Math.min(y0,y);y1=Math.max(y1,y)}gx=Math.round(gx/3/A3C);gz=Math.round(gz/3/A3C);const gi=Math.max(0,Math.min(N*N-1,gz*N+gx)),t=r.T[gi],steep=Math.min(1,(y1-y0)/1.6),cr=r.Cr[gi]||0;
  let c=[1,1,1];if(t==2)c=[1.12,1.02,.86];else if(t==3)c=[.82,.82,.86];else if(t==4)c=[1.15,1.3,1.4];else if(t==1)c=K.lava?[.5,.32,.28]:[.62,.7,.78];else if(K.n=="ruins")c=[.92,1.08,.88];
  const sh=1-steep*.38-cr*.35,n=.94+((gx*73856093^gz*19349663)&15)/120;for(let k=0;k<3;k++){C.setXYZ(i+k,c[0]*sh*n,c[1]*sh*n,c[2]*sh*n)}}
 P.needsUpdate=true;C.needsUpdate=true;g.computeVertexNormals();AT.dirty=0}
// 地圖外圍：高牆＋柱子＋拱門＋火把
function atWalls(K,L){const sc=AT.sc,wc=new THREE.Color(`rgb(${K.wall})`),wm=atOcc(new THREE.MeshStandardMaterial({map:AT.stone,color:wc.clone().multiplyScalar(1.6),roughness:.95,flatShading:true})),cm=atOcc(new THREE.MeshStandardMaterial({color:wc.clone().multiplyScalar(1.25),roughness:.9,flatShading:true})),
 seg=8,H=11,wg=new THREE.BoxGeometry(seg,H,2.4),cg=new THREE.CylinderGeometry(1.1,1.3,H+1.6,8),capg=new THREE.BoxGeometry(3,1,3),n=Math.ceil(L/seg),cnt=n*4;
 // 牆的 uv 依世界尺寸
 {const uv=wg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*seg/4,uv.getY(i)*H/4)}
 const W=new THREE.InstancedMesh(wg,wm,cnt),C=new THREE.InstancedMesh(cg,cm,cnt),CP=new THREE.InstancedMesh(capg,cm,cnt),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),s=new THREE.Vector3(1,1,1),fl=[];let k=0;
 for(let side=0;side<4;side++)for(let i=0;i<n;i++){const a=i*seg+seg/2,pos=side==0?[a,-1.2]:side==1?[a,L+1.2]:side==2?[-1.2,a]:[L+1.2,a],rot=side<2?0:Math.PI/2,hh=H*(.85+((i*7+side*3)%5)*.06);
  q.setFromEuler(e.set(0,rot,0));m.compose(new THREE.Vector3(pos[0],hh/2-1,pos[1]),q,new THREE.Vector3(1,hh/H,1));W.setMatrixAt(k,m);
  const cpos=side==0?[i*seg,-.6]:side==1?[i*seg,L+.6]:side==2?[-.6,i*seg]:[L+.6,i*seg];m.compose(new THREE.Vector3(cpos[0],(H+1.6)/2-1,cpos[1]),q,s);C.setMatrixAt(k,m);m.compose(new THREE.Vector3(cpos[0],H+1.1,cpos[1]),q,s);CP.setMatrixAt(k,m);
  if(i%2==0)fl.push([cpos[0]+(side==2?1.6:side==3?-1.6:0),5.2,cpos[1]+(side==0?1.6:side==1?-1.6:0)]);k++}
 [W,C,CP].forEach(o=>{o.castShadow=true;o.receiveShadow=true;sc.add(o)});
 // 火把（發光精靈＋閃爍）
 const gl=d3GlowTex(),fm=new THREE.SpriteMaterial({map:gl,color:K.n=="rain"?0x9ac8ff:K.n=="crypt"?0xb08aff:0xffa040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});AT.fl=[];
 for(const p of fl){const a=new THREE.Sprite(fm);a.position.set(...p);a.scale.setScalar(2.4);sc.add(a);AT.fl.push([a,Math.random()*9]);const b=new THREE.Mesh(new THREE.BoxGeometry(.25,.9,.25),cm);b.position.set(p[0],p[1]-.8,p[2]);sc.add(b)}}
// 擋在鏡頭與玩家之間的道具／牆：用網點透明（dither）淡出
const AT_OCC={uC:{value:null},uP:{value:null}};
function atOcc(m){if(!AT_OCC.uC.value){AT_OCC.uC.value=new THREE.Vector3();AT_OCC.uP.value=new THREE.Vector3()}m.onBeforeCompile=sh=>{sh.uniforms.uC=AT_OCC.uC;sh.uniforms.uP=AT_OCC.uP;
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;").replace("#include <project_vertex>","#include <project_vertex>\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;uniform vec3 uC,uP;").replace("void main() {","void main() {\n{vec3 d=uP-uC;float L=length(d);vec3 n=d/L;float t=dot(vWp-uC,n);if(t>.5&&t<L-1.2){float r=length(vWp-uC-n*t);float k=smoothstep(2.6,1.2,r);float dz=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453);if(k>dz*.95)discard;}}")};m.needsUpdate=true;return m}
// ---------- 裝飾 → 地城道具（合併幾何＋InstancedMesh） ----------
function atGeo(parts){const gs=parts.map(([g,c,tx])=>{const q=g.toNonIndexed?g.toNonIndexed():g;if(tx)q.applyMatrix4(tx);const n=q.attributes.position.count,cl=new Float32Array(n*3),cc=new THREE.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++){cl[i*3]=cc.r;cl[i*3+1]=cc.g;cl[i*3+2]=cc.b}q.setAttribute("color",new THREE.BufferAttribute(cl,3));q.deleteAttribute("uv");return q});
 let tot=0;gs.forEach(g=>tot+=g.attributes.position.count);const P=new Float32Array(tot*3),C=new Float32Array(tot*3);let o=0;gs.forEach(g=>{P.set(g.attributes.position.array,o*3);C.set(g.attributes.color.array,o*3);o+=g.attributes.position.count});
 const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(P,3));G.setAttribute("color",new THREE.BufferAttribute(C,3));G.computeVertexNormals();return G}
const atM=(x,y,z,rx,ry,rz,s)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(...(Array.isArray(s)?s:[s||1,s||1,s||1])));
function atProps(K){const st=`rgb(${K.wall})`,dk=new THREE.Color(st).multiplyScalar(.75).getStyle(),lt=new THREE.Color(st).multiplyScalar(1.35).getStyle(),wood="#7a5232",wood2="#5a3a22",iron="#3a3a42",ac="#"+new THREE.Color(K.accent).getHexString();
 return{
  pillar:atGeo([[new THREE.BoxGeometry(1.8,.5,1.8),dk,atM(0,.25,0)],[new THREE.CylinderGeometry(.6,.7,5,8),lt,atM(0,2.9,0)],[new THREE.BoxGeometry(1.6,.5,1.6),dk,atM(0,5.6,0)]]),
  broken:atGeo([[new THREE.BoxGeometry(1.8,.5,1.8),dk,atM(0,.25,0)],[new THREE.CylinderGeometry(.6,.7,2.2,8),lt,atM(0,1.5,0,.05,0,.06)],[new THREE.CylinderGeometry(.6,.6,1.6,8),lt,atM(1.4,.5,.4,0,.6,1.45)]]),
  crate:atGeo([[new THREE.BoxGeometry(1.4,1.4,1.4),wood,atM(0,.7,0)],[new THREE.BoxGeometry(1.48,.18,1.48),wood2,atM(0,1.36,0)],[new THREE.BoxGeometry(1.48,.18,1.48),wood2,atM(0,.1,0)],[new THREE.BoxGeometry(.18,1.4,1.5),wood2,atM(.62,.7,0,0,0,.78)],[new THREE.BoxGeometry(1.1,1.1,1.1),wood,atM(.2,1.95,.1,0,.4,0)]]),
  barrel:atGeo([[new THREE.CylinderGeometry(.62,.62,1.5,10),wood,atM(0,.75,0)],[new THREE.CylinderGeometry(.66,.66,.12,10),iron,atM(0,.35,0)],[new THREE.CylinderGeometry(.66,.66,.12,10),iron,atM(0,1.15,0)],[new THREE.CylinderGeometry(.62,.62,1.5,10),wood,atM(1.1,.75,.5)]]),
  candles:atGeo([[new THREE.CylinderGeometry(.5,.6,.3,8),dk,atM(0,.15,0)],[new THREE.CylinderGeometry(.08,.08,.7,6),"#e8dcc0",atM(0,.65,0)],[new THREE.CylinderGeometry(.07,.07,.45,6),"#e8dcc0",atM(.25,.52,.12)],[new THREE.CylinderGeometry(.07,.07,.55,6),"#e8dcc0",atM(-.22,.57,-.1)]]),
  statue:atGeo([[new THREE.BoxGeometry(1.6,1.2,1.6),dk,atM(0,.6,0)],[new THREE.CylinderGeometry(.35,.55,2,7),lt,atM(0,2.2,0)],[new THREE.IcosahedronGeometry(.5,0),lt,atM(0,3.5,0)],[new THREE.BoxGeometry(2.2,.25,.6),lt,atM(0,2.9,0)],[new THREE.BoxGeometry(.12,2.6,.12),iron,atM(.6,2.2,.3)]]),
  rock:atGeo([[new THREE.DodecahedronGeometry(1,0),dk,atM(0,.5,0,0,0,0,[1.2,.8,1])],[new THREE.DodecahedronGeometry(.6,0),lt,atM(.9,.3,.4,.4,.2,0)]]),
  crystal:atGeo([[new THREE.OctahedronGeometry(.6,0),ac,atM(0,1.1,0,0,0,0,[.7,2,.7])],[new THREE.OctahedronGeometry(.4,0),ac,atM(.6,.6,.2,0,0,.5,[.6,1.6,.6])],[new THREE.OctahedronGeometry(.35,0),ac,atM(-.5,.5,-.2,0,0,-.4,[.6,1.4,.6])],[new THREE.DodecahedronGeometry(.6,0),dk,atM(0,.1,0,0,0,0,[1.2,.4,1])]]),
  tree:atGeo([[new THREE.CylinderGeometry(.18,.28,2.4,6),wood2,atM(0,1.2,0)],[new THREE.IcosahedronGeometry(1.4,0),K.n=="ruins"?"#4a8a4a":"#5a6a3a",atM(0,3,0)],[new THREE.IcosahedronGeometry(1,0),K.n=="ruins"?"#5aa05a":"#6a7a44",atM(.8,2.5,.4)],[new THREE.IcosahedronGeometry(.9,0),K.n=="ruins"?"#3a7a40":"#4a5a30",atM(-.7,2.7,-.3)]]),
  bush:atGeo([[new THREE.IcosahedronGeometry(.7,0),K.n=="ruins"?"#4a8a4a":"#4a5a3a",atM(0,.5,0)],[new THREE.IcosahedronGeometry(.55,0),K.n=="ruins"?"#5aa05a":"#5a6a40",atM(.6,.4,.2)]]),
  spike:atGeo([[new THREE.ConeGeometry(.55,2.4,6),dk,atM(0,1.2,0)],[new THREE.ConeGeometry(.4,1.6,6),lt,atM(.7,.8,.3)],[new THREE.ConeGeometry(.35,1.2,6),dk,atM(-.5,.6,-.4)]]),
  banner:atGeo([[new THREE.BoxGeometry(.15,4.2,.15),iron,atM(0,2.1,0)],[new THREE.BoxGeometry(1.4,.12,.12),iron,atM(0,4.1,0)],[new THREE.BoxGeometry(1.2,2.4,.05),K.n=="hall"?"#8a1a1a":ac,atM(0,2.7,.06)]]),
  bones:atGeo([[new THREE.CylinderGeometry(.08,.08,1.2,5),"#ddd2b8",atM(0,.1,0,0,0,1.57)],[new THREE.CylinderGeometry(.08,.08,1,5),"#ddd2b8",atM(.2,.1,.3,0,1,1.57)],[new THREE.IcosahedronGeometry(.28,0),"#e8dcc0",atM(-.5,.25,.1)]])}}
// deco 種類（a3d 的 k）→ 道具
function atMap(K,k,h){const n=K.n;if(k==0||k==6||k==7)return n=="ruins"?(h>.5?"tree":"pillar"):n=="hall"?(h>.5?"crate":"barrel"):n=="rain"?(h>.5?"pillar":"broken"):n=="crypt"?(h>.5?"statue":"candles"):(h>.5?"spike":"broken");
 if(k==1)return h>.7&&n!="forge"?"bones":"rock";if(k==2)return h>.5?"pillar":"broken";if(k==3||k==9||k==12)return"crystal";if(k==4||k==13||k==5)return n=="ruins"?"bush":n=="hall"?"candles":n=="crypt"?"bones":n=="forge"?"rock":"crate";
 if(k==8)return n=="hall"?"banner":"statue";if(k==10)return"spike";if(k==11)return n=="hall"?"barrel":"broken";return"candles"}
function atDeco(K){const r=A3.run,P=atProps(K),by={},mat=atOcc(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.88})),cm=atOcc(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.3,emissive:K.accent,emissiveIntensity:.6}));AT.glows=[];
 for(const d of r.deco){const nm=atMap(K,d.k,d.h);(by[nm]=by[nm]||[]).push(d)}
 const gl=d3GlowTex(),fm=new THREE.SpriteMaterial({map:gl,color:K.n=="crypt"?0xc8a0ff:0xffb050,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}),cg=new THREE.SpriteMaterial({map:gl,color:K.accent,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6});
 for(const nm in by){const L=by[nm],im=new THREE.InstancedMesh(P[nm],nm=="crystal"?cm:mat,L.length);L.forEach((d,i)=>{const s=d.s*(nm=="tree"?1:.9),y=a3H(d.x,d.z);im.setMatrixAt(i,atM(d.x,y,d.z,0,d.h*6.283,0,s));
   if(nm=="candles"){const a=new THREE.Sprite(fm);a.position.set(d.x,y+1.05*s,d.z);a.scale.setScalar(1.6*s);AT.sc.add(a);AT.glows.push([a,d.h*9,1.6*s])}if(nm=="crystal"){const a=new THREE.Sprite(cg);a.position.set(d.x,y+1.2*s,d.z);a.scale.setScalar(3.2*s);AT.sc.add(a);AT.glows.push([a,d.h*9,3.2*s])}});
  im.castShadow=true;im.receiveShadow=true;AT.sc.add(im)}}
// ---------- 粒子與天氣 ----------
function atFx(K){const sc=AT.sc,gl=d3GlowTex();
 // 雨（或下雨天氣）
 const n=900,g=new THREE.BufferGeometry(),P=new Float32Array(n*6);for(let i=0;i<n;i++){const x=(Math.random()-.5)*60,y=Math.random()*30,z=(Math.random()-.5)*60;P.set([x,y,z,x-.15,y-1.1,z],i*6)}g.setAttribute("position",new THREE.BufferAttribute(P,3));
 AT.rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8c8ff,transparent:true,opacity:.45,depthWrite:false}));AT.rain.frustumCulled=false;sc.add(AT.rain);
 // 浮游微粒（灰塵／餘燼／孢子）
 const m=320,g2=new THREE.BufferGeometry(),Q=new Float32Array(m*3);for(let i=0;i<m;i++){Q[i*3]=(Math.random()-.5)*50;Q[i*3+1]=Math.random()*12;Q[i*3+2]=(Math.random()-.5)*50}g2.setAttribute("position",new THREE.BufferAttribute(Q,3));
 AT.mote=new THREE.Points(g2,new THREE.PointsMaterial({size:.18,map:gl,color:K.lava?0xff8a3a:K.n=="crypt"?0xc8a0ff:K.n=="ruins"?0xd8ffb0:0xffe8c0,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));AT.mote.frustumCulled=false;sc.add(AT.mote)}
function atSize(){const w=A3.cv.clientWidth,h=A3.cv.clientHeight;if(AT.w==w&&AT.h==h)return;AT.w=w;AT.h=h;AT.R.setSize(w,h,false)}
// 鏡頭：和 a3P 一模一樣的投影（焦距 A3.F、主點在 0.55H）
function atCam(){const r=A3.run,c=r.cam,cam=AT.cam,W=A3.W,H=A3.H,F=A3.F,n=.3,f=160;
 const right=new THREE.Vector3(c.rx,0,c.rz),up=new THREE.Vector3(c.ux,c.uy,c.uz),back=new THREE.Vector3(-c.fx,-c.fy,-c.fz);cam.matrixWorld.makeBasis(right,up,back).setPosition(c.x,c.y,c.z);cam.matrixWorldInverse.copy(cam.matrixWorld).invert();cam.position.set(c.x,c.y,c.z);
 cam.projectionMatrix.set(2*F/W,0,0,0, 0,2*F/H,.1,0, 0,0,-(f+n)/(f-n),-2*f*n/(f-n), 0,0,-1,0);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}
// ---------- 角色（玩家、P2、敵人）：3D 模型或 3D 渲染圖立牌 ----------
function atActor(key,id,s,h,o){let A=AT.ents.get(key);if(A)return A;A={id,h,root:new THREE.Group(),mats:[],yaw:0,fl:0,o:o||{}};AT.sc.add(A.root);AT.ents.set(key,A);
 const bill=()=>{const im=d3Img(id,s,0),tex=new THREE.Texture(im);tex.encoding=THREE.sRGBEncoding;const g=new THREE.PlaneGeometry(1,1);g.translate(0,.5,0);const sp=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.3,side:THREE.DoubleSide}));sp.castShadow=true;const up=()=>{tex.needsUpdate=true;sp.scale.set(h*1.15,h*1.15,1)};if(im.complete&&im.naturalWidth)up();else im.addEventListener("load",up);A.root.add(sp);A.spr=sp;A.mats=[sp.material];A.ok=1};
 const want=d3HasM(id)&&(o&&o.hero||AT.models<26);if(!want){bill();return A}AT.models++;A.counted=1;
 d3Model(id,!!s).then(g=>{if(!AT.on||AT.ents.get(key)!==A)return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);d3Fit(A,q,g.animations,h);A.ok=1}).catch(()=>{if(AT.ents.get(key)===A)bill()});return A}
function atDrop(key){const A=AT.ents.get(key);if(!A)return;AT.sc.remove(A.root);if(A.counted)AT.models--;A.root.traverse(n=>{if(n.isSprite&&n.material.map)n.material.map.dispose()});AT.ents.delete(key)}
function atPose(A,x,y,z,tx,tz,dt,t,st){if(!A.ok)return;const sp=A.lx==null?0:Math.hypot(x-A.lx,z-A.lz)/Math.max(.001,dt);A.lx=x;A.lz=z;A.sp=(A.sp||0)*.8+sp*.2;st.mv=A.sp>.8;A.root.position.set(x,y,z);const want=Math.atan2(tx-x,tz-z);let d=want-A.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));A.yaw+=d*Math.min(1,dt*8);A.root.rotation.y=A.yaw;
 const mv=st.mv,hf=st.hf;if(A.body){A.body.position.y=mv?Math.abs(Math.sin(t*9+x))*.12:0;A.body.rotation.x=(mv?.07:0)-(hf?.25:0);const br=1+Math.sin(t*2.6+z)*.02;A.body.scale.set(1,br,1);
  if(A.mix){if(A.once>0)A.once-=dt;else if(st.atk&&A.cl&&(A.cl.atk||A.cl.ratk))d3Play(A,A.cl.ratk&&Math.random()<.5?"ratk":"atk",1);else d3Play(A,mv&&A.cl&&A.cl.run?"run":"idle");A.mix.update(dt)}}
 if(A.spr){const c=AT.cam.position;A.spr.rotation.y=Math.atan2(c.x-x,c.z-z)-A.root.rotation.y}const fl=hf?1:0;if(fl!=A.fl){A.fl=fl;for(const m of A.mats){if(m.emissive)m.emissive.setRGB(fl*.9,fl*.9,fl*.9);else if(m.color&&!m.isSpriteMaterial)m.color.setScalar(1+fl)}}
 if(st.al!=null)for(const m of A.mats){m.transparent=st.al<1||m.userData.t;m.opacity=st.al}}
// ---------- 每格 ----------
function atFrame(dt){const r=A3.run;if(AT.run!==r||AT.zi!==r.zi){atKill();atInit();if(!AT.on)return 0}atSize();if(AT.dirty)atTerrain();atCam();const t=r.t,p=r.p,K=AT.K;
 AT.sun.position.set(p.x-18,30,p.z-10);AT_OCC.uC.value.set(r.cam.x,r.cam.y,r.cam.z);AT_OCC.uP.value.set(p.x,p.y+1.2,p.z);AT.sun.target.position.set(p.x,0,p.z);
 // 玩家
 const P=atActor("p",r.id,r.s,2.5,{hero:1});atPose(P,p.x,p.y,p.z,p.x+(p.fx||0)*3,p.z+(p.fz==null?-1:p.fz)*3,dt,t,{hf:p.hurt>0,al:p.inv>0&&Math.floor(t*20)%2?.45:1});
 if(P.id!=r.id){atDrop("p")}
 if(r.p2){const q=r.p2,A=atActor("p2",r.pid,r.ps,2.5,{hero:1});atPose(A,q.x,q.y,q.z,q.x+(q.fx||0)*3,q.z+(q.fz==null?-1:q.fz)*3,dt,t,{hf:q.hurt>0,al:q.down?.35:1})}
 // 敵人
 const seen=new Set();for(const e of r.E){if(e.dead)continue;if(!e._k)e._k="e"+(AT.seq=(AT.seq||0)+1);seen.add(e._k);const A=atActor(e._k,e.id,0,e.sz,{});atPose(A,e.x,e.y,e.z,p.x,p.z,dt,t,{hf:e.hf>0,atk:e.at>0,al:e.stun>0?.75:1})}
 for(const k of[...AT.ents.keys()])if(k[0]=="e"&&!seen.has(k))atDrop(k);
 // 天氣與環境
 const rain=K.rain||(A3W[r.wi]&&A3W[r.wi].rain);AT.rain.visible=!!rain;if(rain){AT.rain.position.set(p.x,0,p.z);const Pa=AT.rain.geometry.attributes.position;for(let i=0;i<Pa.count;i+=2){let y=Pa.getY(i)-dt*28;if(y<0)y+=30;Pa.setY(i,y);Pa.setY(i+1,y-1.1)}Pa.needsUpdate=true}
 AT.mote.position.set(p.x,0,p.z);AT.mote.rotation.y+=dt*.02;
 for(const[a,s0]of AT.fl)a.scale.setScalar(2.4*(.85+.15*Math.sin(t*12+s0)));for(const[a,s0,sz]of AT.glows)a.scale.setScalar(sz*(.85+.15*Math.sin(t*10+s0)));
 if(AT.water&&K.lava)AT.water.material.emissiveIntensity=1.4+.3*Math.sin(t*2);
 const ws=A3W[r.wi];AT.sc.fog.density=K.fd*(ws&&ws.n=="濃霧"?2.2:1)*(r.ultT>0?.6:1);
 AT.R.render(AT.sc,AT.cam);return 1}
function atKill(){if(!AT.on&&!AT.cv)return;try{AT.R&&AT.R.dispose()}catch(e){}if(AT.cv)AT.cv.remove();AT.ents&&AT.ents.clear();Object.assign(AT,{on:0,R:null,cv:null,run:null,models:0})}
{const _d=a3Dig;a3Dig=function(){_d.apply(this,arguments);AT.dirty=1}}
{const _f=a3Flat;a3Flat=function(){_f.apply(this,arguments);AT.dirty=1}}
// 覆寫 a3Render：3D 準備好就畫 3D 場景，2D 畫布只畫特效、數字與 HUD
{const _r=a3Render;a3Render=function(){const r=A3.run;if(!r)return _r.apply(this,arguments);
  if(!D3L.ok){d3Lib().catch(()=>{});return _r.apply(this,arguments)}
  if(AT.bad)return _r.apply(this,arguments);
  const now=performance.now(),dt=Math.min(.05,(now-(AT.lt||now))/1000);AT.lt=now;
  a3Cam();if(r.shake>0){const s=r.shake*.5;r.cam.x+=(Math.random()-.5)*s;r.cam.y+=(Math.random()-.5)*s}
  try{if(!AT.on&&!AT.bad)atInit();if(!AT.on||!atFrame(dt))return _r.apply(this,arguments)}catch(e){console.error(e);AT.bad=1;atKill();return _r.apply(this,arguments)}
  const c=A3.cx,W=A3.W,Hh=A3.H,u=A3.u,Z=a3Zone(r),p=r.p;c.clearRect(0,0,W,Hh);
  // 地面警示／特效（2D 投影，和 3D 對齊）
  for(const g of r.TG){const k=Math.min(1,g.t/g.tm),col=g.side=="e"?"255,70,60":"255,255,255";c.save();c.shadowColor=`rgba(${col},1)`;c.shadowBlur=10*u;a3Ring(c,g.x,g.z,g.r,"rgba("+col+","+(.1+.2*k)+")","rgba("+col+",.9)",2.5*u);c.restore();a3Ring(c,g.x,g.z,g.r*k,"rgba("+col+",.22)",null)}
  for(const f of r.FX){const k=f.t/f.m;if(f.k=="ring")a3Ring(c,f.x,f.z,f.r*(f.big?k:Math.min(1,k*1.6)),"rgba("+a3Hex(f.c).join(",")+","+(.3*(1-k))+")","rgba("+a3Hex(f.c).join(",")+","+(1-k)+")",(f.big?6:3)*u);else if(f.k=="arc"){const o2={},cc=a3Hex(f.c).join(",");c.beginPath();let first=1;for(let q=-1;q<=11;q++){const a=f.a-1.05+(q/10)*2.1,rr=q<0||q>10?0:f.r*Math.min(1,k*3);const px=f.x+Math.sin(a)*rr,pz=f.z+Math.cos(a)*rr;a3P(px,a3H(px,pz)+.1,pz,o2);if(o2.z<0)continue;if(first){c.moveTo(o2.x,o2.y);first=0}else c.lineTo(o2.x,o2.y)}c.closePath();c.fillStyle="rgba("+cc+","+(.5*(1-k))+")";c.fill()}}
  for(const f of r.FX)a3FxGround(c,f,f.t/f.m,u);
  for(const e of r.E){if(e.cs=="t"){const o1={},w=.8,nx=-e.dz*w,nz=e.dx*w,L=e.role=="B"?10:8;const Aq=[[e.x+nx,e.z+nz],[e.x-nx,e.z-nz],[e.x-nx+e.dx*L,e.z-nz+e.dz*L],[e.x+nx+e.dx*L,e.z+nz+e.dz*L]];c.beginPath();let ok=1;Aq.forEach((q,i)=>{a3P(q[0],a3H(q[0],q[1])+.1,q[1],o1);if(o1.z<0){ok=0;return}i?c.lineTo(o1.x,o1.y):c.moveTo(o1.x,o1.y)});if(ok){c.closePath();c.fillStyle="rgba(255,60,50,.3)";c.fill();c.strokeStyle="rgba(255,90,70,.9)";c.lineWidth=2;c.stroke()}}}
  if(r.shrine){const sh=r.shrine;a3Ring(c,sh.x,sh.z,2.4,"rgba(255,220,120,"+(.15+.1*Math.sin(r.t*4))+")","rgba(255,220,120,.9)",3*u)}
  // 菁英／魔王光環、狀態、血條
  const q={};for(const e of r.E){if(e.dead)continue;if(e.elite||e.boss){a3P(e.x,e.y+.05,e.z,q);if(q.z>0){c.strokeStyle=e.boss?"rgba(255,80,60,.85)":"rgba(255,215,80,.9)";c.lineWidth=2*u;c.beginPath();c.ellipse(q.x,q.y,e.sz*.55*q.k,e.sz*.2*q.k,0,0,6.283);c.stroke()}}
   if(e.slow>0||e.burn>0||e.psn>0){a3P(e.x,e.y+e.sz*1.05,e.z,q);if(q.z>0){c.font=(11*u)+"px sans-serif";c.textAlign="center";c.fillText((e.burn>0?"🔥":"")+(e.slow>0?"❄️":"")+(e.psn>0?"☠️":""),q.x,q.y)}}
   if(e.hp<e.mx&&!e.boss){a3P(e.x,e.y+e.sz*1.08,e.z,q);if(q.z>0){const bw=Math.max(18*u,e.sz*.7*q.k);c.fillStyle="rgba(0,0,0,.65)";c.fillRect(q.x-bw/2,q.y,bw,3*u);c.fillStyle=e.role=="h"?"#5f5":"#e33";c.fillRect(q.x-bw/2,q.y,bw*Math.max(0,e.hp/e.mx),3*u)}}
   if("hzsuc".includes(e.role)&&e.role){a3P(e.x,e.y+e.sz*1.2,e.z,q);if(q.z>0){c.font=(11*u)+"px sans-serif";c.textAlign="center";c.fillText({h:"💚",z:"🛡️",s:"🏹",u:"📯",c:"💢"}[e.role]||"",q.x,q.y-3*u)}}}
  if(r.ultT>0){a3P(p.x,p.y+1,p.z,q);if(q.z>0){c.fillStyle="rgba(255,255,255,.3)";c.beginPath();c.arc(q.x,q.y,2.4*q.k,0,6.283);c.fill()}}
  if(p.sh>0){a3P(p.x,p.y+1.1,p.z,q);if(q.z>0){c.strokeStyle="rgba(120,200,255,.85)";c.lineWidth=2*u;c.beginPath();c.arc(q.x,q.y,1.5*q.k,0,6.283);c.stroke()}}
  if(r.p2){const p2=r.p2;a3P(p2.x,p2.y+3.1,p2.z,q);if(q.z>0){const w=46*u,x=q.x-w/2,y=q.y-4*u;c.fillStyle="rgba(0,0,0,.6)";c.fillRect(x,y,w,5*u);c.fillStyle=p2.down?"#888":"#ffb347";c.fillRect(x,y,w*Math.max(0,p2.hp/p2.mx),5*u);c.font="bold "+(10*u)+"px sans-serif";c.textAlign="center";c.fillStyle="#ffd9a0";c.fillText(p2.down?"💤 P2 倒下":"P2",q.x,y-3*u)}}
  // 投射物、粒子、寶石、祭壇（2D 發光繪製，加法混合）
  const L=[];const pp={};for(const g of r.GM){a3P(g.x,g.y,g.z,pp);if(pp.z>0)L.push([pp.z,2,g])}for(const o of r.P){a3P(o.x,o.y,o.z,pp);if(pp.z>0)L.push([pp.z,3,o])}for(const o of r.EP){a3P(o.x,o.y,o.z,pp);if(pp.z>0)L.push([pp.z,4,o])}for(const o of r.PT){a3P(o.x,o.y,o.z,pp);if(pp.z>0)L.push([pp.z,5,o])}if(r.shrine){a3P(r.shrine.x,a3H(r.shrine.x,r.shrine.z),r.shrine.z,pp);if(pp.z>0)L.push([pp.z,6,r.shrine])}
  L.sort((a,b)=>b[0]-a[0]);for(const[z,k,e]of L){const o={};if(k==2){a3P(e.x,e.y+.5+Math.sin(r.t*5+e.x)*.12,e.z,o);const rr=Math.max(2.5,(e.k=="x"?.2:e.k=="c"?.26:.3)*o.k),cl=e.k=="x"?"88,240,255":e.k=="c"?"255,216,74":"85,255,119",g=c.createRadialGradient(o.x,o.y,0,o.x,o.y,rr*2.6);g.addColorStop(0,`rgba(${cl},.9)`);g.addColorStop(1,`rgba(${cl},0)`);c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,rr*2.6,0,6.283);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(o.x,o.y,rr*.55,0,6.283);c.fill()}
   else if(k==3)a3DrawProj(c,e,o,u,r,0);else if(k==4)a3DrawProj(c,e,o,u,r,1);else if(k==5){a3P(e.x,e.y,e.z,o);a3DrawPt(c,e,o,1-e.l/e.m,u)}
   else if(k==6){a3P(e.x,a3H(e.x,e.z),e.z,o);const h=4*o.k,w=.7*o.k;c.fillStyle="rgba(255,225,130,.9)";c.fillRect(o.x-w/2,o.y-h,w,h);const gr=c.createRadialGradient(o.x,o.y-h,0,o.x,o.y-h,h*.6);gr.addColorStop(0,"rgba(255,240,170,.9)");gr.addColorStop(1,"rgba(255,220,120,0)");c.fillStyle=gr;c.beginPath();c.arc(o.x,o.y-h,h*.6,0,6.283);c.fill()}}
  for(const f of r.FX)if(f.k=="bolt"){const o1={},o2={};a3P(f.x,f.y,f.z,o1);a3P(f.x2,f.y2,f.z2,o2);if(o1.z<0||o2.z<0)continue;c.strokeStyle="#fff";c.lineWidth=3*u;c.globalAlpha=1-f.t/f.m;c.beginPath();c.moveTo(o1.x,o1.y);for(let i=1;i<6;i++){const tt=i/6;c.lineTo(o1.x+(o2.x-o1.x)*tt+(Math.random()-.5)*14*u,o1.y+(o2.y-o1.y)*tt+(Math.random()-.5)*14*u)}c.lineTo(o2.x,o2.y);c.stroke();c.strokeStyle=f.c;c.lineWidth=1.5*u;c.stroke();c.globalAlpha=1}
  for(const f of r.FX)if(f.k!="bolt"&&f.k!="ring"&&f.k!="arc"&&f.k!="crack")a3FxLate(c,f,u,r);
  for(const g of r.TG)if(g.fall||(g.side=="e"&&!g.dig))a3FallDraw(c,g,u,r);
  // 傷害數字（哥德字）
  c.textAlign="center";for(const t of r.TX){a3P(t.x,t.y,t.z,pp);if(pp.z<0)continue;c.globalAlpha=Math.max(0,1-t.l/.9);const sz=Math.max(11,Math.min(28,17*Math.min(1.4,pp.k/45)))*u*(t.l<.1?1.35:1);c.font=`900 ${sz}px "Cinzel","Times New Roman",serif`;c.lineWidth=4*u;c.strokeStyle="rgba(0,0,0,.85)";c.strokeText(t.t,pp.x,pp.y);c.fillStyle=t.c;c.fillText(t.t,pp.x,pp.y);c.globalAlpha=1}
  // 暗角
  const vg=c.createRadialGradient(W/2,Hh*.5,Math.min(W,Hh)*.35,W/2,Hh*.5,Math.max(W,Hh)*.75);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.5)");c.fillStyle=vg;c.fillRect(0,0,W,Hh);
  a3HUD(c,r,W,Hh,u,Z)}}
// 離開競技場／重新開始時釋放
{const _m=a3Menu;a3Menu=function(){atKill();return _m.apply(this,arguments)}}
{const _g=go;go=function(s){if(s!="a3")atKill();return _g.apply(this,arguments)}}
// PokéBorne 風按鈕：深色圓鈕＋金色細框＋襯線小字
{const st=document.createElement("style");st.textContent=`
.a3bt button{border:1.5px solid rgba(225,200,140,.75)!important;background:radial-gradient(circle at 50% 38%,rgba(46,42,52,.92),rgba(10,10,14,.94))!important;color:#efe6cf!important;box-shadow:0 0 0 1px rgba(0,0,0,.7),0 6px 14px rgba(0,0,0,.55),inset 0 0 10px rgba(255,220,150,.08)!important;font-family:"Cinzel","Noto Serif TC",serif!important;font-weight:700!important;text-shadow:0 0 6px rgba(255,210,140,.35)}
.a3bt button:active{transform:scale(.9);border-color:#fff!important}
.a3bt #a3g{background:radial-gradient(circle at 50% 38%,rgba(120,84,20,.95),rgba(30,18,4,.95))!important;color:#ffe9b0!important}
.a3pz{border:1px solid rgba(225,200,140,.55)!important;background:rgba(10,10,14,.6)!important;color:#efe6cf!important}
.a3gl{pointer-events:none}`;document.head.appendChild(st)}
