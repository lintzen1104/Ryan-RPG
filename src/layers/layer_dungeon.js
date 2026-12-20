// ===== v224 地城系統 DungeonManager（規範 Phase 5-3：可走進去的真 3D 地城）=====
// 大世界三處地城入口（岩壁墓門＋火把＋階梯，✋ 進入），每座地城由種子產生：4×4 區塊中一條主線房間（入口→戰鬥→解謎→…→守護者），
// 主線旁分支（鑰匙房、寶庫、泉水），以及只有「裂開的牆」才能打破的隱藏房間（不是每面牆都能破）。
// 門：封印門（該房間的敵人全部擊倒／謎題解開才升起）、鑰匙門（守護者前，需要分支房的鑰匙）。
// 謎題：符文石板（踩上去會翻轉自己與相鄰兩塊，五塊全亮）、燭台順序（照壁畫上的符號順序點燃）。
// 敵人：影化寶可夢 3D 模型在房內巡邏，靠近會衝過來，碰到就開戰（回合制、禁捕捉）；倒下會被送回入口房（進度保留）。
// 守護者：大型影化寶可夢，走進王座間觸發；擊敗後出現離開的光之門。中途可隨時離開，下次從入口房繼續。
// 存檔新欄位 G.ow.dgn[id]={c 通關次數,best 最快分鐘,hid 找到隱藏房次數,run 目前進度}。
const DGD=[
 {id:"d1",n:"沉星水道",en:"SUNKEN STAR AQUEDUCT",lv:12,th:"sewer",foe:[60,72,90,116,118,129,183,194,222,341,98,79],boss:260},
 {id:"d2",n:"熔岩迴廊",en:"MOLTEN CORRIDOR",lv:35,th:"lava",foe:[4,37,58,126,218,240,322,390,498,631,77,228],boss:467},
 {id:"d3",n:"霜冠古墓",en:"FROSTCROWN CRYPT",lv:60,th:"ice",foe:[86,87,124,215,220,225,238,361,363,459,582,712],boss:473}];
const DG_TH={
 sewer:{wall:"#5f6b6a",w2:"#4a5553",fl:"#55605c",f2:"#46504c",fog:0x0b1416,tl:0x9fd8ff,fl2:"#7fe0ff",amb:0x6a8a90,acc:0x3fb0d0},
 lava:{wall:"#5a4038",w2:"#3e2a24",fl:"#4a3832",f2:"#3a2a24",fog:0x180806,tl:0xffa050,fl2:"#ffb060",amb:0x8a5a40,acc:0xff5a1a},
 ice:{wall:"#7d8ea0",w2:"#62728a",fl:"#8a9aac",f2:"#76869a",fog:0x0c1422,tl:0xbfe4ff,fl2:"#cfeeff",amb:0x8aa4c8,acc:0x7fd8ff}};
const DG={on:0,i:0,R:null,sc:null,cam:null,L:null,p:{x:0,z:0,yaw:0,v:0,ph:0},cy:0,cp:.42,cd:4.3,K:{},joy:null,cm:null,lt:0,raf:0,run:0,man:-9,busy:0,act:[],anim:[],foes:[],gates:[],torch:[],lights:[],cir:[]};
const DG_ROLE={start:"入口大廳",fight:"守衛之間",fight2:"影之巢穴",puzzle:"符文石室",puzzle2:"燭台祭室",treasure:"寶庫",rest:"靜謐泉室",key:"鑰匙密室",hidden:"隱藏的密室",boss:"守護者王座"};
function dgG(){const o=G.ow.dgn=G.ow.dgn||{};DGD.forEach(d=>{o[d.id]=o[d.id]||{c:0,best:0,hid:0,run:null}});return o}
// ---------- 配置產生 ----------
function dgGen(seed){const R=inrRng(seed||1),MW=4,MH=4,CS=8;let best=null;
 for(let t=0;t<80;t++){const st=[0,Math.floor(R()*MH)],path=[st],seen=new Set([st+""]);
  while(path.length<7){const c=path[path.length-1],nb=[[1,0],[0,1],[0,-1],[-1,0]].map(d=>[c[0]+d[0],c[1]+d[1]]).filter(p=>p[0]>=0&&p[1]>=0&&p[0]<MW&&p[1]<MH&&!seen.has(p+""));if(!nb.length)break;const n=nb[Math.floor(R()*nb.length)];path.push(n);seen.add(n+"")}
  if(!best||path.length>best.length)best=path;if(best.length>=7)break}
 const L=best.length,tpl=L>=7?["fight","puzzle","fight","treasure","puzzle2"]:["fight","puzzle","fight","puzzle2"],roles=["start",...tpl.slice(0,L-2),"boss"];
 const rooms=[],used=new Set(best.map(p=>p+"")),edges=[];
 const mk=(c,role)=>{const big=role=="boss",w=big?6:4+Math.floor(R()*2),h=big?6:4+Math.floor(R()*2),x0=c[0]*CS+Math.floor((CS-w)/2)+(big?0:Math.floor(R()*2)-0),y0=c[1]*CS+Math.floor((CS-h)/2)+(big?0:Math.floor(R()*2));const r={i:rooms.length,c,role,x0,y0,w,h,x1:x0+w-1,y1:y0+h-1};rooms.push(r);return r};
 best.forEach((c,i)=>mk(c,roles[i]));for(let i=0;i<L-1;i++)edges.push({a:i,b:i+1,main:1});
 // 分支：鑰匙（主線 1..L-3 旁）、寶庫／泉水、隱藏
 const free=ci=>[[1,0],[0,1],[0,-1],[-1,0]].map(d=>[rooms[ci].c[0]+d[0],rooms[ci].c[1]+d[1]]).filter(p=>p[0]>=0&&p[1]>=0&&p[0]<MW&&p[1]<MH&&!used.has(p+""));
 const branch=(role,lo,hi)=>{const cand=[];for(let i=lo;i<=hi;i++)for(const p of free(i))cand.push([i,p]);if(!cand.length)return null;const[i,p]=cand[Math.floor(R()*cand.length)];used.add(p+"");const r=mk(p,role);edges.push({a:i,b:r.i,br:role});return r};
 branch("key",1,Math.max(1,L-3));branch(R()<.5?"rest":"treasure",1,L-2);branch("hidden",0,L-2);if(R()<.6)branch("treasure",0,L-2);
 // 圖塊
 const GW=MW*CS,T=new Uint8Array(GW*GW);for(const r of rooms)for(let y=r.y0;y<=r.y1;y++)for(let x=r.x0;x<=r.x1;x++)T[y*GW+x]=1;
 const gates=[];
 for(const e of edges){const a=rooms[e.a],b=rooms[e.b],hz=a.c[1]==b.c[1],tiles=[];
  if(hz){const L0=a.c[0]<b.c[0]?a:b,R0=L0===a?b:a,lo=Math.max(L0.y0,R0.y0),hi=Math.min(L0.y1,R0.y1),y=Math.floor((lo+hi)/2);for(let x=L0.x1+1;x<R0.x0;x++)tiles.push([x,y])}
  else{const U=a.c[1]<b.c[1]?a:b,D0=U===a?b:a,lo=Math.max(U.x0,D0.x0),hi=Math.min(U.x1,D0.x1),x=Math.floor((lo+hi)/2);for(let y=U.y1+1;y<D0.y0;y++)tiles.push([x,y])}
  if(a.c[0]>b.c[0]||a.c[1]>b.c[1])tiles.reverse();// tiles 由 a 往 b
  for(const[x,y]of tiles)T[y*GW+x]=2;e.tiles=tiles;
  const gt=(x,y,k,need)=>{T[y*GW+x]=k==="crack"?4:3;gates.push({x,y,k,hz,need,e,open:0})};
  if(e.br=="hidden"){const[x,y]=tiles[0];gt(x,y,"crack",{})}
  else if(e.main){const ra=a.role,nd={};if(/fight|puzzle/.test(ra))nd.room=e.a;if(b.role=="boss")nd.key=1;if(nd.room!=null||nd.key){const[x,y]=tiles[tiles.length-1];gt(x,y,nd.key?"lock":"seal",nd)}}}
 return{rooms,edges,T,GW,gates,CS}}
function dgW(L,tx,ty){if(tx<0||ty<0||tx>=L.GW||ty>=L.GW)return 0;return L.T[ty*L.GW+tx]}
function dgGate(tx,ty){return DG.gates.find(g=>g.x==tx&&g.y==ty)}
function dgOpenT(tx,ty){const v=dgW(DG.L,tx,ty);if(v==1||v==2)return true;if(v==3||v==4){const g=dgGate(tx,ty);return!!(g&&g.open)}return false}
function dgBlocked(x,z){const r=.3;for(const[dx,dz]of[[-r,-r],[r,-r],[-r,r],[r,r]])if(!dgOpenT(Math.floor((x+dx)/2),Math.floor((z+dz)/2)))return true;for(const c of DG.cir)if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return true;return false}
function dgRC(r){return[(r.x0+r.w/2)*2,(r.y0+r.h/2)*2]}
function dgRoomAt(x,z){const tx=Math.floor(x/2),ty=Math.floor(z/2);return DG.L.rooms.find(r=>tx>=r.x0&&tx<=r.x1&&ty>=r.y0&&ty<=r.y1)}
// ---------- 進度 ----------
function dgRun(){const g=dgG()[DGD[DG.i].id];if(!g.run)g.run={seed:Math.floor(Math.random()*1e9)+1,cl:{},pz:{},ch:{},cr:{},key:0,heal:0,boss:0,vis:{},t0:Date.now()};return g.run}
function dgDone(i){const r=DG.L.rooms[i],u=dgRun();if(/fight/.test(r.role))return!!u.cl[i];if(/puzzle/.test(r.role))return!!u.pz[i];return true}
function dgGateCheck(){const u=dgRun();for(const g of DG.gates){if(g.open)continue;let ok=0;if(g.k=="crack")ok=!!u.cr[g.x+","+g.y];else{ok=1;if(g.need.room!=null&&!dgDone(g.need.room))ok=0;if(g.need.key&&!u.key)ok=0}if(ok){g.open=1;g.t=0;if(DG.on&&g.k!="crack"){dgSfx("gate");dgToast(g.k=="lock"?"🗝️ 鑰匙門開啟了":"✦ 封印解除，石門升起")}}}}
// ---------- 貼圖 ----------
function dgStone(c1,c2,seed,brick){return(x,W,H)=>{const R=inrRng(seed);x.fillStyle=c2;x.fillRect(0,0,W,H);const rows=brick?8:4,cols=brick?4:4,rh=H/rows;
 for(let j=0;j<rows;j++){const off=brick&&j%2?W/cols/2:0;for(let i=-1;i<=cols;i++){const bw=W/cols,x0=i*bw+off+2,y0=j*rh+2,ww=bw-4,hh=rh-4;const v=R()*.25-.12;x.fillStyle=c1;x.globalAlpha=.85+v;x.fillRect(x0,y0,ww,hh);x.globalAlpha=1;
  for(let k=0;k<40;k++){x.fillStyle=R()<.5?"rgba(255,255,255,.05)":"rgba(0,0,0,.08)";x.fillRect(x0+R()*ww,y0+R()*hh,2+R()*5,2+R()*4)}
  const g=x.createLinearGradient(0,y0,0,y0+hh);g.addColorStop(0,"rgba(255,255,255,.08)");g.addColorStop(1,"rgba(0,0,0,.18)");x.fillStyle=g;x.fillRect(x0,y0,ww,hh);
  if(R()<.18){x.strokeStyle="rgba(0,0,0,.35)";x.lineWidth=1.5;x.beginPath();let px=x0+R()*ww,py=y0;x.moveTo(px,py);for(let s=0;s<5;s++){px+=(R()-.5)*14;py+=hh/5;x.lineTo(px,py)}x.stroke()}}}
 // 苔／污漬
 for(let k=0;k<26;k++){const gx=R()*W,gy=R()*H,r=10+R()*40,g=x.createRadialGradient(gx,gy,0,gx,gy,r);g.addColorStop(0,"rgba(20,30,20,.18)");g.addColorStop(1,"rgba(20,30,20,0)");x.fillStyle=g;x.fillRect(gx-r,gy-r,r*2,r*2)}}}
