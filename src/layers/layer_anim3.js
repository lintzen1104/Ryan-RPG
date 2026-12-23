// ===== v242 動作精緻化第二批：野生寶可夢的個性小動作 =====
// 在 wdStep（atPose＋生態姿態）之後再疊一層，只改 A.root 的偏航與 A.body 的位移／旋轉／縮放，不碰骨架動作：
// - 閒置時每 5–11 秒隨機一個小動作，依性格（layer_eco 的 e.tp）挑：張望（左右轉頭身）、小跳（體型小的）、伸懶腰（擠壓伸展）、甩身（抖動）、蹦跳兩下（好奇）
// - 第一次注意到玩家（8 m 內、玩家朝牠移動）：往後一縮再彈起（像寶可夢傳說的察覺），10 m 外重置
// - 移動中：轉彎時身體往內側傾、起步時前傾、停下時後仰（依加速度）
const AN3={};
function an3Ease(u){return u<0?0:u>1?1:u*u*(3-2*u)}
{const _w=wdStep;wdStep=function(tm){const r=_w.apply(this,arguments);try{if(typeof WD=="undefined"||!WD.m)return r;const t=tm/1000;
 for(const[w,A]of WD.m){if(!A.ok||!A.body||!A.root)continue;const B=A.body,P=A._p||(A._p={nx:t+2+Math.random()*6,act:null,t0:0,yr:0,py:A.yaw||0,sv:0,seen:0,dt0:t});
  const dt=Math.min(.05,Math.max(0,t-P.dt0));P.dt0=t;if(dt<=0)continue;const e=w.eco||{},st=e.st||"",h=A.h||1;
  B.rotation.z-=w.eco?0:(P.lz||0);B.rotation.y-=P.ly||0;const z0=B.rotation.z,y0=B.rotation.y;const sp=A.sp||0,mv=sp>.8,busy=st=="sleep"||st=="eat"||st=="wake"||st=="flee"||w.al;
  // 移動：轉彎內傾＋加減速前後傾
  let dy=(A.yaw||0)-P.py;dy=Math.atan2(Math.sin(dy),Math.cos(dy));P.py=A.yaw||0;const yr=dy/dt;P.yr+=(yr-P.yr)*Math.min(1,dt*6);
  const acc=(sp-P.sv)/dt;P.sv=sp;P.ac=(P.ac||0)+(acc-(P.ac||0))*Math.min(1,dt*5);
  if(mv){B.rotation.z+=Math.max(-.22,Math.min(.22,-P.yr*Math.min(sp,6)*.03));B.rotation.x+=Math.max(-.12,Math.min(.14,P.ac*.025))}
  // 察覺玩家
  const dx=OW.px-w.x,dz=OW.py-w.y,dist=Math.hypot(dx,dz);
  if(!P.seen&&dist<8&&!busy&&st!="sleep"){const pv=typeof N12!="undefined"?Math.hypot(N12.vx||0,N12.vz||0):0;const toward=pv>.5&&((N12.vx||0)*-dx+(N12.vz||0)*-dz)/(pv*dist+1e-6)>.4;if(toward||dist<4.5){P.seen=1;P.act={k:"notice",t0:t,d:.75};P.nx=t+4+Math.random()*4}}
  if(P.seen&&dist>10)P.seen=0;
  // 閒置小動作
  if(!P.act&&!mv&&!busy&&t>P.nx){const tp=e.tp||"calm",small=h<1.1,r0=Math.random();let k="look";
   if(tp=="shy")k=r0<.55?"look":small?"hop":"shake";else if(tp=="cur")k=r0<.35?"look":r0<.7&&small?"hop2":"tilt";else if(tp=="agg")k=r0<.45?"shake":r0<.75?"stomp":"look";else k=r0<.4?"stretch":r0<.75?"look":"shake";
   P.act={k,t0:t,d:{look:2.4,hop:.6,hop2:1.1,stretch:1.6,shake:.7,stomp:.9,tilt:1.6}[k]};P.nx=t+5+Math.random()*6}
  if(P.act&&(mv&&P.act.k!="notice"||busy&&P.act.k!="notice"))P.act=null;
  if(P.act){const a=P.act,u=(t-a.t0)/a.d;if(u>=1){P.act=null}else{
   if(a.k=="look"){const s=Math.sin(u*Math.PI);A.root.rotation.y+=Math.sin(u*Math.PI*2)*.55*s;B.rotation.x+=.05*s}
   else if(a.k=="tilt"){const s=Math.sin(u*Math.PI);B.rotation.z+=.28*s*(Math.sin(w.x*7)>0?1:-1);B.rotation.x-=.06*s}
   else if(a.k=="hop"||a.k=="hop2"){const n=a.k=="hop2"?2:1,uu=(u*n)%1,air=uu>.2&&uu<.85,f=(uu-.2)/.65;
    if(air){B.position.y+=Math.sin(f*Math.PI)*.28*h;B.scale.y*=1+.1*Math.sin(f*Math.PI);B.scale.x*=1-.05*Math.sin(f*Math.PI)}else{const q=uu<=.2?uu/.2:(1-uu)/.15;B.scale.y*=1-.14*Math.sin(Math.min(1,q)*Math.PI);B.scale.x*=1+.08*Math.sin(Math.min(1,q)*Math.PI)}}
   else if(a.k=="stretch"){const s=an3Ease(u<.4?u/.4:u<.7?1:(1-u)/.3);B.scale.y*=1+.1*s;B.scale.x*=1-.05*s;B.scale.z*=1-.05*s;B.rotation.x-=.12*s}
   else if(a.k=="shake"){const s=Math.sin(u*Math.PI);B.rotation.z+=Math.sin(u*40)*.16*s;B.rotation.y=(B.rotation.y||0)+Math.sin(u*40+1)*.1*s}
   else if(a.k=="stomp"){const s=u<.5?an3Ease(u/.5):1-an3Ease((u-.5)/.5);B.rotation.x-=.22*s*(u<.5?1:-.5);if(u>.5&&u<.6)B.position.y-=.04*h;B.scale.y*=1-.06*(u>.48&&u<.62?1:0)}
   else if(a.k=="notice"){if(u<.25){const s=an3Ease(u/.25);B.scale.y*=1-.16*s;B.scale.x*=1+.08*s;B.rotation.x-=.15*s}else{const f=(u-.25)/.75;B.position.y+=Math.sin(f*Math.PI)*.32*h;B.scale.y*=1+.08*Math.sin(f*Math.PI);B.rotation.x-=.15*(1-f)}}}}
 P.lz=B.rotation.z-z0;P.ly=B.rotation.y-y0;}}catch(e){}return r}}
