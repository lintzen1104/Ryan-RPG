// ===== v265 地城入口重建（沉星水道／熔岩迴廊／霜冠古墓）=====
// 原本：白色多面體岩塊＋方盒門框＋黑板。改成：雜訊變形的自然岩丘（rock 材質）＋石砌拱門（楔石拱、拱心石嵌主題色寶石）
// ＋往內遞暗的三層拱圈（隧道縱深）＋門前石階與石板地＋兩側火盆（沿用原本火焰精靈）＋垂鏈＋各主題細節：
// 水道＝苔蘚、垂藤、門前水窪；熔岩＝玄武岩＋發光岩縫；古墓＝冰柱、積雪、冰晶。岩丘有碰撞（玩家不會走進山裡）。
// 原本的拱門光暈、火焰、名牌精靈保留；其他原本網格遞迴移除。
const DGW={col:[],done:0};
const DGW_T={sewer:{rk:[.46,.52,.46],st:[.68,.7,.64],dk:[.4,.44,.4],gem:0x5fd8ff},lava:{rk:[.3,.26,.25],st:[.44,.38,.35],dk:[.24,.2,.19],gem:0xff6a20},ice:{rk:[.7,.78,.86],st:[.8,.86,.92],dk:[.5,.58,.68],gem:0x9fe8ff}};
function dgwBlob(){return twGeo("dgBlob",()=>{const g=new THREE.IcosahedronGeometry(1,2),P=g.attributes.position,v=new THREE.Vector3();const h=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s)};
 for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=.82+.22*Math.sin(v.x*2.3+v.y*1.7)*Math.cos(v.z*2.1-v.y)+.14*(h(Math.round(v.x*50),Math.round(v.y*50),Math.round(v.z*50))-.5);v.multiplyScalar(n);if(v.y<-.2)v.y=-.2+(v.y+.2)*.35;P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})}
