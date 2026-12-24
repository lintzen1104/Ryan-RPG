// ===== v183 原神式傳送錨點（系統內定、走到解鎖）＋主角／坐騎／夥伴／建築全部搬進 3D（遮擋正確）=====
// 傳送錨點 WPT：起始城鎮、每座古代遺跡、極巨大冒險洞窟、3D 競技場等大型模式入口旁一定有一個，其餘依地圖每 ~70 格補一個（陸地、可走）。
//   走到 3 格內解鎖（G.ow.wpu[i]=1）；大地圖（M）上顯示全部錨點，已解鎖才能傳送。觀景點不再是傳送點。
//   3D：石座＋懸浮倒錐晶體＋旋轉光環，未解鎖灰暗、解鎖後發藍光（遠處看得到光點）。
// 主角立繪改成 3D 場景裡的圓柱立牌（會被樹、建築、寶可夢正確遮擋，也會投影子）；騎乘時坐騎與跟隨夥伴也是 3D 模型（atPose，與競技場同一套動作）。
// 起始城鎮建築改成 3D 房屋（Blender 程序化材質 wtex/*.webp：石基、灰泥牆、屋瓦、木框），2D 只留名稱牌。
// ---------- 傳送錨點 ----------
let WPT=null;
function wpFind(){if(WPT)return WPT;if(!O3.hv)return[];const N=OWN,L=[],ok=(x,y)=>{const t=owT(x,y);return x>3&&y>3&&x<N-4&&y<N-4&&!OWB(t)&&t!=3&&t!=4&&!(t>=11&&t<=19)&&o3G(x+.5,y+.5)>O3WL+.2};
 const near=(x,y,r)=>{for(let d=0;d<=r;d++)for(let a=0;a<16;a++){const q=a/16*6.283,X=Math.round(x+Math.cos(q)*d),Y=Math.round(y+Math.sin(q)*d);if(ok(X,Y))return[X+.5,Y+.5]}return null};
 const add=(x,y,n,ic,big)=>{const p=near(x,y,8);if(p&&!L.some(w=>Math.hypot(w.x-p[0],w.y-p[1])<6))L.push({x:p[0],y:p[1],n,ic:ic||"⟡",big:!!big,i:L.length})};
 const C=N/2;add(C+13,C+4.5,"起始城鎮","🏠",1);// v288：移出噴水池廣場（原本在劇情站位正中間）
 try{if(typeof ruSpots=="function")ruSpots();for(const r of RU)if(r.x){const dx=C-r.x,dy=C-r.y,l=Math.hypot(dx,dy)||1;add(r.x+dx/l*5,r.y+dy/l*5,r.n+"・入口",r.ic||"🏛️",1)}}catch(e){}
 try{for(const l of (O3.lm||[])){const dx=C-l.x,dy=C-l.y,d=Math.hypot(dx,dy)||1;add(l.x+dx/d*5,l.y+dy/d*5,(l.n||(l.id=="da"?"極巨大冒險洞窟":l.id=="arena"?"3D 競技場":l.id))+"・入口",l.ic||"📍",1)}}catch(e){}
 const BN=["翠原","秋林","沙原","雪境","焰地","沼澤","櫻谷","晶洞"];let k=1;
 for(let y=30;y<N-30;y+=35)for(let x=30;x<N-30;x+=35){if(!ok(x,y)||L.some(w=>Math.hypot(w.x-x,w.y-y)<62))continue;let land=0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const t=owT(x+i,y+j);if(t!=3&&t!=4)land++}if(land<60)continue;
  const b=window.o3BioId?o3BioId(x,y):0;add(x,y,(BN[b]||"荒野")+"・錨點 "+(k++),"⟡")}
 WPT=L;return L}