function dgCrackTex(T){return inrTex(256,512,(x,W,H)=>{dgStone(T.wall,T.w2,91,1)(x,W,H);const R=inrRng(5);x.strokeStyle="rgba(10,6,4,.85)";x.lineWidth=4;x.shadowColor=T.fl2;x.shadowBlur=10;
 for(let b=0;b<5;b++){x.beginPath();let px=W/2+(R()-.5)*30,py=H*.25+R()*H*.2;x.moveTo(px,py);for(let s=0;s<7;s++){px+=(R()-.5)*60;py+=H*.07*(R()<.5?1:-.4);x.lineTo(px,py)}x.stroke()}x.shadowBlur=0})}
function dgGlyphTex(ch,col,lit){return inrTex(128,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.shadowColor=col;x.shadowBlur=lit?24:6;x.fillStyle=lit?"#fff":col;x.globalAlpha=lit?1:.75;x.font=`900 84px "Noto Serif TC",serif`;x.textAlign="center";x.textBaseline="middle";x.fillText(ch,W/2,H/2+4)})}
const DG_GL=[["◆","#ff6a6a"],["▲","#6ad0ff"],["●","#ffd24a"],["✦","#b88aff"]];
// ---------- 場景建造 ----------
function dgBuild(sc){const L=DG.L,T=DG_TH[DGD[DG.i].th],GW=L.GW,u=dgRun(),R=inrRng(u.seed^77);DG.cir=[];DG.act=[];DG.anim=[];DG.foes=[];DG.torch=[];DG.gates=L.gates.map(g=>Object.assign({},g));
 const wT=inrTex(256,512,dgStone(T.wall,T.w2,17,1),[1,1]),fT=inrTex(512,512,dgStone(T.fl,T.f2,23,0),[1,1]);
 const wM=new THREE.MeshStandardMaterial({map:wT,roughness:.88,metalness:0,color:0xffffff}),fM=new THREE.MeshStandardMaterial({map:fT,roughness:.75,metalness:0}),cM=new THREE.MeshStandardMaterial({color:0x0b0a0c,roughness:1});
 const walk=[];for(let y=0;y<GW;y++)for(let x=0;x<GW;x++)if(L.T[y*GW+x])walk.push([x,y]);
 // 地板＋天花板
 const fl=new THREE.InstancedMesh(new THREE.BoxGeometry(2,.2,2),fM,walk.length),cl=new THREE.InstancedMesh(new THREE.BoxGeometry(2,.2,2),cM,walk.length),m4=new THREE.Matrix4();
 walk.forEach(([x,y],i)=>{m4.makeRotationY(((x*7+y*3)%4)*Math.PI/2);m4.setPosition(x*2+1,-.1,y*2+1);fl.setMatrixAt(i,m4);m4.makeTranslation(x*2+1,4.5,y*2+1);cl.setMatrixAt(i,m4)});fl.receiveShadow=true;sc.add(fl);sc.add(cl);
 // 牆＋柱
 const segs=[],posts=new Map();for(const[x,y]of walk)for(const[dx,dy,ry]of[[1,0,Math.PI/2],[-1,0,Math.PI/2],[0,1,0],[0,-1,0]]){if(dgW(L,x+dx,y+dy))continue;const cx=x*2+1+dx,cz=y*2+1+dy;segs.push([cx,cz,ry,x,y,dx,dy]);
  const ends=dx?[[cx,cz-1],[cx,cz+1]]:[[cx-1,cz],[cx+1,cz]];for(const p of ends)posts.set(p+"",p)}
 const wl=new THREE.InstancedMesh(new THREE.BoxGeometry(2,4.4,.4),wM,segs.length);segs.forEach((s,i)=>{m4.makeRotationY(s[2]);m4.setPosition(s[0],2.2,s[1]);wl.setMatrixAt(i,m4)});wl.castShadow=wl.receiveShadow=true;sc.add(wl);
 const pM=new THREE.MeshStandardMaterial({map:wT,roughness:.8,color:0xd8d0c8}),pl=new THREE.InstancedMesh(new THREE.BoxGeometry(.62,4.5,.62),pM,posts.size);let pi=0;for(const p of posts.values()){m4.makeTranslation(p[0],2.25,p[1]);pl.setMatrixAt(pi++,m4)}sc.add(pl);
 // 牆腳飾帶
 const tr=new THREE.InstancedMesh(new THREE.BoxGeometry(2,.22,.55),new THREE.MeshStandardMaterial({color:new THREE.Color(T.w2),roughness:.9}),segs.length);segs.forEach((s,i)=>{m4.makeRotationY(s[2]);m4.setPosition(s[0],.11,s[1]);tr.setMatrixAt(i,m4)});sc.add(tr);
 // 火把（房間牆面每 3 段一支）
 const flT=INR.haloT||inrTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,w,h)});DG.halo=flT;
 const brM=new THREE.MeshStandardMaterial({color:0x2a2420,metalness:.6,roughness:.5});
 segs.forEach((s,i)=>{const[cx,cz,ry,x,y,dx,dy]=s;if(L.T[y*GW+x]!=1||(x*3+y*5)%3)return;const ix=cx-dx*.32,iz=cz-dy*.32;
  inrAdd(sc,new THREE.CylinderGeometry(.05,.035,.55,6),brM,ix,2.35,iz,{rx:dy?-dy*.5:0,rz:dx?dx*.5:0,ns:1});inrAdd(sc,new THREE.CylinderGeometry(.11,.06,.14,8),brM,ix-dx*.12,2.62,iz-dy*.12,{ns:1});
  const f=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,color:T.tl,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));f.position.set(ix-dx*.12,2.86,iz-dy*.12);f.scale.set(.55,.8,1);sc.add(f);
  const c=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,color:0xffffff,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));c.position.copy(f.position);c.position.y-=.05;c.scale.set(.2,.32,1);sc.add(c);
  DG.torch.push({p:new THREE.Vector3(ix-dx*.35,2.9,iz-dy*.35),f,c,s:Math.random()*9})});
 for(let i=0;i<8;i++){const l=new THREE.PointLight(T.tl,0,12,1.4);sc.add(l);DG.lights.push(l)}
 // 房間內容
 const stoneM=new THREE.MeshStandardMaterial({color:0x8a8580,roughness:.85,map:wT}),accM=new THREE.MeshStandardMaterial({color:T.acc,emissive:T.acc,emissiveIntensity:.9,roughness:.3});
 for(const r of L.rooms){const[cx,cz]=dgRC(r);
  // 裝飾：碎石、斷柱、主題物件
  const n=2+Math.floor(R()*3);for(let k=0;k<n;k++){const ex=(r.x0+.6+R()*(r.w-1.2))*2,ez=(r.y0+.6+R()*(r.h-1.2))*2;if(Math.hypot(ex-cx,ez-cz)<3)continue;const edge=Math.min(ex-r.x0*2,(r.x1+1)*2-ex,ez-r.y0*2,(r.y1+1)*2-ez);if(edge>1.6)continue;
   const t=R();if(t<.45){const h=.6+R()*2.2;inrAdd(sc,new THREE.CylinderGeometry(.34,.4,h,10),stoneM,ex,h/2,ez);DG.cir.push([ex,ez,.42])}else{for(let q=0;q<4;q++)inrAdd(sc,new THREE.DodecahedronGeometry(.12+R()*.2,0),stoneM,ex+(R()-.5)*.8,.1,ez+(R()-.5)*.8,{ry:R()*6})}}
  dgDeco(sc,r,T,R);
  const role=r.role;
  if(role=="start"){// 出口階梯
   const sx=cx,sz=r.y0*2+.9;for(let k=0;k<4;k++)inrAdd(sc,new THREE.BoxGeometry(2.2,.25,.5),stoneM,sx,.12+k*.25,sz+.35-k*.32);
   const g0=new THREE.Sprite(new THREE.SpriteMaterial({map:flT,color:0xfff2c0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.8}));g0.position.set(sx,2.2,sz-.4);g0.scale.set(3,3.4,1);sc.add(g0);
   DG.act.push({x:sx,z:sz+1.2,r:1.6,lab:"⬆ 離開地城",fn:()=>dgExit()});DG.spawn=[cx,cz+1]}
  if(/fight/.test(role)&&!u.cl[r.i]){const k=role=="fight2"?3:2;for(let q=0;q<k;q++){const id=DGD[DG.i].foe[Math.floor(R()*DGD[DG.i].foe.length)];dgFoe(sc,r,id,cx+(q-(k-1)/2)*1.8,cz+(R()-.5)*1.5,1+DG.L.rooms.indexOf(r))}}
  if(role=="puzzle")dgPlates(sc,r,cx,cz,T);
  if(role=="puzzle2")dgBraziers(sc,r,cx,cz,T,R);
  if(role=="treasure"||role=="key"||role=="hidden")dgChest(sc,r,cx,cz,role);
  if(role=="rest")dgSpring(sc,r,cx,cz,T);
  if(role=="boss")dgBoss(sc,r,cx,cz,T)}
 // 門
 for(const g of DG.gates)dgGateMesh(sc,g,T,wT);
 // 浮塵
 {const N=420,pos=new Float32Array(N*3);walk.forEach(()=>0);for(let i=0;i<N;i++){const w=walk[Math.floor(Math.random()*walk.length)];pos[i*3]=w[0]*2+Math.random()*2;pos[i*3+1]=Math.random()*4;pos[i*3+2]=w[1]*2+Math.random()*2}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));const P=new THREE.Points(g,new THREE.PointsMaterial({size:.05,color:new THREE.Color(T.fl2),transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));sc.add(P);
  DG.anim.push((t,dt)=>{const a=g.attributes.position;for(let i=0;i<N;i++){a.array[i*3+1]+=dt*(DGD[DG.i].th=="ice"?-.25:.12);if(a.array[i*3+1]>4.2)a.array[i*3+1]=0;if(a.array[i*3+1]<0)a.array[i*3+1]=4.2;a.array[i*3]+=Math.sin(t+i)*dt*.05}a.needsUpdate=true})}}