function dgwKit(th,R){const T=DGW_T[th]||DGW_T.sewer,rk=T.rk,st=T.st,glow=[];lm3RockMat();
 const G0=twKit(()=>{
  // 岩丘：背後大塊＋左右包覆
  twAdd("rock",dgwBlob(),twM(0,2.1,-3.2,0,.4,0,3.9,3.3,3.1),rk);
  for(let k=0;k<13;k++){const a=Math.PI*(-.08-R()*.84)*(k%2?1:-1)+(k%2?0:-Math.PI),side=k%2?1:-1,d=2.6+R()*1.8,r=.9+R()*1.3;const x=side*(1.9+R()*2.2),z=-1.1-R()*3.2;
   twAdd("rock",dgwBlob(),twM(x,r*.5+R()*.8*(Math.abs(x)<3?1.4:.6),z,R()*3,R()*3,R()*3,r*1.15,r*(.75+R()*.35),r),rk.map(c=>c*(.88+R()*.2)))}
  for(let k=0;k<10;k++){const a=R()*6.283,d=4+R()*3.5;twAdd("rock",dgwBlob(),twM(Math.cos(a)*d,.05,Math.sin(a)*d*.8-1,R()*3,R()*3,R()*3,.25+R()*.45,.2+R()*.25,.25+R()*.4),rk)}
  // 門柱（石塊疊砌、略錯位）＋柱基
  for(const sx of[-1,1]){twBox("stone",1.05,.4,1.15,sx*1.5,.2,0,T.dk);for(let j=0;j<4;j++){const h=.56;twBox("stone",.74+R()*.06,h-.03,.86,sx*1.5+(R()-.5)*.04,.4+h/2+j*h,0,st.map(c=>c*(.92+R()*.12)),null,0,(R()-.5)*.04,0)}
   twBox("stone",.92,.22,1,sx*1.5,2.75,0,T.dk)}
  // 半圓拱：9 塊楔石＋拱心石
  const cy=2.86,Ri=1.12,Ro=1.82;for(let i=0;i<9;i++){const a=(i+.5)/9*Math.PI,rm=(Ri+Ro)/2,key=i==4;twBox("stone",(Ro-Ri)*(key?1.12:1),(Ri*Math.PI/9)*.94*(key?1.25:1),key?1.05:.9,Math.cos(a)*rm,cy+Math.sin(a)*rm+(key?.06:0),0,key?T.dk:st.map(c=>c*(.9+R()*.14)),null,0,0,a)}
  // 拱上檐口
  twBox("stone",4.6,.3,1.25,0,cy+Ro+.12,.02,T.dk);twBox("stone",4.2,.24,1.1,0,cy+Ro+.39,0,st);
  // 縱深：往內遞暗的拱形隧道內襯（三段擠出 U 形拱圈）
  {const g=twGeo("dgTun",()=>{const a=Ri+.02,b=Ri-.26,sh=new THREE.Shape();sh.moveTo(-a,0);sh.lineTo(-a,cy);sh.absarc(0,cy,a,Math.PI,0,true);sh.lineTo(a,0);sh.lineTo(b,0);sh.lineTo(b,cy);sh.absarc(0,cy,b,0,Math.PI,false);sh.lineTo(-b,0);sh.lineTo(-a,0);
    const e=new THREE.ExtrudeGeometry(sh,{depth:.56,bevelEnabled:false,curveSegments:14});e.translate(0,0,-.56);return e});
   for(let k=0;k<3;k++)twAdd("stone",g,twM(0,0,-.42-k*.56,0,0,0,1-k*.03,1-k*.025,1),st.map(v=>v*(.42-k*.13)))}
  // 門前石階＋石板地
  for(let k=0;k<3;k++)twBox("stone",3.1-k*.12+(2-k)*.3,.16,.5,0,.08+(2-k)*.0,.7+k*.48-(2-k)*0,st.map(c=>c*(.86+k*.05)));
  for(let k=0;k<16;k++){const x=(R()-.5)*3.6,z=1.9+R()*2.2;twBox("stone",.55+R()*.5,.07,.45+R()*.4,x,.035,z,st.map(c=>c*(.8+R()*.2)),null,0,R()*1.2,0)}
  // 火盆（火焰精靈會移到盆上）
  for(const sx of[-1,1]){const B=twM(sx*2.45,0,1.05);twAdd("stone",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),B.clone().multiply(twM(0,.55,0,0,0,0,.62,1.1,.62)),T.dk);
   twAdd("metal",twGeo("bowl",()=>new THREE.CylinderGeometry(1,.55,1,10,1,true)),B.clone().multiply(twM(0,1.25,0,0,0,0,.42,.3,.42)),[.22,.2,.2]);twAdd("metal",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),B.clone().multiply(twM(0,1.11,0,0,0,0,.5,.06,.5)),[.2,.18,.17]);
   for(let i=0;i<4;i++)twAdd("metal",twGeo("ico0",()=>new THREE.IcosahedronGeometry(1,0)),B.clone().multiply(twM(Math.cos(i*1.6)*.1,1.36,Math.sin(i*1.6)*.1,i,i*2,0,.11,.08,.11)),[.08,.06,.05])}
  // 垂鏈
  for(const sx of[-1,1])for(let i=0;i<7;i++)twAdd("metal",twGeo("link",()=>new THREE.TorusGeometry(.09,.028,5,10)),twM(sx*2.05,cy+Ro-.05-i*.17,.66,0,i%2?Math.PI/2:0,0),[.3,.28,.27]);
  // 主題細節
  if(th=="sewer"){for(let k=0;k<14;k++){const a=R()*Math.PI,x=Math.cos(a)*(Ro+.1),y=cy+Math.sin(a)*(Ro+.05);twAdd("leaf",dgwBlob(),twM(x,y,.35,R(),R(),R(),.28+R()*.22,.12+R()*.1,.3),[.26,.42,.16])}
   for(let k=0;k<9;k++){const a=.15+R()*2.8,x=Math.cos(a)*(Ri+.15),y=cy+Math.sin(a)*(Ri+.1),L=.4+R()*1.1;twBox("leaf",.06,L,.06,x,y-L/2,.42,[.22,.4,.14],null,0,0,(R()-.5)*.15)}
   for(let k=0;k<20;k++){const x=(R()-.5)*7,z=-1+R()*2.5;twAdd("leaf",dgwBlob(),twM(x,.15+R()*.6,z-1.2,R(),R(),R(),.35+R()*.3,.12,.35),[.24,.4,.14])}
   twAdd("glass",twGeo("disc",()=>new THREE.CircleGeometry(1,20)),twM(.3,.03,2.6,-Math.PI/2,0,0,1.5,.9,1),[1,1,1])}
  if(th=="ice"){for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI,L=.25+R()*.55;twAdd("flat",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(Math.cos(a)*(Ri+.04),cy+Math.sin(a)*(Ri+.04)-L/2,.38,Math.PI,0,0,.07,L,.07),[.82,.92,1])}
   for(let i=0;i<12;i++){const x=-2.2+i*.4,L=.2+R()*.5;twAdd("flat",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(x,cy+Ro-.03-L/2,.62,Math.PI,0,0,.06,L,.06),[.82,.92,1])}
   twAdd("plaster",dgwBlob(),twM(0,cy+Ro+.55,0,0,0,0,2.3,.22,.68),[.97,.98,1]);twAdd("plaster",dgwBlob(),twM(0,4.9,-3.2,0,.4,0,3.2,1,2.6),[.97,.98,1]);
   for(let k=0;k<7;k++){const x=(R()<.5?-1:1)*(2.6+R()*1.8),z=-.4-R()*2;for(let j=0;j<3;j++)twAdd("flat",twGeo("hex",()=>new THREE.CylinderGeometry(1,1,1,6)),twM(x+(R()-.5)*.5,.5,z+(R()-.5)*.5,(R()-.5)*.6,R(),(R()-.5)*.6,.16,1+R()*1.3,.16),[.7,.88,1])}}
  if(th=="lava"){for(let k=0;k<18;k++){const a=R()*6.283,d=1.8+R()*4.5,x=Math.cos(a)*d,z=Math.sin(a)*d*.8-1.6;glow.push(twM(x,.06,z,0,R()*3,0,.07+R()*.05,.05,.9+R()*1.6))}
   for(let k=0;k<8;k++){const x=(R()<.5?-1:1)*(2+R()*1.6),y=.6+R()*2.4;glow.push(twM(x,y,-.9-R()*.6,R(),R(),R(),.05,.05+R()*.9,.05))}}
 });
 const gm=new THREE.Mesh(new THREE.OctahedronGeometry(.17,0),new THREE.MeshBasicMaterial({color:T.gem}));gm.position.set(0,2.86+1.47+.06,.55);gm.scale.set(1,1.35,.6);G0.add(gm);G0.userData.gem=gm;
 const back=new THREE.MeshBasicMaterial({color:0x010102,side:THREE.DoubleSide});{const sh=new THREE.Shape();sh.moveTo(-1.0,0);sh.lineTo(-1.0,2.86);sh.absarc(0,2.86,1.0,Math.PI,0,true);sh.lineTo(1.0,0);sh.lineTo(-1.0,0);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,16),back);m.position.z=-2.06;G0.add(m)}
 if(glow.length){const g=new THREE.BoxGeometry(1,1,1),m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xff7a2a}),glow.length);glow.forEach((M,i)=>m.setMatrixAt(i,M));G0.add(m)}
 return G0}
