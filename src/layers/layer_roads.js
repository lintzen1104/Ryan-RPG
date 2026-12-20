// ===== v219 道路與橋（規範 2.6）=====
// ・道路網：起始城鎮為起點，依距離把 12 個村落與 27 個傳送錨點（含遺跡、洞窟、競技場）逐一接上「最近的既有道路」
//   （Web Worker 內 Dijkstra：坡度、貼著障礙、山地與森林不可走；已有道路打折，路會自然匯流成樹狀網）。結果快取在 localStorage。
// ・外觀：不是浮在地上的貼片，而是寫進地形著色器的道路遮罩（2048² 亮度＋透明度貼圖）：城鎮／村落／遺跡幹道＝石板路（程序化圓石），
//   通往小錨點的支線＝土路（車轍、碎石）；邊緣柔和、任何 LOD 都貼地。大地圖也畫出道路。
// ・橋：路徑跨越深水（tile 3）的段落建 3D 木橋（拱形橋面木板、側樑、扶手、欄杆柱、水中橋墩），橋面可走（o3G／exFree／wxDeep 包裝），
//   走在橋上不會游泳。
// ・走在路上移動速度 +8%（輕微，鼓勵沿路走）。
// 不新增存檔欄位（只用 localStorage 快取）。
const RD={st:0,paths:null,br:[],brT:new Map(),tex:null,patched:0,grp:null,ver:"r4"};
const RD_W=`onmessage=e=>{const{N,T,H,B,src,dst}=e.data;const net=new Uint8Array(N*N),out=[];
const cost=(a,b,diag)=>{const t=T[b];if(B[b]&&t!==3)return -1;let c=diag?1.414:1;const dh=Math.abs(H[b]-H[a]),gr=dh/(diag?1.414:1);c+=dh*2+gr*gr*(diag?1.414:1)*8+(gr>1.2?40:0);if(t===3||t===4)c+=t===3?120:60;if(net[b])c*=.3;
 const x=b%N,y=(b/N)|0;let nb=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=(y+j)*N+x+i;if(q>=0&&q<N*N&&B[q]&&T[q]!==3)nb++}return c+nb*.6};
class Hp{constructor(){this.k=[];this.v=[]}push(k,v){const K=this.k,V=this.v;K.push(k);V.push(v);let i=K.length-1;while(i>0){const p=(i-1)>>1;if(K[p]<=K[i])break;[K[p],K[i]]=[K[i],K[p]];[V[p],V[i]]=[V[i],V[p]];i=p}}
 pop(){const K=this.k,V=this.v,r=V[0];this.lk=K[0];const lk=K.pop(),lv=V.pop();if(K.length){K[0]=lk;V[0]=lv;let i=0;for(;;){const l=2*i+1,rr=l+1;let m=i;if(l<K.length&&K[l]<K[m])m=l;if(rr<K.length&&K[rr]<K[m])m=rr;if(m===i)break;[K[m],K[i]]=[K[i],K[m]];[V[m],V[i]]=[V[i],V[m]];i=m}}return r}get n(){return this.v.length}}
const D=new Float32Array(N*N),P=new Int32Array(N*N),dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[1,1,1],[1,-1,1],[-1,1,1],[-1,-1,1]];
const s0=src[1]*N+src[0];net[s0]=1;
for(const d of dst){const st=d.y*N+d.x;if(net[st])continue;D.fill(1e9);P.fill(-1);const h=new Hp();D[st]=0;h.push(0,st);let hit=-1,pops=0;const touched=[];
 while(h.n&&pops<N*N*1.6){const a=h.pop();if(h.lk>D[a]*1.000001+1e-4)continue;pops++;if(net[a]){hit=a;break}const ax=a%N,ay=(a/N)|0,da=D[a];
  for(const[dx,dy,dg]of dirs){const bx=ax+dx,by=ay+dy;if(bx<1||by<1||bx>=N-1||by>=N-1)continue;const b=by*N+bx;const c=cost(a,b,dg);if(c<0)continue;const nd=da+c;if(nd<D[b]){D[b]=nd;P[b]=a;h.push(nd,b)}}}
 if(hit<0){out.push(null);continue}const path=[];let q=hit;while(q>=0){path.push(q);q=P[q]}
 let w=0,run=0,ok=true;for(const q of path){if(T[q]===3||T[q]===4){run++;if(run>16)ok=false}else run=0}if(!ok){out.push(null);continue}
 for(const q of path)net[q]=1;out.push({k:d.k,p:path.map(q=>[q%N,(q/N)|0])})}
postMessage(out)}`;
function rdKey(){let h=0;const T=OW.T;for(let i=0;i<T.length;i+=97)h=(h*31+T[i])|0;return RD.ver+":"+h+":"+VIL.length+":"+WPT.length}
function rdStart(){if(RD.st||typeof VIL=="undefined"||typeof WPT=="undefined"||!WPT.length||!OW.T)return;RD.st=1;if(typeof TRN!="undefined"&&TRN.roads){rdReady(TRN.roads.map(r=>({k:r.k,p:r.p})));return}
 const key=rdKey();try{const c=JSON.parse(localStorage.getItem("rdCache")||"null");if(c&&c.key===key){rdReady(c.paths);return}}catch(_){}
 const N=OWN,T=OW.T,H=new Float32Array(N*N),B=new Uint8Array(N*N),bl={};for(let t=0;t<40;t++)bl[t]=OWB(t)?1:0;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x;H[i]=o3H(x+.5,y+.5);B[i]=bl[T[i]]||0}
 const c=OWN/2,near=(x,y)=>{x=Math.floor(x);y=Math.floor(y);for(let r=0;r<6;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const q=(y+j)*N+x+i;if(!B[q])return{x:x+i,y:y+j}}return{x,y}};
 const dst=[];VIL.forEach((v,i)=>{const p=near(v.x,v.y+2.5);dst.push({x:p.x,y:p.y,k:"m"})});WPT.forEach(w=>{if(w.i===0)return;const p=near(w.x,w.y);dst.push({x:p.x,y:p.y,k:w.big?"m":"t"})});try{if(typeof vpList=="function")vpList().forEach(v=>{const p=near(v.x,v.y);dst.push({x:p.x,y:p.y,k:"p"})})}catch(_){}
 dst.sort((a,b)=>Math.hypot(a.x-c,a.y-c)-Math.hypot(b.x-c,b.y-c));const s=near(c+.5,c+3.5);
 try{const wk=new Worker(URL.createObjectURL(new Blob([RD_W],{type:"text/javascript"})));wk.onmessage=e=>{wk.terminate();const paths=e.data.filter(Boolean);try{localStorage.setItem("rdCache",JSON.stringify({key,paths}))}catch(_){}rdReady(paths)};
  wk.onerror=e=>{console.error("roads worker",e);RD.st=-1};wk.postMessage({N,T,H,B,src:[s.x,s.y],dst})}catch(e){console.error("roads",e);RD.st=-1}}
