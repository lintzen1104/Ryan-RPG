// ===== v338 流暢度：負擔重時陰影隔幀更新 =====
// 陰影那一趟約佔每幀三角形的 25–30%。平均幀時間 >21 ms（不到 48 fps）時改成兩幀更新一次，<17.5 ms 回到每幀；大跳動（傳送、換鏡頭）當幀強制更新。
const SMO={ema:16,half:0,n:0,t:0,x:0,z:0,on:1};
{const _f=w3Frame;w3Frame=function(){try{const R=W3.R,n=performance.now(),d=n-SMO.t;SMO.t=n;if(R&&R.shadowMap&&W3.on){if(d>0&&d<120)SMO.ema+=(d-SMO.ema)*.04;if(!SMO.half&&SMO.ema>21)SMO.half=1;else if(SMO.half&&SMO.ema<17.5)SMO.half=0;
  const c=W3.cam.position,j=Math.hypot(c.x-SMO.x,c.z-SMO.z)>1.5;SMO.x=c.x;SMO.z=c.z;if(SMO.on&&SMO.half){R.shadowMap.autoUpdate=false;if(j||(++SMO.n&1))R.shadowMap.needsUpdate=true}else R.shadowMap.autoUpdate=true}}catch(e){}return _f.apply(this,arguments)}}
