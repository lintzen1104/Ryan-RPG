// ===== v211 可進入的室內（規範 Phase 2：至少一棟建築有完整室內）=====
// 真 3D＋主角 num12 時，走進寶可夢中心（門 tile 12）／商店（tile 14）的門 → 不再只是瞬間回復／跳頁，而是進入獨立的 3D 室內場景（S=="inr"，全螢幕 #inrRoot）。
// 室內全部用 three.js 程序化建模＋canvas 程序化貼圖：大理石地板、地毯、護牆板、灰泥牆、線板、窗（依大世界日夜換色）、光束與浮塵、
// 吊燈、柱子、弧形櫃台、回復機、寶可夢球徽章、沙發、茶几、盆栽、書櫃、電腦、布告欄、販賣機；商店：貨架＋商品、冷藏櫃、精靈球金字塔、收銀台。
// 角色：主角 num12（同一個模型搬進室內場景）、喬伊小姐＝npcgirl、店員／訓練家＝npcboy（chars/registry）。
// 操作：左半拖曳＝移動、右半拖曳＝轉鏡頭、WASD／方向鍵、Shift 跑、E 互動、Esc 離開；走回門口自動出去。
// 沒有真 3D 或沒用 num12 時沿用舊行為（中心立刻回復、商店直接開頁）。不新增存檔欄位。
const INR={on:0,k:null,R:null,raf:0,col:[],cir:[],act:[],npc:[],p:{x:0,z:4,yaw:Math.PI,v:0,ph:0},cy:0,cp:.3,cd:3.4,K:{},joy:null,cm:null,ret:null,busy:0,man:-9,lt:0,run:0};
function inrOk(){try{return typeof W3!="undefined"&&W3.ok&&W3.on&&n12On()&&!N12.fail&&!(typeof SXR!="undefined"&&SXR.on)}catch(e){return false}}
function inrUi(){return`<div style="height:60vh"></div>`}
// ---------- 程序化貼圖 ----------
function inrTex(w,h,f,rep,lin){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);if(!lin)t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function inrRng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function inrMarble(a,b,vein,seed){return(x,W,H)=>{const R=inrRng(seed||7),n=2,s=W/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=(i+j)%2;x.fillStyle=k?a:b;x.fillRect(i*s,j*s,s,s);
  for(let v=0;v<5;v++){x.strokeStyle=vein;x.globalAlpha=.08+R()*.12;x.lineWidth=.6+R()*1.6;x.beginPath();let px=i*s+R()*s,py=j*s;x.moveTo(px,py);for(let q=0;q<6;q++){px+=(R()-.5)*s*.35;py+=s/6;x.lineTo(px,py)}x.stroke()}x.globalAlpha=1;
  const g=x.createLinearGradient(i*s,j*s,i*s+s,j*s+s);g.addColorStop(0,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(0,0,0,.05)");x.fillStyle=g;x.fillRect(i*s,j*s,s,s)}
 x.strokeStyle="rgba(90,80,70,.55)";x.lineWidth=3;for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*s,0);x.lineTo(i*s,H);x.stroke();x.beginPath();x.moveTo(0,i*s);x.lineTo(W,i*s);x.stroke()}}}
function inrWood(c1,c2,seed){return(x,W,H)=>{const R=inrRng(seed||3),pw=H/6;for(let i=0;i<6;i++){x.fillStyle=i%2?c1:c2;x.fillRect(0,i*pw,W,pw);for(let k=0;k<26;k++){x.strokeStyle=`rgba(40,20,8,${.05+R()*.12})`;x.lineWidth=.5+R();x.beginPath();const y=i*pw+R()*pw;x.moveTo(0,y);x.bezierCurveTo(W*.3,y+(R()-.5)*6,W*.6,y+(R()-.5)*6,W,y+(R()-.5)*4);x.stroke()}
  x.fillStyle="rgba(20,10,4,.5)";x.fillRect(0,i*pw,W,1.5);const o=R()*W;x.fillRect(o,i*pw,1.5,pw)}}}
function inrPlaster(c){return(x,W,H)=>{x.fillStyle=c;x.fillRect(0,0,W,H);const R=inrRng(11);for(let i=0;i<5000;i++){x.fillStyle=R()<.5?"rgba(255,255,255,.06)":"rgba(0,0,0,.045)";x.fillRect(R()*W,R()*H,1+R()*2,1+R()*2)}}}
function inrStripe(a,b,n){return(x,W,H)=>{for(let i=0;i<n;i++){x.fillStyle=i%2?a:b;x.fillRect(i*W/n,0,W/n,H)}x.fillStyle="rgba(255,255,255,.08)";x.fillRect(0,0,W,H*.04)}}
// ---------- 幾何小工具 ----------
function inrM(col,o){return new THREE.MeshStandardMaterial(Object.assign({color:col,roughness:.6,metalness:0},o||{}))}
function inrAdd(g,geo,m,x,y,z,o){const s=new THREE.Mesh(geo,m);s.position.set(x,y,z);s.castShadow=!(o&&o.ns);s.receiveShadow=true;if(o&&o.ry)s.rotation.y=o.ry;if(o&&o.rx)s.rotation.x=o.rx;if(o&&o.rz)s.rotation.z=o.rz;g.add(s);return s}
function inrBox(g,w,h,d,m,x,y,z,col,o){const s=inrAdd(g,new THREE.BoxGeometry(w,h,d),m,x,y,z,o);if(col){const r=o&&o.ry&&Math.abs(Math.sin(o.ry))>.7;const hw=(r?d:w)/2,hd=(r?w:d)/2;INR.col.push([x-hw,z-hd,x+hw,z+hd])}return s}
function inrRBox(w,h,d,r){const s=new THREE.Shape(),x=-w/2+r,y=-h/2+r,W=w-2*r,H=h-2*r;s.moveTo(x,y-r);s.lineTo(x+W,y-r);s.quadraticCurveTo(x+W+r,y-r,x+W+r,y);s.lineTo(x+W+r,y+H);s.quadraticCurveTo(x+W+r,y+H+r,x+W,y+H+r);s.lineTo(x,y+H+r);s.quadraticCurveTo(x-r,y+H+r,x-r,y+H);s.lineTo(x-r,y);s.quadraticCurveTo(x-r,y-r,x,y-r);
 const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSize:r*.9,bevelThickness:r,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-2*r)/2);return g}
function inrBall(g,x,y,z,r,glow){const G0=new THREE.Group();G0.position.set(x,y,z);
 const top=new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI/2),inrM(0xe23a3a,{roughness:.25,emissive:glow?0x551010:0}));
 const bot=new THREE.Mesh(new THREE.SphereGeometry(r,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),inrM(0xf4f4f0,{roughness:.25}));
 const band=new THREE.Mesh(new THREE.TorusGeometry(r*1.0,r*.07,8,28),inrM(0x161616,{roughness:.4}));band.rotation.x=Math.PI/2;
 const bt=new THREE.Mesh(new THREE.CylinderGeometry(r*.26,r*.26,r*.16,18),inrM(0xffffff,{roughness:.2,emissive:glow?0x335566:0}));bt.rotation.x=Math.PI/2;bt.position.z=r*.96;
 const btr=new THREE.Mesh(new THREE.CylinderGeometry(r*.36,r*.36,r*.1,18),inrM(0x161616));btr.rotation.x=Math.PI/2;btr.position.z=r*.93;
 for(const m of[top,bot,band,bt,btr]){m.castShadow=true;G0.add(m)}g.add(G0);G0.userData.top=top;G0.userData.bt=bt;return G0}
function inrPlant(g,x,z,s,seed){const R=inrRng(seed||5),G0=new THREE.Group();G0.position.set(x,0,z);G0.scale.setScalar(s);g.add(G0);
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(.28,.2,.5,20),inrM(0xb8673e,{roughness:.8}));pot.position.y=.25;pot.castShadow=true;G0.add(pot);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.28,.035,8,22),inrM(0xa45a34));rim.rotation.x=Math.PI/2;rim.position.y=.5;G0.add(rim);
 const soil=new THREE.Mesh(new THREE.CircleGeometry(.26,18),inrM(0x3a2a1a,{roughness:1}));soil.rotation.x=-Math.PI/2;soil.position.y=.47;G0.add(soil);
 const lg=new THREE.SphereGeometry(1,10,6);for(let i=0;i<22;i++){const a=i/22*Math.PI*2+R(),tilt=.35+R()*.7,len=.35+R()*.35,col=new THREE.Color().setHSL(.27+R()*.08,.5+R()*.2,.24+R()*.14);
  const l=new THREE.Mesh(lg,inrM(col,{roughness:.55}));l.scale.set(.07,.02,len);const p=new THREE.Group();p.position.y=.5;p.rotation.y=a;l.position.set(0,Math.sin(tilt)*len*.85,Math.cos(tilt)*len*.85);l.rotation.x=-tilt;l.castShadow=true;p.add(l);G0.add(p)}
 INR.cir.push([x,z,.34*s]);return G0}