function rdChaikin(p,it){let a=p.map(q=>[q[0]+.5,q[1]+.5]);for(let k=0;k<it;k++){const b=[a[0]];for(let i=0;i<a.length-1;i++){const P=a[i],Q=a[i+1];b.push([P[0]*.75+Q[0]*.25,P[1]*.75+Q[1]*.25],[P[0]*.25+Q[0]*.75,P[1]*.25+Q[1]*.75])}b.push(a[a.length-1]);a=b}return a}
function rdReady(paths){RD.paths=paths.map(r=>({k:r.k,raw:r.p,s:rdChaikin(r.p,3)}));RD.st=2;
 // 橋：連續深水段
 const N=OWN,T=OW.T;for(const r of RD.paths){const p=r.raw;let i=0;while(i<p.length){const W=q=>{const t=T[q[1]*N+q[0]];return t===3||t===4};if(W(p[i])){let j=i;while(j+1<p.length&&W(p[j+1]))j++;
   const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,j+1)];RD.br.push({a:[a[0]+.5,a[1]+.5],b:[b[0]+.5,b[1]+.5],tiles:p.slice(i,j+1),k:r.k});i=j+1}else i++}}
 RD.br.forEach((B,bi)=>{const ha=Math.max(o3H(B.a[0],B.a[1]),O3WL+.35),hb=Math.max(o3H(B.b[0],B.b[1]),O3WL+.35);B.ha=ha+.12;B.hb=hb+.12;B.L=Math.hypot(B.b[0]-B.a[0],B.b[1]-B.a[1]);B.arch=Math.min(.9,.12*B.L);
  const ns=Math.ceil(B.L*3);for(let s=0;s<=ns;s++){const u=s/ns,x=B.a[0]+(B.b[0]-B.a[0])*u,y=B.a[1]+(B.b[1]-B.a[1])*u;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const k=(Math.floor(y)+j)*N+Math.floor(x)+i;let L=RD.brT.get(k);if(!L)RD.brT.set(k,L=[]);if(L.indexOf(bi)<0)L.push(bi)}}});
 try{rdMask()}catch(e){console.error("rdMask",e)}if(typeof MAPV!="undefined")MAPV.rd=0}