function wpOn(i){try{return!!(G.ow.wpu&&G.ow.wpu[i])}catch(e){return false}}
{const _p=o3Pre;o3Pre=function(dt){const r=_p.apply(this,arguments);try{if(S=="world"){const L=wpFind();for(const w of L){if(wpOn(w.i))continue;if(Math.hypot(OW.px-w.x,OW.py-w.y)<3){G.ow.wpu=G.ow.wpu||{};G.ow.wpu[w.i]=1;try{save()}catch(e){}
  try{o3Toast("⟡ 解鎖傳送錨點「"+w.n+"」（"+Object.keys(G.ow.wpu).length+"/"+L.length+"）")}catch(e){}try{const E=exE();if(E){vxS(E,{p:"pillar",c:"#7ae0ff",g:[w.x,w.y,0],sz:5,L:1.2,b:1,loop:1,gr:[.3,1.2]});vxRays(E,[w.x,w.y,1.6],{n:14,c:"#bff",r1:3});vxS(E,{p:"shock",c:"#9ef",g:[w.x,w.y,0],sz:5,L:.7,gnd:1})}}catch(e){}}}}}catch(e){}return r}}
// 大地圖：加入錨點、觀景點不能傳送
{const _m=mapPOI;mapPOI=function(){const P=_m.apply(this,arguments).map(p=>p.k=="vp"?Object.assign(p,{tp:false}):p);for(const w of wpFind()){const on=wpOn(w.i);P.push({x:w.x,y:w.y,ic:on?(w.big?w.ic:"⟡"):"⟡",n:w.n+(on?"":"（未解鎖）"),c:on?"#6ae0ff":"#667",tp:on,k:"wp"})}return P}}
// 2D 模式的錨點圖示
{const _f=o3Fx;o3Fx=function(c,dt,t,night){const r=_f.apply(this,arguments);try{if(window.W3&&W3.on)return r;const o={};for(const w of wpFind()){if(Math.hypot(w.x-OW.px,w.y-OW.py)>O3R)continue;o3P(w.x,o3G(w.x,w.y)+1.6,w.y,o);if(o.z<=0)continue;c.font=Math.max(12,.9*o.k)+"px serif";c.textAlign="center";c.fillStyle=wpOn(w.i)?"#7ef":"#889";c.fillText("⟡",o.x,o.y)}}catch(e){}return r}}
// ---------- 3D 物件 ----------
const W3O={tl:null,tx:{},hero:null,HT:{}};
function w3Tex(n,rep){const k=n+(rep||"");let t=W3O.tx[k];if(t)return t;W3O.tl=W3O.tl||new THREE.TextureLoader();t=W3O.tx[k]=W3O.tl.load(location.pathname.replace(/[^/]*$/,"")+"wtex/"+n+".webp");t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep,rep);return t}
function wp3Build(){if(W3.wpG)return;const g=new THREE.Group();W3.sc.add(g);W3.wpG=g;W3.wpM=[];const stone=new THREE.MeshLambertMaterial({map:w3Tex("stone")}),gold=new THREE.MeshLambertMaterial({color:0xc8a050,emissive:0x2a1a04});
 for(const w of wpFind()){const m=new THREE.Group();m.position.set(w.x,o3G(w.x,w.y),w.y);const b=new THREE.Mesh(new THREE.CylinderGeometry(.9,1.1,.3,8),stone);b.position.y=.15;b.castShadow=b.receiveShadow=true;m.add(b);
  const p=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,1.2,6),gold);p.position.y=.9;p.castShadow=true;m.add(p);
  const cm=new THREE.MeshBasicMaterial({color:0x8a9aa8,transparent:true,opacity:.95}),c=new THREE.Mesh(new THREE.OctahedronGeometry(.42,0),cm);c.scale.set(1,1.7,1);c.position.y=2.3;m.add(c);
  const rm=new THREE.MeshBasicMaterial({color:0x8ae8ff,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),ring=new THREE.Mesh(new THREE.TorusGeometry(.75,.035,6,32),rm);ring.position.y=2.3;m.add(ring);
  const bm=new THREE.MeshBasicMaterial({color:0x6ad8ff,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}),beam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.25,40,8,1,true),bm);beam.position.y=22;m.add(beam);
  g.add(m);W3.wpM.push({w,m,c,cm,ring,rm,bm})}}
// 主角 3D 立牌
function hero3(){if(W3O.hero)return W3O.hero;const g=new THREE.PlaneGeometry(1,1).translate(0,.5,0),m=new THREE.MeshBasicMaterial({transparent:true,alphaTest:.35,side:THREE.DoubleSide}),me=new THREE.Mesh(g,m);
 me.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,alphaTest:.35});me.castShadow=true;me.renderOrder=3;W3.sc.add(me);W3O.hero=me;return me}
