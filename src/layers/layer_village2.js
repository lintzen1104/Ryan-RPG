// ===== v261 野外村落重建（12 村，依地區換風格）=====
// 舊村落：每棟 1–3 格（2×2 m 的小盒子），朝向隨意。改成：中央小廣場（水井／營火）＋4–6 棟 4×4–7×6 m 的房子圍成一圈、門朝廣場，
// 依地區換風格（平原半木構、雪地白屋頂＋煙囪、沙漠平頂土屋、櫻花白牆黑瓦紅柱、火山黑石、沼澤高腳木屋感的深色木牆…）。
// 每村第一棟是圖書館／研究所／神殿（較大），其餘民家，室內沿用 layer_interior2。幾何用 twKit 依材質合併，一村約十個 draw call。
const VG={L:[],col:[],on:1};
const VG_STY={plain:{w:[[.96,.92,.82],[.94,.9,.86],[.98,.95,.88]],r:[[.66,.3,.22],[.4,.32,.26],[.55,.24,.18]],t:[.32,.22,.16],fl:2},
 snow:{w:[[.86,.84,.8],[.8,.76,.7]],r:[[.9,.93,.97]],t:[.26,.2,.16],fl:1,stone:1,snow:1},
 autumn:{w:[[.95,.88,.74],[.9,.84,.72]],r:[[.62,.28,.14],[.7,.42,.16]],t:[.34,.2,.12],fl:2},
 forest:{w:[[.86,.8,.66],[.82,.78,.68]],r:[[.28,.4,.26],[.36,.3,.22]],t:[.28,.2,.14],fl:1},
 swamp:{w:[[.48,.4,.32],[.52,.44,.34]],r:[[.3,.34,.26],[.36,.3,.2]],t:[.22,.16,.12],fl:1,wood:1},
 sakura:{w:[[.97,.96,.94]],r:[[.44,.46,.52],[.4,.42,.5]],t:[.55,.16,.14],fl:1},
 volc:{w:[[.42,.38,.36]],r:[[.36,.3,.3],[.5,.2,.14]],t:[.2,.16,.14],fl:1,stone:1},
 desert:{w:[[.9,.76,.56],[.86,.7,.5],[.94,.82,.62]],r:[[.8,.66,.46]],t:[.4,.28,.18],fl:1,flat:1},
 crystal:{w:[[.86,.84,.9],[.8,.78,.86]],r:[[.4,.32,.56],[.32,.3,.48]],t:[.26,.2,.26],fl:2},
 east:{w:[[.94,.92,.86]],r:[[.3,.38,.5],[.26,.4,.36]],t:[.3,.22,.16],fl:2}};