function inrLabel(t,w,h,bg,fg,sz){return inrTex(w,h,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(6,6,W-12,H-12);x.fillStyle=fg;x.font=`900 ${sz||H*.42}px "Noto Serif TC",serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(t,W/2,H/2)})}
// ---------- 房間外殼 ----------
function inrShell(g,W,D,H,st){const n=inrNight();
 const fl=st.wf?inrTex(512,512,inrWood(st.wf[0],st.wf[1],st.seed||3),[W/2,D/2]):inrTex(512,512,inrMarble(st.f1,st.f2,st.fv,st.seed),[W/(st.ft||2),D/(st.ft||2)]);inrAdd(g,new THREE.PlaneGeometry(W,D),inrM(st.fc||0xdedad2,{map:fl,roughness:st.wf?.62:.22,metalness:.05}),0,0,0,{rx:-Math.PI/2,ns:1});
 const wal=inrTex(256,256,inrPlaster(st.wall),[W/3,H/3]),wm=inrM(0xffffff,{map:wal,roughness:.9}),wood=inrTex(512,512,inrWood(st.w1,st.w2,4),[W/2,1]),wdm=inrM(0xffffff,{map:wood,roughness:.55}),mold=inrM(st.mold,{roughness:.4});
 const ceil=inrM(st.ceil,{roughness:.95});inrAdd(g,new THREE.PlaneGeometry(W,D),ceil,0,H,0,{rx:Math.PI/2,ns:1});
 const wall=(len,x,z,ry,door)=>{const seg=(l,cx)=>{const G1=new THREE.Group();G1.position.set(x,0,z);G1.rotation.y=ry;g.add(G1);
   inrAdd(G1,new THREE.PlaneGeometry(l,H),wm,cx,H/2,0,{ns:1});inrAdd(G1,new THREE.BoxGeometry(l,1.1,.06),wdm,cx,.55,.03);
   inrAdd(G1,new THREE.BoxGeometry(l,.08,.1),mold,cx,1.12,.05);inrAdd(G1,new THREE.BoxGeometry(l,.16,.12),mold,cx,H-.08,.06);inrAdd(G1,new THREE.BoxGeometry(l,.14,.1),mold,cx,.07,.05)};
  if(door){const dw=door,a=(len-dw)/2;seg(a,-len/2+a/2);seg(a,len/2-a/2);const G1=new THREE.Group();G1.position.set(x,0,z);G1.rotation.y=ry;g.add(G1);
   inrAdd(G1,new THREE.PlaneGeometry(dw,H-2.7),wm,0,2.7+(H-2.7)/2,0,{ns:1});
   // 門框＋門外的光
   for(const s of[-1,1])inrAdd(G1,new THREE.BoxGeometry(.18,2.8,.22),mold,s*(dw/2+.06),1.4,.05);inrAdd(G1,new THREE.BoxGeometry(dw+.5,.22,.24),mold,0,2.8,.05);
   const otx=inrTex(128,256,(x,w,h)=>{const nn=n>.5,gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,nn?'#0c1430':'#9fd0ff');gr.addColorStop(.55,nn?'#2a3460':'#f4f8ff');gr.addColorStop(.62,nn?'#1a2a1a':'#8ac070');gr.addColorStop(1,nn?'#202a20':'#c8b890');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle=nn?'rgba(255,220,140,.8)':'rgba(60,110,50,.6)';for(let i=0;i<6;i++){x.beginPath();x.arc(i*26+8,h*.58,14+i%3*6,0,6.3);x.fill()}});const out=new THREE.Mesh(new THREE.PlaneGeometry(dw,2.7),new THREE.MeshBasicMaterial({map:otx}));out.position.set(0,1.35,-.15);G1.add(out);INR.doorL=out}
  else seg(len,0)};
 wall(W,0,-D/2,0);wall(W,0,D/2,Math.PI,st.door||1.8);wall(D,-W/2,0,Math.PI/2);wall(D,W/2,0,-Math.PI/2);
 // 天花板梁
 for(let i=-1;i<=1;i++)inrBox(g,W,.22,.3,wdm,0,H-.11,i*D/3.2);
 // 窗：左右牆各三扇，玻璃依日夜換色＋光束＋浮塵
 const glass=new THREE.MeshBasicMaterial({color:new THREE.Color(0xd8eeff).lerp(new THREE.Color(0x1c2856),n)});INR.glass=glass;
 const shaftT=inrTex(64,256,(x,W,H)=>{const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,"rgba(255,244,214,.55)");gr.addColorStop(1,"rgba(255,244,214,0)");x.fillStyle=gr;x.fillRect(0,0,W,H);const g2=x.createLinearGradient(0,0,W,0);g2.addColorStop(0,"rgba(0,0,0,1)");g2.addColorStop(.5,"rgba(0,0,0,0)");g2.addColorStop(1,"rgba(0,0,0,1)");x.globalCompositeOperation="destination-out";x.fillStyle=g2;x.fillRect(0,0,W,H)});
 const shM=new THREE.MeshBasicMaterial({map:shaftT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,opacity:.3*(1-n)});INR.shM=shM;
 for(const s of[-1,1])for(const zz of(st.win||[-2.6,0,2.6])){const x=s*(W/2-.02);
  inrAdd(g,new THREE.PlaneGeometry(1.3,1.7),glass,x,2.35,zz,{ry:-s*Math.PI/2,ns:1});
  for(const[a,b,c,d]of[[1.5,.12,0,1.5],[1.5,.12,0,3.2],[.12,1.82,-.7,2.35],[.12,1.82,.7,2.35],[1.3,.06,0,2.35],[.06,1.7,0,2.35]])inrBox(g,.12,b,a,mold,x-s*.06,d,zz+c,0);
  inrBox(g,.3,.06,1.6,mold,x-s*.14,1.48,zz,0);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(1.4,4.2),shM);sh.position.set(x-s*1.3,1.4,zz+.3);sh.rotation.set(0,-s*Math.PI/2,0);sh.rotateX(-.55*s*0+.0);sh.rotation.z=s*.62;g.add(sh)}
 // 浮塵
 const pg=new THREE.BufferGeometry(),N=160,pp=new Float32Array(N*3);const R=inrRng(9);for(let i=0;i<N;i++){pp[i*3]=(R()-.5)*W*.9;pp[i*3+1]=.3+R()*(H-.6);pp[i*3+2]=(R()-.5)*D*.9}pg.setAttribute("position",new THREE.BufferAttribute(pp,3));
 const dust=new THREE.Points(pg,new THREE.PointsMaterial({size:.035,color:0xfff2c8,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));g.add(dust);INR.dust=dust;
 INR.W=W;INR.D=D;INR.H=H}
function inrLamp(g,x,z,H,col){const cord=inrM(0x222222);inrAdd(g,new THREE.CylinderGeometry(.012,.012,.9,6),cord,x,H-.45,z,{ns:1});
 const sh=inrAdd(g,new THREE.ConeGeometry(.42,.38,24,1,true),inrM(col||0x2a3a2a,{roughness:.35,metalness:.4,side:THREE.DoubleSide}),x,H-1.0,z,{ns:1});
 const b=new THREE.Mesh(new THREE.SphereGeometry(.12,16,10),new THREE.MeshBasicMaterial({color:0xfff0c0}));b.position.set(x,H-1.12,z);g.add(b);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:INR.haloT,color:0xffd890,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.55}));halo.scale.set(1.6,1.6,1);halo.position.set(x,H-1.15,z);g.add(halo);
 const L=new THREE.PointLight(0xffd8a0,.55,9,1.6);L.position.set(x,H-1.25,z);g.add(L);INR.lamps.push(L)}
function inrNight(){try{return Math.min(1,W3.U.uNight.value)}catch(e){return 0}}
// ---------- 寶可夢中心 ----------
function inrBuildPC(g){const W=14,D=11,H=4.4;inrShell(g,W,D,H,{f1:"#f3efe6",f2:"#e6dccb",fv:"#9a8a78",wall:"#f6eee2",w1:"#8a5a3a",w2:"#7a4e32",mold:0xf8f2e6,ceil:0xf4efe6,seed:7});
 const red=inrM(0x9a1414,{roughness:.3}),white=inrM(0xf8f6f0,{roughness:.4}),gold=inrM(0xe2b65a,{roughness:.3,metalness:.6}),dark=inrM(0x2a2a34,{roughness:.5});
 // 地毯（門→櫃台）
 const cp=inrTex(128,512,(x,w,h)=>{x.fillStyle="#b8302e";x.fillRect(0,0,w,h);x.fillStyle="#e8c060";x.fillRect(6,0,6,h);x.fillRect(w-12,0,6,h);x.fillStyle="rgba(255,220,160,.18)";for(let y=0;y<h;y+=32){x.beginPath();x.moveTo(w/2,y+4);x.lineTo(w/2+14,y+16);x.lineTo(w/2,y+28);x.lineTo(w/2-14,y+16);x.fill()}},[1,3]);
 inrAdd(g,new THREE.PlaneGeometry(2.2,7.6),inrM(0xffffff,{map:cp,roughness:.95}),0,.012,1.4,{rx:-Math.PI/2,ns:1});
 inrAdd(g,new THREE.PlaneGeometry(1.8,.8),inrM(0x5a4a3a,{roughness:1}),0,.014,5.0,{rx:-Math.PI/2,ns:1});
 // 弧形櫃台
 const arc=(r1,r2,a0,a1)=>{const s=new THREE.Shape();const N=40;for(let i=0;i<=N;i++){const a=a0+(a1-a0)*i/N;i?s.lineTo(r2*Math.cos(a),-r2*Math.sin(a)):s.moveTo(r2*Math.cos(a),-r2*Math.sin(a))}for(let i=N;i>=0;i--){const a=a0+(a1-a0)*i/N;s.lineTo(r1*Math.cos(a),-r1*Math.sin(a))}return s};
 const cz=-5.2,mk=(sh,y,h,m)=>{const geo=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false,curveSegments:40});geo.rotateX(-Math.PI/2);const o=inrAdd(g,geo,m,0,y,cz);return o};
 mk(arc(2.6,3.2,.32,Math.PI-.32),0,1.0,white);mk(arc(2.52,3.32,.3,Math.PI-.3),1.0,.08,red);mk(arc(3.19,3.215,.34,Math.PI-.34),.62,.16,red);mk(arc(3.19,3.22,.34,Math.PI-.34),.05,.08,gold);
 INR.cir.push([0,cz,3.32]);
 // 櫃台上的小東西：鈴、文件、小盆栽
 inrAdd(g,new THREE.SphereGeometry(.07,14,8,0,Math.PI*2,0,Math.PI/2),gold,1.1,1.09,cz+2.9);inrAdd(g,new THREE.BoxGeometry(.32,.02,.24),white,-1.2,1.09,cz+2.85,{ry:.3});inrPlant(g,-2.3,cz+2.05,.45,21);INR.cir.pop();
 // 回復機
 const mb=inrAdd(g,inrRBox(2.4,1.1,.8,.08),inrM(0xeeeeea,{roughness:.3}),0,.55,-5.05);
 inrAdd(g,new THREE.BoxGeometry(2.0,.04,.5),dark,0,1.12,-5.0);
 INR.balls=[];for(let i=0;i<6;i++){const bx=-.75+(i%3)*.75,bz=-5.12+Math.floor(i/3)*.26;const sl=inrAdd(g,new THREE.CylinderGeometry(.13,.13,.04,18),inrM(0x6ad0ff,{emissive:0x10384a,roughness:.2}),bx,1.15,bz);const b=inrBall(g,bx,1.25,bz,.1,1);b.visible=false;INR.balls.push([b,sl])}
 const scr=inrTex(256,160,(x,w,h)=>{x.fillStyle="#08202a";x.fillRect(0,0,w,h);x.strokeStyle="#4ae0ff";x.lineWidth=3;x.beginPath();for(let i=0;i<w;i++){const t=i/w*6.28*2;x.lineTo(i,h*.62+(i%64>40&&i%64<52?-Math.sin((i%64-40)/12*Math.PI)*h*.35:0)+Math.sin(t)*2)}x.stroke();x.fillStyle="#ff6a8a";x.font="bold 46px sans-serif";x.textAlign="center";x.fillText("✚",w/2,56)});
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.62),new THREE.MeshBasicMaterial({map:scr}));sc.position.set(0,1.62,-5.38);g.add(sc);inrBox(g,1.16,.78,.06,dark,0,1.62,-5.42,0);INR.scr=scr;
 // 後牆大徽章
 const em=new THREE.Group();em.position.set(0,3.05,-5.44);g.add(em);
 const eTop=new THREE.Mesh(new THREE.CircleGeometry(.9,48,0,Math.PI),inrM(0xd8423e,{emissive:0x3a0806,roughness:.3}));const eBot=new THREE.Mesh(new THREE.CircleGeometry(.9,48,Math.PI,Math.PI),inrM(0xf8f6f0,{roughness:.3}));
 const eRing=new THREE.Mesh(new THREE.RingGeometry(.9,.98,48),gold);const eBand=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.12),dark);const eC=new THREE.Mesh(new THREE.CircleGeometry(.24,32),dark);const eC2=new THREE.Mesh(new THREE.CircleGeometry(.16,32),new THREE.MeshBasicMaterial({color:0xfff8e8}));
 eBand.position.z=.005;eC.position.z=.01;eC2.position.z=.015;for(const m of[eTop,eBot,eRing,eBand,eC,eC2])em.add(m);INR.emC=eC2;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.5),new THREE.MeshBasicMaterial({map:inrLabel("寶可夢中心",512,80,"#f8f2e6","#c8302e",50),transparent:true}));sign.position.set(0,4.05,-5.44);g.add(sign);
 // 後牆兩側畫框（寶可夢 3D 算繪圖）＋壁燈
 for(const[x,id]of[[-3.6,113],[3.6,242]]){const fr=new THREE.Group();fr.position.set(x,2.5,-5.44);g.add(fr);inrAdd(fr,new THREE.BoxGeometry(1.5,1.5,.06),gold,0,0,0,{ns:1});const bgT=inrTex(64,64,(c,w,h)=>{const gr=c.createRadialGradient(w/2,h/2,4,w/2,h/2,w*.7);gr.addColorStop(0,"#fff6ee");gr.addColorStop(1,"#f2c8c8");c.fillStyle=gr;c.fillRect(0,0,w,h)});inrAdd(fr,new THREE.PlaneGeometry(1.32,1.32),new THREE.MeshBasicMaterial({map:bgT}),0,0,.035,{ns:1});
  try{const u=typeof m3u=="function"?m3u(id,0):"";if(u)new THREE.TextureLoader().load(u,t=>{t.encoding=THREE.sRGBEncoding;const im=t.image,k=Math.min(1.2/im.width,1.2/im.height);const m=new THREE.Mesh(new THREE.PlaneGeometry(im.width*k,im.height*k),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.z=.04;fr.add(m)})}catch(e){}
  for(const s of[-1,1]){const sx=x+s*1.05;inrAdd(g,new THREE.BoxGeometry(.12,.3,.1),gold,sx,2.5,-5.42,{ns:1});const bl=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),new THREE.MeshBasicMaterial({color:0xfff0c8}));bl.position.set(sx,2.72,-5.36);g.add(bl);const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:INR.haloT,color:0xffd090,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.5}));hl.scale.set(.9,.9,1);hl.position.copy(bl.position);g.add(hl)}}
 // 柱子
 for(const[x,z]of[[-4.8,-1.6],[4.8,-1.6],[-4.8,2.6],[4.8,2.6]]){inrAdd(g,new THREE.CylinderGeometry(.22,.22,H,24),white,x,H/2,z);inrAdd(g,new THREE.BoxGeometry(.6,.2,.6),gold,x,.1,z);inrAdd(g,new THREE.BoxGeometry(.6,.2,.6),gold,x,H-.1,z);inrAdd(g,new THREE.TorusGeometry(.23,.03,8,24),red,x,1.1,z,{rx:Math.PI/2});INR.cir.push([x,z,.32])}
 // 等候區：L 形沙發＋茶几＋雜誌
 const sofa=inrM(0x3a6a9a,{roughness:.85}),sofaD=inrM(0x2a4e74,{roughness:.85});
 const mkSofa=(x,z,len,ry)=>{const G1=new THREE.Group();G1.position.set(x,0,z);G1.rotation.y=ry;g.add(G1);
  inrAdd(G1,inrRBox(len,.32,.8,.06),sofaD,0,.26,0);for(let i=0;i<Math.round(len/.8);i++){const n=Math.round(len/.8),w=len/n;inrAdd(G1,inrRBox(w-.04,.16,.72,.07),sofa,-len/2+w/2+i*w,.5,.02)}
  inrAdd(G1,inrRBox(len,.62,.22,.07),sofa,0,.78,-.32);for(const s of[-1,1])inrAdd(G1,inrRBox(.2,.48,.8,.06),sofaD,s*(len/2+.08),.5,0);
  const r=Math.abs(Math.sin(ry))>.7,hw=(r?.9:len+.4)/2,hd=(r?len+.4:.9)/2;INR.col.push([x-hw,z-hd,x+hw,z+hd])};
 mkSofa(-6.45,1.6,2.6,Math.PI/2);mkSofa(-5.1,-.15,1.8,0);
 inrAdd(g,inrRBox(1.1,.06,.7,.02),inrM(0x6a4a30,{roughness:.4}),-5.1,.44,1.3);for(const[a,b]of[[-.45,-.27],[.45,-.27],[-.45,.27],[.45,.27]])inrAdd(g,new THREE.CylinderGeometry(.03,.03,.42,8),dark,-5.1+a,.21,1.3+b);INR.col.push([-5.7,.9,-4.5,1.7]);
 for(let i=0;i<3;i++)inrAdd(g,new THREE.BoxGeometry(.22,.012,.3),inrM([0xe85a5a,0x5aa0e8,0xf2c84a][i]),-5.25+i*.16,.48+i*.012,1.25,{ry:i*.4-.3});
 // 盆栽
 inrPlant(g,-6.3,4.8,1.3,1);inrPlant(g,6.3,4.8,1.3,2);inrPlant(g,-6.3,-4.7,1.2,3);inrPlant(g,6.3,-4.7,1.2,4);
 // 書櫃（左牆）
 {const bx=-6.78,bz=-2.6;inrBox(g,.42,2.2,2.2,inrM(0x6a4630,{roughness:.6}),bx,1.1,bz,1);const R=inrRng(31),geo=new THREE.BoxGeometry(1,1,1),n=72,im=new THREE.InstancedMesh(geo,inrM(0xffffff,{roughness:.7}),n),m4=new THREE.Matrix4(),c=new THREE.Color();let k=0;
  for(let sh=0;sh<4;sh++){let z=bz-1.0;inrAdd(g,new THREE.BoxGeometry(.38,.03,2.1),inrM(0x5a3a26),bx+.03,.1+sh*.52,bz,{ns:1});while(z<bz+.95&&k<n){const w=.05+R()*.05,h=.3+R()*.14;m4.compose(new THREE.Vector3(bx+.06,.12+sh*.52+h/2,z+w/2),new THREE.Quaternion().setFromEuler(new THREE.Euler(R()<.08?.2:0,0,0)),new THREE.Vector3(.28,h,w));im.setMatrixAt(k,m4);im.setColorAt(k,c.setHSL(R(),.45,.32+R()*.25));k++;z+=w+.008}}
  im.count=k;im.castShadow=true;g.add(im)}
 // 電腦（右牆）
 {const x=6.5,z=-2.6;inrBox(g,.8,.06,1.5,inrM(0x7a5236,{roughness:.4}),x,.78,z,1);for(const s of[-1,1])inrBox(g,.7,.76,.05,inrM(0x6a4630),x,.38,z+s*.7,0);
  inrBox(g,.06,.62,.9,dark,x+.12,1.2,z,0);const pcs=inrTex(256,180,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#1a4a8a");gr.addColorStop(1,"#0a1a3a");c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle="#bfe8ff";c.font="bold 24px 'Noto Serif TC',serif";c.textAlign="center";c.fillText("寶可夢存放系統",w/2,56);c.font="18px sans-serif";c.fillText("▶ 存取寶可夢",w/2,100);c.fillText("▶ 登出",w/2,130)});
  const s=new THREE.Mesh(new THREE.PlaneGeometry(.82,.54),new THREE.MeshBasicMaterial({map:pcs}));s.position.set(x+.08,1.2,z);s.rotation.y=-Math.PI/2;g.add(s);inrBox(g,.3,.03,.5,dark,x-.08,.82,z,0);
  INR.act.push({x:x-1.0,z,r:1.25,lab:"💻 寶可夢存放系統",fn:()=>{INR.ret="pc";inrLeaveTo("box")}})}
 // 布告欄＋販賣機
 {const bt=inrTex(512,320,(c,w,h)=>{c.fillStyle="#8a6038";c.fillRect(0,0,w,h);c.fillStyle="#c89a60";c.fillRect(16,16,w-32,h-32);const R=inrRng(5);for(let i=0;i<7;i++){const px=40+R()*(w-160),py=36+R()*(h-140);c.save();c.translate(px+50,py+40);c.rotate((R()-.5)*.2);c.fillStyle=["#fffbe8","#e8f4ff","#ffe8ee"][i%3];c.fillRect(-55,-45,110,90);c.fillStyle="#555";for(let l=0;l<5;l++)c.fillRect(-42,-30+l*14,60+R()*25,3);c.fillStyle="#d84a4a";c.beginPath();c.arc(0,-40,5,0,6.3);c.fill();c.restore()}});
  const b=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.25),inrM(0xffffff,{map:bt,roughness:.9}));b.position.set(6.97,1.85,1.4);b.rotation.y=-Math.PI/2;g.add(b);
  const vm=inrAdd(g,inrRBox(1.0,2.0,.8,.05),inrM(0xd84a4a,{roughness:.3}),6.45,1.0,3.7,{ry:-Math.PI/2});INR.col.push([6.0,3.15,7,4.25]);
  const vt=inrTex(256,512,(c,w,h)=>{c.fillStyle="#102030";c.fillRect(0,0,w,h);const cols=["#5ac8ff","#ffd25a","#7ae07a","#ff8ab0","#c89aff"];for(let r=0;r<5;r++)for(let k=0;k<4;k++){c.fillStyle=cols[(r+k)%5];c.fillRect(22+k*56,30+r*80,30,58);c.fillStyle="rgba(255,255,255,.5)";c.fillRect(26+k*56,34+r*80,6,50)}});
  const vg=new THREE.Mesh(new THREE.PlaneGeometry(.62,1.3),new THREE.MeshBasicMaterial({map:vt}));vg.position.set(6.04,1.2,3.6);vg.rotation.y=-Math.PI/2;g.add(vg);
  INR.act.push({x:5.3,z:3.7,r:1.0,lab:"🥤 販賣機",fn:()=>inrSay("","一排排冰涼的飲料，按鈕上寫著「好喝的水」「果汁牛奶」……",[["收起好奇心",0]])})}
 // 燈
 INR.lamps=[];inrLamp(g,0,.4,H,0xc8302e);inrLamp(g,-4,1.6,H);inrLamp(g,4,1.6,H);inrLamp(g,0,-3,H,0xc8302e);
 // 角色：喬伊小姐、旅行訓練家
 inrNpc("npcgirl",0,cz+2.05,0,"喬伊小姐",1);inrNpc("npcboy",5.35,1.4,Math.PI/2,"旅行訓練家",0);
 INR.act.push({x:0,z:-1.4,r:1.55,lab:"💬 喬伊小姐",fn:inrHeal});
 INR.act.push({x:5.35,z:1.4,r:1.25,lab:"💬 旅行訓練家",fn:()=>{const T=INR_TIPS;inrSay("旅行訓練家",T[(INR.tip=(INR.tip||Math.random()*T.length|0)+1)%T.length])}});
 INR.cir.push([5.35,1.4,.36]);INR.title=["寶可夢中心","POKÉMON CENTER"];INR.spawn=[0,3.3]}
const INR_TIPS=["在斷崖邊往下跳也不用怕，只要帶著會飛的坐騎，牠會在半空中接住你。","晚上野外的寶可夢種類會變，有些只在夜裡出現。","觀景點登上去之後，在大地圖上就能看到更多地方。","遠方那些發光的石碑是傳送錨點，走近一次就能在大地圖上傳送過去。","打不過的魔王就先放著，等夥伴更強了再回來挑戰吧。","寶可夢的好感度變高之後，戰鬥時會更有力量喔。","聽說高空上有漂浮的島嶼……要飛得夠高才看得到。","櫃台後面那台機器，可以一次回復六隻寶可夢，很厲害吧？"];
// ---------- 商店 ----------
function inrBuildShop(g){const W=12,D=10,H=4.0;inrShell(g,W,D,H,{f1:"#e8eef6",f2:"#d6dee8",fv:"#7a8a9a",wall:"#eef3f8",w1:"#5a6a8a",w2:"#4a5a7a",mold:0xffffff,ceil:0xf2f4f8,seed:13,win:[-2.2,1.6]});
 const blue=inrM(0x3a6ad8,{roughness:.35}),white=inrM(0xf6f8fa,{roughness:.4}),metal=inrM(0xb8c0c8,{roughness:.3,metalness:.7}),dark=inrM(0x2a2e3a);
 // 收銀台
 inrAdd(g,inrRBox(3.4,1.0,.9,.05),white,3.6,.5,-3.2);inrAdd(g,inrRBox(3.5,.08,1.0,.03),blue,3.6,1.04,-3.2);inrAdd(g,new THREE.BoxGeometry(3.42,.14,.02),blue,3.6,.68,-2.74);INR.col.push([1.8,-3.75,5.4,-2.65]);
 inrAdd(g,new THREE.BoxGeometry(.4,.22,.34),dark,4.6,1.2,-3.25);inrAdd(g,new THREE.BoxGeometry(.3,.16,.02),new THREE.MeshBasicMaterial({color:0x7affc8}),4.6,1.38,-3.12,{rx:-.4});
 const sg=new THREE.Mesh(new THREE.PlaneGeometry(3.0,.55),new THREE.MeshBasicMaterial({map:inrLabel("友好商店",512,92,"#3a6ad8","#ffffff",54)}));sg.position.set(3.6,3.3,-4.97);g.add(sg);
 // 貨架（三排）＋商品（實例化）
 const geoB=new THREE.BoxGeometry(1,1,1),geoC=new THREE.CylinderGeometry(.5,.5,1,12),nB=420,nC=260,imB=new THREE.InstancedMesh(geoB,inrM(0xffffff,{roughness:.5,map:inrProdTex(0)}),nB),imC=new THREE.InstancedMesh(geoC,inrM(0xffffff,{roughness:.25,map:inrProdTex(1)}),nC),m4=new THREE.Matrix4(),c=new THREE.Color(),R=inrRng(17),q=new THREE.Quaternion();let kb=0,kc=0;
 const shelf=(x,z,len,ry,two)=>{const G1=new THREE.Group();G1.position.set(x,0,z);G1.rotation.y=ry;g.add(G1);G1.updateMatrixWorld();
  inrAdd(G1,new THREE.BoxGeometry(len,1.9,.06),metal,0,.95,0);for(const s of[-1,1])inrAdd(G1,new THREE.BoxGeometry(.05,1.95,two?.9:.48),metal,s*len/2,.97,two?0:.21);
  for(const sd of(two?[-1,1]:[1]))for(let lv=0;lv<4;lv++){const y=.12+lv*.5;inrAdd(G1,new THREE.BoxGeometry(len,.035,.42),white,0,y,sd*.24,{ns:1});inrAdd(G1,new THREE.BoxGeometry(len,.06,.01),blue,0,y+.02,sd*.45,{ns:1});
   let u=-len/2+.08;const hue=R();while(u<len/2-.12){const w=.12+R()*.12,h=.18+R()*.18,isC=R()<.4,p=new THREE.Vector3(u+w/2,y+.02+h/2,sd*(.24+(R()-.5)*.06));p.applyMatrix4(G1.matrixWorld);
    const col=c.setHSL((hue+R()*.15)%1,.6,.45+R()*.2);if(isC&&kc<nC){m4.compose(p,q.setFromEuler(new THREE.Euler(0,0,0)),new THREE.Vector3(w*.8,h,w*.8));imC.setMatrixAt(kc,m4);imC.setColorAt(kc,col);kc++}else if(kb<nB){m4.compose(p,q.setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(w,h,.22+R()*.1));imB.setMatrixAt(kb,m4);imB.setColorAt(kb,col);kb++}u+=w+.025}}
  const r=Math.abs(Math.sin(ry))>.7,hw=(r?(two?1:.5):len)/2+.05,hd=(r?len:(two?1:.5))/2+.05;INR.col.push([x-hw,z-hd,x+hw,z+hd])};
 shelf(-3.0,-1.6,3.0,Math.PI/2,1);shelf(-.6,-1.6,3.0,Math.PI/2,1);shelf(-5.74,1.4,4.2,Math.PI/2,0);
 imB.count=kb;imC.count=kc;imB.castShadow=imC.castShadow=true;g.add(imB);g.add(imC);
 // 冷藏櫃（後牆）
 {const fx=-2.2,fz=-4.6;inrAdd(g,inrRBox(3.2,2.3,.8,.04),white,fx,1.15,fz);const ft=inrTex(512,360,(x,w,h)=>{x.fillStyle="#cfefff";x.fillRect(0,0,w,h);const R2=inrRng(3);for(let r=0;r<4;r++){x.fillStyle="rgba(120,160,190,.5)";x.fillRect(0,(r+1)*h/4-6,w,6);for(let k=0;k<14;k++){x.fillStyle=`hsl(${R2()*360},70%,55%)`;x.fillRect(10+k*35,r*h/4+18,22,h/4-30);x.fillStyle="rgba(255,255,255,.55)";x.fillRect(14+k*35,r*h/4+22,4,h/4-40)}}const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,"rgba(255,255,255,.35)");gr.addColorStop(.5,"rgba(255,255,255,0)");x.fillStyle=gr;x.fillRect(0,0,w,h)});
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.9,1.9),new THREE.MeshBasicMaterial({map:ft}));gl.position.set(fx,1.15,fz+.41);g.add(gl);for(const s of[-1,0,1])inrAdd(g,new THREE.BoxGeometry(.04,1.95,.04),metal,fx+s*.97,1.15,fz+.43);
  const L=new THREE.PointLight(0xbfe8ff,.5,4,2);L.position.set(fx,1.2,fz+1);g.add(L);INR.col.push([fx-1.65,fz-.45,fx+1.65,fz+.45]);
  INR.act.push({x:fx,z:fz+1.1,r:1.1,lab:"🧊 冷藏櫃",fn:()=>inrSay("","冷藏櫃裡擺滿了瓶裝飲料，玻璃上結了一層薄薄的霧。")})}
 // 精靈球金字塔展示台
 {const tx=3.4,tz=2.3;inrAdd(g,new THREE.CylinderGeometry(.85,.95,.6,32),blue,tx,.3,tz);inrAdd(g,new THREE.CylinderGeometry(.88,.88,.04,32),white,tx,.62,tz);INR.cir.push([tx,tz,1.0]);
  const pos=[];for(let l=0;l<3;l++){const n=3-l;for(let i=0;i<n;i++)for(let j=0;j<n;j++)pos.push([(i-(n-1)/2)*.27,.77+l*.21,(j-(n-1)/2)*.27])}for(const[a,b,cc]of pos){const bl=inrBall(g,tx+a,b,tz+cc,.13);bl.rotation.y=Math.random()*.6-.3}
  const pp=new THREE.Mesh(new THREE.PlaneGeometry(.9,.36),new THREE.MeshBasicMaterial({map:inrLabel("精靈球特價中",256,100,"#fff6d8","#d8423e",34)}));pp.position.set(tx,1.6,tz+.2);g.add(pp);
  INR.act.push({x:tx,z:tz+1.25,r:1.0,lab:"🔴 精靈球特價",fn:()=>inrSay("","小卡片寫著：「本週精靈球特價！要買請找櫃台的店員。」")})}
 // 海報
 for(const[x,t,c1,c2]of[[2.2,"好傷藥",["#5ac8ff","#1a3a6a"]],[-4.2,"新到貨",["#ffd25a","#6a4a1a"]]]){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.4),new THREE.MeshBasicMaterial({map:inrTex(200,280,(x0,w,h)=>{const gr=x0.createLinearGradient(0,0,0,h);gr.addColorStop(0,c1[0]);gr.addColorStop(1,c1[1]);x0.fillStyle=gr;x0.fillRect(0,0,w,h);x0.fillStyle="#fff";x0.font="900 40px 'Noto Serif TC',serif";x0.textAlign="center";x0.fillText(t,w/2,70);x0.beginPath();x0.arc(w/2,170,50,0,6.3);x0.fillStyle="rgba(255,255,255,.85)";x0.fill()})}));p.position.set(x,2.4,-4.97);if(x<0)p.position.set(-5.97,2.4,-2.6),p.rotation.y=Math.PI/2;g.add(p)}
 inrPlant(g,-5.4,4.3,1.2,8);inrPlant(g,5.4,4.3,1.2,9);
 INR.lamps=[];inrLamp(g,0,0,H,0x3a6ad8);inrLamp(g,3.6,-2.0,H,0x3a6ad8);inrLamp(g,-3,2.6,H,0x3a6ad8);
 inrNpc("npcboy",3.6,-3.95,0,"店員",1);INR.act.push({x:3.6,z:-2.1,r:1.4,lab:"💬 店員",fn:inrShopTalk});
 INR.title=["友好商店","POKÉ MART"];INR.spawn=[0,3.3]}
// ---------- NPC ----------
function inrNpc(id,x,z,ry,nm,clerk){const o={id,x,z,ry,nm,clerk,I:null};INR.npc.push(o);
 crLoad(id).then(R=>{if(!INR.on)return;const I=crInst(R);I.g.position.set(x,0,z);I.g.rotation.y=ry;I.g.scale.setScalar(clerk&&id=="npcgirl"?1.66:1.72);I.g.traverse(n=>{if(n.isMesh)n.castShadow=true});INR.sc.add(I.g);
  const a=I.act.Idle;if(a){a.play();a.time=Math.random()*3}I.cur="Idle";o.I=I}).catch(e=>console.warn("inr npc",e))}
function inrNpcStep(dt){const P=INR.p;for(const o of INR.npc){const I=o.I;if(!I)continue;I.mx.update(dt);const dx=P.x-o.x,dz=P.z-o.z,d=Math.hypot(dx,dz);
  // 近了轉頭看玩家（店員／喬伊身體不轉，只轉頭；訓練家 3 格內身體也慢慢轉過來）
  const want=Math.atan2(dx,dz);if(!o.clerk&&d<3){let a=want-I.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));I.g.rotation.y+=a*Math.min(1,dt*2.5)}else if(!o.clerk){let a=o.ry-I.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));I.g.rotation.y+=a*Math.min(1,dt*1.5)}
  let h=0;if(d<5){h=want-I.g.rotation.y;h=Math.atan2(Math.sin(h),Math.cos(h));h=Math.max(-.7,Math.min(.7,h))}o.hy=(o.hy||0)+(h-(o.hy||0))*Math.min(1,dt*4);const hb=I.bone.Head;if(hb&&Math.abs(o.hy)>.003)hb.rotateY(o.hy);
  if(d<3.2&&!o.waved&&I.act.Wave){o.waved=1;inrNpcAct(o,"Wave",2.2)}if(d>5)o.waved=0}}
function inrNpcAct(o,n,sec){const I=o&&o.I;if(!I||!I.act[n])return;crPlay(I,n,.25,1);clearTimeout(o.tm);o.tm=setTimeout(()=>{if(I.act.Idle){I.cur=null;crPlay(I,"Idle",.35)}},sec*1000)}
function inrNpcBy(nm){return INR.npc.find(o=>o.nm==nm)}
// ---------- 對話 ----------
function inrSay(nm,t,ch){return new Promise(ok0=>{INR.busy=1;const o=nm&&inrNpcBy(nm);INR.tc=o?{x:o.x,z:o.z}:null;const ok=v=>{INR.tc=null;ok0(v)};const r=document.getElementById("inrRoot");if(!r)return ok(0);let b=r.querySelector("#inrDlg");if(b)b.remove();b=document.createElement("div");b.id="inrDlg";
 b.innerHTML=`${nm?`<div class=inrNm>${nm}</div>`:""}<div class=inrTx></div><div class=inrCh></div>`;r.appendChild(b);const tx=b.querySelector(".inrTx");let i=0,done=0;
 const fin=()=>{done=1;tx.textContent=t;const c=b.querySelector(".inrCh");const C=ch||[["▼",0]];c.innerHTML=C.map((x,k)=>`<span class=inrC data-k=${k}>${x[0]}</span>`).join("");c.querySelectorAll(".inrC").forEach(e=>e.onclick=ev=>{ev.stopPropagation();const v=C[+e.dataset.k][1];b.remove();INR.busy=0;ok(v)})};
 const ty=setInterval(()=>{if(done||!b.isConnected){clearInterval(ty);return}i+=1;tx.textContent=t.slice(0,i);if(i>=t.length){clearInterval(ty);fin()}},28);b.onclick=()=>{if(!done){clearInterval(ty);fin()}else if(!ch){b.remove();INR.busy=0;ok(0)}};INR.dlgNext=()=>b.onclick()})}
// ---------- 回復演出 ----------
function inrChime(){try{const v=(G.ow.snd?G.ow.snd.se:.8)*.18;if(!v)return;const A=INR.ac||(INR.ac=new (window.AudioContext||window.webkitAudioContext)()),t=A.currentTime;[[659,0],[784,.16],[988,.32],[784,.52],[988,.68],[1319,.86]].forEach(([f,d])=>{const o=A.createOscillator(),g=A.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+.5);o.connect(g);g.connect(A.destination);o.start(t+d);o.stop(t+d+.55)})}catch(e){}}
async function inrHeal(){const J=inrNpcBy("喬伊小姐");inrNpcAct(J,"Talk",3);
 const y=await inrSay("喬伊小姐","歡迎來到寶可夢中心！要讓你的寶可夢好好休息一下嗎？",[["好的，麻煩妳了",1],["不用了",0]]);
 if(!y){inrNpcAct(J,"Nod",1.5);await inrSay("喬伊小姐","期待你再度光臨！");return}
 INR.busy=1;const n=Math.min(6,Math.max(1,(G.team||[]).length));inrNpcAct(J,"Nod",1.2);
 for(let i=0;i<n;i++){await new Promise(r=>setTimeout(r,260));const[b]=INR.balls[i];b.visible=true;b.scale.setScalar(.01);INR.pop=INR.pop||[];INR.pop.push([b,0])}
 await new Promise(r=>setTimeout(r,400));INR.healT=performance.now();inrChime();await new Promise(r=>setTimeout(r,1900));
 try{cnt("heal")}catch(e){}Object.values(G.mons).forEach(m=>{try{m.hp=mh(m);m.pp={}}catch(e){}});try{save()}catch(e){}
 for(const[b]of INR.balls)b.visible=false;INR.healT=0;inrNpcAct(J,"Wave",2);
 await inrSay("喬伊小姐","讓你久等了！你的寶可夢都恢復健康了。期待你再度光臨！");}
async function inrShopTalk(){const C=inrNpcBy("店員");inrNpcAct(C,"Talk",2.5);const y=await inrSay("店員","歡迎光臨！今天想買點什麼呢？",[["看看商品",1],["只是逛逛",0]]);
 if(y){INR.ret="shop";inrLeaveTo("shop")}else{inrNpcAct(C,"Nod",1.4);await inrSay("店員","慢慢看，有需要再叫我喔！")}}
// ---------- 進入／離開 ----------
function inrCss(){if(document.getElementById("inrCss"))return;const s=document.createElement("style");s.id="inrCss";s.textContent=`
#inrRoot{position:fixed;inset:0;z-index:420;background:#000;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;font-family:'Noto Serif TC',serif}
#inrRoot canvas{position:absolute;inset:0;width:100%;height:100%}
#inrFade{position:absolute;inset:0;background:#000;pointer-events:none;transition:opacity .6s;z-index:9}
#inrTop{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:10px 12px;z-index:5;pointer-events:none}
#inrTop>*{pointer-events:auto}
.inrBt{padding:6px 14px;border-radius:16px;border:1px solid rgba(232,200,122,.7);background:rgba(10,12,24,.62);color:#f3e6c4;font:600 13px 'Noto Serif TC',serif;cursor:pointer}
#inrAct{position:absolute;right:22px;bottom:110px;z-index:5;padding:12px 18px;border-radius:24px;border:1.5px solid #f2d68a;background:linear-gradient(#3a3050e8,#1a1628e8);color:#fff3d6;font:700 15px 'Noto Serif TC',serif;box-shadow:0 4px 18px #0008;display:none;cursor:pointer}
#inrRun{position:absolute;right:26px;bottom:44px;z-index:5;width:52px;height:52px;border-radius:50%;border:1.5px solid #e8d49a;background:#0a0c1899;color:#fff3d6;font:700 14px 'Noto Serif TC',serif;display:flex;align-items:center;justify-content:center}
#inrRun.on{background:#e8c87a66}
#inrJoy{position:absolute;width:120px;height:120px;border-radius:50%;border:2px solid #ffffff55;background:radial-gradient(#ffffff18,#ffffff05);display:none;z-index:4;pointer-events:none}
#inrJoy i{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:#ffffffaa}
#inrTitle{position:absolute;left:0;right:0;top:22%;text-align:center;z-index:6;pointer-events:none;color:#fff8e8;text-shadow:0 2px 18px #000c;opacity:0;transition:opacity 1s}
#inrTitle b{display:block;font-size:34px;letter-spacing:10px;font-weight:900}#inrTitle small{display:block;font:600 12px Georgia,serif;letter-spacing:6px;color:#f2d68a;margin-top:4px}
#inrTitle hr{width:220px;border:0;border-top:1px solid #f2d68a;margin:8px auto}
#inrDlg{position:absolute;left:50%;transform:translateX(-50%);bottom:18px;width:min(92vw,720px);z-index:7;padding:14px 18px 12px;border-radius:12px;background:linear-gradient(#0e1022f0,#16142af0);border:1px solid #e8c87a99;color:#f6efe0;font-size:15.5px;line-height:1.7;box-shadow:0 8px 30px #000a}
#inrDlg .inrNm{position:absolute;top:-14px;left:16px;padding:2px 14px;border-radius:10px;background:linear-gradient(90deg,#c8302e,#e86a4a);font-weight:800;font-size:13.5px;color:#fff}
#inrDlg .inrCh{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}#inrDlg .inrC{padding:5px 14px;border-radius:14px;border:1px solid #e8c87a;background:#ffffff10;cursor:pointer;font-size:13.5px}
#inrDlg .inrC:hover{background:#e8c87a44}
#inrHint{position:absolute;left:12px;bottom:12px;z-index:5;font-size:11.5px;color:#fff9;pointer-events:none}`;document.head.appendChild(s)}
async function inrEnter(k,keep,opt){if(INR.on)return;INR.on=1;INR.k=k;if(!keep)INR.opt=opt||{};INR.ret=null;S="inr";try{draw()}catch(e){}inrCss();
 let r=document.getElementById("inrRoot");if(r)r.remove();r=document.createElement("div");r.id="inrRoot";
 r.innerHTML=`<canvas id="inrCv"></canvas><div id="inrTop"><span class="inrBt" id="inrX">🚪 離開</span></div><div id="inrTitle"></div><div id="inrAct"></div><div id="inrRun">跑</div><div id="inrJoy"><i></i></div><div id="inrHint">左半拖曳移動・右半拖曳轉鏡頭・走回門口離開</div><div id="inrFade"></div>`;
 document.body.appendChild(r);const fade=r.querySelector("#inrFade");fade.style.opacity=1;
 try{await d3Lib();await n12Load()}catch(e){console.warn("inr",e);inrAbort();return}if(!INR.on)return;
 const cv=r.querySelector("#inrCv"),Rr=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});Rr.setPixelRatio(Math.min(devicePixelRatio||1,1.6));Rr.outputEncoding=THREE.sRGBEncoding;Rr.toneMapping=THREE.ACESFilmicToneMapping;Rr.toneMappingExposure=.82;Rr.shadowMap.enabled=true;Rr.shadowMap.type=THREE.PCFSoftShadowMap;
 INR.R=Rr;const sc=INR.sc=new THREE.Scene(),n=inrNight();sc.background=new THREE.Color(0x0a0a10);INR.cam=new THREE.PerspectiveCamera(55,1,.05,80);
 INR.cpos=null;INR.lkp=null;INR.tc=null;INR.anim=[];INR.col=[];INR.cir=[];INR.act=[];INR.npc=[];INR.lamps=[];
 INR.haloT=inrTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,w,h)});
 const room=INR.room=new THREE.Group();sc.add(room);const B=(typeof INR_B!="undefined"&&INR_B[k])||(k=="shop"?inrBuildShop:inrBuildPC);B(room,INR.opt||{});
 sc.add(new THREE.HemisphereLight(0xfff2e0,0x5a4a3a,.42));const amb=new THREE.AmbientLight(0xffffff,.08);sc.add(amb);
 const sun=new THREE.DirectionalLight(new THREE.Color(0xfff0d8).lerp(new THREE.Color(0x8aa0ff),n),.75*(1-n*.7));sun.position.set(-INR.W*.45,INR.H*1.4,INR.D*.15);sun.target.position.set(1,0,0);sc.add(sun);sc.add(sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sh=sun.shadow.camera;sh.left=-INR.W/2-1;sh.right=INR.W/2+1;sh.top=INR.D/2+2;sh.bottom=-INR.D/2-2;sh.far=40;sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;
 for(const L of INR.lamps)L.intensity=.45+n*.45;
 const N=N12.R;INR.prevP=N.g.parent;sc.add(N.g);N.g.visible=true;N.g.scale.setScalar(1.75);N.lean.rotation.set(0,0,0);try{const U=N.mesh.material.userData.U;U.uTint.value.setRGB(1,1,1)}catch(e){}
 if(!keep){INR.p={x:INR.spawn[0],z:INR.spawn[1],yaw:Math.PI,v:0,ph:0};INR.cy=0;INR.cp=.3}
 inrInput(r);r.querySelector("#inrX").onclick=()=>inrExit();
 const tl=r.querySelector("#inrTitle");tl.innerHTML=`<b>${INR.title[0]}</b><hr><small>${INR.title[1]}</small>`;
 INR.lt=performance.now();cancelAnimationFrame(INR.raf);const loop=tm=>{if(!INR.on)return;INR.raf=requestAnimationFrame(loop);try{inrStep(tm)}catch(e){console.error("inr",e)}};INR.raf=requestAnimationFrame(loop);
 setTimeout(()=>{fade.style.opacity=0;if(!keep){tl.style.opacity=1;setTimeout(()=>tl.style.opacity=0,2200)}},120)}
