// ===== v262 其餘地標精緻化（twKit：世界尺度貼圖、頂點色 AO、依材質合併）=====
// 千年楓神木＝放大的程序化紅葉樹（與森林同一套樹冠＋葉片卡，風吹）；東丘風之塔＝石砌風車塔＋格子帆；沙中巨像＝風化砂岩巨像頭＋斷柱；
// 熔岩巨像之手＝分節石指＋發光熔岩裂縫；沉沒的觀星塔＝傾斜石塔＋破穹頂肋拱；翠苔根拱＝樹根管＋苔＋符文立石；冰封巨劍＝帶血槽的劍身＋雕花護手＋冰晶。
const LM3={};TW_US.rock=3.2;
function lm3RockMat(){const M=twMats();if(M.rock)return;const t=twCv(512,(x,S)=>{const r=twRnd(99);x.fillStyle="#9a968e";x.fillRect(0,0,S,S);for(let i=0;i<1400;i++){const v=r();x.fillStyle=`rgba(${v<.5?60:230},${v<.5?58:228},${v<.5?54:220},${.03+r()*.06})`;x.beginPath();x.ellipse(r()*S,r()*S,6+r()*46,4+r()*20,r()*3,0,6.283);x.fill()}
 for(let i=0;i<26;i++){x.strokeStyle=`rgba(40,36,32,${.25+r()*.3})`;x.lineWidth=1+r()*2;x.beginPath();let px=r()*S,py=r()*S;x.moveTo(px,py);for(let k=0;k<6;k++){px+=(r()-.5)*70;py+=(r()-.3)*60;x.lineTo(px,py)}x.stroke()}
 for(let i=0;i<5000;i++){x.fillStyle=`rgba(0,0,0,${r()*.08})`;x.fillRect(r()*S,r()*S,2,2)}});M.rock=new THREE.MeshLambertMaterial({vertexColors:true,map:t})}
function lm3Kit(fn){return twKit(fn)}
function lm3Tube(key,pts,r0,r1,tint,seg){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));const g=new THREE.TubeGeometry(c,seg||24,1,9,false);
 const P=g.attributes.position,n=P.count,cs=seg||24;const ctr=[];for(let i=0;i<=cs;i++)ctr.push(c.getPointAt(i/cs));for(let i=0;i<n;i++){const s=Math.floor(i/10),t=s/cs,r=r0+(r1-r0)*t,cp=ctr[Math.min(cs,s)];const v=new THREE.Vector3(P.getX(i),P.getY(i),P.getZ(i)).sub(cp).multiplyScalar(r).add(cp);P.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();twAdd(key,g,new THREE.Matrix4(),tint,0);g.dispose()}