function vgSty(v){let k="plain";try{const R=WPR.find(r=>r[0]&&Math.hypot(r[2]-v.x,r[3]-v.y)<r[4]*1.2);k=R?R[5]:"plain";const b=WP.bio[(v.y|0)*OWN+(v.x|0)];if(b==3)k="snow";else if(b==2)k="desert";else if(b==6)k="sakura";else if(b==1)k="autumn";else if(b==4)k="volc";else if(b==5)k="swamp";else if(b==7)k="crystal"}catch(e){}if(v.n=="蒼松村")k="east";return VG_STY[k]?k:"plain"}
// ---------- 1) 配置（重新宣告 vilPlace：後宣告者覆蓋）----------
function vilPlace(){if(VIL.length||typeof OW=="undefined"||!OW||!OW.T)return;const N=OWN,T=OW.T,g=(x,y)=>T[y*N+x],BUILD={0:1,1:1,5:1,6:1,8:1,9:1,17:1,10:1};
 const clear=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const t=g(x+i,y+j);if(!(t in BUILD)&&t!=2)return false}return true};
 const VN=["風車村","晨霧村","石橋村","楓林村","湖畔村","星落村","鈴蘭村","古井村","蒼松村","銀穗村","霞谷村","燈籠村"];
 const src=typeof WPVIL!="undefined"?WPVIL:[];
 src.forEach(([bx,by],vi)=>{const p=(typeof wpNear=="function"?wpNear(bx,by,(x,y)=>clear(x,y,4),40):null)||(clear(bx,by,3)?[bx,by]:null);if(!p)return;const[sx,sy]=p;
  // 村落範圍清成草地（森林、岩地、山格改掉）
  for(let j=-15;j<=15;j++)for(let i=-15;i<=15;i++){if(i*i+j*j>225)continue;const k=(sy+j)*N+sx+i,t=T[k];if(t==2||t==6||t==7)T[k]=t==7?6:0}
  const v={x:sx+.5,y:sy+.5,n:VN[vi],h:[],hs:[],vi};const sizes=[[7,6],[6,5],[5,4],[6,5],[5,5],[5,4]];const rot=owh(sx,sy,94)*6.283;
  const ok2=(x0,y0,w,d)=>{for(let j=-1;j<=d;j++)for(let i=-1;i<=w;i++){const t=g(x0+i,y0+j);if(!(t in BUILD))return false}return true};
  for(let s=0;s<9&&v.h.length<6;s++){const a=rot+s/6*6.283*(s<6?1:.5)+(s>=6?.5:0),rho=s==0?10:9.2+(s%2)*.8,cx=sx+.5+Math.cos(a)*rho,cy=sy+.5+Math.sin(a)*rho,dx=sx+.5-cx,dy=sy+.5-cy;
   const side=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);const[fw,fd]=sizes[v.h.length];const w=side%2?fd:fw,d=side%2?fw:fd,x0=Math.round(cx-w/2),y0=Math.round(cy-d/2);
   if(!ok2(x0,y0,w,d))continue;for(let j=0;j<d;j++)for(let i=0;i<w;i++)T[(y0+j)*N+x0+i]=19;v.h.push([x0,y0,w,d]);v.hs.push(side)}
  if(v.h.length<2){for(const[x0,y0,w,d]of v.h)for(let j=0;j<d;j++)for(let i=0;i<w;i++)T[(y0+j)*N+x0+i]=0;return}
  // 村內行道樹（森林格）
  for(let k=0;k<7;k++){const a=rot+.5+k*.9,r=13+owh(sx,sy,200+k)*2,x=Math.round(sx+Math.cos(a)*r),y=Math.round(sy+Math.sin(a)*r);if(g(x,y)===0||g(x,y)===1)T[y*N+x]=2}
  VIL.push(v)})}
// 村落整平：半徑加大（房子現在離中心 12 m 左右）
function wpVilFlat(){if(typeof VIL=="undefined"||!O3.hv)return;const V=O3.V,hv=O3.hv;WP.vf=[];
 for(const v of VIL){const a=[];for(let b=-5;b<=5;b++)for(let c=-5;c<=5;c++){const X=Math.round(v.x)+c,Y=Math.round(v.y)+b,k=Y*V+X;if(c*c+b*b>25||O3.wat[k])continue;a.push(hv[k])}if(!a.length)continue;a.sort((p,q)=>p-q);const ht=Math.max(1.4,a[a.length>>1]);v.gh=ht;
  const r0=15,r1=26;for(let Y=Math.round(v.y-r1);Y<=Math.round(v.y+r1);Y++)for(let X=Math.round(v.x-r1);X<=Math.round(v.x+r1);X++){if(X<1||Y<1||X>=V-1||Y>=V-1)continue;const k=Y*V+X;if(O3.wat[k])continue;const d=Math.sqrt((X-v.x)**2+(Y-v.y)**2);if(d>=r1)continue;const w=1-trS(r0,r1,d);hv[k]=hv[k]*(1-w)+ht*w}WP.vf.push(Math.round(ht))}}
// 門口位置（給室內入口用）
function vgDoor(v,hi){const[x0,y0,w,d]=v.h[hi],s=v.hs?v.hs[hi]:2;return s==0?[x0+w/2,y0-.55]:s==1?[x0+w+.55,y0+d/2]:s==3?[x0-.55,y0+d/2]:[x0+w/2,y0+d+.55]}
function inrVilDoors(){if(INR.vd||typeof VIL=="undefined"||!VIL.length)return INR.vd||[];const L=[],K=["lib","lab","temple"],KN={lib:"圖書館",lab:"研究所",temple:"神殿"},KS={lib:"LIBRARY",lab:"LABORATORY",temple:"TEMPLE"};
 VIL.forEach((v,vi)=>v.h.forEach((h,hi)=>{const k=hi==0?K[vi%3]:"house",[x,y]=vgDoor(v,hi);L.push({x,y,k,id:vi*10+hi,seed:vi*131+hi*17+7,title:k=="house"?v.n+"的民家":v.n+KN[k],sub:k=="house"?"HOUSE":KS[k],nm:v.n+"的居民"})}));INR.vd=L;return L}