function inrAbort(){INR.on=0;const r=document.getElementById("inrRoot");if(r)r.remove();S="world";try{draw()}catch(e){}}
function inrCleanup(){INR.on=0;cancelAnimationFrame(INR.raf);try{const N=N12.R;if(N&&N.g.parent===INR.sc){INR.sc.remove(N.g);if(typeof W3!="undefined"&&W3.sc)W3.sc.add(N.g)}}catch(e){}
 try{INR.room.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const m=o.material;if(m.map)m.map.dispose();m.dispose()}})}catch(e){}
 for(const o of INR.npc)clearTimeout(o.tm);INR.npc=[];try{glFree(INR.R)}catch(e){try{INR.R.dispose()}catch(x){}}INR.R=null;INR.sc=null;INR.busy=0;removeEventListener("keydown",inrKey);removeEventListener("keyup",inrKey)}
function inrExit(){const r=document.getElementById("inrRoot");if(!r||INR.leaving)return;INR.leaving=1;const f=r.querySelector("#inrFade");f.style.opacity=1;
 setTimeout(()=>{inrCleanup();r.remove();INR.leaving=0;S="world";try{draw()}catch(e){}},600)}
function inrLeaveTo(page){const r=document.getElementById("inrRoot");if(!r)return;const f=r.querySelector("#inrFade");f.style.opacity=1;setTimeout(()=>{inrCleanup();r.remove();try{if(page=="shop")OW.ret=1}catch(e){}go(page)},450)}
// 從商店／存放系統回來 → 回到室內原位
{const _g=go;go=function(s){if(INR.ret&&!INR.on&&(s=="home"||s=="world")&&(S=="shop"||S=="box")){const k=INR.ret;INR.ret=null;try{OW.ret=0}catch(e){}inrEnter(k,1);return}if(INR.on&&S=="inr"&&s!="inr"){inrCleanup();const r=document.getElementById("inrRoot");if(r)r.remove()}return _g.apply(this,arguments)}}
// 大世界踩到門：真 3D＋主角模型時進入室內
{const _d=owDoor;owDoor=function(t){if((t==12||t==14||t==16)&&inrOk()){inrEnter(t==12?"pc":t==14?"shop":"gym");return}return _d.apply(this,arguments)}}
// ---------- 輸入 ----------
function inrKey(e){if(!INR.on)return;const k=e.key.toLowerCase(),dn=e.type=="keydown";INR.K[k]=dn;if(dn&&k=="shift")INR.run=1;if(!dn&&k=="shift")INR.run=0;
 if(dn&&(k=="e"||k=="enter"||k==" ")){e.preventDefault();if(document.getElementById("inrDlg"))INR.dlgNext&&INR.dlgNext();else if(INR.near&&!INR.busy)INR.near.fn()}if(dn&&k=="escape"&&!INR.busy)inrExit();if(/^(w|a|s|d|arrow)/.test(k))e.preventDefault()}