// ---------- 東丘風之塔（風車） ----------
function lm3Sail(g,S){const st=[.86,.84,.8],dk=[.62,.6,.57],wd=twWd([.5,.36,.24]),R=TW.rnd=twRnd(41);
 twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(1,1,1,16)),twM(0,.6,0,0,0,0,6.2,1.8,6.2),dk);for(let i=0;i<3;i++)twBox("stone",2.6,.3,.8,0,.15+i*.3,6.4-i*.5,[.8,.78,.74],new THREE.Matrix4());
 twAdd("stone",twGeo("c16t",()=>new THREE.CylinderGeometry(.8,1,1,16)),twM(0,1.5+8,0,0,0,0,4.8,16,4.8),st);
 for(const y of[6,12]){twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(1,1,1,16)),twM(0,1.5+y,0,0,0,0,(4.8-(y/16)*.96)*1.04,.35,(4.8-(y/16)*.96)*1.04),dk)}
 // 窗（螺旋）
 for(let i=0;i<7;i++){const a=i*1.9+.4,y=3.5+i*1.9,rr=4.8-(y-1.5)/16*.96+.03,M=twM(Math.sin(a)*rr,0,Math.cos(a)*rr,0,a,0);twWindow(M,0,y,.7,1.1,{trim:[.6,.58,.54],timb:twWd([.3,.22,.16]),lin:1,shut:i%2?twLin([.3,.45,.35]):null})}
 twDoor(twM(0,0,4.85,0,0,0),0,{timb:twWd([.3,.22,.16]),roof:twLin([.36,.3,.26]),can:1,dw:1.4,dh:2.4,dcol:[.4,.26,.16]});
 // 陽台
 const yb=17.6;twAdd("wood",twGeo("c16",()=>new THREE.CylinderGeometry(1,1,1,16)),twM(0,yb,0,0,0,0,5.4,.25,5.4),wd);for(let i=0;i<28;i++){const a=i/28*6.283;twBox("wood",.1,.9,.1,Math.cos(a)*5.25,yb+.55,Math.sin(a)*5.25,wd,new THREE.Matrix4())}
 twAdd("wood",twGeo("tor16",()=>new THREE.TorusGeometry(1,.03,4,32)),twM(0,yb+1,0,Math.PI/2,0,0,5.25,5.25,3),wd);
 // 屋頂帽
 twAdd("roof",twGeo("cone16",()=>new THREE.ConeGeometry(1,1,16,1,true)),twM(0,yb+3.6,0,0,0,0,5.1,6,5.1),twLin([.3,.38,.5]),0);twAdd("metal",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),twM(0,yb+6.8,0,0,0,0,1.6,1.6,1.6),[.8,.62,.24]);
 S.push([0,0,6.2,1.5],[0,0,4.8,yb+.2]);return{hub:new THREE.Vector3(0,yb+2.1,5.1)}}
function lm3Blades(){return twKit(()=>{const wd=twWd([.55,.4,.26]);twAdd("wood",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),twM(0,0,0,Math.PI/2,0,0,1.4,1.2,1.4),wd);
 for(let b=0;b<4;b++){const F=twM(0,0,.3,0,0,b*Math.PI/2);twBox("wood",.35,15,.3,0,7.8,0,wd,F);for(let k=0;k<9;k++)twBox("wood",3,.12,.12,1.4,2.2+k*1.5,0,wd,F);for(const x of[.15,2.85])twBox("wood",.12,13.5,.12,x,8.8,0,wd,F);
  twAdd("fabric3",twGeo("pl",()=>new THREE.PlaneGeometry(1,1)),F.clone().multiply(twM(1.5,8.8,-.05,0,0,0,2.6,13,1)),[.98,.96,.9])}})}