function vgIn(x,y){for(const v of VIL)if(Math.abs(x-v.x)<17&&Math.abs(y-v.y)<17)return v;return null}
// ---------- 2) 3D：舊的村落小盒子不建，改用 twHouse ----------
{const _p=pbBlock;pbBlock=function(x,y){if(VG.skip&&vgIn(x,y))return null;return _p.apply(this,arguments)}}
{const _b=bld3Build;bld3Build=function(){const first=!W3.bld;VG.skip=1;try{_b.apply(this,arguments)}finally{VG.skip=0}if(first&&W3.bld)try{vgBuildAll()}catch(e){console.error("village2",e);VG.err=String(e)}}}
function vgBuildAll(){for(const v of VIL){try{const g=vgBuild(v);if(g){W3.sc.add(g);VG.L.push({v,g})}}catch(e){console.error("vg",v.n,e)}}VG.ok=1}
function vgBuild(v){const sk=vgSty(v),ST=VG_STY[sk],R=twRnd(v.vi*977+13),gy=v.gh!=null?v.gh:o3G(v.x,v.y);v.sty=sk;const col=[];
 const lights=[],lamps=[],sig0=TW.sig,mySig=[];TW.sig=mySig;const kit=twKit(()=>{TW.rnd=R;TW.CUR=TW.CUR||[[.85,.8,.7],[.75,.35,.3],[.4,.55,.7]].map(twLin);TW.lights=lights;TW.smoke=TW.smoke||[];TW.FLC=TW.FLC||[[.95,.3,.35],[1,.8,.2],[.95,.95,.98],[.7,.45,.95],[1,.55,.25]].map(twLin);
  v.h.forEach((h,hi)=>{const[x0,y0,w,d]=h,ds=v.hs?v.hs[hi]:2,rot=ds==2?0:ds==0?Math.PI:ds==1?Math.PI/2:-Math.PI/2,W=ds%2?d:w,D=ds%2?w:d,cx=x0+w/2,cz=y0+d/2;let g0=1e9;for(let j=0;j<=d;j++)for(let i=0;i<=w;i++)g0=Math.min(g0,o3G(x0+i,y0+j));
   TW.Bm=twM(cx,g0,cz,0,rot,0);TW.ay=.45;const sp=hi==0,kind=sp?["lib","lab","temple"][v.vi%3]:"h";
   const wall=twLin(ST.w[(hi+v.vi)%ST.w.length]),roof=twLin(ST.r[(hi*3+v.vi)%ST.r.length]),timb=twLin(ST.t);
   const o={W,D,fl:sp?2:(R()<.5&&ST.fl>1?2:1),wall,roof,timb,trim:twLin([.92,.9,.86]),kind:sp&&kind=="temple"?"gym":"h",fg:R()<.5,shut:R()<.6?twLin(TW_SHUT[(hi+v.vi)%TW_SHUT.length]):null,chim:!ST.flat&&(ST.snow||R()<.6),stoneW:ST.stone||sp&&kind=="lib",H1:sp?3.4:3,H2:2.6,pitch:ST.snow?.78:.66};
   let top;if(ST.flat)top=vgFlat(o);else{const res=twHouse(o);top=res.top;if(ST.snow)vgSnowRoof(o)}
   col.push([x0-.15,y0-.15,x0+w+.15,y0+d+.15,g0+top]);
   if(sp){const nm={lib:"圖書館",lab:"研究所",temple:"神殿"}[kind];TW.sig.push({t:nm,bg:kind=="temple"?"#5a2a20":kind=="lab"?"#2a4a5a":"#3a3020",fg:"#f4e6c0",w:1.8,h:.48,M:twM(0,.45+o.H1-.3,D/2+.16),B:TW.Bm.clone()})}});
  // 中央：水井（沙漠／雪地改營火盆）
  TW.Bm=new THREE.Matrix4();TW.ay=gy;const c=new THREE.Vector3(v.x,o3G(v.x,v.y),v.y),B=twM(c.x,c.y,c.z);
  if(sk=="snow"||sk=="volc"){twAdd("stone",twGeo("oct",()=>new THREE.CylinderGeometry(2.55,2.7,.62,8)),B.clone().multiply(twM(0,.1,0,0,0,0,.45,.6,.45)),[.7,.68,.64]);for(let i=0;i<6;i++)twBox("wood",.14,.14,1.2,Math.cos(i)*.3,.5,Math.sin(i)*.3,twWd([.4,.28,.18]),B,.9,i,0);lamps.push(c.clone().add(new THREE.Vector3(0,.9,0)));VG.col.push([c.x,c.z,1.3])}
  else{twAdd("stone",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),B.clone().multiply(twM(0,.4,0,0,0,0,2.2,.8,2.2)),[.78,.76,.72]);twAdd("flat",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),B.clone().multiply(twM(0,.79,0,0,0,0,1.8,.02,1.8)),[.04,.07,.1]);
   for(const s of[-1,1])twBox("wood",.14,2.1,.14,s*1.05,1.05,0,twWd([.45,.3,.2]),B);twBox("wood",2.4,.12,.12,0,2.0,0,twWd([.45,.3,.2]),B);for(const s of[-1,1])twBox("roof",1.5,.08,1.6,0,2.35,s*.36,roof0(sk),B,s*.62,0,0);
   twAdd("wood",twGeo("cyl10",()=>new THREE.CylinderGeometry(.32,.28,.85,10)),B.clone().multiply(twM(.3,1.4,0,0,0,0,.5,.45,.5)),twWd([.55,.4,.26]));VG.col.push([c.x,c.z,1.35])}
  // 路燈、長椅、木桶木箱、花台
  for(let i=0;i<4;i++){const a=i*1.571+.785+R()*.3,r=5.2,x=v.x+Math.cos(a)*r,z=v.y+Math.sin(a)*r,y=o3G(x,z),M=twM(x,y,z),mt=[.14,.15,.17];if(vgBlocked(x,z))continue;
   twBox("metal",.3,.3,.3,0,.15,0,mt,M);twAdd("metal",twGeo("lp",()=>new THREE.CylinderGeometry(.05,.08,1,8)),M.clone().multiply(twM(0,1.6,0,0,0,0,1,2.8,1)),mt);twBox("lamp",.24,.38,.24,0,3.15,0,null,M);twAdd("metal",twGeo("cap",()=>new THREE.ConeGeometry(.3,.3,4)),M.clone().multiply(twM(0,3.48,0,0,Math.PI/4,0,.85,.85,.85)),mt);
   lamps.push(new THREE.Vector3(x,y+3.15,z));VG.col.push([x,z,.3])}
  for(let i=0;i<2;i++){const a=i*3.14+R()*.6+.3,r=3.4,x=v.x+Math.cos(a)*r,z=v.y+Math.sin(a)*r,y=o3G(x,z),M=twM(x,y,z,0,-a-Math.PI/2,0),wd=twWd([.6,.42,.26]);if(vgBlocked(x,z))continue;for(let k=0;k<3;k++)twBox("wood",1.5,.06,.14,0,.47,-.17+k*.17,wd,M);twBox("wood",1.5,.1,.05,0,.75,-.3,wd,M,-.2,0,0);for(const s of[-.6,.6])twBox("wood",.08,.46,.46,s,.23,0,wd,M);VG.col.push([x,z,.75])}
  v.h.forEach((h,hi)=>{const[x0,y0,w,d]=h;for(let k=0;k<2;k++){const x=x0+(R()<.5?-.6:w+.6),z=y0+R()*d,y=o3G(x,z);if(vgBlocked(x,z))continue;if(R()<.5){twAdd("wood",twGeo("cyl10",()=>new THREE.CylinderGeometry(.32,.28,.85,10)),twM(x,y+.42,z),twWd([.6,.42,.26]));twAdd("metal",twGeo("tor",()=>new THREE.TorusGeometry(.31,.025,4,12)),twM(x,y+.62,z,Math.PI/2,0,0),[.2,.2,.22])}else twBox("wood",.6,.6,.6,x,y+.3,z,twWd([.7,.55,.36]),null,0,R(),0);VG.col.push([x,z,.5])}});
 });
 TW.sig=sig0;
 // 招牌
 for(const s of mySig){const m=new THREE.Mesh(twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),new THREE.MeshLambertMaterial({map:twTxt(s.t,512,Math.round(512*s.h/s.w),s.bg,s.fg)}));m.scale.set(s.w,s.h,1);m.applyMatrix4(s.B.clone().multiply(s.M));kit.add(m)}
 TW.box.push(...col.filter(Boolean));
 // 夜燈光暈
 const all=[...lights,...lamps];if(all.length){const cv=document.createElement("canvas");cv.width=cv.height=64;const x=cv.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,31);gr.addColorStop(0,"rgba(255,230,170,1)");gr.addColorStop(.35,"rgba(255,200,120,.45)");gr.addColorStop(1,"rgba(255,180,90,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);
  VG.glowM=VG.glowM||new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});for(const p of all){const s=new THREE.Sprite(VG.glowM);s.position.copy(p);s.scale.set(1.5,1.5,1);kit.add(s)}}
 return kit}
