// ===== v256 林下植被：蕨類叢＋落葉（森林、紅葉台地、櫻花高原）=====
// 森林格（tile 2）與樹附近的草地：蕨類叢（6–8 片彎垂羽狀葉，canvas 羽葉貼圖、alphaTest、隨風）。
// 紅葉台地／櫻花高原：地上散落楓葉／花瓣（貼地小葉片，依生態區染色）。玩家半徑 32 m，移動 6 m 重建；道路遮罩上不長。
const FN={on:1,cx:-1e9,cy:-1e9,uT:{value:0}};
function fnTexFrond(){const W=64,H=256,cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d");
 x.strokeStyle="#4a6a2a";x.lineWidth=3;x.beginPath();x.moveTo(W/2,H);x.lineTo(W/2,4);x.stroke();
 for(let y=H-10;y>8;y-=9){const t=y/H,len=(W/2-4)*Math.min(1,t*1.4)*(.55+.45*Math.sin(t*Math.PI));for(const s of[-1,1]){const g=x.createLinearGradient(W/2,0,W/2+s*len,0);g.addColorStop(0,"#3f6a26");g.addColorStop(1,"#7fae48");x.fillStyle=g;
  x.beginPath();x.moveTo(W/2,y);x.quadraticCurveTo(W/2+s*len*.6,y-7,W/2+s*len,y-12);x.quadraticCurveTo(W/2+s*len*.5,y+1,W/2,y+4);x.fill()}}
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return t}
function fnTexLeaf(){const S=64,cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d");x.translate(S/2,S/2);x.fillStyle="#fff";x.beginPath();
 for(let k=0;k<=10;k++){const a=k/10*Math.PI*2-Math.PI/2,r=k%2?11:28;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.strokeStyle="rgba(0,0,0,.25)";x.lineWidth=1.5;
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2-Math.PI/2;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*24,Math.sin(a)*24);x.stroke()}return new THREE.CanvasTexture(cv)}
function fnFrondGeo(){const P=[],U=[],I=[],Nn=[];const F=7;
 for(let f=0;f<F;f++){const a=f/F*6.283+(f%2)*.2,ca=Math.cos(a),sa=Math.sin(a),L=.62+(f%3)*.12,o=P.length/3;
  for(let s=0;s<=5;s++){const t=s/5,r=L*t,y=Math.sin(t*1.9)*L*.55*(1-t*.15)-t*t*.12,w=.11*(1-t*.6);const cx=ca*r,cz=sa*r;
   P.push(cx-sa*w,y,cz+ca*w,cx+sa*w,y,cz-ca*w);U.push(0,t,1,t);Nn.push(0,1,0,0,1,0);if(s<5){const b=o+s*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}}}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setIndex(I);g.computeBoundingSphere();return g}