// ---------- 沙中巨像 ----------
function lm3Head(g,S){const sd=[1,.82,.58],R=TW.rnd=twRnd(73);
 // 頭：變形球（正面壓平、下巴收窄）
 const hg=new THREE.SphereGeometry(1,28,20),P=hg.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);if(z>.35)z=.35+(z-.35)*.35;const jaw=y<-.2?1-(-.2-y)*.45:1;x*=jaw;z*=y<-.2?.9:1;P.setXYZ(i,x*.82,y,z*.92)}hg.computeVertexNormals();
 twAdd("plaster",hg,twM(0,5.2,0,-.12,0,.08,7.2,8.2,7.2),[1.05,.86,.62],0);
 // 眉骨、鼻、眼窩、嘴、耳
 twBox("plaster",9,1.1,2.2,0,8.2,5.6,[1,.82,.58],new THREE.Matrix4(),.25,0,.08);const nz=new THREE.Matrix4().multiply(twM(0,6.1,6.8,.25,0,.08));twAdd("plaster",twGeo("nose",()=>new THREE.ConeGeometry(1,1,4)),nz.clone().multiply(twM(0,0,0,-.35,Math.PI/4,0,1.3,3.2,1.1)),[.95,.78,.55]);
 for(const s of[-1,1]){twAdd("flat",twGeo("eye",()=>new THREE.SphereGeometry(1,12,8)),twM(s*2.4,7.25,5.9,0,0,.08,1.25,.6,.5),[.05,.04,.03]);twBox("plaster",1.1,4.2,2,s*6.1,5.6,.6,[.95,.78,.55],new THREE.Matrix4(),0,s*.2,0)}
 twBox("plaster",3.4,.45,1,0,3.4,6.1,[.7,.56,.4],new THREE.Matrix4(),.15,0,.08);
 // 王冠碎片
 for(let i=0;i<9;i++){const a=-1.2+i*.3,M=twM(Math.sin(a)*5.6,10.6+Math.cos(a*2)*.3,Math.cos(a)*4.4,0,a,0);if(i==3||i==6)continue;twAdd("metal",twGeo("crown",()=>new THREE.ConeGeometry(.9,2.6,4)),M,[.72,.56,.22])}
 twAdd("metal",twGeo("ring",()=>new THREE.TorusGeometry(1,.12,6,32,Math.PI*1.3)),twM(0,9.9,0,Math.PI/2+.1,0,-.3,5.8,4.6,5),[.62,.48,.18]);
 // 沙丘（半埋）、裂紋暗線
 twAdd("plaster",twGeo("dune",()=>{const g=new THREE.SphereGeometry(1,24,10,0,6.283,Math.PI*.5,Math.PI*.5);g.scale(1,-1,1);return g}),twM(0,1.2,0,0,0,0,13,2.2,11),[1.05,.9,.66],0);
 // 斷柱、倒柱、石塊
 for(let i=0;i<6;i++){const a=i*1.05+.4+R()*.3,r=12+R()*4,x=Math.cos(a)*r,z=Math.sin(a)*r,h=2+R()*6;if(i%3==2){twAdd("stone",twGeo("col",()=>new THREE.CylinderGeometry(.24,.28,1,12)),twM(x,.7,z,0,a,Math.PI/2-.05,3,7,3),[.95,.8,.58])}else{twAdd("stone",twGeo("col",()=>new THREE.CylinderGeometry(.24,.28,1,12)),twM(x,h/2,z,R()*.1,0,R()*.12,3,h,3),[.95,.8,.58]);twBox("stone",1.7,.5,1.7,x,.25,z,[.85,.7,.5],new THREE.Matrix4())}}
 for(let i=0;i<14;i++){const a=R()*6.283,r=9+R()*9;twAdd("rock",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),twM(Math.cos(a)*r,.2,Math.sin(a)*r,R(),R(),R(),8+R()*10,5+R()*6,8+R()*10),[.9,.74,.52])}
 S.push([0,0,8,9],[0,0,12,1.6])}
// ---------- 熔岩巨像之手 ----------
function lm3Hand(g,S,lava){const bs=[.55,.5,.47],R=TW.rnd=twRnd(19);
 twBox("rock",9,3.2,6,0,1.2,0,bs,new THREE.Matrix4(),.15,.2,0);// 手掌
 const fingers=[[-3.4,.2,-.4,3.2],[-1.2,.4,-.1,3.8],[1,.4,0,3.6],[3.1,.2,-.3,3],[-4.6,-.8,1.6,2.4]];
 fingers.forEach(([fx,fy,ang,L],i)=>{let M=twM(fx,2.6+fy,i==4?2:-.6,ang*.2,.2,i==4?-1.1:0);const segs=3;for(let s=0;s<segs;s++){const l=L*(1-s*.18),w=1.45-s*.22;twBox("rock",w,l,w*1.05,0,l/2,0,s%2?[.6,.55,.5]:bs,M);
   twAdd("rock",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),M.clone().multiply(twM(0,l,0,0,0,0,w*3,w*2.4,w*3)),[.62,.56,.52]);lava.push(M.clone().multiply(twM(0,l*.5,w*.53,0,0,0,w*.2,l*.8,1)));M=M.clone().multiply(twM(0,l,0,-.35-R()*.2,0,0))}
  if(i<4)twAdd("rock",twGeo("nail",()=>new THREE.ConeGeometry(1,1,5)),M.clone().multiply(twM(0,.4,.2,.3,0,0,.6,.9,.3)),[.5,.44,.38])});
 // 手腕從地底伸出
 twAdd("rock",twGeo("c16t",()=>new THREE.CylinderGeometry(.8,1,1,16)),twM(0,-1.5,2.5,-.4,0,0,4,7,3.6),bs);
 for(let i=0;i<20;i++){const a=R()*6.283,r=7+R()*7;twAdd("rock",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),twM(Math.cos(a)*r,.1,Math.sin(a)*r,R(),R(),R(),10+R()*14,6+R()*8,10+R()*14),[.18,.16,.16])}
 S.push([0,0,5,4.4])}