function roof0(sk){return twLin((VG_STY[sk]||VG_STY.plain).r[0])}
function vgBlocked(x,z){try{const t=owT(Math.floor(x),Math.floor(z));return OWB(t)}catch(e){return false}}
// 雪屋頂：屋瓦上加一層白色積雪板（略小於屋頂）
function vgSnowRoof(o){}
// 沙漠平頂土屋：方盒＋女兒牆＋木樑頭＋小窗＋布遮陽
function vgFlat(o){const W=o.W,D=o.D,H=o.fl>1?5.4:3.4,F=new THREE.Matrix4(),R=TW.rnd;TW.ay=0;twBox("stone",W+.2,1.2,D+.2,0,-.4,0,[.72,.62,.48],F,0,0,0,0);twBox("plaster",W,H,D,0,.2+H/2,0,o.wall,F,0,0,0,1);
 twBox("plaster",W+.16,.5,D+.16,0,.2+H+.1,0,o.wall.map(v=>v*.93),F);twBox("plaster",W-.5,.2,D-.5,0,.2+H+.25,0,o.wall.map(v=>v*.8),F);
 for(let i=0;i<Math.round(W*1.2);i++)twBox("wood",.14,.14,.5,-W/2+.4+i*(W-.8)/Math.max(1,Math.round(W*1.2)-1),.2+H-.35,D/2+.18,o.timb,F);
 for(const fc of twFaces(W,D)){const n=Math.max(1,Math.floor((fc.L-.6)/2)),sp=fc.L/n;for(let i=0;i<n;i++){const x=-fc.L/2+(i+.5)*sp;if(fc.f=="f"&&Math.abs(x)<1)continue;const M=fc.M.clone().multiply(twM(0,0,.02));twBox("flat",.6,.7,.04,x,.2+H*.6,0,[.08,.06,.05],M);twBox("wood",.74,.07,.12,x,.2+H*.6+.38,.04,o.timb,M);twBox("wood",.74,.07,.14,x,.2+H*.6-.38,.05,o.timb,M)}}
 const fM=twFaces(W,D)[0].M.clone().multiply(twM(0,0,.03));twBox("wood",1.1,2.1,.08,0,.2+1.05,-.02,[.42,.28,.16],fM);twBox("wood",1.4,.14,.2,0,.2+2.2,.04,o.timb,fM);
 twAdd("fabric3",twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),fM.clone().multiply(twM(0,.2+2.6,.6,-Math.PI/2+.35,0,0,2.2,1.3,1)),[1,1,1]);for(const s of[-1,1])twBox("wood",.07,2.4,.07,s*1.05,.2+1.25,1.2,o.timb,fM);
 if(o.fl>1){twBox("plaster",W*.55,2,D*.55,-W*.18,.2+H+1,-D*.15,o.wall,F,0,0,0,1);}
 return H+.6}