function inrInput(r){addEventListener("keydown",inrKey);addEventListener("keyup",inrKey);const cv=r.querySelector("#inrCv"),J=r.querySelector("#inrJoy"),run=r.querySelector("#inrRun"),act=r.querySelector("#inrAct");
 run.onclick=()=>{INR.run=INR.run?0:1;run.classList.toggle("on",!!INR.run)};act.onclick=()=>{if(INR.near&&!INR.busy)INR.near.fn()};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(e.clientX<innerWidth*.45&&!INR.joy){INR.joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0};J.style.display="block";J.style.left=e.clientX-60+"px";J.style.top=e.clientY-60+"px"}else if(!INR.cm)INR.cm={id:e.pointerId,x:e.clientX,y:e.clientY}};
 cv.onpointermove=e=>{const j=INR.joy;if(j&&j.id==e.pointerId){let dx=(e.clientX-j.ox)/50,dy=(e.clientY-j.oy)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}j.x=dx;j.y=dy;J.firstChild.style.transform=`translate(${dx*38}px,${dy*38}px)`;return}
  const c=INR.cm;if(c&&c.id==e.pointerId){INR.cy-=(e.clientX-c.x)*.008;INR.cp=Math.max(.05,Math.min(1.1,INR.cp+(e.clientY-c.y)*.005));c.x=e.clientX;c.y=e.clientY;INR.man=performance.now()}};
 const up=e=>{if(INR.joy&&INR.joy.id==e.pointerId){INR.joy=null;J.style.display="none";J.firstChild.style.transform=""}if(INR.cm&&INR.cm.id==e.pointerId)INR.cm=null};cv.onpointerup=up;cv.onpointercancel=up;
 cv.onwheel=e=>{INR.cd=Math.max(1.8,Math.min(5,INR.cd+e.deltaY*.003))}}