// 橋面高度（沒在橋上回傳 null）
function rdDeck(x,y){const L=RD.brT.get(Math.floor(y)*OWN+Math.floor(x));if(!L)return null;for(const bi of L){const B=RD.br[bi],dx=B.b[0]-B.a[0],dy=B.b[1]-B.a[1],l2=dx*dx+dy*dy||1;
  const t=((x-B.a[0])*dx+(y-B.a[1])*dy)/l2;if(t<-.02||t>1.02)continue;const px=B.a[0]+dx*t,py=B.a[1]+dy*t;if(Math.hypot(x-px,y-py)>1.25)continue;const u=Math.max(0,Math.min(1,t));return B.ha+(B.hb-B.ha)*u+Math.sin(u*Math.PI)*B.arch}return null}
{const _g=o3G;o3G=function(x,y){if(RD.brT.size){const d=rdDeck(x,y);if(d!=null)return Math.max(d,_g(x,y))}return _g(x,y)}}
{const _f=exFree;exFree=function(t,tx,ty){if(t==3&&RD.brT.size&&RD.brT.has(ty*OWN+tx)){const d=rdDeck(tx+.5,ty+.5);if(d!=null)return true}return _f.apply(this,arguments)}}
if(typeof wxDeep=="function"){const _d=wxDeep;wxDeep=function(x,y){if(RD.brT.size&&rdDeck(x,y)!=null)return false;return _d.apply(this,arguments)}}
// ---------- 道路遮罩貼圖 ----------
function rdMask(){const S=1536,N=OWN,k=S/N,cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d");
 const draw=(sel,col,w)=>{for(const r of RD.paths){if(!sel(r))continue;x.beginPath();r.s.forEach((p,i)=>i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k));
   for(const[wm,al]of[[1.45,.28],[1.15,.55],[.9,1]]){x.strokeStyle=col.replace("A",al);x.lineWidth=w*k*wm;x.lineCap="round";x.lineJoin="round";x.stroke()}}};
 x.fillStyle="#000";x.fillRect(0,0,S,S);x.globalCompositeOperation="lighter";
 draw(r=>r.k==="t",`rgba(0,255,0,A)`,1.35);draw(r=>r.k==="p",`rgba(0,255,0,A)`,.95);draw(r=>r.k==="m",`rgba(255,0,0,A)`,2.1);
 // 城鎮周圍一圈石板廣場感（中心附近）
 const id=x.getImageData(0,0,S,S).data,out=new Uint8Array(S*S*2);for(let i=0,j=0;i<id.length;i+=4,j+=2){out[j]=id[i];out[j+1]=Math.max(0,id[i+1]-id[i]*.6)}RD.md=out;RD.S=S;
 // RGBA 貼圖（LuminanceAlpha 在 WebGL2 的 texStorage 會失敗）
 const t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;RD.tex=t;
 if(RD.U)RD.U.uRoad.value=t}
const RD_FS=`
{vec4 rq=texture2D(uRoad,vWP.xz/uRN);float st=smoothstep(.12,.62,rq.r),dt=smoothstep(.12,.62,max(0.,rq.g-rq.r*.6))*(1.-st);
 if(st+dt>.003&&vWP.y>${(-.2).toFixed(2)}){
  vec2 g=vWP.xz*2.1,ip=floor(g),fp=fract(g);float md=8.,md2=8.;vec2 mc=vec2(0.);
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j));vec2 r=o+.15+.7*fract(sin(vec2(dot(ip+o,vec2(127.1,311.7)),dot(ip+o,vec2(269.5,183.3))))*43758.5453)-fp;float d=dot(r,r);if(d<md){md2=md;md=d;mc=ip+o;}else if(d<md2)md2=d;}
  float edge=smoothstep(.0,.16,sqrt(md2)-sqrt(md)),hh=fract(sin(dot(mc,vec2(12.9898,78.233)))*43758.5453);
  vec3 sc=vec3(.6,.57,.52)*(.78+.3*hh)*(.5+.5*edge);sc=mix(sc,vec3(.36,.42,.3),(1.-edge)*.35*w3n(vWP.xz*1.3));
  float rut=w3n(vWP.xz*vec2(5.,5.)),grv=w3n(vWP.xz*14.);vec3 dc=vec3(.55,.44,.31)*(.82+.22*rut)+vec3(.06)*step(.78,grv);
  diffuseColor.rgb=mix(diffuseColor.rgb,sc,st*.94);diffuseColor.rgb=mix(diffuseColor.rgb,dc,dt*.88);}}
`;
function rdPatch(){if(RD.patched||!W3.tm)return;RD.patched=1;const m=W3.tm,o=m.onBeforeCompile;RD.U={uRoad:{value:RD.tex||new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat)},uRN:{value:OWN}};
 if(!RD.tex)RD.U.uRoad.value.needsUpdate=true;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);sh.uniforms.uRoad=RD.U.uRoad;sh.uniforms.uRN=RD.U.uRN;sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D uRoad;uniform float uRN;").replace("#include <color_fragment>",RD_FS+"#include <color_fragment>")};
 m.customProgramCacheKey=()=>"w3terrRoad";m.needsUpdate=true}