// 雪：白屋頂色已在樣式表（屋頂用接近白的雪色），不另外加板
// ---------- 3) 每幀：可見度、夜燈、碰撞、鏡頭 ----------
{const _w=w3Frame;w3Frame=function(tm){try{if(VG.ok&&window.W3&&W3.on&&S=="world"){for(const q of VG.L){const d=Math.hypot(OW.px-q.v.x,OW.py-q.v.y);q.g.visible=d<190}const n=W3.U.uNight.value;if(VG.glowM)VG.glowM.opacity=Math.min(1,n*1.4);
   if(TW.mats){TW.mats.glass.emissive.setRGB(n*.95,n*.62,n*.28);TW.mats.lamp.emissive.setRGB(.15+n*1.1,.1+n*.85,.05+n*.45)}}}catch(e){if(!VG.ferr){VG.ferr=String(e);console.error("vg frame",e)}}return _w.apply(this,arguments)}}
{const _u=owUpd;owUpd=function(){const r=_u.apply(this,arguments);try{if(VG.ok&&S=="world"&&!G.ow.m&&vgIn(OW.px,OW.py))for(const q of VG.col){const dx=OW.px-q[0],dy=OW.py-q[1];if(Math.abs(dx)>3||Math.abs(dy)>3)continue;const d=Math.hypot(dx,dy),R=q[2]+.28;if(d<R&&d>1e-4){OW.px=q[0]+dx/d*R;OW.py=q[1]+dy/d*R}}}catch(e){}return r}}
// 鏡頭：城鎮的房子擋鏡頭邏輯原本只在城鎮內；村落附近也要
{const _c=o3Cam;o3Cam=function(){_c.apply(this,arguments);try{if(!VG.ok||typeof SXR!="undefined"&&SXR.on||!vgIn(OW.px,OW.py)||twIn(OW.px,OW.py))return;const c=O3.cam,px=OW.px,pz=OW.py,py=o3G(px,pz)+1.2,dx=c.x-px,dy=c.y-py,dz=c.z-pz;let tm=1;
  for(const b of TW.box){if(Math.abs(b[0]-px)>30||Math.abs(b[1]-pz)>30)continue;let t0=0,t1=1,ok=1;for(const[o,d,lo,hi]of[[px,dx,b[0],b[2]],[pz,dz,b[1],b[3]],[py,dy,-1e9,b[4]]]){if(Math.abs(d)<1e-6){if(o<lo||o>hi){ok=0;break}continue}let a=(lo-o)/d,bb=(hi-o)/d;if(a>bb){const q=a;a=bb;bb=q}t0=Math.max(t0,a);t1=Math.min(t1,bb);if(t0>t1){ok=0;break}}if(ok&&t0<tm)tm=t0}
  if(tm<1){const L=Math.hypot(dx,dy,dz)||1,k=Math.max(1.3/L,tm-.06);VG.ck=VG.ck==null?k:Math.min(VG.ck+.05,k)}else VG.ck=VG.ck==null?1:Math.min(1,VG.ck+.05);if(VG.ck<.999){c.x=px+dx*VG.ck;c.y=py+dy*VG.ck;c.z=pz+dz*VG.ck}}catch(e){}}}