function dgwBuild(){if(DGW.done||!DG.wg||!TW||typeof twKit!="function")return;DGW.done=1;DGW.col=[];const sp=dgSpots();
 DG.wg.children.forEach((G0,i)=>{const s=sp[i];if(!s)return;const d=DGD[s.i];
  const kill=[];G0.traverse(o=>{if(o.isMesh&&!o.isSprite)kill.push(o)});kill.forEach(o=>o.parent&&o.parent.remove(o));
  const K=dgwKit(d.th,twRnd(s.i*131+7));K.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});G0.add(K);
  // 原本火焰精靈 → 火盆上
  let fi=0;G0.children.forEach(o=>{if(o.isSprite&&o.material&&o.material.color&&o.material.color.getHex()==0xffa050&&o.position.y>2.5){o.position.set(fi++?2.45:-2.45,1.62,1.05)}else if(o.isSprite&&o.position.y<1.5){o.position.set(0,1.0,-1.5);o.scale.set(1.8,1.6,1);o.material.opacity=.32}});
  // 岩丘碰撞（世界座標）
  const ry=G0.rotation.y,wx=(lx,lz)=>[s.x+lx*Math.cos(ry)+lz*Math.sin(ry),s.y-lx*Math.sin(ry)+lz*Math.cos(ry)];
  for(const[lx,lz,r]of[[0,-3.4,3.1],[-3.1,-2.2,1.6],[3.1,-2.2,1.6],[-2.45,1.05,.4],[2.45,1.05,.4],[-1.5,-.2,.55],[1.5,-.2,.55]]){const p=wx(lx,lz);DGW.col.push([p[0],p[1],r])}})}
{const _w=w3Frame;w3Frame=function(){try{if(DG.wg&&!DGW.done&&TW&&typeof twMats=="function")dgwBuild();if(DGW.done&&DG.wg){const t=performance.now()/1000;DG.wg.children.forEach((G0,i)=>{G0.traverse(o=>{if(o.userData&&o.userData.gem){const g=o.userData.gem;g.rotation.y=t*.8+i;const s=1+.08*Math.sin(t*2.4+i);g.scale.set(s,1.35*s,.6*s)}})})}}catch(e){if(!DGW.err){DGW.err=String(e);console.error("dgw",e)}}return _w.apply(this,arguments)}}
{const _u=owUpd;owUpd=function(){const r=_u.apply(this,arguments);try{if(DGW.col.length&&S=="world"&&!G.ow.m)for(const q of DGW.col){const dx=OW.px-q[0],dy=OW.py-q[1];if(Math.abs(dx)>4||Math.abs(dy)>4)continue;const d=Math.hypot(dx,dy),R=q[2]+.28;if(d<R&&d>1e-4){OW.px=q[0]+dx/d*R;OW.py=q[1]+dy/d*R}}}catch(e){}return r}}
// 入口前方與岩丘範圍不長樹、不放散石
function dgwFilt(){try{if(typeof DG=="undefined"||!DG.sp||!W3.PM)return;let L=DG.sp;try{if(WP.cs)L=L.concat(WP.cs)}catch(e){}try{L=L.concat(RU.filter(q=>q.x))}catch(e){}const M=new THREE.Matrix4(),P=new THREE.Vector3();
 for(const n in W3.PM){if(!/tree|pine|autumn|sakura|swamp|snow|cactus|bush|stump|log|pillar|rock|flower|mush/.test(n))continue;const m=W3.PM[n].m;if(!m||!m.count)continue;let w=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);P.setFromMatrixPosition(M);let out=1;for(const s of L){if(Math.hypot(P.x-s.x,P.z-s.y)<9.5){out=0;break}}if(out){if(w!==i)m.setMatrixAt(w,M);w++}}
  if(w!==m.count){m.count=w;m.instanceMatrix.needsUpdate=true}}}catch(e){}}