function dgDeco(sc,r,T,R){const th=DGD[DG.i].th,[cx,cz]=dgRC(r);
 if(th=="sewer"){// 水渠與水窪
  const wm=new THREE.MeshStandardMaterial({color:0x2a5a66,roughness:.05,metalness:.35,transparent:true,opacity:.72});for(let k=0;k<2;k++){const m=inrAdd(sc,new THREE.CircleGeometry(.6+R()*.9,24),wm,(r.x0+.8+R()*(r.w-1.6))*2,.012,(r.y0+.8+R()*(r.h-1.6))*2,{rx:-Math.PI/2,ns:1})}
  if(r.role!="boss"&&r.role!="puzzle"){const ch=inrAdd(sc,new THREE.PlaneGeometry(.9,r.h*2-.6),new THREE.MeshStandardMaterial({color:0x1f4a55,roughness:.02,metalness:.5,emissive:0x0a2a33}),r.x0*2+.9,.015,cz,{rx:-Math.PI/2,ns:1});DG.anim.push(t=>{ch.material.emissive.setRGB(.04,.16+.04*Math.sin(t*2),.2)})}}
 if(th=="lava"){const lm=new THREE.MeshBasicMaterial({color:0xff6a1a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});for(let k=0;k<5;k++){const x=(r.x0+.5+R()*(r.w-1))*2,z=(r.y0+.5+R()*(r.h-1))*2;if(Math.hypot(x-cx,z-cz)<2.5)continue;const m=inrAdd(sc,new THREE.PlaneGeometry(.12,1+R()*1.6),lm,x,.02,z,{rx:-Math.PI/2,ns:1});m.rotation.z=R()*3;DG.anim.push(t=>{lm.opacity=.65+.25*Math.sin(t*1.7)})}}
 if(th=="ice"){const im=new THREE.MeshStandardMaterial({color:0xbfe8ff,emissive:0x3a8ab8,emissiveIntensity:.6,roughness:.1,metalness:.1,transparent:true,opacity:.85});for(let k=0;k<4;k++){const x=(r.x0+.4+R()*(r.w-.8))*2,z=(r.y0+.4+R()*(r.h-.8))*2;const edge=Math.min(x-r.x0*2,(r.x1+1)*2-x,z-r.y0*2,(r.y1+1)*2-z);if(edge>1.4)continue;for(let q=0;q<3;q++){const h=.6+R()*1.4;inrAdd(sc,new THREE.ConeGeometry(.16+R()*.14,h,5),im,x+(R()-.5)*.6,h/2,z+(R()-.5)*.6,{rz:(R()-.5)*.5,rx:(R()-.5)*.5})}DG.cir.push([x,z,.45])}}}
function dgGateMesh(sc,g,T,wT){const x=g.x*2+1,z=g.y*2+1,G0=new THREE.Group();G0.position.set(x,0,z);if(g.hz)G0.rotation.y=Math.PI/2;sc.add(G0);g.m=G0;
 if(g.k=="crack"){const b=inrAdd(G0,new THREE.BoxGeometry(2.05,4.4,1.9),new THREE.MeshStandardMaterial({map:dgCrackTex(T),roughness:.9}),0,2.2,0);g.body=b;
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:T.tl,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.0}));gl.scale.set(2.2,3,1);gl.position.set(0,1.8,0);G0.add(gl);g.gl=gl;return}
 const bar=new THREE.MeshStandardMaterial({color:g.k=="lock"?0x8a6a2a:0x3a3440,metalness:.75,roughness:.35}),P=new THREE.Group();G0.add(P);g.body=P;
 for(let i=0;i<7;i++)inrAdd(P,new THREE.CylinderGeometry(.045,.045,4.1,8),bar,-.84+i*.28,2.05,0);for(const y of[.5,1.8,3.1,3.95])inrAdd(P,new THREE.BoxGeometry(2,.1,.1),bar,0,y,0);
 const em=new THREE.MeshBasicMaterial({map:dgGlyphTex(g.k=="lock"?"🔒":"✦",g.k=="lock"?"#ffd24a":"#b88aff",0),transparent:true,depthWrite:false});inrAdd(P,new THREE.PlaneGeometry(.8,.8),em,0,2.2,.08,{ns:1});const em2=inrAdd(P,new THREE.PlaneGeometry(.8,.8),em,0,2.2,-.08,{ns:1,ry:Math.PI});
 // 門框
 const fm=new THREE.MeshStandardMaterial({map:wT,roughness:.8});inrAdd(G0,new THREE.BoxGeometry(2.3,.5,.7),fm,0,4.25,0)}
function dgChest(sc,r,cx,cz,role){const u=dgRun(),k=r.i+"",G0=new THREE.Group();G0.position.set(cx,0,cz);sc.add(G0);const gold=role=="hidden";
 const wood=new THREE.MeshStandardMaterial({color:gold?0x5a2a6a:0x6a3e1e,roughness:.6}),met=new THREE.MeshStandardMaterial({color:gold?0xffd24a:0xc8a050,metalness:.85,roughness:.3});
 inrAdd(G0,new THREE.BoxGeometry(1.1,.6,.72),wood,0,.3,0);for(const x of[-.42,.42])inrAdd(G0,new THREE.BoxGeometry(.08,.64,.76),met,x,.31,0);
 const lid=new THREE.Group();lid.position.set(0,.6,-.36);G0.add(lid);inrAdd(lid,new THREE.CylinderGeometry(.36,.36,1.1,16,1,false,0,Math.PI),wood,0,0,.36,{rz:Math.PI/2});for(const x of[-.42,.42])inrAdd(lid,new THREE.CylinderGeometry(.38,.38,.08,16,1,false,0,Math.PI),met,x,0,.36,{rz:Math.PI/2});
 inrAdd(G0,new THREE.BoxGeometry(.16,.2,.06),met,0,.55,.38);DG.cir.push([cx,cz,.65]);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:gold?0xffc8ff:0xffe0a0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.7}));gl.position.set(0,.6,0);gl.scale.set(2.2,1.6,1);G0.add(gl);
 if(u.ch[k]){lid.rotation.x=-1.9;gl.visible=false}
 DG.anim.push(t=>{if(!u.ch[k])gl.material.opacity=.45+.25*Math.sin(t*2.4)});
 DG.act.push({x:cx,z:cz+1,r:1.5,lab:role=="key"?"🗝️ 打開寶箱":gold?"✨ 打開古老的寶箱":"📦 打開寶箱",ok:()=>!u.ch[k],fn:()=>{u.ch[k]=1;gl.visible=false;dgSfx("chest");let a=0;const an=(t,dt)=>{a=Math.min(1,a+dt*2.2);lid.rotation.x=-1.9*Math.sin(a*Math.PI/2);return a<1};DG.tw=(DG.tw||[]).concat([an]);dgLoot(role);save()}})}
function dgSpring(sc,r,cx,cz,T){const u=dgRun(),st=new THREE.MeshStandardMaterial({color:0xa8a49c,roughness:.8});inrAdd(sc,new THREE.TorusGeometry(1.15,.18,10,32),st,cx,.18,cz,{rx:Math.PI/2});
 const w=inrAdd(sc,new THREE.CircleGeometry(1.1,32),new THREE.MeshStandardMaterial({color:0x5ad8ff,emissive:0x2a9ad8,emissiveIntensity:.8,roughness:.05,transparent:true,opacity:.85}),cx,.2,cz,{rx:-Math.PI/2,ns:1});DG.cir.push([cx,cz,1.35]);
 const L0=new THREE.PointLight(0x7ae0ff,1.2,7,2);L0.position.set(cx,1,cz);sc.add(L0);DG.anim.push(t=>{w.material.emissiveIntensity=.6+.3*Math.sin(t*1.5)});
 DG.act.push({x:cx,z:cz+1.6,r:1.4,lab:"💧 以泉水回復隊伍",ok:()=>!u.heal,fn:()=>{u.heal=1;G.team.forEach(i=>{const m=G.mons[i];if(m){m.hp=mh(m);m.st=null}});save();dgToast("💧 泉水的光芒治癒了全隊");dgSfx("heal")}})}
function dgPlates(sc,r,cx,cz,T){const u=dgRun(),k=r.i;let st=u.pz["s"+k];if(!st){const R=inrRng(u.seed+k*31);st=[1,1,1,1,1];for(let q=0;q<3;q++){const j=Math.floor(R()*5);for(const d of[-1,0,1])st[(j+d+5)%5]^=1}if(st.every(v=>v))st[0]=0;u.pz["s"+k]=st}
 if(u.pz[k])st=[1,1,1,1,1];DG.plates={r,st,on:-1,m:[]};
 const base=new THREE.MeshStandardMaterial({color:0x4a4650,roughness:.7});
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2,x=cx+Math.cos(a)*2.3,z=cz+Math.sin(a)*2.3;inrAdd(sc,new THREE.CylinderGeometry(.62,.68,.12,6),base,x,.06,z);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(.52,.52,.04,6),new THREE.MeshStandardMaterial({color:0x2a2830,emissive:new THREE.Color(T.acc),emissiveIntensity:0,roughness:.4}));top.position.set(x,.14,z);sc.add(top);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(.8,.8),new THREE.MeshBasicMaterial({map:dgGlyphTex(DG_GL[i%4][0],T.fl2,1),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));gl.rotation.x=-Math.PI/2;gl.position.set(x,.17,z);sc.add(gl);DG.plates.m.push({x,z,top,gl})}
 // 中央石碑
 inrAdd(sc,new THREE.BoxGeometry(.7,1.5,.3),base,cx,.75,cz);DG.cir.push([cx,cz,.5]);DG.act.push({x:cx,z:cz+.9,r:1.1,lab:"📜 調查石碑",fn:()=>dgSay("石碑上刻著古老的文字：「五印同輝之時，封印之門將為你升起。」\n（踩上符文石板會讓它和兩側相鄰的石板一起翻轉。）")});dgPlateShow()}