// ---------- 村內不長樹：裝飾樹（山林遮罩／樹格）實例落在村落半徑內就剔除（只動實例，不改地形資料） ----------
function vgFilt(px,py){try{if(typeof VIL=="undefined"||!VIL.length||!W3.PM)return;const near=VIL.filter(v=>Math.hypot(v.x-px,v.y-py)<(W3Q.pr||60)+16);if(!near.length)return;const M=new THREE.Matrix4(),P=new THREE.Vector3();
 for(const n in W3.PM){if(!/tree|pine|autumn|sakura|swamp|snow|cactus|bush|stump|log|pillar|rock/.test(n))continue;const m=W3.PM[n].m;if(!m||!m.count)continue;let w=0;const R=/tree|pine|autumn|sakura|swamp|snow|cactus/.test(n)?13.5:11;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);P.setFromMatrixPosition(M);let out=1;for(const v of near){if(Math.hypot(P.x-v.x,P.z-v.y)<R){out=0;break}}if(out){if(w!==i)m.setMatrixAt(w,M);w++}}
  if(w!==m.count){m.count=w;m.instanceMatrix.needsUpdate=true}}}catch(e){if(!VG.perr){VG.perr=String(e);console.error("vg props",e)}}}
if(typeof flSync=="function"){const _s=flSync;flSync=function(){vgFilt(OW.px,OW.py);return _s.apply(this,arguments)}}
{const _p=w3Props;w3Props=function(px,py){const k0=W3.lastP;const r=_p.apply(this,arguments);if(W3.lastP!==k0)vgFilt(px,py);return r}}