// ---------- 每幀 ----------
function inrBlocked(x,z){const r=.3,W=INR.W/2-.35,D=INR.D/2-.35;if(x<-W||x>W||z<-D)return true;if(z>D&&Math.abs(x)>.7)return true;
 for(const b of INR.col)if(x>b[0]-r&&x<b[2]+r&&z>b[1]-r&&z<b[3]+r)return true;for(const c of INR.cir)if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return true;return false}
function inrStep(tm){const R=INR.R,N=N12.R;if(!R||!N)return;const t=tm/1000,dt=Math.min(.05,Math.max(0,(tm-INR.lt)/1000));INR.lt=tm;
 const cv=R.domElement,w=cv.clientWidth,h=cv.clientHeight;if(INR.w!=w||INR.h!=h){INR.w=w;INR.h=h;R.setSize(w,h,false);INR.cam.aspect=w/h;INR.cam.fov=w<h?68:55;INR.cam.updateProjectionMatrix()}
 // 輸入 → 鏡頭相對方向
 let jx=0,jy=0;if(INR.joy){jx=INR.joy.x;jy=INR.joy.y}else{const K=INR.K;jx=((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0);jy=((K.s||K.arrowdown)?1:0)-((K.w||K.arrowup)?1:0);const m=Math.hypot(jx,jy);if(m>1){jx/=m;jy/=m}}
 if(INR.busy){jx=jy=0}const mag=Math.hypot(jx,jy),P=INR.p;
 const fx=-Math.sin(INR.cy),fz=-Math.cos(INR.cy),rx=Math.cos(INR.cy),rz=-Math.sin(INR.cy);let mx=rx*jx-fx*jy,mz=rz*jx-fz*jy;
 const k=1.75/N.h,vw=(N.M.clips.Walk.stride_speed||1.69)*k,vr=(N.M.clips.Run.stride_speed||4.34)*k;
 const run=INR.run||mag>.92&&INR.joy&&false,spT=mag<.08?0:(run?vr*.92:vw*Math.min(1,mag*1.25));
 P.v+=(spT-P.v)*Math.min(1,dt*(spT>P.v?6:9));
 if(mag>.08){const ml=Math.hypot(mx,mz);mx/=ml;mz/=ml;const want=Math.atan2(mx,mz);let a=want-P.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));P.yaw+=a*Math.min(1,dt*10);P.mx=mx;P.mz=mz}
 if(P.v>.02&&P.mx!=null){const sx=P.mx*P.v*dt,sz=P.mz*P.v*dt;if(!inrBlocked(P.x+sx,P.z))P.x+=sx;if(!inrBlocked(P.x,P.z+sz))P.z+=sz;
  if(mag>.08&&!document.getElementById("inrDlg")&&INR.cm==null&&performance.now()-INR.man>1600){const want=Math.atan2(-P.mx,-P.mz);let a=want-INR.cy;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<2.4)INR.cy+=a*Math.min(1,dt*.9)}}
 if(P.z>INR.D/2-.25&&Math.abs(P.x)<.9&&P.v>.1&&!INR.leaving)inrExit();
 // 主角動畫：Idle／Walk／Run 速度混合（相位驅動，腳不滑）
 N.g.position.set(P.x,0,P.z);N.g.rotation.set(0,P.yaw,0);const v=P.v;let wi=1,ww=0,wr=0;if(v>.06){if(v<vw){const a=Math.min(1,v/(vw*.55));wi=1-a;ww=a}else{const a=Math.min(1,(v-vw)/(vr-vw));ww=1-a;wr=a;wi=0}}
 const W=INR.w8||(INR.w8={i:1,w:0,r:0}),sm=Math.min(1,dt*9);W.i+=(wi-W.i)*sm;W.w+=(ww-W.w)*sm;W.r+=(wr-W.r)*sm;
 const cyc=(W.w*(v/vw)/N.dur.Walk+W.r*(v/vr)/N.dur.Run)/Math.max(.001,W.w+W.r);if(W.w+W.r>.01)P.ph=(P.ph+dt*Math.max(.35,Math.min(1.8,cyc*N.dur.Walk))/N.dur.Walk)%1;
 for(const n in N.act){if(n!="Idle"&&n!="Walk"&&n!="Run")N.act[n].setEffectiveWeight(0)}N.act.Walk.time=P.ph*N.dur.Walk;N.act.Run.time=P.ph*N.dur.Run;n12W(N,"Idle",W.i);n12W(N,"Walk",W.w);n12W(N,"Run",W.r);N.mx.update(dt);
 // 鏡頭：第三人稱，限制在房間內
 const tx=P.x,ty=1.3,tz=P.z,cd=INR.cd,cp=INR.cp;const dx0=Math.sin(INR.cy)*Math.cos(cp),dy0=Math.sin(cp),dz0=Math.cos(INR.cy)*Math.cos(cp);let ce=cd;{const Wq=INR.W/2-.3,Dq=INR.D/2-.3,Hq=INR.H-.3;if(dx0>1e-4)ce=Math.min(ce,(Wq-tx)/dx0);if(dx0<-1e-4)ce=Math.min(ce,(-Wq-tx)/dx0);if(dz0>1e-4)ce=Math.min(ce,(Dq-tz)/dz0);if(dz0<-1e-4)ce=Math.min(ce,(-Dq-tz)/dz0);if(dy0>1e-4)ce=Math.min(ce,(Hq-ty)/dy0);ce=Math.max(.9,ce)}
 try{// v309：鏡頭→主角之間被室內物件（岩塊、書櫃、柱子）擋住就拉近
  if(!INR._rc){INR._rc=new THREE.Raycaster();INR._rcO=null}if(!INR._rcO||INR._rcS!==INR.sc){INR._rcS=INR.sc;INR._rcO=[];INR.sc.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.material&&!o.material.transparent&&o.geometry&&!(o.parent&&o.parent.isBone)){let sk=0;let q=o;while(q){if(q===(N&&N.g))sk=1;q=q.parent}if(!sk)INR._rcO.push(o)}})}
  if((INR._rcT=(INR._rcT||0)+1)%3==0||INR._rcD==null){INR._rc.set(new THREE.Vector3(tx,ty,tz),new THREE.Vector3(dx0,dy0,dz0));INR._rc.far=ce;const h=INR._rc.intersectObjects(INR._rcO,false)[0];INR._rcD=h?h.distance:null}
  if(INR._rcD!=null)ce=Math.max(.9,Math.min(ce,INR._rcD-.25))}catch(e){}
 let cx=tx+dx0*ce,cy=ty+dy0*ce,cz=tz+dz0*ce;
 const Wm=INR.W/2-.25,Dm=INR.D/2-.25;cx=Math.max(-Wm,Math.min(Wm,cx));cz=Math.max(-Dm,Math.min(Dm,cz));cy=Math.max(.5,Math.min(INR.H-.35,cy));
 if(INR.tc){const ax=INR.tc.x-P.x,az=INR.tc.z-P.z,L=Math.hypot(ax,az)||1,mx2=(P.x+INR.tc.x)/2,mz2=(P.z+INR.tc.z)/2;let px=-az/L,pz=ax/L;const s1=Math.abs(mx2+px*2.8)<Wm&&Math.abs(mz2+pz*2.8)<Dm?1:-1;cx=Math.max(-Wm,Math.min(Wm,mx2+px*s1*2.8-ax/L*.6));cz=Math.max(-Dm,Math.min(Dm,mz2+pz*s1*2.8-az/L*.6));cy=1.75;INR.lk=[mx2,1.3,mz2]}else INR.lk=null;
 const C=INR.cam,sp=Math.min(1,dt*(INR.tc?4:10));if(!INR.cpos)INR.cpos=new THREE.Vector3(cx,cy,cz);INR.cpos.lerp(new THREE.Vector3(cx,cy,cz),sp);C.position.copy(INR.cpos);const lk=INR.lk||[tx,ty,tz];if(!INR.lkp)INR.lkp=new THREE.Vector3(...lk);INR.lkp.lerp(new THREE.Vector3(...lk),sp);C.lookAt(INR.lkp);
 // 互動點
 let near=null,bd=1e9;for(const a of INR.act){const d=Math.hypot(P.x-a.x,P.z-a.z);if(d<a.r&&d<bd){bd=d;near=a}}INR.near=near;const ab=document.getElementById("inrAct");if(ab){const s=near&&!INR.busy?near.lab:"";if(ab.dataset.l!=s){ab.dataset.l=s;ab.textContent=s;ab.style.display=s?"block":"none"}}
 inrNpcStep(dt);
 // 動態：浮塵、回復機、球彈出、徽章
 if(INR.dust){const a=INR.dust.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.array[i*3+1]+dt*.05*(1+(i%5)*.2);if(y>INR.H-.3)y=.3;a.array[i*3+1]=y;a.array[i*3]+=Math.sin(t*.5+i)*dt*.02}a.needsUpdate=true}
 if(INR.pop)INR.pop=INR.pop.filter(p=>{p[1]+=dt*4;const s=p[1]<1?Math.sin(p[1]*Math.PI*.5)*1.15:1+(1.15-1)*Math.max(0,1-(p[1]-1)*4);p[0].scale.setScalar(Math.max(.01,s));return p[1]<1.3});
 if(INR.balls){const hT=INR.healT?(performance.now()-INR.healT)/1000:-1;INR.balls.forEach(([b,sl],i)=>{const on=hT>=0&&Math.sin(hT*9-i*.7)>0;sl.material.emissive.setRGB(on?.4:.06,on?.9:.22,on?1:.29);if(b.visible&&hT>=0)b.userData.top.material.emissive.setRGB(on?.6:.2,on?.2:.05,on?.2:.05)})}
 if(INR.emC)INR.emC.material.color.setRGB(1,.96+.04*Math.sin(t*2),.9+.1*Math.sin(t*2));
 if(INR.anim)for(const f of INR.anim){try{f(t,dt)}catch(e){}}
 R.render(INR.sc,C)}

// 商品包裝貼圖（白色標籤帶＋品名線條＋圖示圓點＋上下色帶；實例顏色再染色）
function inrProdTex(k){INR.pt=INR.pt||{};if(INR.pt[k])return INR.pt[k];const cv=document.createElement("canvas");cv.width=128;cv.height=128;const x=cv.getContext("2d"),R=inrRng(31+k);
 x.fillStyle="#d8d8d8";x.fillRect(0,0,128,128);x.fillStyle="#9a9a9a";x.fillRect(0,0,128,14);x.fillRect(0,114,128,14);
 x.fillStyle="#ffffff";x.fillRect(0,38,128,52);x.fillStyle="#555";for(let i=0;i<3;i++)x.fillRect(14+R()*20,48+i*12,40+R()*50,4);
 x.fillStyle="#e04040";x.beginPath();x.arc(100,64,11,0,6.3);x.fill();x.fillStyle="#fff";x.fillRect(89,62,22,4);
 if(k)for(let i=0;i<4;i++){x.fillStyle="rgba(255,255,255,.55)";x.fillRect(8+i*30,16,6,20)}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return INR.pt[k]=t}
