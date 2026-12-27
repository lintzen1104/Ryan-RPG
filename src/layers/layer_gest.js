// ===== v338 情緒肢體：手臂 IK（擦淚、摀嘴、扶胸、托下巴、抱臂、摸後頸、握拳）＋低落時垂肩、驚訝時挺身 =====
// 動畫庫（37 段）沒有這些動作 → 兩骨 IK 疊在現有動畫上：上臂、前臂依目標點解角度，權重淡入淡出；不改動畫檔、不影響演出以外。
// 每句由表情標記（FCM）決定，並用台詞雜湊挑動作（同一句每次都一樣；約一半的句子不做，避免每句都比手勢）。劇本該句有 anim 時不疊。
// 目標點以頭骨／胸骨為原點，單位＝身高：x 往角色右手邊為負（鏡頭看是左）、y 上、z 前。
const GST={on:1,hk:2.6,S:{},P:{// [原點骨, x,y,z（右手；左手鏡射 x）, 手肘方向 x,y,z, 手指彎曲, 開始秒, 停留秒]
 // 後六個：手指方向 x,y,z、掌心方向 x,y,z（x 正＝往身體內側）
 wipe:["Head",-.084,-.012,.088,-.7,-.7,.1,.25,.9,1.5,.65,.7,-.3,.1,0,-1],mouth:["Head",-.068,-.018,.092,-.75,-.65,.15,.2,.15,1.3,.9,.35,-.25,0,0,-1],chest:["Spine2",-.06,.0,.098,-.85,-.5,.1,.15,.4,2.4,.93,.3,-.2,0,0,-1],
 chin:["Head",-.045,-.105,.082,-.35,-.9,.3,.75,.5,2.6,.45,.85,-.25,.2,0,-1],arm:["Spine2",.0,-.085,.1,-.7,-.7,.2,.5,.4,3,.95,-.05,-.25,0,-.1,-1],neck:["Head",-.07,-.035,-.02,-.9,.2,.35,.3,.4,1.8,.7,.1,-.7,.6,0,.8],fist:["Spine2",-.08,.03,.13,-.6,-.8,-.1,1.35,.25,1.8,.15,.95,.15,1,0,-.2]},
 K:{t:["wipe","wipe","chest"],T:["chest","wipe","mouth"],J:["mouth",0,"neck"],b:["neck","chest",0],s:["arm",0,"chest",0],k:["chin",0,"arm",0],d:["fist",0,"chest",0],a:["fist",0,0],p:["chest","arm"],w:[0,"mouth",0]}};
function gsTurn(b,c,dir,w){const V=GST.v||(GST.v=[0,1,2,3].map(()=>new THREE.Vector3())),Q=GST.q||(GST.q=[0,1,2,3].map(()=>new THREE.Quaternion()));
 V[0].setFromMatrixPosition(b.matrixWorld);V[1].setFromMatrixPosition(c.matrixWorld).sub(V[0]).normalize();Q[0].setFromUnitVectors(V[1],dir);Q[1].identity().slerp(Q[0],w);b.getWorldQuaternion(Q[2]);b.parent.getWorldQuaternion(Q[3]);
 b.quaternion.copy(Q[3].invert().multiply(Q[1].multiply(Q[2])));b.updateMatrixWorld(true)}
// 兩骨 IK：肩 S、肘、腕 → 目標 T；手肘往 pole 方向彎
function gsIK(B,sd,T,pole,w){const U=B[sd+"Arm"],L=B[sd+"ForeArm"],H=B[sd+"Hand"];if(!U||!L||!H)return;const S=new THREE.Vector3().setFromMatrixPosition(U.matrixWorld),E=new THREE.Vector3().setFromMatrixPosition(L.matrixWorld),W=new THREE.Vector3().setFromMatrixPosition(H.matrixWorld);
 const a=S.distanceTo(E),b=E.distanceTo(W),d=T.clone().sub(S);let l=d.length();l=Math.max(Math.abs(a-b)*1.05+.01,Math.min((a+b)*.985,l));d.normalize();const ca=Math.max(-1,Math.min(1,(a*a+l*l-b*b)/(2*a*l))),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
 const u=d.clone().multiplyScalar(ca).addScaledVector(p,Math.sqrt(1-ca*ca)),e=S.clone().addScaledVector(u,a),t=S.clone().addScaledVector(d,l);gsTurn(U,L,u,w);gsTurn(L,H,t.sub(e).normalize(),w)}