function dgPlateShow(){const P=DG.plates;if(!P)return;P.m.forEach((m,i)=>{const on=P.st[i];m.top.material.emissiveIntensity=on?1.4:0;m.gl.material.opacity=on?.95:.12})}
function dgPlateStep(){const P=DG.plates;if(!P)return;const u=dgRun();if(u.pz[P.r.i])return;let on=-1;P.m.forEach((m,i)=>{if(Math.hypot(DG.p.x-m.x,DG.p.z-m.z)<.55)on=i});
 if(on>=0&&on!=P.on){for(const d of[-1,0,1])P.st[(on+d+5)%5]^=1;dgSfx("plate");dgPlateShow();if(P.st.every(v=>v)){u.pz[P.r.i]=1;dgToast("✦ 五道符文同時亮起！");dgSfx("solve");dgGateCheck();save()}}P.on=on}
function dgBraziers(sc,r,cx,cz,T,R){const u=dgRun(),k=r.i,ord=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(R()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
 const pos=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[cx+a*(r.w-1.3),cz+b*(r.h-1.3)]),gl=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(R()*(i+1));[gl[i],gl[j]]=[gl[j],gl[i]]}
 const B0={r,ord,i:0,b:[]};DG.braz=B0;const met=new THREE.MeshStandardMaterial({color:0x2e2a28,metalness:.6,roughness:.45});
 pos.forEach(([x,z],q)=>{inrAdd(sc,new THREE.CylinderGeometry(.12,.2,1,8),met,x,.5,z);inrAdd(sc,new THREE.CylinderGeometry(.42,.22,.3,12),met,x,1.1,z);DG.cir.push([x,z,.45]);
  const g=DG_GL[gl[q]],sp=new THREE.Sprite(new THREE.SpriteMaterial({map:dgGlyphTex(g[0],g[1],0),transparent:true,depthWrite:false}));sp.position.set(x,2,z);sp.scale.set(.6,.6,1);sc.add(sp);
  const f=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:new THREE.Color(g[1]),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));f.position.set(x,1.45,z);f.scale.set(.9,1.3,1);f.visible=false;sc.add(f);
  const b={x,z,g:gl[q],f,sp,lit:0};B0.b.push(b);DG.act.push({x,z,r:1.3,lab:`🔥 點燃燭台（${g[0]}）`,ok:()=>!u.pz[k]&&!b.lit,fn:()=>dgLight(b)})});
 // 壁畫：符號順序
 const mx=cx,mz=r.y0*2+.25,tx=inrTex(512,192,(x,W,H)=>{x.fillStyle="#2a2420";x.fillRect(0,0,W,H);x.strokeStyle="#c8a060";x.lineWidth=6;x.strokeRect(6,6,W-12,H-12);x.font=`900 92px "Noto Serif TC",serif`;x.textAlign="center";x.textBaseline="middle";ord.forEach((o,i)=>{const g=DG_GL[o];x.fillStyle=g[1];x.shadowColor=g[1];x.shadowBlur=14;x.fillText(g[0],W*(i+.5)/4,H/2+6)});x.shadowBlur=0;x.fillStyle="#c8a060";x.font="700 22px serif";for(let i=1;i<4;i++)x.fillText("›",W*i/4,H/2)});
 inrAdd(sc,new THREE.PlaneGeometry(3,1.1),new THREE.MeshStandardMaterial({map:tx,roughness:.8,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.35}),mx,2.3,mz,{ns:1});
 DG.act.push({x:mx,z:mz+1.2,r:1.4,lab:"🖼️ 調查壁畫",fn:()=>dgSay("壁畫上依序畫著四個發光的符號。\n旁邊的小字寫著：「依循先人的順序，喚醒沉睡的火焰。」")});
 if(u.pz[k])B0.b.forEach(b=>{b.lit=1;b.f.visible=true})}
function dgLight(b){const B0=DG.braz,u=dgRun();if(b.g==B0.ord[B0.i]){b.lit=1;b.f.visible=true;B0.i++;dgSfx("plate");if(B0.i>=4){u.pz[B0.r.i]=1;dgToast("🔥 四座燭台同時燃起！");dgSfx("solve");dgGateCheck();save()}}
 else{B0.b.forEach(x=>{x.lit=0;x.f.visible=false});B0.i=0;dgSfx("fail");dgToast("💨 火焰熄滅了……順序不對")}}
// ---------- 敵人 ----------
function dgFoe(sc,r,id,x,z,dep){const A={id,h:1.15*1.1,root:new THREE.Group(),mats:[],yaw:0,fl:0,o:{},ok:0},F={A,r,id,x,z,hx:x,hz:z,tx:x,tz:z,tm:0,st:{},dep};DG.foes.push(F);sc.add(A.root);
 const aura=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:0x8a3aff,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));aura.scale.set(2.2,2.2,1);aura.position.y=.6;A.root.add(aura);F.aura=aura;
 const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.75,32),new THREE.MeshBasicMaterial({color:0xb06aff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;A.root.add(ring);F.ring=ring;
 const wisp=()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshStandardMaterial({color:0x1a0a2a,emissive:0x6a2aff,emissiveIntensity:.8,roughness:.3}));m.position.y=.7;A.root.add(m);A.body=m;A.ok=0;F.wisp=m};
 if(typeof d3HasM=="function"&&!d3HasM(id)){wisp();return F}
 d3Model(id,false).then(g=>{if(!DG.on||!DG.foes.includes(F))return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);
  q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x0=>{const c=x0.clone();if(c.transparent&&!c.alphaTest)c.alphaTest=.3;if(c.color)c.color.multiplyScalar(.3);if(c.emissive){c.emissive.setRGB(.32,.07,.5)}A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});
  A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);d3Fit(A,q,g.animations,A.h);dgCap(q,2.2,2.4);dgShade(q,A,.48);A.ok=1}).catch(()=>wisp());return F}
function dgFoeStep(t,dt){const P=DG.p;for(const F of DG.foes){if(F.dead){F.dt=(F.dt||0)+dt;const s=Math.max(.001,1-F.dt*1.4);F.A.root.scale.setScalar(s);F.A.root.position.y=F.dt*.8;if(s<=.002){F.A.root.parent&&F.A.root.parent.remove(F.A.root);F.gone=1}continue}
 const d=Math.hypot(P.x-F.x,P.z-F.z),rm=dgRoomAt(P.x,P.z),aggro=!DG.busy&&rm===F.r&&d<6;let sp=.9;
 if(aggro){F.tx=P.x;F.tz=P.z;sp=2.4}else{F.tm-=dt;if(F.tm<=0){F.tm=2+Math.random()*2.5;F.tx=F.hx+(Math.random()-.5)*3;F.tz=F.hz+(Math.random()-.5)*3}}
 const dx=F.tx-F.x,dz=F.tz-F.z,L=Math.hypot(dx,dz);if(L>.3){const nx=F.x+dx/L*sp*dt,nz=F.z+dz/L*sp*dt;if(!dgBlocked(nx,nz)){F.x=nx;F.z=nz}}
 const lx=aggro||L<.3?P.x:F.tx,lz=aggro||L<.3?P.z:F.tz;
 if(F.A.ok)atPose(F.A,F.x,0,F.z,lx,lz,dt,t,F.st);else{F.A.root.position.set(F.x,0,F.z);if(F.wisp)F.wisp.position.y=.7+Math.sin(t*3+F.x)*.15}
 F.aura.material.opacity=.4+.2*Math.sin(t*3+F.z);if(F.A.ok){const e=.75+.25*Math.sin(t*2.4+F.x);for(const m of F.A.mats)if(m.emissive&&m.userData.dgs)m.emissive.setRGB(.16*e,.03*e,.26*e)}F.ring.scale.setScalar(1+.1*Math.sin(t*4));
 if(aggro&&d<1.35&&!DG.busy)dgFight(F.r)}
 DG.foes=DG.foes.filter(F=>!F.gone)}
function dgLvBase(){let a=5;try{a=avgL()}catch(e){}return Math.max(DGD[DG.i].lv,a)}
function dgMk(id,L,hb){const f=mk(id,Math.max(2,Math.min(LM,Math.round(L))));bst(f,1);f.sh=1;if(hb)f.hb=hb;f.hp=mh(f);return f}
async function dgFight(r){if(DG.busy)return;const fs=DG.foes.filter(F=>F.r===r&&!F.dead);if(!fs.length)return;const base=dgLvBase();
 const foes=fs.map((F,i)=>dgMk(F.id,base+F.dep*1.5+i,1.25));const res=await dgBattle(foes,"影化的寶可夢擋住了去路！");
 if(res=="win"){dgRun().cl[r.i]=1;fs.forEach(F=>F.dead=1);dgToast("⚔️ 房間淨空");dgGateCheck();save()}else if(res=="none"){dgNoTeam();fs.forEach(F=>{F.x=F.hx;F.z=F.hz})}else dgDefeat()}
