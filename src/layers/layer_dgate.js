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
function dgwFilt(){try{if(typeof DG=="undefined"||!DG.sp||!W3.PM)return;const L=DG.sp;const M=new THREE.Matrix4(),P=new THREE.Vector3();
 for(const n in W3.PM){if(!/tree|pine|autumn|sakura|swamp|snow|cactus|bush|stump|log|pillar|rock|flower|mush/.test(n))continue;const m=W3.PM[n].m;if(!m||!m.count)continue;let w=0;
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);P.setFromMatrixPosition(M);let out=1;for(const s of L){if(Math.hypot(P.x-s.x,P.z-s.y)<9.5){out=0;break}}if(out){if(w!==i)m.setMatrixAt(w,M);w++}}
  if(w!==m.count){m.count=w;m.instanceMatrix.needsUpdate=true}}}catch(e){}}
if(typeof flSync=="function"){const _s=flSync;flSync=function(){dgwFilt();return _s.apply(this,arguments)}}
{const _p=w3Props;w3Props=function(px,py){const k0=W3.lastP;const r=_p.apply(this,arguments);if(W3.lastP!==k0)dgwFilt();return r}}