// 手掌朝向：指向 dir、掌心朝 pn；扭轉的六成先分給前臂，手腕才不會擰成麻花
function gsHand(B,sd,dir,pn,w){const H=B[sd+"Hand"],L=B[sd+"ForeArm"],I1=B[sd+"HandIndex1"]||B[sd+"HandMiddle1"],Th=B[sd+"HandThumb2"]||B[sd+"HandThumb1"];if(!H||!I1||!Th)return;const P=b=>new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
 const need=()=>{const h=P(H),i=P(I1).sub(h).normalize(),t=P(Th).sub(h);let n=sd=="Right"?t.cross(i):i.clone().cross(t);n.normalize();const M=(a,b)=>{const y=a.clone().normalize(),z=b.clone().addScaledVector(y,-b.dot(y)).normalize(),x=y.clone().cross(z);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};return M(dir,pn).multiply(M(i,n).invert())};
 const rot=(b,q)=>{const a=b.getWorldQuaternion(new THREE.Quaternion()),p=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(p.invert().multiply(q.multiply(a)));b.updateMatrixWorld(true)};
 let q=need();const ax=P(H).sub(P(L)).normalize();let an=2*Math.atan2(q.x*ax.x+q.y*ax.y+q.z*ax.z,q.w);an=Math.atan2(Math.sin(an),Math.cos(an));rot(L,new THREE.Quaternion().setFromAxisAngle(ax,an*.6*w));
 q=need();rot(H,new THREE.Quaternion().slerp(q,w))}
function gsApply(S,B,yaw,H,n){const g=S.g;if(!g||!B||!B.Head||!B.Spine2)return;const P=GST.P[g.k],t=n-g.t-P[8],hold=P[9]+(g.k=="arm"||g.k=="chin"?.6:0);if(t<0)return;const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};const w=GST.fw!=null?GST.fw:Math.min(sm(t/.42),1-sm((t-hold)/.55));if(t>hold+.6&&GST.fw==null){S.g=null;return}if(w<.004)return;
 let top=B.Hips||B.Spine;while(top.parent&&top.parent.isBone)top=top.parent;top.parent.updateWorldMatrix(true,false);top.updateMatrixWorld(true);
 const sg=g.sd=="Right"?1:-1,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=fz,rz=-fx;const o=new THREE.Vector3().setFromMatrixPosition(B[P[0]].matrixWorld),at=(x,y,z)=>new THREE.Vector3(rx*x*sg+fx*z,y,rz*x*sg+fz*z);
 let wob=0;if(g.k=="wipe")wob=Math.sin(t*7)*.008;H=gsH(B)*GST.hk;const T=o.add(at((P[1]+wob)*H,P[2]*H,P[3]*H));if(!gsReach(B,g.sd,T)){S.no=(S.no||0)+1;S.g=null;return}gsIK(B,g.sd,T,at(P[4],P[5],P[6]),w);gsHand(B,g.sd,at(P[10],P[11],P[12]),at(P[13],P[14],P[15]),w);
 const c=P[7]*w;if(c>.02&&B[g.sd+"Hand"]&&B[g.sd+"HandIndex1"]){const ax=gsAxis(B,g.sd);if(ax)for(const f of["Index","Middle","Ring","Pinky"])for(let i=1;i<4;i++){const b=B[g.sd+"Hand"+f+i];if(b)gsRot(b,new THREE.Quaternion().setFromAxisAngle(ax,c))}}}
