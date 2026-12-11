// v141：起始城鎮四個方向開出石板路，穿過外圍山脈通向外面（不用坐騎也走得出去）
{const _i=o3Init;o3Init=function(){if(!O3.hv)try{townRoads()}catch(e){console.error(e)}return _i.apply(this,arguments)}}
function townRoads(){const N=OWN,c=Math.floor(N/2),T=OW.T,set=(x,y)=>{if(x<1||y<1||x>=N-1||y>=N-1)return;const i=y*N+x,t=T[i];if(t==7||t==2||t==17||t==3&&false)T[i]=10;else if(t==3)T[i]=10};
  const dirs=[[0,-1,11],[0,1,10],[-1,0,12],[1,0,12]];
  for(let d=0;d<4;d++){const [dx,dy,st]=dirs[d];let calm=0,ph=d*1.7;
    for(let s=st;s<110;s++){const w=Math.round(Math.sin(s/7+ph)*2.4),cx=c+dx*s+(dy?w:0),cy=c+dy*s+(dx?w:0);let hit=0;
      for(let k=-1;k<=1;k++){const x=cx+(dy?k:0),y=cy+(dx?k:0),t=T[y*N+x];if(t==7||t==17||t==2)hit=1;set(x,y)}
      // 路徑上的相鄰格也一起拓寬，避免斜向被山卡住
      for(let k=-2;k<=2;k+=4){const x=cx+(dy?k:0),y=cy+(dx?k:0);if(T[y*N+x]==7)set(x,y)}
      if(s>st+4){if(!hit)calm++;else calm=0;if(calm>=5)break}}}}