// 草叢：道路上的草縮成 0（頂點著色器讀同一張道路遮罩）
function rdGrass(){if(RD.gp||!RD.U)return;let n=0;W3.sc.traverse(o=>{if(!o.isInstancedMesh||!o.material||o.material.userData.rdG)return;const m=o.material;if(!m.vertexColors||!m.onBeforeCompile||!String(m.onBeforeCompile).includes("uPl"))return;
  m.userData.rdG=1;n++;const ob=m.onBeforeCompile;m.onBeforeCompile=function(sh){ob.call(this,sh);sh.uniforms.uRoad=RD.U.uRoad;sh.uniforms.uRN=RD.U.uRN;
   sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform sampler2D uRoad;uniform float uRN;").replace("#include <project_vertex>","{vec4 rp=instanceMatrix*vec4(0.,0.,0.,1.);vec4 rq=texture2D(uRoad,rp.xz/uRN);transformed*=1.-smoothstep(.25,.55,max(rq.r,rq.g));}\n#include <project_vertex>")};
  m.customProgramCacheKey=()=>"w3grassRoad";m.needsUpdate=true});if(n)RD.gp=1}
// ---------- 3D 橋 ----------
function rdBridges(){if(RD.grp||!RD.br.length||!W3.sc)return;const G=RD.grp=new THREE.Group();G.name="bridges";W3.sc.add(G);
 const wt=typeof evWood=="function"?evWood():null;if(wt)wt.repeat.set(1,1);const wd=new THREE.MeshLambertMaterial({map:wt,color:0xb08a62}),dk=new THREE.MeshLambertMaterial({map:wt,color:0x6e4c30}),st=new THREE.MeshLambertMaterial({color:0x8d8a82});
 const pg=new THREE.BoxGeometry(1,1,1),cnt=RD.br.reduce((s,B)=>s+Math.ceil(B.L/.36)+2,0),post=RD.br.reduce((s,B)=>s+2*(Math.ceil(B.L/1.6)+1),0),pier=RD.br.reduce((s,B)=>s+2*Math.ceil(B.L/3.2),0);
 const PL=new THREE.InstancedMesh(pg,wd,cnt),PO=new THREE.InstancedMesh(pg,dk,post+RD.br.length*4),PI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.16,.2,1,8),st,pier);
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3();let a=0,b=0,c=0;
 const deck=(B,u)=>B.ha+(B.hb-B.ha)*u+Math.sin(u*Math.PI)*B.arch;
 for(const B of RD.br){const dx=(B.b[0]-B.a[0])/B.L,dy=(B.b[1]-B.a[1])/B.L,yaw=Math.atan2(dx,dy),nx=dy,ny=-dx;
  const n=Math.ceil(B.L/.36);for(let i=0;i<=n;i++){const u=i/n,x=B.a[0]+dx*B.L*u,y=B.a[1]+dy*B.L*u,h=deck(B,u),sl=Math.atan2(deck(B,Math.min(1,u+.02))-deck(B,Math.max(0,u-.02)),B.L*.04);
   E.set(-sl,yaw,((i*7)%5-2)*.006,"YXZ");Q.setFromEuler(E);S.set(2.3+((i*13)%3)*.04,.07,.3);P.set(x,h-.035,y);M.compose(P,Q,S);PL.setMatrixAt(a++,M)}
  // 側樑＋扶手（分段）
  const segs=Math.ceil(B.L/1.6);for(let s=0;s<=segs;s++){const u=s/segs;for(const sd of[-1,1]){const x=B.a[0]+dx*B.L*u+nx*1.08*sd,y=B.a[1]+dy*B.L*u+ny*1.08*sd,h=deck(B,u);
    E.set(0,yaw,0);Q.setFromEuler(E);S.set(.1,.72,.1);P.set(x,h+.33,y);M.compose(P,Q,S);PO.setMatrixAt(b++,M)}}
  for(const sd of[-1,1])for(const lvl of[.68,-.07]){const u0=0,u1=1,x0=B.a[0]+nx*1.08*sd,y0=B.a[1]+ny*1.08*sd;// 扶手用一根稍彎的長條近似：取中點與坡度
   const hm=deck(B,.5),hs=(deck(B,1)-deck(B,0));E.set(-Math.atan2(hs,B.L),yaw,0,"YXZ");Q.setFromEuler(E);S.set(lvl>0?.08:.12,lvl>0?.07:.14,B.L+.2);P.set(x0+dx*B.L*.5,(deck(B,0)+deck(B,1))/2+B.arch*.64+lvl,y0+dy*B.L*.5);M.compose(P,Q,S);PO.setMatrixAt(b++,M)}
  const pn=Math.ceil(B.L/3.2);for(let s=0;s<pn;s++){const u=(s+.5)/pn;for(const sd of[-1,1]){const x=B.a[0]+dx*B.L*u+nx*.8*sd,y=B.a[1]+dy*B.L*u+ny*.8*sd,h=deck(B,u),bot=O3WL-1.2;
    S.set(1,h-bot,1);P.set(x,(h+bot)/2-.06,y);M.compose(P,new THREE.Quaternion(),S);PI.setMatrixAt(c++,M)}}}
 PL.count=a;PO.count=b;PI.count=c;for(const m of[PL,PO,PI]){m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;G.add(m)}}
