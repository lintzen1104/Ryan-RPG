// ===== 極巨大冒險洞窟：地圖上的精緻洞口地標（岩山＋發光洞口＋水晶＋火把＋能量漩渦） =====
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);try{const L=LMS&&LMS[0];if(!L||L.x==null)return;const x=L.x+.5,y=L.y-1.2,r=Math.hypot(x-px,y-py);if(r>O3R+4)return;o3P(x,o3G(x,y),y,o);if(o.z>0)push(o.z+.5,20,{x,y,L})}catch(e){}}}
function o3DaCave(c,d,t,night,fog){const {x,y,L}=d,on=lmPL()>=L.lv,gy=o3G(x,y),o={};o3P(x,gy,y,o);if(o.z<0)return;const k=o.k,X=o.x,Y=o.y,S=k*1.25;
 c.save();
 // 地面陰影＋光暈
 const sh=c.createRadialGradient(X,Y,0,X,Y,4.5*S);sh.addColorStop(0,"rgba(0,0,0,.45)");sh.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=sh;c.beginPath();c.ellipse(X,Y,4.6*S,1.4*S,0,0,6.283);c.fill();
 if(on){const gl=c.createRadialGradient(X,Y-1.4*S,0,X,Y-1.4*S,5*S);gl.addColorStop(0,`rgba(255,80,200,${.28+.08*Math.sin(t*2)})`);gl.addColorStop(1,"rgba(255,80,200,0)");c.fillStyle=gl;c.fillRect(X-5*S,Y-6.5*S,10*S,7*S)}
 // 岩山（三層多邊形）
 const rock=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([a,b],i)=>i?c.lineTo(X+a*S,Y-b*S):c.moveTo(X+a*S,Y-b*S));c.closePath();c.fill()};
 const base=night?["#3e3650","#4e4664","#625a7a","#766c90"]:["#4a4250","#5e5566","#73697c","#8a7f93"];
 rock([[-4.2,0],[-3.9,1.6],[-3.1,2.9],[-2,3.9],[-.6,4.5],[.8,4.3],[2.2,3.7],[3.3,2.6],[4,1.3],[4.3,0]],base[0]);
 rock([[-3.6,0],[-3.3,1.8],[-2.4,3.2],[-1,4],[.6,3.9],[2,3.2],[3,2],[3.5,0]],base[1]);
 rock([[-3.6,1.8],[-2.4,3.2],[-1,4],[-.4,3.6],[-1.6,2.6],[-2.8,1.6]],base[2]);
 rock([[.6,3.9],[2,3.2],[3,2],[2.4,2.2],[1.2,3]],base[3]);
 // 洞口（拱形，內部發光）
 c.beginPath();c.moveTo(X-1.5*S,Y);c.bezierCurveTo(X-1.6*S,Y-2.6*S,X+1.6*S,Y-2.6*S,X+1.5*S,Y);c.closePath();
 const hole=c.createRadialGradient(X,Y-.9*S,.1*S,X,Y-.9*S,2*S);if(on){hole.addColorStop(0,"#ffd6f4");hole.addColorStop(.25,"#ff5ad0");hole.addColorStop(.7,"#5a1060");hole.addColorStop(1,"#14061a")}else{hole.addColorStop(0,"#3a3a46");hole.addColorStop(1,"#0c0c12")}c.fillStyle=hole;c.fill();
 c.strokeStyle=night?"#1a1622":"#2e2836";c.lineWidth=.22*S;c.stroke();
 // 洞口能量漩渦／封印
 if(on){c.globalCompositeOperation="lighter";for(let i=0;i<3;i++){c.strokeStyle=`rgba(255,${120+i*40},230,${.5-i*.12})`;c.lineWidth=.12*S;c.beginPath();c.ellipse(X,Y-.95*S,(.6+i*.35)*S,(.55+i*.3)*S,t*(1.5-i*.4)+i,0,4.2);c.stroke()}c.globalCompositeOperation="source-over"}
 else{c.strokeStyle="rgba(200,200,220,.55)";c.lineWidth=.1*S;for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(X-1.3*S,Y-(.5+i*.5+.6)*S);c.lineTo(X+1.3*S,Y-(.5-i*.5+.6)*S);c.stroke()}c.font=`${Math.max(10,.9*S)}px serif`;c.textAlign="center";c.fillText("🔒",X,Y-.7*S)}
 // 水晶群
 const cry=(cx,h,w,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(X+(cx-w)*S,Y);c.lineTo(X+cx*S,Y-h*S);c.lineTo(X+(cx+w)*S,Y);c.closePath();c.fill();c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.moveTo(X+cx*S,Y-h*S);c.lineTo(X+(cx+w*.4)*S,Y-.2*S);c.lineTo(X+(cx+w*.1)*S,Y-.2*S);c.closePath();c.fill()};
 const cc=on?["#ff7ad8","#c86aff","#ffa8ea"]:["#7a7488","#5e5a6a","#8e889c"];cry(-2.6,1.6,.35,cc[0]);cry(-2.15,1.1,.25,cc[1]);cry(2.4,1.8,.38,cc[1]);cry(2.95,1.2,.26,cc[2]);cry(-3.3,.8,.2,cc[2]);
 // 火把
 for(const s of[-1,1]){const tx=X+s*2*S,ty=Y;c.fillStyle="#4a3020";c.fillRect(tx-.08*S,ty-1.6*S,.16*S,1.6*S);if(on){const f=.85+.15*Math.sin(t*14+s*3)+.05*Math.sin(t*31);const fg=c.createRadialGradient(tx,ty-1.75*S,0,tx,ty-1.75*S,.7*S*f);fg.addColorStop(0,"rgba(255,240,180,1)");fg.addColorStop(.35,"rgba(255,150,60,.9)");fg.addColorStop(1,"rgba(255,80,20,0)");c.fillStyle=fg;c.beginPath();c.arc(tx,ty-1.75*S,.7*S*f,0,6.283);c.fill()}}
 c.restore();
 // 粒子
 if(on&&Math.random()<.5)o3Pt(x+(Math.random()-.5)*2.4,gy+.3+Math.random()*1.5,y+.6,Math.random()<.5?"#ff7ad8":"#ffd6f4",2);
 // 名稱
 if(Math.hypot(x-OW.px,y-OW.py)<18){c.save();c.font=`bold ${Math.max(10,.42*k)}px sans-serif`;c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";const tx=(on?"🌋 ":"🔒 ")+"極巨大冒險洞窟"+(on?"":`（Lv${L.lv}）`);c.strokeText(tx,X,Y-5*S);c.fillStyle=on?"#ffb8ec":"#aab";c.fillText(tx,X,Y-5*S);c.restore()}}