if(typeof flSync=="function"){const _s=flSync;flSync=function(){dgwFilt();return _s.apply(this,arguments)}}
{const _p=w3Props;w3Props=function(px,py){const k0=W3.lastP;const r=_p.apply(this,arguments);if(W3.lastP!==k0)dgwFilt();return r}}
// ===== 隱藏洞穴洞口重建（原本：白色十二面體＋半圓黑板） =====
// 自然岩拱（雜訊岩塊，依洞穴主題染色）＋上方懸垂巨岩＋往內遞暗的岩壁＋最深處黑色洞穴面＋洞口碎石；
// 主題：冰＝冰柱積雪、樹根＝垂根與苔、熔岩＝發光岩縫、晶洞＝紫晶柱、海＝藤壺與濕苔、沙＝風蝕層紋、紅葉＝落葉、櫻花＝花瓣、沼＝垂苔。原本的點光與光暈保留。
const CVW_T={ice:[.62,.7,.8],root:[.4,.36,.3],lava:[.27,.23,.22],geode:[.42,.38,.5],sea:[.44,.46,.46],sand:[.74,.56,.38],maple:[.5,.4,.33],petal:[.6,.56,.56],mire:[.34,.36,.3]};
function cvwKit(th,R,hf){hf=hf||(()=>0);const rk=CVW_T[th]||[.5,.48,.44],glow=[];lm3RockMat();
 const G=twKit(()=>{
  // 洞口：半橢圓開口（半寬 1.75、高 2.5），岩塊都排在開口外側
  const ox=1.75,oy=2.5;for(let k=0;k<13;k++){const a=k/12*Math.PI,r=.75+R()*.45,ca=Math.cos(a),sa=Math.sin(a),x=ca*(ox+r*.95),y=Math.max(r*.45,sa*(oy+r*.85));twAdd("rock",dgwBlob(),twM(x,y,-.15+(R()-.5)*.3,R()*3,R()*3,R()*3,r*1.15,r,r*1.25),rk.map(c=>c*(.85+R()*.25)))}
  twAdd("rock",dgwBlob(),twM(0,oy+1.55,-.7,.15,R(),0,2.9,1.2,2),rk.map(c=>c*.92));
  for(const sx of[-1,1])twAdd("rock",dgwBlob(),twM(sx*(ox+1.9),1.1,-.8,R(),R(),R(),1.3,1.7,1.7),rk);
  twAdd("rock",dgwBlob(),twM(0,1.9,-2.9,0,R(),0,4.4,3.6,2.6),rk.map(c=>c*.9));for(const sx of[-1,1])twAdd("rock",dgwBlob(),twM(sx*3.2,1.2,-2.3,R(),R(),R(),2.2,2.1,2.2),rk.map(c=>c*.95));
  // 洞內岩壁：不規則半橢圓環擠出（深色）
  {const g=twGeo("cvTun",()=>{const sh=new THREE.Shape(),hole=new THREE.Path(),N=18,o=[],h=[];for(let i=0;i<=N;i++){const a=i/N*Math.PI,j=1+.06*Math.sin(i*2.7)+.05*Math.cos(i*5.1);o.push([Math.cos(a)*(ox+.5)*j,Math.sin(a)*(oy+.5)*j]);h.push([Math.cos(a)*ox*.98*j,Math.sin(a)*oy*.98*j])}
    sh.moveTo(o[0][0],0);o.forEach(p=>sh.lineTo(p[0],Math.max(0,p[1])));sh.lineTo(h[N][0],0);for(let i=N;i>=0;i--)sh.lineTo(h[i][0],Math.max(0,h[i][1]));sh.lineTo(o[0][0],0);
    const e=new THREE.ExtrudeGeometry(sh,{depth:.75,bevelEnabled:false});e.translate(0,0,-.75);return e});
   twAdd("rock",g,twM(0,0,0),rk.map(c=>c*.28))}
  // 門檻岩（開口下緣往下接到地面）＋踏石
  twAdd("rock",dgwBlob(),twM(0,-.45,.05,0,R(),0,ox*1.15,.6,1.1),rk.map(c=>c*.5));for(let t=1;t<=3;t++){const z=.35+t*.55,g=hf(0,z);if(g<-.15&&g>-1.6)twAdd("rock",dgwBlob(),twM((R()-.5)*.6,g*.5,z,0,R()*3,0,.7+R()*.3,Math.max(.25,-g*.55),.45),rk.map(c=>c*.8))}
  // 洞口碎石
  for(let k=0;k<14;k++){const x=(R()-.5)*5,z=.6+R()*2.4,r=.12+R()*.35;twAdd("rock",dgwBlob(),twM(x,hf(x,z)+r*.3,z,R()*3,R()*3,R()*3,r*1.3,r,r*1.1),rk)}
  if(th=="ice"){for(let i=0;i<16;i++){const a=.15+i/15*2.84,L=.3+R()*.8;twAdd("flat",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(Math.cos(a)*1.75,Math.sin(a)*2.5-L/2+.05,.1,Math.PI,0,0,.09,L,.09),[.8,.92,1])}
   twAdd("plaster",dgwBlob(),twM(0,4.6,-.7,0,0,0,2.7,.45,1.8),[.97,.98,1])}
  if(th=="root"||th=="mire"){for(let i=0;i<10;i++){const a=.3+R()*2.5,x=Math.cos(a)*1.65,y=Math.sin(a)*2.45,L=.8+R()*1.6;if(th=="root")lm3Tube("wood",[[x,y,.2],[x+(R()-.5)*.3,y-L*.5,.25+R()*.2],[x+(R()-.5)*.4,y-L,.2]],.07,.025,twWd([.42,.3,.2]),8);else twBox("leaf",.08,L,.08,x,y-L/2,.25,[.3,.38,.2])}
   for(let k=0;k<12;k++){const a=R()*Math.PI;twAdd("leaf",dgwBlob(),twM(Math.cos(a)*2.4,Math.sin(a)*3+.2,.25,R(),R(),R(),.45+R()*.3,.18,.45),th=="mire"?[.26,.34,.2]:[.24,.42,.14])}}
  if(th=="geode"){for(let k=0;k<9;k++){const sx=R()<.5?-1:1,x=sx*(1.3+R()*1.2),z=.3-R()*1.6;for(let j=0;j<3;j++)twAdd("flat",twGeo("hex",()=>new THREE.CylinderGeometry(1,1,1,6)),twM(x+(R()-.5)*.4,.4,z+(R()-.5)*.4,(R()-.5)*.7,R(),(R()-.5)*.7,.13,.7+R()*1.2,.13),[.75,.55,1])}}
  if(th=="sea"){for(let k=0;k<26;k++){const a=R()*Math.PI;twAdd("plaster",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(Math.cos(a)*2.3,Math.sin(a)*1.3+.2,.35,0,0,0,.07,.08,.07),[.86,.84,.78])}
   for(let k=0;k<10;k++){const a=R()*Math.PI;twAdd("leaf",dgwBlob(),twM(Math.cos(a)*2.2,Math.sin(a)*1.1+.15,.3,R(),R(),R(),.4,.12,.35),[.2,.34,.24])}}
  if(th=="maple"||th=="petal")for(let k=0;k<40;k++){const x=(R()-.5)*6,z=.2+R()*3;twBox("leaf",.16,.012,.12,x,hf(x,z)+.03,z,th=="maple"?[.9,.4+R()*.2,.12]:[1,.72,.82],null,0,R()*3,0)}
  if(th=="lava"){for(let k=0;k<14;k++){const x=(R()-.5)*6,z=.2+R()*2.6;glow.push(twM(x,hf(x,z)+.05,z,0,R()*3,0,.07,.05,.8+R()*1.4))}for(let k=0;k<8;k++){const a=R()*Math.PI;glow.push(twM(Math.cos(a)*2.6,Math.sin(a)*2.8+.3,-.3,R(),R(),R(),.05,.6+R()*.8,.05))}}
 });
 const sh=new THREE.Shape();sh.moveTo(-1.8,0);sh.absellipse(0,0,1.8,2.55,Math.PI,0,true);sh.lineTo(-1.8,0);const bk=new THREE.Mesh(new THREE.ShapeGeometry(sh,18),new THREE.MeshBasicMaterial({color:0x020203,side:THREE.DoubleSide}));bk.position.z=-.72;G.add(bk);
 if(glow.length){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:0xff7a2a}),glow.length);glow.forEach((M,i)=>m.setMatrixAt(i,M));G.add(m)}
 G.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return G}
{const _c=wpCave3D;wpCave3D=function(){const had=WP.cv3;const r=_c.apply(this,arguments);if(!had&&WP.cv3&&typeof twKit=="function"){try{const sp=wpCaveSpots();
  let root=null;W3.sc.children.forEach(g=>{if(!root&&g.isGroup&&g.children.length==sp.length&&g.children.every(c=>c.children.some(m=>m.isPointLight)))root=g});
  if(root)root.children.forEach((G1,i)=>{const s=sp[i];if(!s)return;const kill=[];G1.children.forEach(o=>{if(o.isMesh&&!o.isSprite)kill.push(o)});kill.forEach(o=>G1.remove(o));
   const gy=G1.position.y,ux=Math.cos(s.an),uy=Math.sin(s.an),px=G1.position.x,pz=G1.position.z,ang=G1.rotation.y;const gL=(gx,gz)=>o3G(px+gx*Math.cos(ang)+gz*Math.sin(ang),pz-gx*Math.sin(ang)+gz*Math.cos(ang))-gy;let kz=-.6;for(const c of[-2.5,-2,-1.5,-1.1]){if(gL(0,c-1.6)>-1.2&&gL(-1.5,c-1)>-1.5&&gL(1.5,c-1)>-1.5){kz=c;break}}
   const hf=(lx,lz)=>gL(-lx,kz-lz);
   const g0=hf(0,.6),g1=hf(0,1.6),ky=Math.min(g0+.9,Math.max(g0-.05,hf(0,.2),hf(0,-.3),hf(0,-.7)));const K=cvwKit(s.th,twRnd(i*97+11),(x,z)=>hf(x,z)-ky);K.rotation.y=Math.PI;K.position.z=kz;K.position.y=ky;G1.add(K);G1.children.forEach(o=>{if(o.isPointLight)o.position.set(0,1.1,K.position.z-.8);if(o.isSprite){o.position.set(0,1.1,K.position.z-.3);o.material.opacity=.14}})})}catch(e){console.error("cvw",e)}}return r}}