function dgNoTeam(){DG.p.x=DG.spawn[0];DG.p.z=DG.spawn[1];DG.cpos=null;dgToast("隊伍裡沒有能戰鬥的寶可夢……先回到入口吧")}
async function dgBattle(foes,msg){if(!G.team.some(u=>G.mons[u]&&G.mons[u].hp>0))G.team.forEach(u=>{const m=G.mons[u];if(m){m.hp=mh(m);m.st=null}});
 DG.busy=1;DG.br=null;const root=document.getElementById("dgRoot");const fd=root.querySelector("#dgFade");fd.style.opacity=1;await new Promise(r=>setTimeout(r,380));
 root.style.display="none";cancelAnimationFrame(DG.raf);DG.pause=1;
 try{STX={ow:1};start("wild",foes,"");if(B){B.gmode=-3;B.dgq=1;B.log=[msg];try{draw()}catch(e){}}}catch(e){console.error(e)}
 await new Promise(r=>setTimeout(r,60));let ok=!!(B&&B.dgq&&S!="world"&&S!="home");if(ok)while(S!="world")await new Promise(r=>setTimeout(r,250));if(!ok)DG.br="none";
 S="inr";try{draw()}catch(e){}root.style.display="";DG.pause=0;DG.lt=performance.now();DG.cpos=null;const loop=tm=>{if(!DG.on||DG.pause)return;DG.raf=requestAnimationFrame(loop);try{dgStep(tm)}catch(e){console.error("dg",e)}};DG.raf=requestAnimationFrame(loop);
 setTimeout(()=>{fd.style.opacity=0},120);DG.busy=0;return DG.br||"lose"}
{const _w=win;win=function(){if(B&&B.dgq)DG.br="win";return _w.apply(this,arguments)}}
{const _l=lose;lose=function(){if(B&&B.dgq){DG.br="lose";try{const m=G.money;const r=_l.apply(this,arguments);G.money=m;return r}catch(e){}}return _l.apply(this,arguments)}}
function dgDefeat(){G.team.forEach(u=>{const m=G.mons[u];if(m){m.hp=mh(m);m.st=null}});DG.p.x=DG.spawn[0];DG.p.z=DG.spawn[1];DG.cpos=null;dgToast("💫 你在地城中倒下了……醒來時回到了入口大廳");
 for(const F of DG.foes){F.x=F.hx;F.z=F.hz}save()}
// 影化上色（d3Fit 後其他層可能換過材質，這裡最後再複製＋上色一次）
function dgShade(q,A,k){A.mats=[];q.traverse(n=>{if(!n.isMesh)return;const one=m=>{if(m.userData.dgs)return m;const c=m.clone();c.userData=Object.assign({},m.userData,{dgs:1});if(c.uniforms&&m.uniforms)c.uniforms=m.uniforms;if(c.color)c.color.multiplyScalar(k);if(c.emissive){c.emissive.setRGB(.16,.03,.26);if(c.emissiveMap)c.emissiveMap=null}if(c.color)c.color.multiply(new THREE.Color(.7,.55,.95));A.mats.push(c);return c};n.material=Array.isArray(n.material)?n.material.map(one):one(n.material)})}
// 模型大小上限（高度、水平寬度），並讓腳底貼地
function dgCap(q,H,Wd){try{q.updateMatrixWorld(true);let b=d3BBox(q),sz=b.getSize(new THREE.Vector3());const k=Math.min(1,H/Math.max(.01,sz.y),Wd/Math.max(.01,sz.x,sz.z));if(k<1){q.scale.multiplyScalar(k);q.position.multiplyScalar(k)}q.updateMatrixWorld(true);b=d3BBox(q);const py=new THREE.Vector3().setFromMatrixPosition(q.parent.matrixWorld).y;q.position.y-=b.min.y-py}catch(e){}}
// ---------- 守護者 ----------
function dgBoss(sc,r,cx,cz,T){const u=dgRun(),d=DGD[DG.i];DG.bossR=r;
 const st=new THREE.MeshStandardMaterial({color:0x5a5560,roughness:.7});for(let k=0;k<3;k++)inrAdd(sc,new THREE.CylinderGeometry(2.4-k*.5,2.5-k*.5,.18,8),st,cx,.09+k*.18,cz-2.4);
 const ring=new THREE.Mesh(new THREE.RingGeometry(3.2,3.5,64),new THREE.MeshBasicMaterial({color:T.acc,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(cx,.03,cz);sc.add(ring);DG.anim.push(t=>{ring.rotation.z=t*.2;ring.material.opacity=.35+.15*Math.sin(t*2)});
 if(!u.boss){const A={id:d.boss,h:3.4,root:new THREE.Group(),mats:[],yaw:0,fl:0,o:{},ok:0};A.root.position.set(cx,.54,cz-2.4);sc.add(A.root);DG.boss={A,st:{},x:cx,z:cz-2.4};
  const au=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:0x8a2aff,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.6}));au.scale.set(6,6,1);au.position.y=1.6;A.root.add(au);DG.boss.au=au;
  d3Model(d.boss,false).then(g=>{if(!DG.on||!DG.boss)return;const q=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(g.scene):g.scene.clone(true);q.traverse(n=>{if(n.isMesh){n.castShadow=true;n.frustumCulled=false;const ms=(Array.isArray(n.material)?n.material:[n.material]).map(x0=>{const c=x0.clone();if(c.color)c.color.multiplyScalar(.32);if(c.emissive)c.emissive.setRGB(.34,.06,.52);A.mats.push(c);return c});n.material=Array.isArray(n.material)?ms:ms[0]}});A.body=new THREE.Group();A.body.add(q);A.root.add(A.body);d3Fit(A,q,g.animations,A.h);dgCap(q,3.4,6.5);dgShade(q,A,.5);A.ok=1}).catch(()=>{})}
 dgPortal(sc,cx,cz,u.boss)}
function dgPortal(sc,cx,cz,on){const G0=new THREE.Group();G0.position.set(cx,0,cz+1.5);G0.visible=!!on;sc.add(G0);DG.portal=G0;
 const col=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,4.3,32,1,true),new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));col.position.y=2.15;G0.add(col);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:DG.halo,color:0xfff2c0,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));gl.scale.set(3,3,1);gl.position.y=1;G0.add(gl);
 DG.anim.push(t=>{col.material.opacity=.25+.12*Math.sin(t*3);col.rotation.y=t});
 DG.act.push({x:cx,z:cz+1.5,r:1.4,lab:"✨ 踏入光之門（離開地城）",ok:()=>G0.visible,fn:()=>dgExit(1)})}
async function dgBossStep(t,dt){const b=DG.boss,u=dgRun();if(!b||u.boss)return;if(b.A.ok)atPose(b.A,b.x,.54,b.z,DG.p.x,DG.p.z,dt,t,b.st);b.au.material.opacity=.45+.2*Math.sin(t*2);
 if(DG.busy||b.trig)return;const d=Math.hypot(DG.p.x-b.x,DG.p.z-b.z);if(d<6.5){b.trig=1;DG.busy=1;const D=DGD[DG.i];await dgBanner("◆ 守護者",(N[D.boss-1]||"???")+"（影化）");
  const base=dgLvBase();DG.busy=0;const res=await dgBattle([dgMk(D.boss,base+8,3)],"地城的守護者甦醒了！");
  if(res=="win"){u.boss=1;b.dead=1;dgBossWin()}else{b.trig=0;res=="none"?dgNoTeam():dgDefeat()}}}
function dgBossWin(){const b=DG.boss;let k=0;DG.tw=(DG.tw||[]).concat([(t,dt)=>{k+=dt;const s=Math.max(.001,1-k);b.A.root.scale.setScalar(s);b.A.root.position.y+=dt*1.2;if(s<=.001){b.A.root.parent&&b.A.root.parent.remove(b.A.root);DG.boss=null;return false}return true}]);
 DG.portal.visible=true;const D=DGD[DG.i],g=dgG()[D.id],u=dgRun(),first=!g.c,tier=DG.i+1,min=Math.max(1,Math.round((Date.now()-u.t0)/60000));
 const m=Math.round((first?150000:30000)*tier*(1+topL()/120)),sd=(first?300:60)*tier,wf=first?.5:.1;G.money+=m;if(G.ss)G.ss.sd+=sd;G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;let rl="";try{if(typeof bdRelic=="function"){bdRelic(null,first||Math.random()<.3?5:4);rl="・🏺 遺珍"}}catch(e){}
 g.c++;g.best=g.best?Math.min(g.best,min):min;let ti="";if(first){G.ow.ti=G.ow.ti||{};ti=D.n+"踏破者";G.ow.ti[ti]=1;if(DGD.every(d=>dgG()[d.id].c)){G.ow.ti["深層探索家"]=1;ti+="・深層探索家"}}
 save();setTimeout(()=>{try{gnQuest("🏆 "+D.n+" 攻略完成",`💰 $${m.toLocaleString()}・✨ ${sd}・🌟 碎片 +${wf}${rl}${ti?"・稱號「"+ti+"」":""}`)}catch(e){dgToast("🏆 攻略完成")}},800)}
// ---------- 戰利品 ----------
function dgLoot(role){const u=dgRun(),t=DG.i+1;if(role=="key"){u.key=1;dgToast("🗝️ 取得「古老的鑰匙」");try{gnItem("🗝️ 古老的鑰匙")}catch(e){}dgGateCheck();return}
 if(role=="hidden"){const g=dgG()[DGD[DG.i].id];g.hid++;const m=25000*t;G.money+=m;if(G.ss)G.ss.sd+=150;G.ow.wf=Math.round(((G.ow.wf||0)+.3)*10)/10;let rl="";try{if(typeof bdRelic=="function"){bdRelic(null,5);rl="・🏺 五星遺珍"}}catch(e){}
  setTimeout(()=>{try{gnQuest("✨ 發現隱藏的密室",`💰 $${m.toLocaleString()}・✨ 150・🌟 碎片 +0.3${rl}`)}catch(e){}},300);return}
 const m=9000*t+Math.floor(Math.random()*4000);G.money+=m;let ex="";try{if(typeof addCandy=="function"){addCandy(1);ex="・🍬 ×1"}}catch(e){}if(G.ss)G.ss.sd+=30*t;try{gnItem(`📦 $${m.toLocaleString()}・✨ ${30*t}${ex}`)}catch(e){dgToast("📦 獲得寶物")}}
// 裂牆：需要能擊碎岩壁的夥伴（格鬥・岩石・地面・鋼）
const DG_BRK=[6,12,8,16];
function dgCrackAct(){const u=dgRun();for(const g of DG.gates){if(g.k!="crack"||g.open)continue;const x=g.x*2+1,z=g.y*2+1,d=Math.hypot(DG.p.x-x,DG.p.z-z);if(d<2.6){
 return{x,z,r:2.6,lab:"🪨 調查裂開的牆",fn:()=>{const who=G.team.map(i=>G.mons[i]).find(m=>m&&ty(m.id).some(t=>DG_BRK.includes(t)));if(!who){dgSay("牆上有一道道裂痕，後面似乎是空的……\n只要有擅長擊碎岩石的夥伴（格鬥・岩石・地面・鋼屬性）就能打穿它。");return}
  u.cr[g.x+","+g.y]=1;dgSfx("break");dgShake(.5);dgToast(`💥 ${nm(who)} 擊碎了岩壁！`);let k=0;const b=g.body;DG.tw=(DG.tw||[]).concat([(t,dt)=>{k+=dt*1.6;b.position.y=2.2-k*4.6;b.scale.set(1,Math.max(.01,1-k),1);if(k>=1){b.visible=false;return false}return true}]);dgGateCheck();save()}}}}return null}