function heroTex(im){const k=im.src;let t=W3O.HT[k];if(!t){t=W3O.HT[k]=new THREE.Texture(im);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true}return t}
function heroSel(){try{const h=G.ow.hr;return h!=null&&h>=0&&(G.ow.hrs||[]).includes(h)}catch(e){return false}}
// 坐騎／夥伴 3D：同 wdActor 的做法（另外的 key）
const W3A={};
function w3Act(key,id,shiny,h){let A=W3A[key];if(A&&A.id==id&&A.s==!!shiny)return A;if(A){A.root.parent&&A.root.parent.remove(A.root)}if(typeof d3HasM=="function"&&!d3HasM(id)){W3A[key]=null;return null}
 A=W3A[key]={id,s:!!shiny,h,root:new THREE.Group(),mats:[],yaw:0,fl:0,o:{},ok:0};W3.sc.add(A.root);
 d3Model(id,!!shiny).then(g=>{if(W3A[key]!==A)return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x=>{const c=x.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);A.H=d3Fit(A,q,g.animations,h);A.ok=1}).catch(()=>{A.bad=1});return A}
function w3Hide(k){const A=W3A[k];if(A)A.root.visible=false}
function w3ObjStep(tm){const t=tm/1000,dt=Math.min(.05,t-(W3O.lt||t));W3O.lt=t;const px=OW.px,py=OW.py,gy=o3G(px,py),cam=W3.cam;
 // 錨點
 wp3Build();for(const q of W3.wpM){const on=wpOn(q.w.i),d=Math.hypot(q.w.x-px,q.w.y-py);q.m.visible=d<W3Q.dr*1.5;if(!q.m.visible)continue;q.c.rotation.y=t*.8;q.c.position.y=2.3+Math.sin(t*1.5+q.w.i)*.12;q.cm.color.set(on?0x9af0ff:0x7a8494);q.rm.opacity=on?.7:.15;q.ring.rotation.set(Math.PI/2+Math.sin(t)*.3,0,t*1.2);q.bm.opacity=on?.18+.06*Math.sin(t*2+q.w.i):0}
 // 坐騎
 const rd=G.ow.m||0,hs=heroSel();let ridH=0;
 if(rd&&hs){const mt=MT.find(x=>x[0]==G.ow.ma);if(mt){const A=w3Act("mount",mt[0],0,rd==2?2:1.7);if(A&&A.ok){A.root.visible=true;const lift=rd==2?1.5+(O3.alt||0)+Math.sin(t*3)*.12:0;try{atPose(A,px,gy+lift,py,px+(O3.fx||0)*3,py+(O3.fy||1)*3,dt,t,{})}catch(e){}ridH=lift+(A.H||A.h)*.62;W3O.mountOk=1}else W3O.mountOk=0}}else{w3Hide("mount");W3O.mountOk=0}
 // 夥伴
 if(O3.out&&!rd&&typeof o3CM=="function"){const m=o3CM(),p=O3.cp;if(m&&p){const A=w3Act("comp",m.id,m.s,(typeof o3Dm=="function"&&o3Dm(m))?2.2:1.05);if(A&&A.ok){A.root.visible=true;try{atPose(A,p.x,o3G(p.x,p.y),p.y,p.x+(p.vx||0)+(p.fl?-1:1)*.01,p.y+(p.vy||0)+.01,dt,t,{})}catch(e){}W3O.compOk=1}else W3O.compOk=0}}else{w3Hide("comp");W3O.compOk=0}
 // 主角立牌
 const me=hero3();W3O.heroOk=0;me.visible=false;if(!hs||rd&&!W3O.mountOk)return;const i=G.ow.hr,cx=cam.position.x-px,cz=cam.position.z-py;
 let fx=O3.fx||0,fy=O3.fy||1;const fl=Math.hypot(cx,cz)||1,a=-(fx*cx+fy*cz)/fl,s=fx*(cz/fl)-fy*(cx/fl);let v=HV.v;if(a>.5||(v=="b"&&a>.3))v="b";else if(a<-.5||(v=="f"&&a<-.3))v="f";else v="s";if(window.EX&&EX.gl)v="b";HV.v=v;HV.fl=s>0?1:0;
 const sw=heroSw(i),im=heroImg(i,(sw?"w":"")+v)||(sw&&v=="b"?heroImg(i,"ws"):null)||heroImg(i,(sw?"w":"")+"f")||heroImg(i,"f");if(!im)return;
 const tex=heroTex(im);if(me.material.map!==tex){me.material.map=tex;me.material.needsUpdate=true;me.customDepthMaterial.map=tex;me.customDepthMaterial.needsUpdate=true}
 const mv=OW.moving&&!rd,run=mv?(typeof CAM!="undefined"&&CAM.run?1.35:1):0,ph=OW.an/1000*(run>1?13:10),H=(W3O.q?1.35:1.75)*(rd?.9:1),W=H*im.naturalWidth/im.naturalHeight;
 const bob=mv?Math.abs(Math.sin(ph))*.045*H:0,sq=mv?1+Math.sin(ph*2)*.025:1+Math.sin(t*2.1)*.012;let lean=mv?(v=="s"?.1*(HV.fl?1:-1):0)*run+(v!="s"?Math.sin(ph)*.03:0):0;
 const k=(performance.now()-(typeof TH!="undefined"?TH.t:0))/450;if(k>=0&&k<=1)lean+=(k<.35?-k/.35*.22:-.22+(k-.35)/.65*.5*(1-Math.max(0,(k-.7)/.3)))*(HV.fl?-1:1);
 me.position.set(px,gy+(O3.gl||0)+(O3.clb||0)+ridH+bob,py);me.rotation.set(0,Math.atan2(cx,cz),0);me.rotateZ(-lean);me.scale.set(W/Math.sqrt(sq)*(v=="s"&&HV.fl?-1:1),H*sq,1);
 const n=W3.U.uNight.value,tt=1-n*.45;me.material.color.setRGB(tt,tt,tt*(1+n*.2));me.visible=true;W3O.heroOk=1}