// 洞穴位置挑選加條件：洞口前方要有平台（外側 1.5／3 m 不陡降、往壁 1.2 m 內起伏 <1.2 m），不再選到懸崖窄簷上
function wpCaveSpots(){if(WP.cs)return WP.cs;const out=[];for(const c of WPCAVE){const ok=(x,y,strict)=>{const t=owT(x,y);if(OWB(t)||t==3||t==4||t>=10&&t<=19)return false;const g=o3G(x+.5,y+.5);let best=null;for(let a=0;a<16;a++){const an=a/16*6.283,dx=Math.cos(an),dy=Math.sin(an),g2=o3G(x+.5+dx*3,y+.5+dy*3);
   if(g2-g>6&&(!strict||(o3G(x+.5-dx*1.5,y+.5-dy*1.5)-g>-1&&o3G(x+.5-dx*3,y+.5-dy*3)-g>-2.2&&Math.abs(o3G(x+.5+dx*1.2,y+.5+dy*1.2)-g)<1.2))&&(!best||g2>best[1]))best=[an,g2]}if(!best)return false;c._an=best[0];return true};
  let p=wpNear(c.at[0],c.at[1],(x,y)=>ok(x,y,1),40);if(!p)p=wpNear(c.at[0],c.at[1],(x,y)=>ok(x,y,0),40);
  if(p)out.push({id:c.id,n:c.n,th:c.th,x:p[0]+.5,y:p[1]+.5,an:c._an})}return WP.cs=out}
// ===== 古代遺跡入口重建（原本：三層方盒台階＋兩根圓柱＋方樑） =====
// 三層石台（台階、邊緣崩缺）＋兩根有槽紋的古典柱（柱基、柱頭、托石）＋楣樑（符文光帶，遺跡主題色）＋三角山牆＋斷柱殘段、倒下的柱鼓、散落石塊、
// 兩側光晶燈座、地面符文環；主題：苔（藤蔓苔蘚）、熔（焦黑＋熔岩縫）、潮（藤壺水窪）、晶（紫晶簇）、天（金飾）。原本傳送門平面與浮空晶石保留。
const RUW_T={moss:{st:[.66,.68,.6],dk:[.42,.46,.38]},forge:{st:[.5,.42,.38],dk:[.28,.22,.2]},tide:{st:[.62,.68,.7],dk:[.4,.46,.5]},amethyst:{st:[.6,.56,.66],dk:[.36,.32,.42]},sky:{st:[.86,.82,.72],dk:[.6,.54,.44]}};
function ruwKit(r,R){const T=RUW_T[r.id]||RUW_T.moss,st=T.st,dk=T.dk,col=new THREE.Color(r.col||"#9ae"),glow=[];lm3RockMat();
 const G=twKit(()=>{
  // 三層台基（前方石階）
  for(let i=0;i<3;i++){const w=8.2-i*1.4,d=5.4-i*1.1;twBox("stone",w,.3,d,0,.15+i*.3,-.2,st.map(c=>c*(.9+i*.04)));for(let k=0;k<5;k++){const sx=R()<.5?-1:1;twBox("stone",.4+R()*.6,.18,.3+R()*.4,sx*(w/2-.3-R()*.4),.32+i*.3,(R()-.5)*d,dk)}}
  for(let k=0;k<4;k++)twBox("stone",3.4-k*.2,.15,.42,0,.075+k*.0,2.75+k*.4-(3-k)*0,st.map(c=>c*.86));
  // 柱：柱基＋槽紋柱身（16 稜）＋柱頭＋方托
  const fl=twGeo("flute",()=>{const g=new THREE.CylinderGeometry(.36,.42,1,16,1);const P=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const a=Math.atan2(v.z,v.x),k=1-.06*Math.max(0,Math.cos(a*16));P.setXYZ(i,v.x*k,v.y,v.z*k)}g.computeVertexNormals();return g});
  for(const sx of[-1.9,1.9]){twBox("stone",1.1,.3,1.1,sx,1.05,0,dk);twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(sx,1.28,0,0,0,0,1.05,.16,1.05),st);
   twAdd("plaster",fl,twM(sx,3.05,0,0,0,0,1,3.4,1),st.map(c=>c*1.04));twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(sx,4.85,0,0,0,0,1.1,.2,1.1),st);twBox("stone",1.15,.26,1.15,sx,5.08,0,dk)}
  // 楣樑＋符文帶＋檐口＋山牆
  twBox("plaster",5.2,.55,1.05,0,5.48,0,st);twBox("stone",5.5,.22,1.25,0,5.87,0,dk);
  glow.push(twM(0,5.48,.53,0,0,0,3.6,.1,.02));for(let k=0;k<7;k++)glow.push(twM(-1.8+k*.6,5.48,.535,0,0,0,.12,.3,.02));
  {const g=twGeo("pedi",()=>{const sh=new THREE.Shape();sh.moveTo(-2.7,0);sh.lineTo(2.7,0);sh.lineTo(0,1.15);sh.lineTo(-2.7,0);const e=new THREE.ExtrudeGeometry(sh,{depth:.9,bevelEnabled:false});e.translate(0,0,-.45);return e});twAdd("plaster",g,twM(0,5.98,0),st);
   twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(0,6.5,.47,Math.PI/2,0,0,.55,.06,.55),dk)}
  // 斷柱與倒下的柱鼓
  for(const[x,z,h]of[[-3.7,-1.6,1.2+R()*1.4],[3.8,-1.4,.7+R()*1.6],[-3.2,1.9,.6+R()]]){twBox("stone",1,.26,1,x,1.03,z,dk);twAdd("plaster",fl,twM(x,.9+.26+h/2,z,(R()-.5)*.06,R(),(R()-.5)*.06,1,h,1),st);twAdd("rock",dgwBlob(),twM(x,1.16+h,z,R(),R(),R(),.42,.2,.42),st)}
  for(let k=0;k<3;k++){const x=4.5+R()*1.5,z=1+R()*2.5;twAdd("plaster",fl,twM(x*(k%2?1:-1),.38,z,Math.PI/2,R()*3,0,1,.9+R()*.5,1),st.map(c=>c*.92))}
  for(let k=0;k<12;k++){const a=R()*6.283,d=4.6+R()*2.6;twBox("stone",.3+R()*.5,.2+R()*.3,.3+R()*.5,Math.cos(a)*d,.12,Math.sin(a)*d,st.map(c=>c*(.8+R()*.2)),null,R()*.4,R()*3,R()*.4)}
  // 燈座（頂端光晶）
  for(const sx of[-1,1]){twBox("stone",.6,1.2,.6,sx*2.9,1.5,1.8,dk);twBox("stone",.8,.16,.8,sx*2.9,2.18,1.8,st)}
  // 地面符文環
  for(let k=0;k<12;k++){const a=k/12*6.283;twBox("stone",.7,.06,.36,Math.cos(a)*6.6,.03,Math.sin(a)*6.6+.6,dk,null,0,-a,0);glow.push(twM(Math.cos(a)*6.6,.07,Math.sin(a)*6.6+.6,0,-a,0,.4,.02,.06))}
  if(r.id=="moss"){for(let k=0;k<14;k++){const sx=R()<.5?-1.9:1.9,y=1.4+R()*3.4;twAdd("leaf",dgwBlob(),twM(sx+(R()-.5)*.5,y,(R()-.5)*.6+.2,R(),R(),R(),.32,.22,.32),[.26,.44,.16])}
   for(let k=0;k<9;k++){const x=-2.4+R()*4.8,L=.6+R()*1.8;twBox("leaf",.06,L,.06,x,5.2-L/2,.56,[.24,.42,.14])}
   for(let k=0;k<10;k++)twAdd("leaf",dgwBlob(),twM((R()-.5)*7,1+R()*.1,(R()-.5)*4,R(),R(),R(),.5,.12,.5),[.3,.46,.18])}
  if(r.id=="forge"){for(let k=0;k<10;k++){const a=R()*6.283,d=3+R()*3.6;glow.push(twM(Math.cos(a)*d,.06,Math.sin(a)*d,0,R()*3,0,.07,.04,.8+R()*1.4))}for(const sx of[-1.9,1.9])glow.push(twM(sx,3,.38,0,0,(R()-.5)*.4,.04,1.6,.02))}
  if(r.id=="tide"){twAdd("glass",twGeo("disc",()=>new THREE.CircleGeometry(1,20)),twM(-4.4,.03,2,-Math.PI/2,0,0,1.6,1.1,1),[1,1,1]);twAdd("glass",twGeo("disc",()=>new THREE.CircleGeometry(1,20)),twM(4.8,.03,-.6,-Math.PI/2,0,0,1.2,1.4,1),[1,1,1]);
   for(let k=0;k<30;k++){const sx=R()<.5?-1.9:1.9;twAdd("plaster",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(sx+(R()-.5)*.6,1.2+R()*1.2,(R()-.5)*.6,0,0,0,.06,.07,.06),[.86,.84,.78])}}
  if(r.id=="amethyst"){for(let k=0;k<8;k++){const a=R()*6.283,d=3.6+R()*2.8;for(let j=0;j<3;j++)twAdd("flat",twGeo("hex",()=>new THREE.CylinderGeometry(1,1,1,6)),twM(Math.cos(a)*d+(R()-.5)*.5,.5,Math.sin(a)*d+(R()-.5)*.5,(R()-.5)*.7,R(),(R()-.5)*.7,.14,.8+R()*1.3,.14),[.78,.6,1])}}
  if(r.id=="sky"){twBox("metal",5.2,.07,.06,0,5.2,.54,[.95,.75,.3]);twBox("metal",5.5,.06,.06,0,5.98,.64,[.95,.75,.3]);for(const sx of[-1.9,1.9])twAdd("metal",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(sx,4.72,0,0,0,0,.95,.06,.95),[.95,.75,.3])}
 });
 const gm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:col}),glow.length);glow.forEach((M,i)=>gm.setMatrixAt(i,M));G.add(gm);
 for(const sx of[-1,1]){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.22,0),new THREE.MeshBasicMaterial({color:col}));o.position.set(sx*2.9,2.55,1.8);o.userData.ruOrb=1;G.add(o)}
 G.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}});return G}
{const _b=lm3Build;lm3Build=function(){const had=!!W3.lm3;const r=_b.apply(this,arguments);if(!had&&W3.lm3&&typeof twKit=="function"){try{const L=RU.filter(q=>q.x);L.forEach((q,i)=>{const G=W3.lm3.children[i];if(!G)return;
   const kill=[];G.children.forEach(o=>{if(!o.isMesh)return;const t=o.geometry&&o.geometry.type;if(t=="PlaneGeometry"||t=="OctahedronGeometry")return;kill.push(o)});kill.forEach(o=>G.remove(o));
   G.children.forEach(o=>{if(o.geometry&&o.geometry.type=="PlaneGeometry"){o.position.y=2.95;o.scale.set(1.0,1.0,1)}else if(o.geometry&&o.geometry.type=="OctahedronGeometry")o.position.y+=1});
   G.add(ruwKit(q,twRnd(i*53+5)));RUW.g.push(G)})}catch(e){console.error("ruw",e)}}return r}}