// ---------- 大世界入口 ----------
function dgSpots(){if(DG.sp)return DG.sp;const c=OWN/2,out=[],ok=(x,y)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(!flFree(x+i,y+j))return false;
  try{for(const r of RU)if(r.x&&Math.hypot(r.x-x,r.y-y)<22)return false}catch(e){}try{for(const v of VIL)if(Math.hypot(v.x-x,v.y-y)<22)return false}catch(e){}try{for(const w of WPT)if(Math.hypot(w.x-x,w.y-y)<8)return false}catch(e){}for(const o of out)if(Math.hypot(o.x-x,o.y-y)<60)return false;return true};
 DGD.forEach((d,i)=>{let f=null;for(const R0 of[95,130,170,70,210,250]){for(let k=0;k<36&&!f;k++){const a=i*2.09+.7+(k%2?1:-1)*Math.floor(k/2)*.09,x=Math.round(c+Math.cos(a)*R0)+.5,y=Math.round(c+Math.sin(a)*R0)+.5;if(ok(x,y))f={x,y,i}}if(f)break}if(f)out.push(f)});return DG.sp=out}
function dgWorld3(){if(!(window.W3&&W3.sc)||DG.wg)return;DG.wg=new THREE.Group();W3.sc.add(DG.wg);const sp=dgSpots();
 const stT=inrTex(256,256,dgStone("#7a7670","#5a5650",41,1),[1,1]),stM=new THREE.MeshStandardMaterial({map:stT,roughness:.9}),dark=new THREE.MeshBasicMaterial({color:0x020204});
 const halo=inrTex(64,64,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.3,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,w,h)});DG.wfl=[];
 for(const s of sp){const d=DGD[s.i],T=DG_TH[d.th],h=o3G(s.x,s.y),G0=new THREE.Group();G0.position.set(s.x,h,s.y);G0.rotation.y=Math.atan2(OWN/2-s.x,OWN/2-s.y);DG.wg.add(G0);
  const B=(w,hh,dd,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,hh,dd),m||stM);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G0.add(o);return o};
  // 岩丘：不規則岩塊堆成的小山，墓門嵌在正面
  const rk=new THREE.MeshStandardMaterial({color:0x7a746c,roughness:.95,flatShading:true});const RR=inrRng(s.i*97+5);
  for(let k=0;k<16;k++){const a=-Math.PI*.95+RR()*Math.PI*.9-Math.PI*.02,d=1.6+RR()*1.6,r=1.1+RR()*1.3,o=new THREE.Mesh(new THREE.DodecahedronGeometry(r,1),rk);const px=Math.cos(a)*d*1.2,pz=Math.sin(a)*d-1.2;o.position.set(px,r*.55+RR()*1.4,pz);o.scale.set(1,.75+RR()*.4,1);o.rotation.set(RR()*3,RR()*3,RR()*3);o.castShadow=o.receiveShadow=true;G0.add(o)}
  {const o=new THREE.Mesh(new THREE.DodecahedronGeometry(2.6,1),rk);o.position.set(0,2.6,-2.6);o.scale.set(1.3,1,1);o.castShadow=true;G0.add(o)}
  B(3.2,3.3,1.6,0,1.55,-.95);// 門洞外框
  B(.55,3.4,.55,-1.3,1.7,0);B(.55,3.4,.55,1.3,1.7,0);B(3.4,.55,.75,0,3.45,0);B(2.1,2.9,.1,0,1.45,-.14,dark);
  for(let k=0;k<3;k++)B(2.2,.18,.45,0,.09+k*.0,.35+k*.45-(k*.0));
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:T.acc,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.55}));gl.position.set(0,.8,-.1);gl.scale.set(2.4,1.6,1);G0.add(gl);
  for(const sx of[-1.3,1.3]){const f=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:0xffa050,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));f.position.set(sx,3.0,.45);f.scale.set(.5,.75,1);G0.add(f);DG.wfl.push(f)}
  const nmT=inrTex(512,128,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle="rgba(15,10,8,.72)";x.fillRect(20,18,W-40,H-36);x.strokeStyle="#c8a060";x.lineWidth=3;x.strokeRect(20,18,W-40,H-36);x.fillStyle="#ffe8b8";x.font=`900 50px "Noto Serif TC",serif`;x.textAlign="center";x.textBaseline="middle";x.fillText("⛓ "+d.n,W/2,H/2+2)});
  const ns=new THREE.Sprite(new THREE.SpriteMaterial({map:nmT,transparent:true,depthWrite:false}));ns.position.set(0,4.9,0);ns.scale.set(3.6,.9,1);G0.add(ns);s.ns=ns}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.ok&&W3.on&&S=="world"&&typeof OW!="undefined"&&OW.T){dgWorld3();if(DG.wfl){const t=performance.now()/1000;DG.wfl.forEach((f,i)=>{const s=.9+.15*Math.sin(t*13+i*2)+.08*Math.sin(t*29+i);f.scale.set(.5*s,.75*s,1)})}if(DG.sp)for(const s of DG.sp)if(s.ns)s.ns.visible=Math.hypot(OW.px-s.x,OW.py-s.y)<40}}catch(e){console.error("dgw",e)}return _w.apply(this,arguments)}}
{const _a=actCur;actCur=function(){const r=_a.apply(this,arguments);if(r||S!="world")return r;try{for(const s of dgSpots())if(Math.hypot(OW.px-s.x,OW.py-s.y)<3.2){const d=DGD[s.i],g=dgG()[d.id];return{isConnected:true,textContent:`⬇ 進入地城・${d.n}${g.run?"（繼續）":""}`,style:{opacity:1},onclick:()=>dgEnter(s.i)}}}catch(e){}return r}}
{const _p=mapPOI;mapPOI=function(){const P=_p.apply(this,arguments);try{if(typeof OW!="undefined"&&OW.T)for(const s of dgSpots()){const d=DGD[s.i],g=dgG()[d.id];P.push({x:s.x,y:s.y,ic:g.c?"🏆":"⛓️",n:`地城・${d.n}（建議 Lv${d.lv}）${g.c?"・已攻略 "+g.c+" 次":""}`,c:"#c9a6ff",k:"dg"})}}catch(e){}return P}}
// ---------- 介面 ----------
function dgCss(){if(document.getElementById("dgCss"))return;const s=document.createElement("style");s.id="dgCss";s.textContent=`
#dgRoot{position:fixed;inset:0;z-index:420;background:#000;touch-action:none;user-select:none;font-family:"Noto Serif TC",serif;color:#f4ead8}
#dgCv{position:absolute;inset:0;width:100%;height:100%}
#dgFade{position:absolute;inset:0;background:#000;opacity:1;transition:opacity .45s;pointer-events:none}
#dgTop{position:absolute;right:10px;top:10px;display:flex;gap:8px}.dgBt{padding:8px 14px;border-radius:18px;background:rgba(18,14,22,.78);border:1px solid #c8a060;font-size:14px;cursor:pointer}
#dgMini{position:absolute;left:10px;top:10px;width:132px;height:132px;border-radius:12px;background:rgba(10,8,14,.72);border:1px solid rgba(200,160,96,.7)}
#dgObj{position:absolute;left:150px;top:12px;font-size:13px;line-height:1.55;text-shadow:0 1px 3px #000;max-width:46vw}
#dgObj b{color:#ffd88a;font-size:15px}
#dgAct{position:absolute;right:18px;bottom:120px;padding:12px 20px;border-radius:24px;background:linear-gradient(#3a2c1c,#201610);border:1.5px solid #e8c27a;font-size:16px;display:none;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.6)}
#dgRun{position:absolute;right:22px;bottom:50px;width:56px;height:56px;border-radius:50%;background:rgba(20,16,24,.7);border:1px solid #c8a060;display:flex;align-items:center;justify-content:center;font-size:15px}#dgRun.on{background:#7a5a2a}
#dgJoy{position:absolute;width:120px;height:120px;border-radius:50%;border:2px solid rgba(255,240,210,.45);display:none;pointer-events:none}#dgJoy i{position:absolute;left:38px;top:38px;width:44px;height:44px;border-radius:50%;background:rgba(255,240,210,.55)}
#dgTitle{position:absolute;left:0;right:0;top:28%;text-align:center;opacity:0;transition:opacity 1s;pointer-events:none}#dgTitle b{font-size:34px;letter-spacing:.3em;color:#ffe8b8;text-shadow:0 0 20px rgba(255,180,90,.6)}#dgTitle small{letter-spacing:.4em;color:#c8a060}
#dgToast{position:absolute;left:50%;top:22%;transform:translateX(-50%);padding:10px 22px;border-radius:20px;background:rgba(12,8,18,.82);border:1px solid #c8a060;font-size:15px;opacity:0;transition:opacity .4s;pointer-events:none;white-space:nowrap}
#dgDlg{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);width:min(620px,92vw);padding:16px 20px;border-radius:14px;background:rgba(14,10,18,.9);border:1px solid #c8a060;font-size:15px;line-height:1.7;white-space:pre-line}
#dgDlg small{display:block;text-align:right;color:#c8a060;margin-top:6px}
#dgBan{position:absolute;left:0;right:0;top:36%;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s}#dgBan div{display:inline-block;padding:14px 60px;background:linear-gradient(90deg,transparent,rgba(40,10,60,.85),transparent)}#dgBan small{display:block;color:#c9a6ff;letter-spacing:.4em}#dgBan b{font-size:32px;color:#fff;text-shadow:0 0 18px #a060ff}`;document.head.appendChild(s)}
function dgToast(t){const e=document.querySelector("#dgToast");if(!e)return;e.textContent=t;e.style.opacity=1;clearTimeout(DG.tt);DG.tt=setTimeout(()=>e.style.opacity=0,2400)}
function dgSay(t){return new Promise(ok=>{const r=document.getElementById("dgRoot");if(!r)return ok();let b=r.querySelector("#dgDlg");if(b)b.remove();b=document.createElement("div");b.id="dgDlg";b.innerHTML=`${t.replace(/</g,"&lt;")}<small>點一下繼續</small>`;r.appendChild(b);DG.busy=1;b.onclick=()=>{b.remove();DG.busy=0;ok()};DG.dlgNext=b.onclick})}
function dgBanner(a,b){return new Promise(ok=>{const e=document.querySelector("#dgBan");if(!e)return ok();e.innerHTML=`<div><small>${a}</small><b>${b}</b></div>`;e.style.opacity=1;dgShake(.4);dgSfx("boss");setTimeout(()=>{e.style.opacity=0;ok()},2000)})}
function dgShake(s){DG.sh=Math.max(DG.sh||0,s)}
function dgSfx(k){try{const v=(G.ow.snd?G.ow.snd.se:.8)*.16;if(!v)return;const A=DG.ac||(DG.ac=new (window.AudioContext||window.webkitAudioContext)()),t=A.currentTime;const tone=(f,d,l,ty)=>{const o=A.createOscillator(),g=A.createGain();o.type=ty||"triangle";o.frequency.setValueAtTime(f,t+d);g.gain.setValueAtTime(0,t+d);g.gain.linearRampToValueAtTime(v,t+d+.02);g.gain.exponentialRampToValueAtTime(.001,t+d+l);o.connect(g);g.connect(A.destination);o.start(t+d);o.stop(t+d+l+.05)};
 if(k=="plate")tone(520,0,.25);else if(k=="solve"){[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.5))}else if(k=="fail"){tone(220,0,.35,"sawtooth");tone(160,.1,.4,"sawtooth")}else if(k=="gate"){tone(90,0,1.2,"sawtooth");tone(70,.2,1.2,"square")}else if(k=="chest"){[784,988,1319].forEach((f,i)=>tone(f,i*.09,.4))}else if(k=="heal"){[659,784,988,1319].forEach((f,i)=>tone(f,i*.14,.6))}else if(k=="break"){tone(80,0,.6,"sawtooth");tone(55,.05,.8,"square")}else if(k=="boss"){tone(110,0,1.4,"sawtooth");tone(82,.3,1.6,"sawtooth")}}catch(e){}}
