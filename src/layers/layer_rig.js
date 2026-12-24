// ===== v169 程序化骨架動畫：沒有可用動作片段的 3D 寶可夢（約 85% 的模型）不再僵直／T 字 =====
// 依骨頭名稱（LArm/RArm/LForeArm/Spine/Head/Tail1…/LThigh…，去掉 _數字 後綴）在「世界座標」做旋轉，所以不受各模型骨頭本地軸向不同影響。
// 功能：T 字手臂放下、待機呼吸、頭部張望、尾巴擺動、走路擺手擺腿、攻擊揮擊＋前傾、受擊後仰。
// 使用：d3Fit 之後若沒有 mixer → A.rig=rgSetup(q)；每幀 rgStep(A.rig,dt,{mv,atk,hurt})。
const RG_N=["LArm","RArm","LForeArm","RForeArm","LShoulder","RShoulder","LThigh","RThigh","LLeg","RLeg","Spine","Spine1","Spine2","Waist","Hips","Neck","Neck1","Head","Jaw","Tail1","Tail2","Tail3","Tail4","Tail5","Tail6","LEar1","REar1"],RG_L=[];
function rgV(x,y,z){return new THREE.Vector3(x,y,z)}
function rgSetup(o){if(typeof THREE=="undefined")return null;const bones=new Set();o.traverse(n=>{if(n.isSkinnedMesh)n.skeleton.bones.forEach(b=>bones.add(b))});if(!bones.size)return null;
 const B={};for(const b of bones){const k=(b.name||"").replace(/_\d+$/,"");if(RG_N.includes(k)&&!B[k])B[k]=b}
 if(!B.Head&&!B.Spine&&!B.Spine1&&!B.LArm&&!B.Tail1)return null;
 const used=Object.values(B),base=new Map(used.map(b=>[b,b.quaternion.clone()]));o.updateMatrixWorld(true);
 const Q=o.getWorldQuaternion(new THREE.Quaternion()),up=rgV(0,1,0).applyQuaternion(Q),fwd=rgV(0,0,1).applyQuaternion(Q);
 const R={o,B,base,arms:{},t:Math.random()*10,ph:0,st:{},alive:1};
 for(const s of["L","R"]){const a=B[s+"Arm"],f=B[s+"ForeArm"];if(!a||!f)continue;const pa=a.getWorldPosition(rgV()),pf=f.getWorldPosition(rgV()),d=pf.sub(pa).normalize();
  // 側向（去掉上與前的分量）
  const side=d.clone().sub(up.clone().multiplyScalar(d.dot(up))).sub(fwd.clone().multiplyScalar(d.dot(fwd)));const sl=side.length();
  // 世界轉回角色空間存起來，之後依當下朝向還原
  const qi=Q.clone().invert();R.arms[s]={a,f,low:Math.abs(d.dot(up))<.5&&sl>.5,side:sl>.01?side.normalize().applyQuaternion(qi):rgV(s=="L"?1:-1,0,0)}}
 RG_L.push(R);if(RG_L.length>24)RG_L.shift().alive=0;return R}
const RG_T={q:null,q2:null,v:null};
function rgRotW(b,axis,ang){if(!b||!ang)return;const P=b.parent.getWorldQuaternion(RG_T.q||(RG_T.q=new THREE.Quaternion())).invert(),a=(RG_T.v||(RG_T.v=rgV())).copy(axis).applyQuaternion(P).normalize();b.quaternion.premultiply((RG_T.q2||(RG_T.q2=new THREE.Quaternion())).setFromAxisAngle(a,ang));b.updateMatrixWorld(true)}
function rgAim(b,c,tgt,w){if(!b||!c||w<=0)return;const pb=b.getWorldPosition(rgV()),pc=c.getWorldPosition(rgV()),d=pc.sub(pb).normalize(),q=new THREE.Quaternion().setFromUnitVectors(d,tgt.clone().normalize());if(w<1)q.slerp(new THREE.Quaternion(),1-w);
 const P=b.parent.getWorldQuaternion(new THREE.Quaternion()),Pi=P.clone().invert();b.quaternion.premultiply(Pi.multiply(q).multiply(P));b.updateMatrixWorld(true)}