const RUW={g:[]};
{const _w=w3Frame;w3Frame=function(){try{if(RUW.g.length){const t=performance.now()/1000;RUW.g.forEach((G,i)=>G.traverse(o=>{if(o.userData&&o.userData.ruOrb){o.rotation.y=t*1.2+i;o.position.y=2.55+Math.sin(t*1.7+i+o.position.x)*.08}}))}}catch(e){}return _w.apply(this,arguments)}}
// ===== 天空浮島＋極巨大冒險洞窟口重建（lm3Build 的其餘部分） =====
// 浮島：原本倒圓錐＋綠色圓柱＋三角錐樹 → 草頂（雜訊扁圓）＋土層邊緣＋往下逐層收窄的懸浮岩體＋垂石＋小石、森林同款程序化樹（InstancedMesh）、
// 主題色石柱環與祭壇光晶；原本的瀑布面與光柱保留（瀑布移到新邊緣）。洞窟口：岩拱（同隱藏洞穴做法）＋原本粉色漩渦＋紫晶簇。
function islKit(s,R,trees){const rk=[.56,.56,.6],col=new THREE.Color(s.c||"#9ae");lm3RockMat();
 const G=twKit(()=>{
  twAdd("leaf",dgwBlob(),twM(0,-.25,0,0,R()*3,0,6.4,.85,5.8),[.16,.32,.09]);for(let k=0;k<10;k++){const a=R()*6.283,d=R()*4.5;twAdd("leaf",dgwBlob(),twM(Math.cos(a)*d,.15,Math.sin(a)*d*.9,0,R()*3,0,.5+R()*.5,.18,.5+R()*.5),[.13,.28,.07])}
  twAdd("rock",dgwBlob(),twM(0,-.95,0,0,R()*3,0,6.2,1.4,5.6),[.5,.4,.32]);
  let y=-2.6,rx=5.2,rz=4.7;for(let k=0;k<5;k++){const ox=(R()-.5)*1.2,oz=(R()-.5)*1.2;twAdd("rock",dgwBlob(),twM(ox,y,oz,R(),R()*3,R(),rx,2.4+R(),rz),rk.map(c=>c*(1-k*.07)));
   for(let j=0;j<3;j++){const a=R()*6.283;twAdd("rock",dgwBlob(),twM(ox+Math.cos(a)*rx*.8,y-.4,oz+Math.sin(a)*rz*.8,R(),R(),R(),rx*.35,1.4,rz*.35),rk.map(c=>c*(.9-k*.06)))}
   y-=2.3;rx*=.7;rz*=.7}
  for(let k=0;k<8;k++){const a=R()*6.283,d=1+R()*3,L=1.2+R()*2.6;twAdd("rock",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(Math.cos(a)*d,-3.6-R()*3-L/2,Math.sin(a)*d,Math.PI,R(),0,.35+R()*.3,L,.35+R()*.3),rk.map(c=>c*.8))}
  for(let k=0;k<9;k++){const a=R()*6.283,d=1.5+R()*3.8;twAdd("rock",dgwBlob(),twM(Math.cos(a)*d,.2,Math.sin(a)*d*.9,R(),R(),R(),.25+R()*.35,.2+R()*.2,.25+R()*.3),rk)}
  // 石柱環＋祭壇
  for(let k=0;k<6;k++){const a=k/6*6.283+.3,h=1+R()*1.6,x=Math.cos(a)*3.6,z=Math.sin(a)*3.2;twBox("stone",.55,h,.55,x,h/2+.1,z,[.82,.8,.74],null,0,a,(R()-.5)*.1);if(R()<.5)twBox("stone",.7,.16,.7,x,h+.18,z,[.7,.68,.62],null,0,a,0)}
  twAdd("stone",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,.35,0,0,0,0,2.2,.5,2.2),[.8,.78,.72]);twAdd("stone",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,.75,0,0,0,0,1.2,.4,1.2),[.74,.72,.66]);
  for(let k=0;k<5;k++){const a=R()*6.283,d=2+R()*3;trees.push([Math.cos(a)*d,0,Math.sin(a)*d*.9,4.2+R()*2.6])}
 });
 const c=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),new THREE.MeshBasicMaterial({color:col}));c.position.set(0,1.7,0);c.userData.isOrb=1;G.add(c);
 G.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.castShadow=true;o.receiveShadow=true}});return G}
