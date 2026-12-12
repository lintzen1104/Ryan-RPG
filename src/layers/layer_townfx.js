// ===== 起始城鎮裝飾：噴水池、路燈（夜晚點亮）、花圃、長椅、出口拱門 =====
function tdList(){if(tdList.v&&tdList.n==OWN)return tdList.v;const c=OWN/2|0,L=[];const add=(k,dx,dy,o)=>L.push(Object.assign({k,x:c+dx,y:c+dy},o||{}));
  add("fount",4.5,3.5);
  for(const dy of[1.5,4.5,7])add("lamp",-.6,dy);for(const dx of[-8,-4,4,8])add("lamp",dx+.5,-2.6);
  for(const dx of[-6,0,6])add("flow",dx+.5,-2.2,{w:2.4});add("flow",-5.5,5.5,{w:3});add("flow",-5.5,2.5,{w:3});
  add("bench",2.5,5.6);add("bench",6.5,5.6);add("bench",-3,1.5);
  add("arch",2.5,-8.6,{t:"北口・往山脈"});add("arch",.5,8.4,{t:"南口・往森林"});add("arch",-10.5,-2,{t:"西口"});add("arch",11.5,-.5,{t:"東口"});
  tdList.n=OWN;return tdList.v=L}
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p.apply(this,arguments);try{if(Math.hypot(px-OWN/2,py-OWN/2)>36)return;for(const d of tdList()){const r=Math.hypot(d.x-px,d.y-py);if(r>O3R+2)continue;o3P(d.x,o3G(d.x,d.y),d.y,o);if(o.z>0)push(o.z,21,d)}}catch(e){}}}
function o3TownDeco(c,d,t,night,fog){const gy=o3G(d.x,d.y),o={};o3P(d.x,gy,d.y,o);if(o.z<0)return;const k=o.k,X=o.x,Y=o.y;c.save();
 const shadow=(rx,ry)=>{c.fillStyle="rgba(0,0,0,.25)";c.beginPath();c.ellipse(X,Y,rx*k,ry*k,0,0,6.283);c.fill()};
 if(d.k=="fount"){shadow(1.8,.6);c.fillStyle="#9aa4b4";c.beginPath();c.ellipse(X,Y-.15*k,1.6*k,.55*k,0,0,6.283);c.fill();c.fillStyle="#7a8496";c.fillRect(X-1.6*k,Y-.45*k,3.2*k,.3*k);c.fillStyle="#b8c2d0";c.beginPath();c.ellipse(X,Y-.45*k,1.6*k,.55*k,0,0,6.283);c.fill();
   c.fillStyle="#4aa8e8";c.beginPath();c.ellipse(X,Y-.47*k,1.35*k,.42*k,0,0,6.283);c.fill();c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.ellipse(X-.4*k,Y-.55*k,.5*k,.12*k,0,0,6.283);c.fill();
   c.fillStyle="#a8b2c2";c.fillRect(X-.15*k,Y-1.5*k,.3*k,1.05*k);c.beginPath();c.ellipse(X,Y-1.5*k,.55*k,.18*k,0,0,6.283);c.fill();
   c.strokeStyle="rgba(170,220,255,.85)";c.lineWidth=Math.max(1,.07*k);for(let i=0;i<6;i++){const a=i/6*6.283+t*.6,ex=Math.cos(a)*1.05*k,ey=Math.sin(a)*.33*k,h=.5*k+.12*k*Math.sin(t*6+i);c.beginPath();c.moveTo(X,Y-1.55*k);c.quadraticCurveTo(X+ex*.5,Y-1.55*k-h,X+ex,Y-.5*k+ey);c.stroke()}
   if(Math.random()<.3)o3Pt(d.x+(Math.random()-.5)*1.5,gy+.6,d.y+(Math.random()-.5)*.5,"#cfeaff",1)}
 else if(d.k=="lamp"){shadow(.25,.1);const on=night>.15,P=(x,y)=>[X+x*k,Y-y*k],poly=(pts,f)=>{c.fillStyle=f;c.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fill()};
   poly([[-.2,0],[.2,0],[.14,.18],[.06,.28],[-.06,.28],[-.14,.18]],"#262b36");poly([[-.05,.28],[.05,.28],[.035,1.9],[-.035,1.9]],"#2e3440");c.fillStyle="rgba(255,255,255,.18)";c.fillRect(X-.03*k,Y-1.9*k,.02*k,1.6*k);
   poly([[-.09,.9],[.09,.9],[.09,.98],[-.09,.98]],"#3d4554");poly([[-.1,1.86],[.1,1.86],[.1,1.94],[-.1,1.94]],"#3d4554");
   poly([[-.13,1.94],[.13,1.94],[.17,2.32],[-.17,2.32]],"#1d222c");const gl=on?"#ffe39a":"#cfe0ee";poly([[-.1,1.97],[.1,1.97],[.13,2.29],[-.13,2.29]],gl);
   if(!on){c.fillStyle="rgba(255,255,255,.45)";c.beginPath();const a1=P(-.09,2.0),a2=P(-.03,2.0),a3=P(-.05,2.27),a4=P(-.12,2.27);c.moveTo(a1[0],a1[1]);c.lineTo(a2[0],a2[1]);c.lineTo(a3[0],a3[1]);c.lineTo(a4[0],a4[1]);c.fill()}
   c.fillStyle="#1d222c";c.fillRect(X-.012*k,Y-2.29*k,.024*k,.32*k);poly([[-.22,2.32],[.22,2.32],[0,2.52]],"#262b36");poly([[-.03,2.52],[.03,2.52],[0,2.64]],"#c8a24a");
   if(on){const g=c.createRadialGradient(X,Y-2.13*k,0,X,Y-2.13*k,1.6*k);g.addColorStop(0,`rgba(255,220,140,${.55*night+.2})`);g.addColorStop(1,"rgba(255,220,140,0)");c.fillStyle=g;c.beginPath();c.arc(X,Y-2.13*k,1.6*k,0,6.283);c.fill();
     const g2=c.createRadialGradient(X,Y,0,X,Y,1.5*k);g2.addColorStop(0,`rgba(255,220,140,${.35*night})`);g2.addColorStop(1,"rgba(255,220,140,0)");c.fillStyle=g2;c.beginPath();c.ellipse(X,Y,1.5*k,.5*k,0,0,6.283);c.fill()}}
 else if(d.k=="flow"){const w=d.w||2;c.fillStyle="#7a5a3a";c.fillRect(X-w/2*k,Y-.22*k,w*k,.22*k);c.fillStyle="#3f8a3a";c.fillRect(X-w/2*k+.05*k,Y-.36*k,w*k-.1*k,.16*k);const cols=["#ff6a8a","#ffd23c","#ffffff","#c86aff","#ff9a3a"];for(let i=0;i<w*4;i++){const fx=X-w/2*k+(.12+i*.24)*k,fy=Y-.4*k-((i*37)%5)*.03*k;c.fillStyle=cols[(i+((d.x*3)|0))%cols.length];c.beginPath();c.arc(fx,fy,Math.max(1,.08*k),0,6.283);c.fill()}}
 else if(d.k=="bench"){shadow(.8,.18);c.fillStyle="#5a3a22";c.fillRect(X-.7*k,Y-.42*k,.1*k,.42*k);c.fillRect(X+.6*k,Y-.42*k,.1*k,.42*k);c.fillStyle="#a8743e";c.fillRect(X-.8*k,Y-.5*k,1.6*k,.14*k);c.fillStyle="#8a5c2e";c.fillRect(X-.8*k,Y-.9*k,1.6*k,.12*k);c.fillRect(X-.8*k,Y-.72*k,1.6*k,.1*k)}
 else if(d.k=="arch"){shadow(2,.3);const pil=(sx)=>{c.fillStyle="#8a7a6a";c.fillRect(X+(sx-.22)*k,Y-3*k,.44*k,3*k);c.fillStyle="#a8988a";c.fillRect(X+(sx-.22)*k,Y-3*k,.12*k,3*k);c.fillStyle="#6e6050";c.fillRect(X+(sx-.3)*k,Y-.25*k,.6*k,.25*k)};pil(-1.6);pil(1.6);
   c.fillStyle="#c84a3a";c.fillRect(X-2*k,Y-3.35*k,4*k,.45*k);c.fillStyle="#e8604a";c.fillRect(X-2*k,Y-3.35*k,4*k,.12*k);c.fillStyle="#f4e6c8";c.fillRect(X-1.2*k,Y-3.25*k,2.4*k,.28*k);
   c.font=`bold ${Math.max(7,.22*k)}px sans-serif`;c.textAlign="center";c.fillStyle="#5a2a1a";c.fillText(d.t||"起始鎮",X,Y-3.04*k);
   for(const sx of[-1.6,1.6]){c.fillStyle="#4fae4a";c.beginPath();c.arc(X+sx*k,Y-3.05*k,.28*k,0,6.283);c.fill()}}
 c.restore()}