function rgStep(R,dt,st){if(R)R.last=performance.now();return rgStep0(R,dt,st)}
function rgStep0(R,dt,st){if(!R||!R.o)return;st=st||{};R.t+=dt;const t=R.t,B=R.B;for(const[b,q]of R.base)b.quaternion.copy(q);R.o.updateMatrixWorld(true);
 const Q=R.o.getWorldQuaternion(new THREE.Quaternion()),up=rgV(0,1,0).applyQuaternion(Q),fwd=rgV(0,0,1).applyQuaternion(Q),lat=up.clone().cross(fwd).normalize();
 const mv=st.mv?1:0;R.mvw=(R.mvw||0)+(mv-(R.mvw||0))*Math.min(1,dt*8);const m=R.mvw;const spT=mv?Math.min(12,st.sp!=null?st.sp:3):0;R.spw=(R.spw||0)+(spT-(R.spw||0))*Math.min(1,dt*4);const run=Math.max(0,Math.min(1,(R.spw-3.2)/3.6));R.run=run;const amp=1+run*.5;R.ph+=dt*(5+m*(1.5+Math.min(R.spw,10)*.95));if(R.q4==null){R.q4=0;try{const h=B.Head||B.Neck,b0=B.Hips||B.Waist||B.Spine;if(h&&b0){const d=h.getWorldPosition(rgV()).sub(b0.getWorldPosition(rgV()));R.q4=Math.abs(d.dot(fwd))>Math.abs(d.dot(up))*1.1&&(B.LThigh||B.RThigh)&&(R.arms.L||R.arms.R)?1:0}}catch(e){}}const gal=run*.8*R.q4;const atk=Math.max(0,Math.min(1,st.atk||0)),hurt=Math.max(0,Math.min(1,st.hurt||0)),ko=st.ko?1:0;
 const br=Math.sin(t*2.1)*.035;
 // 身體：呼吸、移動前傾、攻擊前撲、受擊後仰
 const sp=B.Spine1||B.Spine||B.Waist;rgRotW(sp,lat,br+m*.1+run*m*.12+Math.sin(R.ph*2)*.07*run*m+atk*.32-hurt*.42-ko*.5);if(B.Spine2)rgRotW(B.Spine2,lat,br*.6);
 rgRotW(sp,up,Math.sin(t*.9)*.04+atk*.25*(st.side||1));
 // 頭：張望＋點頭；攻擊時盯前方
 const hd=B.Head||B.Neck;rgRotW(hd,up,Math.sin(t*.55)*.22*(1-atk)*(1-m*.6));rgRotW(hd,lat,Math.sin(t*1.7)*.05*(1-m)-Math.sin(R.ph*2)*.05*m-run*m*.1+atk*.12-hurt*.2);
 // 尾巴：波浪
 for(let i=1;i<=6;i++){const b=B["Tail"+i];if(!b)break;rgRotW(b,up,Math.sin(t*2.4-i*.7)*(.1+m*.08+atk*.1));rgRotW(b,lat,Math.sin(t*1.6-i*.5)*.04)}
 // 耳朵
 for(const s of["L","R"])rgRotW(B[s+"Ear1"],fwd,Math.sin(t*3+(s=="L"?0:1.3))*.06*(Math.sin(t*.7)>.6?1:.2));
 // 手臂
 for(const s of["L","R"]){const A=R.arms[s];if(!A)continue;const side=A.side.clone().applyQuaternion(Q),sw=Math.sin(R.ph+(s=="L"?0:Math.PI*(1-gal)))*.55*m*amp+Math.sin(t*1.5+(s=="L"?0:1))*.05,hit=s=="R"?atk:atk*.45;
  if(A.low){const tg=side.clone().multiplyScalar(.42).add(up.clone().multiplyScalar(-.88)).add(fwd.clone().multiplyScalar(.18+sw));rgAim(A.a,A.f,tg,1-hit*.0);if(hit>0)rgAim(A.a,A.f,fwd.clone().add(up.clone().multiplyScalar(.12)).add(side.clone().multiplyScalar(.25)),hit);rgRotW(A.f,lat,-.45*(1-hit))}
  else{rgRotW(A.a,lat,-sw*.8-hit*1.1);rgRotW(A.f,lat,-hit*.4)}}
 // 腿：走路擺動＋膝蓋彎曲
 for(const s of["L","R"]){const th=B[s+"Thigh"],lg=B[s+"Leg"];if(!th)continue;const o=(s=="L"?0:Math.PI*(1-gal))+gal*2.4,p=Math.sin(R.ph+o);rgRotW(th,lat,-p*.5*m*amp-hurt*.1);if(lg)rgRotW(lg,lat,Math.max(0,-Math.cos(R.ph+o))*.55*m*(1+run*.45))}
 if(B.Jaw)rgRotW(B.Jaw,lat,(atk>.2?.25:0)+Math.max(0,Math.sin(t*.4))*.0)}