function islTrees(G,list,R){try{if(typeof flTreeGeo!="function"||!list.length)return;const mt=flMat(),m=new THREE.InstancedMesh(flTreeGeo("broad"),[mt[0],mt[1]],list.length);m.customDepthMaterial=mt[2];m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  const M=new THREE.Matrix4(),q=new THREE.Quaternion();list.forEach(([x,y,z,s],i)=>{q.setFromAxisAngle(new THREE.Vector3(0,1,0),R()*6.283);M.compose(new THREE.Vector3(x,y,z),q,new THREE.Vector3(s,s*1.1,s));m.setMatrixAt(i,M)});G.add(m)}catch(e){}}
function dacKit(R){const rk=[.42,.36,.44];lm3RockMat();return twKit(()=>{const ox=1.9,oy=2.4;
  for(let k=0;k<13;k++){const a=k/12*Math.PI,r=.8+R()*.5,x=Math.cos(a)*(ox+r*.95),y=Math.max(r*.45,Math.sin(a)*(oy+r*.85));twAdd("rock",dgwBlob(),twM(x,y,-.3+(R()-.5)*.3,R()*3,R()*3,R()*3,r*1.15,r,r*1.25),rk.map(c=>c*(.85+R()*.25)))}
  twAdd("rock",dgwBlob(),twM(0,2.4,-2.8,0,R(),0,4.6,3.6,2.8),rk.map(c=>c*.9));for(const sx of[-1,1])twAdd("rock",dgwBlob(),twM(sx*3.6,1.3,-1.6,R(),R(),R(),1.8,2.2,2),rk);
  for(let k=0;k<12;k++){const sx=R()<.5?-1:1,x=sx*(2.2+R()*2),z=.4+R()*2;for(let j=0;j<3;j++)twAdd("flat",twGeo("hex",()=>new THREE.CylinderGeometry(1,1,1,6)),twM(x+(R()-.5)*.5,.45,z+(R()-.5)*.5,(R()-.5)*.7,R(),(R()-.5)*.7,.14,.8+R()*1.4,.14),[.92,.6,1])}
  for(let k=0;k<12;k++){const x=(R()-.5)*6,z=1+R()*3,r=.12+R()*.3;twAdd("rock",dgwBlob(),twM(x,r*.3,z,R()*3,R()*3,R()*3,r*1.3,r,r*1.1),rk)}})}
{const _b=lm3Build;lm3Build=function(){const had=!!W3.lm3;const r=_b.apply(this,arguments);if(!had&&W3.lm3&&typeof twKit=="function"){try{
  const nR=RU.filter(q=>q.x).length,ch=W3.lm3.children;let idx=nR;
  // 遺跡晶石：改用自己的高度（避開山牆）
  for(const a of W3.lmA)if(a[0]=="cry"){a[0]="cryR"}
  // 洞窟口
  const L=LMS&&LMS[0];if(L&&L.x!=null){const G=ch[idx++];if(G){const kill=[];G.children.forEach(o=>{if(o.isMesh&&o.geometry&&o.geometry.type!="CircleGeometry")kill.push(o)});kill.forEach(o=>G.remove(o));
    G.children.forEach(o=>{if(o.geometry&&o.geometry.type=="CircleGeometry"){o.position.set(0,1.7,-.5);o.scale.set(1.15,1.45,1)}});const K=dacKit(twRnd(808));K.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});G.add(K)}}
  // 浮島
  ISL.forEach((s,i)=>{if(s.x==null)return;const G=ch[idx++];if(!G)return;const kill=[];G.children.forEach(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)kill.push(o)});kill.forEach(o=>G.remove(o));
   G.children.forEach(o=>{if(o.geometry&&o.geometry.type=="PlaneGeometry"){o.position.set(5.75,-6.5,0);o.scale.set(1.5,1.9,1);o.material=islWfMat();const P=o.geometry.attributes.position,C=new Float32Array(P.count*4);for(let j=0;j<P.count;j++){const v=(P.getY(j)+4)/8;C[j*4]=C[j*4+1]=C[j*4+2]=1;C[j*4+3]=Math.min(1,Math.max(0,v<.92?v*1.3-.05:(1-v)*12))}o.geometry.setAttribute("color",new THREE.BufferAttribute(C,4))}});const R=twRnd(i*71+3),T=[];G.add(islKit(s,R,T));islTrees(G,T,R);RUW.g.push(G)})
 }catch(e){console.error("isl3",e)}}return r}}
{const _w=w3Frame;w3Frame=function(){try{if(W3.lmA){const t=performance.now()/1000;for(const a of W3.lmA)if(a[0]=="cryR"){a[1].position.y=7.7+a[2]*.6+Math.sin(t*1.4+a[2])*.2;a[1].rotation.y=t}}
  if(RUW.g.length){const t=performance.now()/1000;RUW.g.forEach((G,i)=>G.traverse(o=>{if(o.userData&&o.userData.isOrb){o.rotation.y=t*.9+i;o.position.y=1.7+Math.sin(t*1.3+i)*.15}}))}}catch(e){}return _w.apply(this,arguments)}}