function dgMini(){const cv=document.getElementById("dgMini");if(!cv)return;const L=DG.L,u=dgRun(),dpr=2;if(cv.width!=264){cv.width=cv.height=264}const c=cv.getContext("2d"),S0=264/L.GW;c.clearRect(0,0,264,264);
 const vis=r=>u.vis[r.i];c.fillStyle="rgba(200,180,140,.25)";for(const e of L.edges){if(!vis(L.rooms[e.a])&&!vis(L.rooms[e.b]))continue;if(e.br=="hidden"&&!u.cr[e.tiles[0]+""])continue;for(const[x,y]of e.tiles)c.fillRect(x*S0,y*S0,S0,S0)}
 for(const r of L.rooms){if(!vis(r))continue;c.fillStyle=r.role=="boss"?"rgba(160,80,220,.55)":r.role=="hidden"?"rgba(255,210,120,.5)":"rgba(220,200,160,.42)";c.fillRect(r.x0*S0,r.y0*S0,r.w*S0,r.h*S0);
  const[cx,cz]=dgRC(r),X=cx/2*S0,Y=cz/2*S0;c.font="20px sans-serif";c.textAlign="center";c.textBaseline="middle";const ic=r.role=="boss"?"👑":/fight/.test(r.role)&&!u.cl[r.i]?"⚔":/puzzle/.test(r.role)&&!u.pz[r.i]?"✦":(r.role=="treasure"||r.role=="key"||r.role=="hidden")&&!u.ch[r.i]?"📦":r.role=="rest"&&!u.heal?"💧":r.role=="start"?"⬆":"";if(ic)c.fillText(ic,X,Y)}
 for(const g of DG.gates){if(g.k=="crack"||g.open)continue;c.fillStyle=g.k=="lock"?"#ffd24a":"#b88aff";c.fillRect(g.x*S0+2,g.y*S0+2,S0-4,S0-4)}
 const P=DG.p,X=P.x/2*S0,Y=P.z/2*S0;c.save();c.translate(X,Y);c.rotate(-P.yaw+Math.PI);c.fillStyle="#fff";c.beginPath();c.moveTo(0,-9);c.lineTo(6,7);c.lineTo(0,3);c.lineTo(-6,7);c.closePath();c.fill();c.restore()}
function dgObj(){const e=document.getElementById("dgObj");if(!e)return;const u=dgRun(),L=DG.L,rm=dgRoomAt(DG.p.x,DG.p.z),D=DGD[DG.i];const nch=L.rooms.filter(r=>/treasure|key|hidden/.test(r.role)),oc=nch.filter(r=>u.ch[r.i]).length;
 let h=`<b>⛓ ${D.n}</b><br>${u.boss?"✨ 守護者已擊敗・前往光之門":"◆ 目標：擊敗地城守護者"}<br>🗝️ 鑰匙 ${u.key?"✓":"—"}・📦 ${oc}/${nch.length}`;
 if(rm){h+=`<br><span style="color:#c8a060">${DG_ROLE[rm.role]}</span>`;if(rm.role=="puzzle"&&!u.pz[rm.i])h+="：讓五塊符文石板全部亮起";if(rm.role=="puzzle2"&&!u.pz[rm.i])h+="：依照壁畫的順序點燃燭台";if(/fight/.test(rm.role)&&!u.cl[rm.i])h+="：擊倒所有影化寶可夢"}
 if(e.dataset.h!=h){e.dataset.h=h;e.innerHTML=h}}
// ---------- 進入／離開 ----------
async function dgEnter(i){if(DG.on)return;if(!G.team||!G.team.some(u=>G.mons[u])){try{gnWarn("隊伍裡沒有寶可夢，無法進入地城")}catch(e){}return}if(!inrOk()){try{gnWarn("地城需要開啟「真 3D 地形」並使用主角模型")}catch(e){}return}
 DG.on=1;DG.i=i;S="inr";try{draw()}catch(e){}dgCss();const D=DGD[i];
 let r=document.getElementById("dgRoot");if(r)r.remove();r=document.createElement("div");r.id="dgRoot";
 r.innerHTML=`<canvas id="dgCv"></canvas><canvas id="dgMini"></canvas><div id="dgObj"></div><div id="dgTop"><span class="dgBt" id="dgX">🚪 離開</span></div><div id="dgTitle"></div><div id="dgAct"></div><div id="dgRun">跑</div><div id="dgJoy"><i></i></div><div id="dgToast"></div><div id="dgBan"></div><div id="dgFade"></div>`;document.body.appendChild(r);
 try{await d3Lib();await n12Load()}catch(e){console.warn("dg",e);dgAbort();return}if(!DG.on)return;
 const u=dgRun();DG.L=dgGen(u.seed);
 const cv=r.querySelector("#dgCv"),Rr=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});Rr.setPixelRatio(Math.min(devicePixelRatio||1,1.5));Rr.outputEncoding=THREE.sRGBEncoding;Rr.toneMapping=THREE.ACESFilmicToneMapping;Rr.toneMappingExposure=1.05;Rr.shadowMap.enabled=true;Rr.shadowMap.type=THREE.PCFSoftShadowMap;DG.R=Rr;
 const sc=DG.sc=new THREE.Scene(),T=DG_TH[D.th];sc.background=new THREE.Color(T.fog);sc.fog=new THREE.Fog(T.fog,5,24);DG.cam=new THREE.PerspectiveCamera(58,1,.05,80);DG.lights=[];DG.tw=[];DG.boss=null;DG.plates=null;DG.braz=null;DG.portal=null;
 dgBuild(sc);sc.add(new THREE.HemisphereLight(T.amb,0x14100c,.2));sc.add(new THREE.AmbientLight(0xffffff,.04));
 const pl=new THREE.PointLight(0xffe2b8,.75,7.5,1.6);sc.add(pl);DG.pl=pl;
 const N=N12.R;DG.prevP=N.g.parent;sc.add(N.g);N.g.visible=true;N.g.scale.setScalar(1.75);N.lean.rotation.set(0,0,0);try{N.mesh.material.userData.U.uTint.value.setRGB(1,1,1)}catch(e){}
 DG.p={x:DG.spawn[0],z:DG.spawn[1],yaw:Math.PI,v:0,ph:0};DG.cy=0;DG.cp=.42;DG.cpos=null;dgGateCheck();DG.gates.forEach(g=>{if(g.open)dgGateOpenNow(g)});
 dgInput(r);r.querySelector("#dgX").onclick=()=>dgExit();
 const tl=r.querySelector("#dgTitle");tl.innerHTML=`<b>${D.n}</b><br><small>${D.en}</small>`;
 DG.lt=performance.now();DG.pause=0;cancelAnimationFrame(DG.raf);const loop=tm=>{if(!DG.on||DG.pause)return;DG.raf=requestAnimationFrame(loop);try{dgStep(tm)}catch(e){console.error("dg",e)}};DG.raf=requestAnimationFrame(loop);
 setTimeout(()=>{r.querySelector("#dgFade").style.opacity=0;tl.style.opacity=1;setTimeout(()=>tl.style.opacity=0,2600)},150);save()}
function dgGateOpenNow(g){if(!g.body)return;if(g.k=="crack"){g.body.visible=false}else g.body.position.y=-4.3;g.t=1}
function dgAbort(){DG.on=0;const r=document.getElementById("dgRoot");if(r)r.remove();S="world";try{draw()}catch(e){}}
function dgCleanup(){DG.on=0;cancelAnimationFrame(DG.raf);try{const N=N12.R;if(N&&N.g.parent===DG.sc){DG.sc.remove(N.g);if(window.W3&&W3.sc)W3.sc.add(N.g)}}catch(e){}
 try{DG.sc.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}})}catch(e){}
 DG.foes=[];DG.boss=null;try{glFree(DG.R)}catch(e){try{DG.R.dispose()}catch(x){}}DG.R=null;DG.sc=null;DG.busy=0;removeEventListener("keydown",dgKey);removeEventListener("keyup",dgKey)}
function dgExit(done){const r=document.getElementById("dgRoot");if(!r||DG.leaving)return;DG.leaving=1;r.querySelector("#dgFade").style.opacity=1;
 if(done){const g=dgG()[DGD[DG.i].id];g.run=null}save();
 setTimeout(()=>{dgCleanup();r.remove();DG.leaving=0;S="world";try{draw()}catch(e){}},600)}
{const _g=go;go=function(s){if(DG.on&&!DG.pause&&S=="inr"&&s!="inr"){const r=document.getElementById("dgRoot");dgCleanup();if(r)r.remove()}return _g.apply(this,arguments)}}
// ---------- 輸入 ----------
function dgKey(e){if(!DG.on||DG.pause)return;const k=e.key.toLowerCase(),dn=e.type=="keydown";DG.K[k]=dn;if(dn&&k=="shift")DG.run=1;if(!dn&&k=="shift")DG.run=0;
 if(dn&&(k=="e"||k=="enter"||k==" ")){e.preventDefault();if(document.getElementById("dgDlg"))DG.dlgNext&&DG.dlgNext();else if(DG.near&&!DG.busy)DG.near.fn()}if(dn&&k=="escape"&&!DG.busy)dgExit();if(/^(w|a|s|d|arrow)/.test(k))e.preventDefault()}