// 接到 d3Fit：沒有動作片段 → 建立骨架
// 材質：遊戲模型的貼圖是手繪底色，PBR 強光下高光會被色調映射洗成米白（噴火龍變奶油色）。統一非金屬＋壓低反照率
function rgMat(q){q.traverse(n=>{if(!n.isMesh)return;(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{if(!m||m.userData.rgf||!m.isMeshStandardMaterial)return;m.userData.rgf=1;m.metalness=0;m.roughness=Math.max(.62,m.roughness);m.color.multiplyScalar(.74);m.needsUpdate=true})})}
{const _f=d3Fit;d3Fit=function(A,q,an,h,tall){try{rgMat(q)}catch(e){}const r=_f.apply(this,arguments);try{if(A&&!A.mix)A.rig=rgSetup(q);else if(A&&A.mix)setTimeout(()=>{try{if(!A.cur&&!A.rig)A.rig=rgSetup(q)}catch(e){}},700)}catch(e){console.error(e)}return r}}
// 魔王對決
{const _s=d3ActorStep;d3ActorStep=function(A,o,dt,t,isB,face){// 修正：玩家受擊閃白 p.flash 從來沒有遞減 → 第一次被打後整隻永遠泛白
 try{if(!isB&&DU&&DU.p.flash>0)DU.p.flash=Math.max(0,DU.p.flash-dt)}catch(e){}const r=_s.apply(this,arguments);try{if(A&&A.rig&&DU){const st=isB?DU.b:DU.p;rgStep(A.rig,dt*(DU.hs>0?.1:1),{mv:isB?(Math.hypot(st.vx||0,st.vy||0)>.3||!!st.mv):(st.mv&&st.dash<=0),atk:(st.atkT||0)>0?Math.min(1,st.atkT/.18):(isB&&DU.b.tel?.35:0),hurt:isB?(DU.b.flash||0)*4:(st.hurt||0)*2,ko:isB&&DU.boss.hp<=0})}}catch(e){}return r}}
// 3D 競技場
{const _p=atPose;atPose=function(A,x,y,z,tx,tz,dt,t,st){const r=_p.apply(this,arguments);try{if(A&&A.rig){rgStep(A.rig,dt,{sp:A.sp,mv:st.mv,atk:st.atk?1:A.ra>0?A.ra:0,hurt:st.hurt||0});if(A.body&&A.ok){const R=A.rig,m=R.mvw||0;A.body.position.y=Math.abs(Math.sin(R.ph))*(.05+.11*(R.run||0))*m}}if(A&&A.cur&&A.curK=="run"&&!(A.once>0)){const k=Math.max(.8,Math.min(1.7,(A.sp||0)/4.2));A.cur.timeScale+=(k-A.cur.timeScale)*.15}if(A){if(st.atk)A.ra=1;A.ra=Math.max(0,(A.ra||0)-dt*4)}}catch(e){}return r}}
// 其他（3D 檢視器）：每幀更新仍在場景中的骨架
(function rgLoop(){let lt=performance.now();const f=now=>{const dt=Math.min(.05,(now-lt)/1000);lt=now;for(const R of RG_L){if(!R.alive||R.ext)continue;let p=R.o,sc=0;while(p){if(p.isScene){sc=1;break}p=p.parent}if(!sc)continue;if(R.last&&now-R.last<40)continue;try{rgStep0(R,dt,R.st)}catch(e){R.alive=0}}requestAnimationFrame(f)};requestAnimationFrame(f)})();