// ---------- 大地圖 ----------
{const _mb=mapBase;mapBase=function(){const cv=_mb.apply(this,arguments);try{if(RD.st===2&&!MAPV.rd&&cv){MAPV.rd=1;const x=cv.getContext("2d"),k=cv.width/OWN;x.save();x.lineCap="round";x.lineJoin="round";
 for(const r of RD.paths){x.beginPath();r.s.forEach((p,i)=>i?x.lineTo(p[0]*k,p[1]*k):x.moveTo(p[0]*k,p[1]*k));x.strokeStyle=r.k==="m"?"rgba(70,52,34,.55)":"rgba(90,70,45,.38)";x.lineWidth=(r.k==="m"?1.9:1.1)*k;x.stroke();
  x.strokeStyle=r.k==="m"?"rgba(236,222,190,.9)":"rgba(220,200,160,.7)";x.lineWidth=(r.k==="m"?1.1:.6)*k;x.stroke()}
 for(const B of RD.br){x.strokeStyle="rgba(120,80,40,.95)";x.lineWidth=1.6*k;x.beginPath();x.moveTo(B.a[0]*k,B.a[1]*k);x.lineTo(B.b[0]*k,B.b[1]*k);x.stroke()}x.restore()}}catch(e){console.error(e)}return cv}}
// ---------- 路上加速 ----------
function rdOnRoad(){if(!RD.md)return 0;const S=RD.S,i=Math.floor(OW.py*S/OWN)*S+Math.floor(OW.px*S/OWN),d=RD.md;return Math.max(d[i*2],d[i*2+1])/255}
{const _u=owUpd;owUpd=function(dt){if(RD.st===2&&!G.ow.m&&OW.moving){const r=rdOnRoad();if(r>.5){const x0=OW.px,y0=OW.py,res=_u.apply(this,arguments),ddx=OW.px-x0,ddy=OW.py-y0;if(Math.hypot(ddx,ddy)<.5&&owFree(OW.px+ddx*.08,OW.py+ddy*.08)){OW.px+=ddx*.08;OW.py+=ddy*.08;G.ow.x=OW.px;G.ow.y=OW.py}return res}}return _u.apply(this,arguments)}}
// ---------- 每幀 ----------
{const _w=w3Frame;w3Frame=function(){try{if(W3.ok&&W3.on){if(!RD.st)rdStart();rdPatch();if(RD.st===2){rdBridges();rdGrass()}}}catch(e){console.error("roads",e)}return _w.apply(this,arguments)}}
