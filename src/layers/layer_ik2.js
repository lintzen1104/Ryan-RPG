// ===== v201 NPC／路人／劇情角色也做腳部 IK（同 v194 主角的兩段骨解析 IK）=====
// I＝crInst 實例（I.g 根、I.bone 骨頭表），(cx,cz)＝角色中心在世界的位置，S＝每個角色自己的狀態（骨盆平滑量 ikp、綁定腳踝高 rf）
function ikFeet(I,cx,cz,S,dt){const B=I.bone;if(!B||!B.LeftUpLeg||!B.LeftFoot||!B.RightFoot)return;const g=I.g;g.updateMatrixWorld(true);
 const root=g.position.y,sc=g.scale.y||1,g0=o3G(cx,cz),L={};
 for(const sd of["Left","Right"]){const a=B[sd+"Foot"].getWorldPosition(new THREE.Vector3());L[sd]={dg:o3G(a.x,a.z)-g0,h:a.y-root}}
 // 綁定腳踝高度：第一次在平地站好時量（兩腳都接近、取較低）
 if(S.rf==null){if(Math.abs(L.Left.h-L.Right.h)<.03*sc){S.rf=Math.min(L.Left.h,L.Right.h)/sc}else return}
 const rest=S.rf*sc,want=Math.min(0,L.Left.dg,L.Right.dg);S.ikp=(S.ikp||0)+(want-(S.ikp||0))*Math.min(1,dt*10);
 if(Math.abs(S.ikp)<.003&&Math.abs(L.Left.dg)<.01&&Math.abs(L.Right.dg)<.01)return;
 g.position.y+=S.ikp;g.updateMatrixWorld(true);
 for(const sd of["Left","Right"]){const up=B[sd+"UpLeg"],kn=B[sd+"Leg"],ft=B[sd+"Foot"];if(!up||!kn||!ft)continue;
  const hip=up.getWorldPosition(new THREE.Vector3()),knee=kn.getWorldPosition(new THREE.Vector3()),ank=ft.getWorldPosition(new THREE.Vector3());
  const lift=L[sd].h-rest,w=Math.max(0,Math.min(1,1-lift/(.18*sc/1.7)));const dy=(L[sd].dg-S.ikp)*w;if(Math.abs(dy)<.004)continue;
  const tgt=ank.clone();tgt.y+=dy;const a=hip.distanceTo(knee),b=knee.distanceTo(ank);let d=hip.distanceTo(tgt);d=Math.max(Math.abs(a-b)+1e-3,Math.min(a+b-1e-3,d));
  const dir=tgt.clone().sub(hip).normalize(),along=(a*a-b*b+d*d)/(2*d),hh=Math.sqrt(Math.max(0,a*a-along*along));
  const pole=knee.clone().sub(hip);pole.sub(dir.clone().multiplyScalar(pole.dot(dir)));if(pole.lengthSq()<1e-8)pole.set(0,0,1).applyQuaternion(g.quaternion);pole.normalize();
  const nk=hip.clone().add(dir.clone().multiplyScalar(along)).add(pole.multiplyScalar(hh)),na=hip.clone().add(dir.clone().multiplyScalar(d));
  n12RotW(up,knee.clone().sub(hip),nk.clone().sub(hip));
  const k2=kn.getWorldPosition(new THREE.Vector3()),a2=ft.getWorldPosition(new THREE.Vector3());n12RotW(kn,a2.clone().sub(k2),na.clone().sub(k2))}}
const IK2={on:1,max:14};
{const _n=np3Step;np3Step=function(dt){const r=_n.apply(this,arguments);if(!IK2.on||S!="world"||typeof THREE=="undefined")return r;
 try{let n=0;const near=(x,y)=>Math.hypot(x-OW.px,y-OW.py)<22;dt=Math.min(.05,dt||.016);
  if(typeof NP3!="undefined"&&NP3.m)for(const[e,N]of NP3.m){if(n>=IK2.max)break;if(N.I&&N.I.g.parent&&near(e.x,e.y)){N.ik=N.ik||{};ikFeet(N.I,e.x,e.y,N.ik,dt);n++}}
  if(typeof PSB!="undefined"&&PSB.L)for(const P of PSB.L){if(n>=IK2.max)break;if(P&&P.I&&P.I.g.parent&&near(P.x,P.y)){P.ik=P.ik||{};ikFeet(P.I,P.x,P.y,P.ik,dt);n++}}
  if(typeof SXR!="undefined")for(const k in SXR.act){const A=SXR.act[k];if(A&&A.I&&A.I.g.parent){A.ik=A.ik||{};ikFeet(A.I,A.x,A.y,A.ik,dt)}}}catch(e){}return r}}