// ---------- 沉沒的觀星塔 ----------
function lm3Sunk(g,S){const st=[.74,.78,.76],dk=[.5,.54,.52],R=TW.rnd=twRnd(57),T=twM(0,0,0,.18,0,.1);
 twAdd("stone",twGeo("c16t",()=>new THREE.CylinderGeometry(.8,1,1,16)),T.clone().multiply(twM(0,9,0,0,0,0,5.6,22,5.6)),st);
 for(const y of[4,10,16]){twAdd("stone",twGeo("c16",()=>new THREE.CylinderGeometry(1,1,1,16)),T.clone().multiply(twM(0,y,0,0,0,0,5.5-y*.06,.45,5.5-y*.06)),dk)}
 for(let i=0;i<12;i++){const a=i*1.3,y=3+i*1.4,rr=5.6-(y)*.05+.02,M=T.clone().multiply(twM(Math.sin(a)*rr,0,Math.cos(a)*rr,0,a,0));twWindow(M,0,y,.7,1.3,{trim:[.55,.58,.56],timb:twWd([.3,.22,.16]),lin:1})}
 // 破穹頂：肋拱＋一半殼
 for(let i=0;i<8;i++){const a=i/8*6.283;twAdd("stone",twGeo("rib",()=>new THREE.TorusGeometry(4.2,.22,6,16,Math.PI/2)),T.clone().multiply(twM(0,20,0,0,a,0)),dk)}
 twAdd("stone",twGeo("dome",()=>new THREE.SphereGeometry(4.25,20,10,0,Math.PI*.9,0,Math.PI/2)),T.clone().multiply(twM(0,20,0,0,.6,0)),[.62,.7,.72],0);
 twAdd("metal",twGeo("tele",()=>new THREE.CylinderGeometry(.35,.6,1,12)),T.clone().multiply(twM(1,22.5,.5,-.6,.4,0,1,5,1)),[.55,.45,.2]);
 for(let i=0;i<90;i++){const a=R()*6.283,y=R()*R()*14,rr=5.65-y*.05;twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),T.clone().multiply(twM(Math.sin(a)*rr,y,Math.cos(a)*rr,0,R()*3,0,4+R()*4,3+R()*3,2.4)),[.06+R()*.04,.2+R()*.08,.06])}
 S.push([0,0,5.8,8])}