function gsReach(B,sd,T){const P=n=>new THREE.Vector3().setFromMatrixPosition(B[sd+n].matrixWorld);if(!B[sd+"Arm"]||!B[sd+"ForeArm"]||!B[sd+"Hand"])return 0;const S=P("Arm"),E=P("ForeArm"),W=P("Hand");return S.distanceTo(T)<(S.distanceTo(E)+E.distanceTo(W))*1.06}
function gsRot(b,q){const a=b.getWorldQuaternion(new THREE.Quaternion()),p=b.parent.getWorldQuaternion(new THREE.Quaternion());b.quaternion.copy(p.invert().multiply(q.multiply(a)));b.updateMatrixWorld(true)}
// 手指彎曲軸：手指方向 × 掌心方向
function gsAxis(B,sd){const P=b=>new THREE.Vector3().setFromMatrixPosition(b.matrixWorld),T=B[sd+"HandThumb2"]||B[sd+"HandThumb1"];if(!T)return null;const h=P(B[sd+"Hand"]),i=P(B[sd+"HandIndex1"]).sub(h).normalize(),t=P(T).sub(h),n=sd=="Right"?t.cross(i):i.clone().cross(t);return i.cross(n.normalize()).normalize()}
// 身高單位：由骨架量（頭骨到髖骨的距離；各模型比例不同）
function gsH(B){const a=new THREE.Vector3().setFromMatrixPosition(B.Head.matrixWorld),h=B.Hips||B.Spine;return a.distanceTo(new THREE.Vector3().setFromMatrixPosition(h.matrixWorld))}
function gsStep(key,S,B,yaw,H,dt,root){if(!GST.on||!S)return;const n=performance.now()/1000,m=(FCL.F||{})[key];if(SXR.on&&m&&S.lt!==m.t&&FCL.spk0===key){S.lt=m.t;const L=GST.K[m.k];if(L&&!m.an){let h=parseInt((m.h||"0").slice(-4),36)||0;const k=L[h%L.length];if(k&&n-(S.gt||-9)>4.5){S.g={k,t:n,sd:k=="fist"||k=="arm"||(h>>3)%4?"Right":"Left"};S.gt=n}}}
 if(!SXR.on&&!GST.fw){S.g=null}gsApply(S,B,yaw,H,n);
 // 垂肩／挺身：脊椎
 const q=SXR.on&&m&&(FCL.spk0===key||n-(m.e||m.t)<3.5)?({s:.09,t:.13,p:.12,a:.07,k:0,w:-.09,J:-.05,d:-.03}[m.k]||0):0;S.sp=(S.sp||0)+(q-(S.sp||0))*Math.min(1,dt*3.5);if(Math.abs(S.sp)>.003&&B.Spine1){B.Spine1.rotateX(S.sp);if(B.Head)B.Head.rotateX(-S.sp*.5)}}
{const _a=sxActStep;sxActStep=function(dt){const r=_a.apply(this,arguments);try{for(const k in SXR.act){const A=SXR.act[k],I=A.I;if(!I||!I.fc||!I.bone||!I.g||A.mv)continue;gsStep(k,I.fc,I.bone,I.g.rotation.y,1.7*(A.hs||1),dt||.016)}}catch(e){if(!GST.er){GST.er=1;console.error("gest",e)}}return r}}
{const _n=n12Step;let t0=0;n12Step=function(){const r=_n.apply(this,arguments);try{const n=performance.now(),dt=Math.min(.1,(n-t0)/1000);t0=n;if(N12.fc&&N12.R&&N12.R.bone&&(SXR.on||Math.abs(N12.fc.sp||0)>.003))gsStep("pc",N12.fc,N12.R.bone,N12.yaw||0,1.7,dt)}catch(e){if(!GST.er){GST.er=1;console.error("gest",e)}}return r}}
{const _s=sxSay;sxSay=function(st){const r=_s.apply(this,arguments);try{const m=st&&st.say&&(FCL.F||{})[st.say];if(m){m.h=fcHash(st.say+st.t);m.an=!!st.anim}}catch(e){}return r}}
