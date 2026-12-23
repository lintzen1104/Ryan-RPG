// ===== v251 草地重做（原神式細密草叢）=====
// 原本每叢 3 片寬葉（寬 .18、像紙片三角形），近看很粗。改成每叢 9 片細長彎曲草葉（寬 .035–.06、高度不一、往外彎），
// 頂點色由根部偏暗→葉尖偏黃綠變亮；每格叢數 3→5（高草 6→7），草地半徑邊緣逐漸變矮淡出（不再是一圈硬邊）。
// 法線一律朝上，所以受光和地面一致（遠看像地面長出毛絨感，而不是一片片立牌）。只換幾何與擺放，材質（風吹、玩家推開、道路剔除）沿用。
const GR2={ok:0};
function gr2Geo(){const P=[],C=[],I=[];let s=12345;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let b=0;b<9;b++){const a=rnd()*6.283,r=Math.sqrt(rnd())*.32,ox=Math.cos(a)*r,oz=Math.sin(a)*r,h=.55+rnd()*.45,w=.024+rnd()*.02,fa=rnd()*6.283,ca=Math.cos(fa),sa=Math.sin(fa),
  bend=(.12+rnd()*.22)*h,bx=Math.cos(a)*bend,bz=Math.sin(a)*bend,o=P.length/3;
  const lv=[[0,1],[.55,.72],[1,0]];// [高度比例, 寬度比例]
  for(const[v,wk]of lv){const cx=ox+bx*v*v,cz=oz+bz*v*v,y=h*v;if(wk>0){P.push(cx-ca*w*wk,y,cz-sa*w*wk,cx+ca*w*wk,y,cz+sa*w*wk);const k=.8+.32*v;C.push(k*(1+.06*v),k*(1+.04*v),k*(1-.16*v),k*(1+.06*v),k*(1+.04*v),k*(1-.16*v))}
   else{P.push(cx,y,cz);const k=1.08;C.push(k*1.05,k*1.04,k*.86)}}
  I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));
 const Nn=[];for(let i=0;i<P.length/3;i++)Nn.push(0,1,0);g.setAttribute("normal",new THREE.Float32BufferAttribute(Nn,3));g.setIndex(I);g.computeBoundingSphere();return g}
function gr2Init(){if(GR2.ok||!window.W3||!W3.gi)return;const old=W3.gi.geometry;W3.gi.geometry=gr2Geo();try{old.dispose()}catch(e){}GR2.ok=1;W3.lastG=""}
function w3Grass(px,py){gr2Init();const key=(px/3|0)+","+(py/3|0);if(W3.lastG==key)return;W3.lastG=key;const N=OWN,GR=W3Q.gr,ix=px|0,iy=py|0,M=new THREE.Matrix4(),gi=W3.gi,col=gi.instanceColor.array,Q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),S=new THREE.Vector3(),P=new THREE.Vector3();let n=0;
 for(let ty=Math.max(0,iy-GR);ty<Math.min(N,iy+GR)&&n<W3.GCAP;ty++)for(let tx=Math.max(0,ix-GR);tx<Math.min(N,ix+GR)&&n<W3.GCAP;tx++){const dx=tx-ix,dy=ty-iy,d2=dx*dx+dy*dy;if(d2>GR*GR)continue;const tt=OW.T[ty*N+tx];if(tt!=0&&tt!=1&&tt!=10&&tt!=7)continue;if(window.EX&&EX.burn[tx+","+ty]>Date.now())continue;
  const b=window.o3BioId?o3BioId(tx,ty):0;if(b==3||b==7||tt==10&&owTown&&owTown(tx,ty))continue;if(tt==7&&(b==2||b==4||o3G(tx+.5,ty+.5)>100))continue;const cnt=tt==1?7:tt==7?3:b==2?1:5,ci=(ty*N+tx)*4;
  const fade=1-Math.max(0,Math.min(1,(Math.sqrt(d2)-(GR-5))/5));if(fade<=.05)continue;
  for(let k=0;k<cnt&&n<W3.GCAP;k++){const x=tx+owh(tx*7+k,ty,71),z=ty+owh(tx,ty*7+k,72),_sl=Math.abs(o3G(x+.4,z)-o3G(x-.4,z))+Math.abs(o3G(x,z+.4)-o3G(x,z-.4));if(_sl>(tt==7?2.1:1.3))continue;
   const hh=(tt==1?.62:.3)*(.65+owh(tx+k,ty+k,73)*.7)*(b==2?.7:b==1?.8:1)*(.35+.65*fade),ww=.9+owh(tx,ty+k,74)*.5;
   Q.setFromAxisAngle(UP,owh(tx+k*3,ty,76)*6.283);S.set(ww,hh,ww);P.set(x,o3G(x,z)-.02,z);M.compose(P,Q,S);gi.setMatrixAt(n,M);
   const v=.82+owh(tx+k,ty,75)*.32,dry=owh(tx*3+k,ty*5,77)<.12?1:0;// 少量偏黃的乾草叢，打破整片同色
   let cr=W3.cd[ci]/255,cg=W3.cd[ci+1]/255,cb=W3.cd[ci+2]/255;
   if(b==1){const t=.62;cr=cr*(1-t)+.78*t;cg=cg*(1-t)+.66*t;cb=cb*(1-t)+.3*t}// 紅葉台地：草偏金黃橄欖，不是一片橘紅
   col[n*3]=cr*v*(1.02+dry*.18);col[n*3+1]=cg*v*(1.05+dry*.02);col[n*3+2]=cb*v*(1-dry*.25);n++}}
 for(let i=0;i<n*3;i++)col[i]=Math.pow(col[i],2.2);gi.count=n;gi.instanceMatrix.needsUpdate=true;gi.instanceColor.needsUpdate=true}