// ---------- 翠苔根拱 ----------
function lm3Roots(g,S){const bk=[.62,.52,.4],R=TW.rnd=twRnd(33);
 for(let i=0;i<3;i++){const a=i*2.09+.3,ca=Math.cos(a),sa=Math.sin(a),sp=9+R()*3,h=8+R()*4,pts=[];for(let k=0;k<=8;k++){const t=k/8,x=-sp/2+t*sp,y=Math.sin(t*Math.PI)*h-.8+(R()-.5)*.6,z=(R()-.5)*1.2;pts.push([x*ca-z*sa,y,x*sa+z*ca])}lm3Tube("rock",pts,1.6,.9,bk,32);
  for(let k=0;k<3;k++){const t=.15+k*.35,p=pts[Math.round(t*8)];const q=[[p[0],p[1],p[2]],[p[0]+(R()-.5)*3,p[1]-2.5,p[2]+(R()-.5)*3],[p[0]+(R()-.5)*5,-.6,p[2]+(R()-.5)*5]];lm3Tube("rock",q,.6,.25,bk,12)}
  for(let k=0;k<26;k++){const p=pts[1+Math.floor(R()*7)];twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),twM(p[0]+(R()-.5)*1.6,p[1]+1.1+R()*.6,p[2]+(R()-.5)*1.6,0,R()*3,0,9+R()*8,4+R()*3,9+R()*8),[.07+R()*.05,.22+R()*.1,.05])}}
 // 符文立石環
 for(let i=0;i<8;i++){const a=i/8*6.283,M=twM(Math.cos(a)*12,0,Math.sin(a)*12,(R()-.5)*.1,-a,(R()-.5)*.12);const h=3+R()*2.4;twAdd("rock",twGeo("mono",()=>{const g=new THREE.DodecahedronGeometry(1,0);g.translate(0,1,0);return g}),M.clone().multiply(twM(0,-.4,0)),[.8,.84,.78],0,[.75,h/2,.45]);twBox("flat",.12,h*.55,.02,0,h*.5,.42,[.25,.75,.55],M);
  for(let k=0;k<5;k++)twAdd("leaf",twGeo("ico",()=>new THREE.IcosahedronGeometry(.07,0)),M.clone().multiply(twM((R()-.5)*1.2,h-.2+R()*.2,(R()-.5)*.6,0,R()*3,0,6,3,5)),[.08,.24,.06])}
 S.push([0,0,1.4,1])}
// ---------- 冰封巨劍 ----------
function lm3Sword(g,S){const R=TW.rnd=twRnd(23),SW=twM(0,0,0,.18,.4,.12);
 // 劍身：帶血槽（兩層）
 const bl=new THREE.Shape();bl.moveTo(-2.1,0);bl.lineTo(2.1,0);bl.lineTo(2,30);bl.lineTo(0,36);bl.lineTo(-2,30);bl.lineTo(-2.1,0);const bg=new THREE.ExtrudeGeometry(bl,{depth:.7,bevelEnabled:true,bevelThickness:.3,bevelSize:.45,bevelSegments:1});bg.translate(0,0,-.35);bg.rotateZ(Math.PI);
 twAdd("metal",bg,SW.clone().multiply(twM(0,30,0)),[.78,.82,.88],0);bg.dispose();twBox("metal",.6,30,1.15,0,15+0,0,[.5,.56,.64],SW.clone().multiply(twM(0,-6,0)));
 // 護手、握柄、柄頭
 twBox("metal",15,1.6,2.2,0,31,0,[.42,.34,.24],SW);for(const s of[-1,1]){twAdd("metal",twGeo("gd",()=>new THREE.ConeGeometry(1,1,6)),SW.clone().multiply(twM(s*8.4,31.3,0,0,0,s*-Math.PI/2,1.1,2.4,1.1)),[.42,.34,.24])}
 for(let k=0;k<10;k++)twAdd("wood",twGeo("cyl12",()=>new THREE.CylinderGeometry(.5,.62,1,12)),SW.clone().multiply(twM(0,32.6+k*.75,0,0,k*.3,0,1.7,.7,1.7)),twWd([.32,.2,.14]));
 twAdd("metal",twGeo("sph",()=>new THREE.SphereGeometry(.18,10,8)),SW.clone().multiply(twM(0,40.6,0,0,0,0,9,9,9)),[.4,.32,.22]);
 // 冰晶（六角柱簇）
 for(let i=0;i<22;i++){const a=R()*6.283,r=3+R()*9,h=2+R()*10;twAdd("flat",twGeo("hex",()=>new THREE.CylinderGeometry(.7,1,1,6)),twM(Math.cos(a)*r,h/2-.6,Math.sin(a)*r,(R()-.5)*.7,R()*3,(R()-.5)*.7,.6+R()*1.2,h,.6+R()*1.2),[.55+R()*.1,.75,.92])}
 twAdd("plaster",twGeo("dune",()=>{const g=new THREE.SphereGeometry(1,24,10,0,6.283,Math.PI*.5,Math.PI*.5);g.scale(1,-1,1);return g}),twM(0,.8,0,0,0,0,12,1.8,12),[1.1,1.15,1.25],0);
 S.push([0,0,11,1.2],[0,0,2.5,24]);return{gem:new THREE.Vector3(0,40.6,0).applyMatrix4(SW)}}
