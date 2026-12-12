// ===== v173 海面：岸邊浪花、太陽反光碎光、波光；☰ 選單原神風（深色玻璃＋金框＋襯線標題） =====
const SEA={k:"",L:[],F:[]};
function seaScan(){const px=OW.px|0,py=OW.py|0,k=(px>>1)+","+(py>>1);if(SEA.k==k)return;SEA.k=k;SEA.L=[];SEA.F=[];const R=16,W=t=>t==2||t==3;
 for(let y=py-R;y<=py+R;y++)for(let x=px-R;x<=px+R;x++){const t=owT(x,y);if(!W(t))continue;SEA.L.push([x,y,t]);for(const[dx,dy,e]of[[1,0,0],[-1,0,1],[0,1,2],[0,-1,3]]){const n=owT(x+dx,y+dy);if(!W(n)&&n!=null)SEA.F.push([x,y,e])}}}
{const _fx=o3Fx;o3Fx=function(c,dt,t,night){_fx.apply(this,arguments);try{if(S!="world"||window.W3&&W3.on)return;seaScan();if(!SEA.L.length)return;const o={},dk=Math.min(1,night||0);c.save();
 // 岸邊白浪：沿著水陸交界畫兩條會前後推移的泡沫線
 c.lineCap="round";for(const[x,y,e]of SEA.F){const ph=Math.sin(t*1.6+x*.9+y*1.3),off=.12+.1*(ph*.5+.5),gy=o3G(x+.5,y+.5)+.04;let a,b;
  if(e==0){a=[x+1-off,y];b=[x+1-off,y+1]}else if(e==1){a=[x+off,y];b=[x+off,y+1]}else if(e==2){a=[x,y+1-off];b=[x+1,y+1-off]}else{a=[x,y+off];b=[x+1,y+off]}
  const A=o3P(a[0],gy,a[1],{}),Bp=o3P(b[0],gy,b[1],{});if(A.z<0||Bp.z<0||A.z>O3.fe)continue;const al=(.55+.3*ph)*(1-dk*.6)*(1-Math.min(1,A.z/O3.fe));c.strokeStyle=`rgba(255,255,255,${al})`;c.lineWidth=Math.max(1,.07*A.k);c.beginPath();c.moveTo(A.x,A.y);c.lineTo(Bp.x,Bp.y);c.stroke();
  c.strokeStyle=`rgba(220,245,255,${al*.45})`;c.lineWidth=Math.max(1,.04*A.k);const o2=.32+.12*ph;let a2,b2;if(e==0){a2=[x+1-o2,y];b2=[x+1-o2,y+1]}else if(e==1){a2=[x+o2,y];b2=[x+o2,y+1]}else if(e==2){a2=[x,y+1-o2];b2=[x+1,y+1-o2]}else{a2=[x,y+o2];b2=[x+1,y+o2]}const C=o3P(a2[0],gy,a2[1],{}),D=o3P(b2[0],gy,b2[1],{});if(C.z>0&&D.z>0){c.beginPath();c.moveTo(C.x,C.y);c.lineTo(D.x,D.y);c.stroke()}}
 // 波光：每格水面幾個閃爍的亮點（白天偏金色、夜晚偏月光藍）
 c.globalCompositeOperation="lighter";const col=dk>.4?"180,210,255":"255,244,210";for(let i=0;i<SEA.L.length;i+=2){const[x,y]=SEA.L[i];const s=Math.sin(t*2.3+x*12.9898+y*78.233);if(s<.72)continue;const fx=x+((x*7+y*3)%10)/10,fy=y+((x*3+y*11)%10)/10,P=o3P(fx,o3G(fx,fy)+.05,fy,{});if(P.z<0||P.z>O3.fe*.8)continue;const a=(s-.72)/.28*(1-P.z/O3.fe),r=Math.max(1.2,.09*P.k);c.fillStyle=`rgba(${col},${a})`;c.beginPath();c.ellipse(P.x,P.y,r*2.2,r*.5,0,0,6.283);c.fill()}
 c.restore()}catch(e){}}}
(function(){const st=document.createElement("style");st.textContent=`
.mnp{background:linear-gradient(170deg,rgba(26,24,36,.94),rgba(12,12,20,.96))!important;border:1px solid #c8a86a88!important;box-shadow:0 12px 40px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,233,184,.08)!important;backdrop-filter:blur(8px)}
.mnh{background:linear-gradient(90deg,rgba(70,58,40,.9),rgba(36,30,24,.9))!important;border:1px solid #8a7048!important;color:#f2e6cc!important;font-family:"Noto Serif TC","Songti TC",serif;letter-spacing:1px}
.mnh .ic{filter:drop-shadow(0 0 6px rgba(255,210,120,.5))}
.mns button{background:linear-gradient(180deg,#2a2634,#1c1a26)!important;border:1px solid #4a4256!important;color:#e8e0d0!important;border-radius:8px!important}
.mns button:active{border-color:#ffd27a!important;box-shadow:0 0 12px rgba(255,210,120,.35)!important}`;document.head.appendChild(st)})();