function fnMat(tex,sway){const m=new THREE.MeshLambertMaterial({map:tex,alphaTest:.45,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uFT=FN.uT;const rd=typeof RD!="undefined"&&RD.U&&RD.U.uRoad;if(rd){sh.uniforms.uRoad=RD.U.uRoad;sh.uniforms.uRN=RD.U.uRN}
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform float uFT;"+(rd?"uniform sampler2D uRoad;uniform float uRN;":"")).replace("#include <begin_vertex>",`#include <begin_vertex>
  {vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float h=max(0.,position.y);float w=sin(uFT*1.6+ip.x*.5+ip.z*.4)*.6+sin(uFT*2.9+ip.x*1.1)*.3;transformed.x+=w*${sway}*h;transformed.z+=w*${sway}*.5*h;
   ${rd?"vec4 rq=texture2D(uRoad,ip.xz/uRN);transformed*=1.-smoothstep(.25,.55,max(rq.r,rq.g));":""}}`)};
 m.customProgramCacheKey=()=>"fn"+sway+(typeof RD!="undefined"&&RD.U?"r":"");return m}
function fnBuild(){if(!window.W3||!W3.sc)return;if(!FN.f){if(typeof RD!="undefined"&&RD.st!==2)return;
  FN.f=new THREE.InstancedMesh(fnFrondGeo(),fnMat(fnTexFrond(),".07"),2600);FN.f.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(2600*3),3);
  const lg=new THREE.PlaneGeometry(1,1);lg.rotateX(-Math.PI/2);FN.l=new THREE.InstancedMesh(lg,fnMat(fnTexLeaf(),"0."),9000);FN.l.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(9000*3),3);
  for(const I of[FN.f,FN.l]){I.count=0;I.frustumCulled=false;I.receiveShadow=true;W3.sc.add(I)}}
 const N=OWN,px=OW.px,py=OW.py,R=(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2)?24:32,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),Sc=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color();let nf=0,nl=0;
 const LC={1:[[.95,.35,.12],[.98,.6,.15],[.8,.2,.12],[.9,.72,.25]],6:[[1,.75,.85],[1,.86,.92],[.98,.66,.8]],0:[[.62,.5,.22],[.5,.42,.2]]};
 for(let ty=Math.max(1,(py-R)|0);ty<Math.min(N-1,py+R);ty++)for(let tx=Math.max(1,(px-R)|0);tx<Math.min(N-1,px+R);tx++){const dx=tx-px,dy=ty-py;if(dx*dx+dy*dy>R*R)continue;
  const t=OW.T[ty*N+tx];if(t!=0&&t!=1&&t!=2&&t!=10)continue;if(t==10&&typeof owTown=="function"&&owTown(tx,ty))continue;const b=window.o3BioId?o3BioId(tx,ty):0;if(b==2||b==3||b==4||b==7)continue;
  const sl=Math.abs(o3G(tx+1,ty)-o3G(tx-1,ty))+Math.abs(o3G(tx,ty+1)-o3G(tx,ty-1));if(sl>1.6)continue;
  // 蕨類：森林格 40%、樹旁草地 6%（紅葉／櫻花少一點）
  const pf=(t==2?.4:.05)*(b==1||b==6?.5:1);if(nf<2600&&owh(tx,ty,121)<pf){const x=tx+owh(tx,ty,122),z=ty+owh(tx,ty,123),s=.7+owh(tx,ty,124)*.7;Q.setFromAxisAngle(new THREE.Vector3(0,1,0),owh(tx,ty,125)*6.28);Sc.set(s,s*(.8+owh(tx,ty,126)*.4),s);P.set(x,o3G(x,z)-.03,z);M.compose(P,Q,Sc);FN.f.setMatrixAt(nf,M);
   const v=.78+owh(tx,ty,127)*.35,yl=b==1?.25:0;C.setRGB(v*(1+yl*.6),v,v*(1-yl));FN.f.setColorAt(nf++,C)}
  // 落葉：紅葉台地每格 3–6 片、櫻花 2–4 片花瓣、森林格偶爾枯葉
  const pal=LC[b==1?1:b==6?6:0],nn=b==1?3+(owh(tx,ty,128)*4|0):b==6?2+(owh(tx,ty,128)*3|0):(t==2&&owh(tx,ty,129)<.35?1:0);
  for(let k=0;k<nn&&nl<9000;k++){const x=tx+owh(tx*5+k,ty,130),z=ty+owh(tx,ty*5+k,131),s=(b==6?.07:.13)+owh(tx+k,ty,132)*.08;E.set((owh(tx,ty+k,133)-.5)*.5,owh(tx+k,ty,134)*6.28,(owh(tx+k,ty+k,135)-.5)*.5);Q.setFromEuler(E);Sc.set(s,1,s*(b==6?1.4:1));
   P.set(x,o3G(x,z)+.012,z);M.compose(P,Q,Sc);FN.l.setMatrixAt(nl,M);const c=pal[(owh(tx*3+k,ty*7,136)*pal.length)|0],vv=.85+owh(tx+k,ty,137)*.25;C.setRGB(c[0]*vv,c[1]*vv,c[2]*vv).convertSRGBToLinear();FN.l.setColorAt(nl++,C)}}
 FN.f.count=nf;FN.l.count=nl;for(const I of[FN.f,FN.l]){I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}FN.cx=px;FN.cy=py;FN.n=[nf,nl]}
{let lt=0;const _w=w3Frame;w3Frame=function(tm){try{if(FN.on&&window.W3&&W3.ok&&W3.on&&typeof OW!="undefined"&&S=="world"){const dt=lt?Math.min(.1,(tm-lt)/1000):.016;lt=tm;FN.uT.value+=dt;
  if(Math.hypot(OW.px-FN.cx,OW.py-FN.cy)>6)fnBuild();if(FN.f){const c=1-(OW.dk||0)*.55;FN.f.material.color.setRGB(c,c,c*1.04);FN.l.material.color.setRGB(c,c,c*1.04)}}}catch(e){if(!FN.err){FN.err=String(e);console.error("fern",e)}}return _w.apply(this,arguments)}}