// ---------- 掛到 lmkBuild1 ----------
{const _b=lmkBuild1;lmkBuild1=function(d,x,y){const K=d.k;if(!["sail","head","hand","sunk","roots","sword","maple"].includes(K)||typeof twKit!="function")return _b.apply(this,arguments);
 try{const gy=o3H(x,y),S=[],g=new THREE.Group();g.position.set(x,gy,y);let info=null;
  if(K=="maple"){lm3RockMat();const o=_b.apply(this,arguments);// 保留原本的飄葉粒子，換掉樹體
   o.g.children.forEach(c=>{if(c.isMesh)c.visible=false});const mt=flMat(),big=i=>{const b=mt[i].clone();b.onBeforeCompile=sh=>{mt[i].onBeforeCompile(sh);sh.vertexShader=sh.vertexShader.split('*aW*.07').join('*aW*.004').split('*aW*.02').join('*aW*.002').split('*aW*.05').join('*aW*.003');sh.fragmentShader=sh.fragmentShader.replace('if(k>uDk','if(false&&k>uDk').replace('if(cd<2.6','if(false&&cd<2.6')};b.customProgramCacheKey=()=>'flBig'+i;return b},m=new THREE.InstancedMesh(flTreeGeo("autumn"),[big(0),big(1)],1);m.customDepthMaterial=mt[2];m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
   m.setMatrixAt(0,new THREE.Matrix4().compose(new THREE.Vector3(0,-.6,0),new THREE.Quaternion(),new THREE.Vector3(30,34,30)));m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array([1.05,.95,.9]),3);o.g.add(m);
   const k2=twKit(()=>{for(let i=0;i<7;i++){const a=i/7*6.283+.3;lm3Tube("rock",[[0,2,0],[Math.cos(a)*3,.6,Math.sin(a)*3],[Math.cos(a)*7,-.5,Math.sin(a)*7]],1.6,.4,[.5,.4,.3],14)}});o.g.add(k2);return o}
  lm3RockMat();const lava=[];const kit=twKit(()=>{if(K=="sail")info=lm3Sail(g,S);else if(K=="head")lm3Head(g,S);else if(K=="hand")lm3Hand(g,S,lava);else if(K=="sunk")lm3Sunk(g,S);else if(K=="roots")lm3Roots(g,S);else if(K=="sword")info=lm3Sword(g,S)});g.add(kit);
  if(K=="sail"){const bl=lm3Blades();bl.position.copy(info.hub);g.add(bl);LMK.an.push(t=>{bl.rotation.z=t*.35})}
  if(K=="hand"||K=="sunk"||K=="sword"||K=="roots"){// 沿用原本的特效（熔岩池、水、光暈、粒子）：原版建好後只保留非網格或發光物
   const o=_b.apply(this,arguments);const rm=[];o.g.traverse(c=>{if(c.isMesh&&!(K=="hand"&&c.geometry.type=="CircleGeometry"))rm.push(c)});rm.forEach(c=>c.parent&&c.parent.remove(c));
   o.g.add(kit);if(K=="hand"){const lm=new THREE.MeshBasicMaterial({color:0xff6a18});for(const M of lava){const m=new THREE.Mesh(twGeo("b",()=>new THREE.BoxGeometry(1,1,1)),lm);m.applyMatrix4(M);o.g.add(m)}}
   o.S=S.length?S:o.S;return o}
  g.traverse(c=>{if(c.isMesh)c.castShadow=c.receiveShadow=true});W3.sc.add(g);return{g,S,x,y,gy}}catch(e){console.error("lmk3",K,e);return _b.apply(this,arguments)}}}