// ---------- 3D 建築（起始城鎮）----------
function bld3Build(){if(W3.bld||typeof pbBlock!="function")return;W3.bld=new THREE.Group();W3.sc.add(W3.bld);const N=OWN,C=N/2,seen=new Set(),B=[];
 for(let y=C-45;y<C+45;y++)for(let x=C-45;x<C+45;x++){const t=OW.T[y*N+x];if(!(t>=11&&t<=16||t==19))continue;const b=pbBlock(x,y);if(!b||seen.has(b))continue;seen.add(b);B.push(b)}
 const stoneM=new THREE.MeshLambertMaterial({map:w3Tex("stone")}),woodM=new THREE.MeshLambertMaterial({map:w3Tex("wood")}),darkM=new THREE.MeshLambertMaterial({color:0x3a2618});
 for(const b of B){const st=PB_ST[b.wt]||PB_ST[19],w=b.x1-b.x0,d=b.y1-b.y0,cx=(b.x0+b.x1)/2,cz=(b.y0+b.y1)/2;let g0=1e9;for(const[x,y]of b.L)g0=Math.min(g0,o3G(x+.5,y+.5));const H=st.H*1.25,G0=new THREE.Group();G0.position.set(cx,g0,cz);
  const wc=new THREE.Color(st.w[0]/255,st.w[1]/255,st.w[2]/255).convertSRGBToLinear(),rc=new THREE.Color(st.r[0]/255,st.r[1]/255,st.r[2]/255).convertSRGBToLinear();
  const box=(sx,sy,sz,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G0.add(o);return o};
  box(w+.12,.4,d+.12,stoneM,0,.2,0);const wallM=new THREE.MeshLambertMaterial({map:st.stone?w3Tex("stone"):w3Tex("plaster"),color:wc});box(w-.04,H,d-.04,wallM,0,.4+H/2,0);
  // 木框：四角柱＋腰梁
  for(const[sx,sz]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(.12,H,.12,woodM,sx*(w/2-.04),.4+H/2,sz*(d/2-.04));box(w+.02,.1,.06,woodM,0,.4+H*.52,d/2-.02);box(w+.02,.1,.06,woodM,0,.4+H*.52,-d/2+.02);box(.06,.1,d+.02,woodM,w/2-.02,.4+H*.52,0);box(.06,.1,d+.02,woodM,-w/2+.02,.4+H*.52,0);
  // 窗（夜晚發光）
  const winM=new THREE.MeshLambertMaterial({color:0x6a8ab0,emissive:0x000000});winM.userData.win=1;W3.winM=W3.winM||[];W3.winM.push(winM);
  for(let i=.5;i<w;i+=1){box(.42,.42,.05,winM,-w/2+i,.4+H*.72,d/2+.01);box(.42,.42,.05,winM,-w/2+i,.4+H*.72,-d/2-.01)}for(let i=.5;i<d;i+=1){box(.05,.42,.42,winM,w/2+.01,.4+H*.72,-d/2+i);box(.05,.42,.42,winM,-w/2-.01,.4+H*.72,-d/2+i)}
  // 門
  if(b.door){const[dx,dy]=b.door,ox=dx+.5-cx,oz=dy+.5-cz,side=b.side;const p=side==2?[ox,d/2+.02]:side==0?[ox,-d/2-.02]:side==1?[w/2+.02,oz]:[-w/2-.02,oz];const dr=box(side%2?.06:.6,.95,side%2?.6:.06,darkM,p[0],.4+.48,p[1]);
   const emb=new THREE.Mesh(new THREE.CircleGeometry(.32,24),new THREE.MeshBasicMaterial({color:b.door[2]==12?0xff4a4a:b.door[2]==14?0x4a8aff:0xffc83a}));emb.position.set(p[0]*(side%2?1.01:1),.4+H*.92,p[1]*(side%2?1:1.01));emb.rotation.y=side==2?0:side==0?Math.PI:side==1?Math.PI/2:-Math.PI/2;G0.add(emb)}
  // 山形屋頂（沿長邊）
  const long=w>=d,L=(long?w:d)+.5,S=(long?d:w)+.5,rh=S*.42,shape=new THREE.Shape();shape.moveTo(-S/2,0);shape.lineTo(0,rh);shape.lineTo(S/2,0);shape.lineTo(-S/2,0);
  const rg=new THREE.ExtrudeGeometry(shape,{depth:L,bevelEnabled:false});rg.translate(0,0,-L/2);const rm=new THREE.MeshLambertMaterial({map:w3Tex("roof",1.5),color:rc});const roof=new THREE.Mesh(rg,rm);roof.position.y=.4+H;if(long)roof.rotation.y=Math.PI/2;roof.castShadow=roof.receiveShadow=true;G0.add(roof);
  box(.35,rh+.5,.35,stoneM,(long?w*.28:0),.4+H+rh*.5,(long?0:d*.28));
  W3.bld.add(G0)}}
{const _w=w3Frame;w3Frame=function(tm){try{if(W3.ok&&W3.on&&S=="world"){bld3Build();w3ObjStep(tm);const n=W3.U.uNight.value;if(W3.winM)for(const m of W3.winM)m.emissive.setRGB(n*.9,n*.7,n*.35)}}catch(e){console.error("w3o",e)}return _w.apply(this,arguments)}}
// 2D：主角／坐騎／夥伴／建築牆面 3D 化後不畫
{const _p=o3Player;o3Player=function(c,t){if(window.W3&&W3.on&&W3O.heroOk)return;return _p.apply(this,arguments)}}
{const _c=o3Comp;o3Comp=function(c,t){if(window.W3&&W3.on&&W3O.compOk)return;return _c.apply(this,arguments)}}
{const _o=o3Obj;o3Obj=function(c,k,a,t,night,sky,fe){if(k==3&&window.W3&&W3.on&&W3.bld)return;return _o.apply(this,arguments)}}
// ---------- 去像素感：戰鬥介面字型改襯線字（原神風），像素圖片改平滑縮放 ----------
(function(){const st=document.createElement("style");st.textContent=`.svS,.svS *{font-family:"Noto Serif TC","Cinzel",serif!important;letter-spacing:.02em}#btAux button{font-family:"Noto Serif TC",serif!important}
.svS img,#wc,.pxm img{image-rendering:auto!important}`;document.head.appendChild(st)})();
