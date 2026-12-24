// ===== v254 野花花海（原神蒙德式：草原上成片的小花，不是零星幾朵立牌）=====
// 每朵＝細莖＋6 瓣花冠（中心黃蕊）。依 12 m 尺度的值噪聲決定「花海」區塊：區塊內每格 6–9 朵、區塊外偶爾 1 朵。
// 依生態區配色：平原白／黃／淡藍／粉紫、櫻花粉／白、紅葉橘／黃／紅、沼澤淡紫。玩家半徑 30 m（低畫質 22 m），移動 6 m 重建。
// 道路上不長（讀 layer_roads 的道路遮罩）、陡坡不長；隨風擺動、玩家走過會被推開（同草叢）。
const FW2={on:1,cx:-1e9,cy:-1e9,cap:7000,uT:{value:0}};
const FW2_PAL={0:[[1,.98,.92],[1,.8,.15],[.45,.66,1],[.95,.5,.85],[1,.55,.45]],6:[[1,.72,.84],[1,.86,.92],[1,1,.97],[.98,.6,.78]],1:[[1,.6,.18],[1,.82,.3],[.92,.32,.2],[1,.7,.4]],5:[[.78,.68,1],[.9,.86,1],[.7,.85,.95]]};
function fw2Geo(){const P=[],C=[],N=[],I=[];const push=(x,y,z,c)=>{P.push(x,y,z);C.push(...c);N.push(0,1,0);return P.length/3-1};
 // 莖：兩片交叉細條，綠色（不受花色影響：用負值標記？改用頂點色接近黑綠，再由著色器判斷 aStem）
 const sg=[.32,.55,.2];for(let q=0;q<2;q++){const a=q*Math.PI/2,c=Math.cos(a)*.008,s=Math.sin(a)*.008;const o=P.length/3;
  push(-c,0,-s,sg);push(c,0,s,sg);push(-c+.02,.42,-s,sg);push(c+.02,.42,s,sg);I.push(o,o+1,o+2,o+1,o+3,o+2)}
 // 花冠：中心＋6 瓣（每瓣一個三角扇，外緣兩點），略向上翹
 const cy=.425,cen=push(.02,cy+.012,0,[1.4,1.15,.35]);const R=.12;
 for(let k=0;k<6;k++){const a=k/6*6.283,al=a-.46,ar=a+.46;// 寬圓花瓣：中心→左肩→尖→右肩，略往上翹成杯狀
  const L=push(.02+Math.cos(al)*R*.62,cy+.03,Math.sin(al)*R*.62,[1,1,1]),T=push(.02+Math.cos(a)*R,cy+.06,Math.sin(a)*R,[1,1,1]),Rr=push(.02+Math.cos(ar)*R*.62,cy+.03,Math.sin(ar)*R*.62,[1,1,1]);
  I.push(cen,L,T,cen,T,Rr)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setIndex(I);
 // aStem：莖頂點＝1（顏色不乘花色）
 const st=new Float32Array(P.length/3);for(let i=0;i<8;i++)st[i]=1;g.setAttribute("aStem",new THREE.BufferAttribute(st,1));g.computeBoundingSphere();return g}
function fw2Mat(){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 m.onBeforeCompile=sh=>{sh.uniforms.uFT=FW2.uT;sh.uniforms.uPP={value:new THREE.Vector2()};FW2.uPP=sh.uniforms.uPP;
  const rd=typeof RD!="undefined"&&RD.U&&RD.U.uRoad;if(rd){sh.uniforms.uRoad=RD.U.uRoad;sh.uniforms.uRN=RD.U.uRN}
  sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform float uFT;uniform vec2 uPP;attribute float aStem;"+(rd?"uniform sampler2D uRoad;uniform float uRN;":""))
   .replace("#include <color_vertex>","#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nif(aStem>.5)vColor.rgb=color.rgb;\n#endif")
   .replace("#include <begin_vertex>",`#include <begin_vertex>
   {vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float h=position.y/.43;float w=sin(uFT*2.1+ip.x*.4+ip.z*.3)*.6+sin(uFT*3.7+ip.x*1.3)*.25;
    transformed.x+=w*.035*h*h;transformed.z+=w*.015*h*h;vec2 dp=ip.xz-uPP;float dl=length(dp);float pw=(1.-smoothstep(.15,1.,dl))*h*h*.18;transformed.xz+=normalize(dp+vec2(1e-4))*pw;transformed.y-=pw*.4;
    ${rd?"vec4 rq=texture2D(uRoad,ip.xz/uRN);transformed*=1.-smoothstep(.25,.55,max(rq.r,rq.g));":""}}`)};
 m.customProgramCacheKey=()=>"fw2flower"+(typeof RD!="undefined"&&RD.U?"r":"");return m}
function fw2N(x,y){// 12 m 尺度的平滑值噪聲（用 owh 的格點雜湊）
 const s=12,gx=x/s,gy=y/s,ix=Math.floor(gx),iy=Math.floor(gy),fx=gx-ix,fy=gy-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const h=(a,b)=>owh(a*13+7,b*17+3,91);return (h(ix,iy)*(1-u)+h(ix+1,iy)*u)*(1-v)+(h(ix,iy+1)*(1-u)+h(ix+1,iy+1)*u)*v}
function fw2Build(){if(!window.W3||!W3.sc)return;if(!FW2.mesh){if(typeof RD!="undefined"&&RD.st!==2&&!FW2.noRd)return;const I=new THREE.InstancedMesh(fw2Geo(),fw2Mat(),FW2.cap);I.count=0;I.frustumCulled=false;I.receiveShadow=true;
  I.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(FW2.cap*3),3);W3.sc.add(I);FW2.mesh=I}
 const I=FW2.mesh,N=OWN,px=OW.px,py=OW.py,R=(typeof PF!="undefined"&&PF.q&&PF.q.lv>=2)?22:30,M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3(),col=I.instanceColor.array;let n=0;
 for(let ty=Math.max(1,(py-R)|0);ty<Math.min(N-1,py+R)&&n<FW2.cap;ty++)for(let tx=Math.max(1,(px-R)|0);tx<Math.min(N-1,px+R)&&n<FW2.cap;tx++){const dx=tx-px,dy=ty-py,d2=dx*dx+dy*dy;if(d2>R*R)continue;
  const tt=OW.T[ty*N+tx];if(tt!=0&&tt!=1&&tt!=10)continue;if(tt==10&&typeof owTown=="function"&&owTown(tx,ty))continue;const b=window.o3BioId?o3BioId(tx,ty):0;const pal=FW2_PAL[b];if(!pal)continue;
  const nz=fw2N(tx,ty),dense=nz>.56?Math.min(1,(nz-.56)/.14):0,cnt=dense>0?Math.round(2+dense*6):(owh(tx,ty,92)<.1?1:0);if(!cnt)continue;
  const fade=1-Math.max(0,Math.min(1,(Math.sqrt(d2)-(R-6))/6));
  // 每個花海區塊主色一致（看起來是一片白花、一片黃花），夾少量其他色
  const main=pal[(owh((tx/12|0)*5,(ty/12|0)*7,93)*pal.length)|0];
  for(let k=0;k<cnt&&n<FW2.cap;k++){const x=tx+owh(tx*3+k,ty,94),z=ty+owh(tx,ty*3+k,95);const g0=o3G(x,z),sl=Math.abs(o3G(x+.4,z)-o3G(x-.4,z))+Math.abs(o3G(x,z+.4)-o3G(x,z-.4));if(sl>1.1||g0<(typeof O3WL!="undefined"?O3WL+.3:0))continue;
   const sc=(.62+owh(tx+k,ty*2,96)*.42)*(.3+.7*fade);E.set((owh(tx,ty+k,97)-.5)*.35,owh(tx+k,ty,98)*6.283,(owh(tx+k*5,ty,99)-.5)*.35);Q.setFromEuler(E);S.set(sc,sc*(.8+owh(tx*7,ty+k,100)*.6),sc);P.set(x,g0-.01,z);M.compose(P,Q,S);I.setMatrixAt(n,M);
   const c=owh(tx*9+k,ty,101)<.78?main:pal[(owh(tx,ty*9+k,102)*pal.length)|0],vv=.88+owh(tx+k,ty+k,103)*.2;
   col[n*3]=Math.pow(c[0]*vv,2.2);col[n*3+1]=Math.pow(c[1]*vv,2.2);col[n*3+2]=Math.pow(c[2]*vv,2.2);n++}}
 I.count=n;I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true;FW2.cx=px;FW2.cy=py;FW2.n=n}
{let lt=0;const _w=w3Frame;w3Frame=function(tm){try{if(FW2.on&&window.W3&&W3.ok&&W3.on&&typeof OW!="undefined"&&S=="world"){const dt=lt?Math.min(.1,(tm-lt)/1000):.016;lt=tm;FW2.uT.value+=dt;
  if(FW2.uPP)FW2.uPP.value.set(OW.px,OW.py);if(Math.hypot(OW.px-FW2.cx,OW.py-FW2.cy)>6)fw2Build();if(FW2.mesh){const c=1-(OW.dk||0)*.55;FW2.mesh.material.color.setRGB(c,c,c*1.05)}}}catch(e){if(!FW2.err){FW2.err=String(e);console.error("fw2",e)}}return _w.apply(this,arguments)}}