function dgInput(r){addEventListener("keydown",dgKey);addEventListener("keyup",dgKey);const cv=r.querySelector("#dgCv"),J=r.querySelector("#dgJoy"),run=r.querySelector("#dgRun"),act=r.querySelector("#dgAct");
 run.onclick=()=>{DG.run=DG.run?0:1;run.classList.toggle("on",!!DG.run)};act.onclick=()=>{if(DG.near&&!DG.busy)DG.near.fn()};
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(e.clientX<innerWidth*.45&&!DG.joy){DG.joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0};J.style.display="block";J.style.left=e.clientX-60+"px";J.style.top=e.clientY-60+"px"}else if(!DG.cm)DG.cm={id:e.pointerId,x:e.clientX,y:e.clientY}};
 cv.onpointermove=e=>{const j=DG.joy;if(j&&j.id==e.pointerId){let dx=(e.clientX-j.ox)/50,dy=(e.clientY-j.oy)/50;const m=Math.hypot(dx,dy);if(m>1){dx/=m;dy/=m}j.x=dx;j.y=dy;J.firstChild.style.transform=`translate(${dx*38}px,${dy*38}px)`;return}
  const c=DG.cm;if(c&&c.id==e.pointerId){DG.cy-=(e.clientX-c.x)*.008;DG.cp=Math.max(.08,Math.min(1.2,DG.cp+(e.clientY-c.y)*.005));c.x=e.clientX;c.y=e.clientY;DG.man=performance.now()}};
 const up=e=>{if(DG.joy&&DG.joy.id==e.pointerId){DG.joy=null;J.style.display="none";J.firstChild.style.transform=""}if(DG.cm&&DG.cm.id==e.pointerId)DG.cm=null};cv.onpointerup=up;cv.onpointercancel=up;
 cv.onwheel=e=>{DG.cd=Math.max(2,Math.min(6,DG.cd+e.deltaY*.003))}}
// ---------- 每幀 ----------
function dgStep(tm){const R=DG.R,N=N12.R;if(!R||!N)return;const t=tm/1000,dt=Math.min(.05,Math.max(0,(tm-DG.lt)/1000));DG.lt=tm;
 const cv=R.domElement,w=cv.clientWidth,h=cv.clientHeight;if(DG.w!=w||DG.h!=h){DG.w=w;DG.h=h;R.setSize(w,h,false);DG.cam.aspect=w/h;DG.cam.fov=w<h?70:58;DG.cam.updateProjectionMatrix()}
 let jx=0,jy=0;if(DG.joy){jx=DG.joy.x;jy=DG.joy.y}else{const K=DG.K;jx=((K.d||K.arrowright)?1:0)-((K.a||K.arrowleft)?1:0);jy=((K.s||K.arrowdown)?1:0)-((K.w||K.arrowup)?1:0);const m=Math.hypot(jx,jy);if(m>1){jx/=m;jy/=m}}
 if(DG.busy){jx=jy=0}const mag=Math.hypot(jx,jy),P=DG.p;
 const fx=-Math.sin(DG.cy),fz=-Math.cos(DG.cy),rx=Math.cos(DG.cy),rz=-Math.sin(DG.cy);let mx=rx*jx-fx*jy,mz=rz*jx-fz*jy;
 const k=1.75/N.h,vw=(N.M.clips.Walk.stride_speed||1.69)*k,vr=(N.M.clips.Run.stride_speed||4.34)*k,spT=mag<.08?0:(DG.run?vr*.92:vw*Math.min(1,mag*1.25)*1.25);
 P.v+=(spT-P.v)*Math.min(1,dt*(spT>P.v?6:9));
 if(mag>.08){const ml=Math.hypot(mx,mz);mx/=ml;mz/=ml;const want=Math.atan2(mx,mz);let a=want-P.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));P.yaw+=a*Math.min(1,dt*10);P.mx=mx;P.mz=mz}
 if(P.v>.02&&P.mx!=null){const sx=P.mx*P.v*dt,sz=P.mz*P.v*dt;if(!dgBlocked(P.x+sx,P.z))P.x+=sx;if(!dgBlocked(P.x,P.z+sz))P.z+=sz;
  if(mag>.08&&!DG.cm&&performance.now()-DG.man>1600){const want=Math.atan2(-P.mx,-P.mz);let a=want-DG.cy;a=Math.atan2(Math.sin(a),Math.cos(a));if(Math.abs(a)<2.4)DG.cy+=a*Math.min(1,dt*.9)}}
 N.g.position.set(P.x,0,P.z);N.g.rotation.set(0,P.yaw,0);const v=P.v;let wi=1,ww=0,wr=0;if(v>.06){if(v<vw){const a=Math.min(1,v/(vw*.55));wi=1-a;ww=a}else{const a=Math.min(1,(v-vw)/(vr-vw));ww=1-a;wr=a;wi=0}}
 const W=DG.w8||(DG.w8={i:1,w:0,r:0}),sm=Math.min(1,dt*9);W.i+=(wi-W.i)*sm;W.w+=(ww-W.w)*sm;W.r+=(wr-W.r)*sm;
 const cyc=(W.w*(v/vw)/N.dur.Walk+W.r*(v/vr)/N.dur.Run)/Math.max(.001,W.w+W.r);if(W.w+W.r>.01)P.ph=(P.ph+dt*Math.max(.35,Math.min(1.8,cyc*N.dur.Walk))/N.dur.Walk)%1;
 for(const n in N.act){if(n!="Idle"&&n!="Walk"&&n!="Run")N.act[n].setEffectiveWeight(0)}N.act.Walk.time=P.ph*N.dur.Walk;N.act.Run.time=P.ph*N.dur.Run;n12W(N,"Idle",W.i);n12W(N,"Walk",W.w);n12W(N,"Run",W.r);N.mx.update(dt);
 // 鏡頭：沿網格往後探，遇牆縮短
 const tx=P.x,ty=1.35,tz=P.z,cp=DG.cp;const dx0=Math.sin(DG.cy)*Math.cos(cp),dy0=Math.sin(cp),dz0=Math.cos(DG.cy)*Math.cos(cp);let ce=DG.cd;
 for(let s=.3;s<=DG.cd;s+=.12){const x=tx+dx0*s,y=ty+dy0*s,z=tz+dz0*s;let bad=y>4.1;if(!bad)for(const[a,b]of[[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]])if(!dgOpenT(Math.floor((x+a)/2),Math.floor((z+b)/2))){bad=true;break}if(bad){ce=Math.max(.7,s-.25);break}}
 DG.ce=(DG.ce==null?ce:DG.ce+(ce-DG.ce)*Math.min(1,dt*(ce<DG.ce?20:3)));const cl=DG.ce;let cx=tx+dx0*cl,cy=ty+dy0*cl,cz=tz+dz0*cl;
 if(DG.sh>0){DG.sh=Math.max(0,DG.sh-dt);cx+=(Math.random()-.5)*DG.sh*.5;cy+=(Math.random()-.5)*DG.sh*.5}
 const C=DG.cam,sp=Math.min(1,dt*12);if(!DG.cpos)DG.cpos=new THREE.Vector3(cx,cy,cz);DG.cpos.lerp(new THREE.Vector3(cx,cy,cz),sp);C.position.copy(DG.cpos);C.lookAt(tx,ty,tz);
 DG.pl.position.set(P.x,2.4,P.z);
 // 火把光源分配（最近 6 支）＋閃爍
 if(!DG.lt2||t-DG.lt2>.25){DG.lt2=t;const ts=DG.torch.map(o=>[o,(o.p.x-P.x)**2+(o.p.z-P.z)**2]).sort((a,b)=>a[1]-b[1]).slice(0,DG.lights.length);DG.lights.forEach((l,i)=>{const o=ts[i];if(o){l.position.copy(o[0].p);l.userData.o=o[0]}else l.userData.o=null})}
 DG.lights.forEach(l=>{const o=l.userData.o;l.intensity=o?2.4+.4*Math.sin(t*11+o.s)+.2*Math.sin(t*27+o.s):0});
 for(const o of DG.torch){const s=.92+.12*Math.sin(t*13+o.s)+.06*Math.sin(t*31+o.s);o.f.scale.set(.55*s,.8*s,1)}
 // 房間造訪、互動、門、謎題、敵人
 const rm=dgRoomAt(P.x,P.z),u=dgRun();if(rm&&!u.vis[rm.i]){u.vis[rm.i]=1;if(rm.role=="hidden")dgToast("✨ 發現了隱藏的密室！");else if(rm.role!="start")dgToast("— "+DG_ROLE[rm.role]+" —")}
 dgPlateStep();
 for(const g of DG.gates){if(g.open&&g.t<1&&g.k!="crack"){g.t=Math.min(1,g.t+dt*.55);g.body.position.y=-4.3*(1-Math.pow(1-g.t,2));if(g.t<1)dgShake(.08)}
  if(g.k=="crack"&&!g.open&&g.gl){const d=Math.hypot(P.x-(g.x*2+1),P.z-(g.y*2+1));g.gl.material.opacity=d<6?(.12+.1*Math.sin(t*2.5))*(1-d/6):0}}
 let near=null,bd=1e9;const acts=DG.act.slice(),ca=dgCrackAct();if(ca)acts.push(ca);for(const a of acts){if(a.ok&&!a.ok())continue;const d=Math.hypot(P.x-a.x,P.z-a.z);if(d<a.r&&d<bd){bd=d;near=a}}DG.near=near;
 const ab=document.getElementById("dgAct");if(ab){const s=near&&!DG.busy?near.lab:"";if(ab.dataset.l!=s){ab.dataset.l=s;ab.textContent=s;ab.style.display=s?"block":"none"}}
 dgFoeStep(t,dt);dgBossStep(t,dt);
 if(DG.tw)DG.tw=DG.tw.filter(f=>{try{return f(t,dt)!==false}catch(e){return false}});
 for(const f of DG.anim){try{f(t,dt)}catch(e){}}
 if(!DG.mt||t-DG.mt>.2){DG.mt=t;dgMini();dgObj()}
 R.render(DG.sc,C)}
