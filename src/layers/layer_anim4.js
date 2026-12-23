// ===== v255 主角轉身預備（原神式：眼睛先看、肩膀再帶、身體最後轉）=====
// 站著或慢走時要轉大角度（>0.9 rad），身體轉向前：頭先轉向目標方向（上限 .7）、上半身跟一半（脊椎三節分攤，上限 .45），
// 重心往轉向那側微傾、骨盆微沉（像踏步轉身的預備），轉到位後 0.25 秒內放鬆。只疊加在骨頭目前姿勢上，不改動作片段、不碰存檔。
const AN4={hd:0,sp:0,dip:0,lean:0};
{const _n=n12Step;n12Step=function(tm){const r=_n.apply(this,arguments);try{if(typeof N12=="undefined"||!N12.R||!N12.R.bone||typeof S=="undefined"||S!="world"||(typeof SXR!="undefined"&&SXR.on))return r;
  const R=N12.R,B=R.bone,now=performance.now()/1000,dt=Math.min(.05,AN4.t?now-AN4.t:.016);AN4.t=now;
  const moving=typeof OW!="undefined"&&OW.moving&&!N12.cl&&!N12.air&&!N12.swim&&!(G.ow&&G.ow.m);let want=0;
  if(moving){const w=Math.atan2(O3.fx||0,O3.fy||1);let d=w-(N12.yaw||0);want=Math.atan2(Math.sin(d),Math.cos(d))}
  const v=Math.hypot(N12.vx||0,N12.vz||0);const big=Math.abs(want)>.9&&v<2.2?1:0;
  const tH=big?Math.max(-.7,Math.min(.7,want*.6)):0,tS=big?Math.max(-.45,Math.min(.45,want*.3)):0;const k=Math.min(1,dt*(big?16:9));
  AN4.hd+=(tH-AN4.hd)*k;AN4.sp+=(tS-AN4.sp)*k;AN4.dip+=((big?.035:0)-AN4.dip)*k;AN4.lean+=((big?Math.sign(want)*.06:0)-AN4.lean)*k;
  if(Math.abs(AN4.hd)>.002||Math.abs(AN4.sp)>.002){if(B.Spine)B.Spine.rotateY(AN4.sp*.3);if(B.Spine1)B.Spine1.rotateY(AN4.sp*.35);if(B.Spine2)B.Spine2.rotateY(AN4.sp*.35);if(B.Head)B.Head.rotateY(AN4.hd-AN4.sp);
   if(B.Hips)B.Hips.rotateZ(-AN4.lean)}
  if(AN4.dip>.001&&R.g)R.g.position.y-=AN4.dip}catch(e){if(!AN4.err){AN4.err=String(e);console.error("an4",e)}}return r}}