function islWfMat(){if(RUW.wf)return RUW.wf;const cv=document.createElement("canvas");cv.width=64;cv.height=256;const x=cv.getContext("2d");const R=twRnd(5);
 for(let i=0;i<70;i++){const px=R()*64,w=1+R()*4,a=.25+R()*.5;const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(.5,`rgba(220,240,255,${a*.8})`);g.addColorStop(1,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(px,0,w,256)}
 const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,2);
 const m=new THREE.MeshBasicMaterial({map:t,vertexColors:true,color:0xe8f6ff,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});RUW.wf=m;RUW.wft=t;return m}
{const _w=w3Frame;w3Frame=function(){try{if(RUW.wft)RUW.wft.offset.y=(performance.now()/1000*1.6)%1}catch(e){}return _w.apply(this,arguments)}}
// ===== 傳送錨點／觀景點重建（原本：圓石座＋金色錐柱／四根木條） =====
function wptKit(R){return twKit(()=>{const st=[.74,.72,.68],dk=[.5,.48,.45],gd=[.86,.66,.3];
  twAdd("stone",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,.12,0,0,Math.PI/8,0,2.7,.24,2.7),dk);twAdd("stone",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,.34,0,0,Math.PI/8,0,2.1,.22,2.1),st);
  for(let k=0;k<4;k++){const a=k/4*6.283;twBox("stone",.9,.12,.32,Math.sin(a)*1.45,.06,Math.cos(a)*1.45,st,null,0,a,0)}
  for(let k=0;k<8;k++){const a=(k+.5)/8*6.283;twBox("stone",.06,.012,.7,Math.sin(a)*.75,.456,Math.cos(a)*.75,dk,null,0,a,0)}
  twAdd("plaster",twGeo("c4t",()=>new THREE.CylinderGeometry(.32,.46,1,4)),twM(0,.98,0,0,Math.PI/4,0,1,1.05,1),st);
  twAdd("plaster",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,1.56,0,0,Math.PI/8,0,1,.14,1),dk);
  for(let k=0;k<3;k++){const a=k/3*6.283;const M=twM(Math.sin(a)*.3,1.62,Math.cos(a)*.3,0,a,0).multiply(twM(0,0,0,.42,0,0));twBox("metal",.06,.55,.06,0,.27,0,gd,M);twAdd("metal",twGeo("ico0",()=>new THREE.IcosahedronGeometry(1,0)),M.clone().multiply(twM(0,.56,0,0,0,0,.06,.06,.06)),gd)}
  twAdd("metal",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,1.64,0,0,0,0,.62,.03,.62),gd)})}
function vptKit(R){return twKit(()=>{const st=[.78,.76,.72],dk=[.52,.5,.47],gd=[.86,.66,.3];
  twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(0,.15,0,0,0,0,3,.3,3),dk);twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(.5,.5,1,16)),twM(0,.4,0,0,0,0,2.5,.22,2.5),st);
  for(let k=0;k<8;k++){const a=k/8*6.283,L=k%2?.55:.95;twBox("stone",.05,.012,L,Math.sin(a)*L/2,.516,Math.cos(a)*L/2,k==0?gd:dk,null,0,a,0)}
  twAdd("metal",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(0,.53,1.05,Math.PI/2,0,0,.09,.2,.02),gd);
  for(let k=0;k<4;k++){const a=k/4*6.283+.785,x=Math.sin(a)*1.05,z=Math.cos(a)*1.05;twBox("plaster",.26,1.35,.26,x,1.18,z,st,null,0,a,0);twAdd("metal",twGeo("cone6",()=>new THREE.ConeGeometry(1,1,6)),twM(x,2.02,z,0,0,0,.2,.32,.2),gd)}
  twAdd("plaster",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,.85,0,0,0,0,.55,.7,.55),st);twAdd("metal",twGeo("c8",()=>new THREE.CylinderGeometry(.5,.5,1,8)),twM(0,1.24,0,0,0,0,.7,.08,.7),gd);
  for(let k=0;k<3;k++){const a=k/3*6.283;const M=twM(Math.sin(a)*.25,1.28,Math.cos(a)*.25,0,a,0).multiply(twM(0,0,0,.35,0,0));twBox("metal",.05,.45,.05,0,.22,0,gd,M)}})}
{const _b=wp3Build;wp3Build=function(){const had=!!W3.wpG;const r=_b.apply(this,arguments);if(!had&&W3.wpG&&typeof twKit=="function"){try{const K0=wptKit(twRnd(3));
  W3.wpM.forEach(o=>{const kill=o.m.children.filter(c=>c.isMesh&&c.material&&c.material.isMeshLambertMaterial);kill.forEach(c=>o.m.remove(c));const K=K0.clone();o.m.add(K);
   const gl=new THREE.InstancedMesh(twGeo("b",()=>new THREE.BoxGeometry(1,1,1)),o.cm,8);const M=new THREE.Matrix4(),q=new THREE.Quaternion();for(let k=0;k<4;k++){const a=k/4*6.283+.785;q.setFromAxisAngle(new THREE.Vector3(0,1,0),a);M.compose(new THREE.Vector3(Math.sin(a)*.39,.98,Math.cos(a)*.39),q,new THREE.Vector3(.07,.62,.02));gl.setMatrixAt(k,M);M.compose(new THREE.Vector3(Math.sin(a)*.42,.62,Math.cos(a)*.42),q,new THREE.Vector3(.22,.04,.02));gl.setMatrixAt(k+4,M)}o.m.add(gl)})}catch(e){console.error("wpt3",e)}}return r}}
{const _b=vpBuild3;vpBuild3=function(){const had=!!W3.vpG;const r=_b.apply(this,arguments);if(!had&&W3.vpG&&typeof twKit=="function"){try{const K0=vptKit(twRnd(4));
  W3.vpM.forEach(([v,m])=>{const kill=m.children.filter(c=>c.isMesh&&c.material&&c.material.isMeshLambertMaterial);kill.forEach(c=>m.remove(c));m.add(K0.clone())})}catch(e){console.error("vpt3",e)}}return r}}
