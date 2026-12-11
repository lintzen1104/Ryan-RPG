// ===== v100：拖曳置放寶可夢／中途換人／高頻率敵方攻擊／全屬性特效／裝飾物 =====
function o3CM(){const u=O3.cu;let m=u!=null&&G.mons[u]&&G.mons[u].hp>0&&G.team.includes(u)?G.mons[u]:null;return m||G.mons[G.team.find(x=>G.mons[x].hp>0)]||null}
function o3Gnd(sx,sy){const d=o3Dir(sx,sy),c=O3.cam;if(d[1]>-.02)return null;let gy=o3G(OW.px,OW.py),x=0,z=0;for(let i=0;i<5;i++){const t=(gy-c.y)/d[1];x=c.x+d[0]*t;z=c.z+d[2]*t;gy=o3G(x,z)}
  const dx=x-OW.px,dz=z-OW.py,L=Math.hypot(dx,dz);if(L>15){x=OW.px+dx/L*15;z=OW.py+dz/L*15}return{x,y:z}}
function o3Place(x,y){const m=o3CM();if(!m)return;const first=!O3.out;O3.out=1;O3.cp.on=1;for(let k=0;k<26;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+.4,O3.cp.y,"#fff",2);O3.cp.x=x;O3.cp.y=y;if(O3.fb)O3.fb.dv=null;
  for(let k=0;k<30;k++)o3Pt(x,o3G(x,y)+.3,y,k%2?"#ff6a6a":"#fff",3);if(first)owMsg(`🐾 派出了 <b>${nm(m)}</b>！`);O3.dash=null;O3.cp.stay=1;O3.cp.mv=0;if(!O3.fb){let bw=null,bd=6;for(const w of OW.W){if(w.tr)continue;const d=Math.hypot(w.x-x,w.y-y);if(d<bd){bd=d;bw=w}}if(bw){O3.tg=bw;fbStart(bw)}}}
function o3PlDn(x,y,e){const b=O3BT.find(b=>b.k=="out");if(b&&Math.hypot(x-b.x,y-b.y)<b.r+4&&!O3.fb){O3.pl={id:e.pointerId,x0:x,y0:y,x,y,mv:0,g:null};return 1}
  if(b&&Math.hypot(x-b.x,y-b.y)<b.r+4&&O3.fb){O3.pl={id:e.pointerId,x0:x,y0:y,x,y,mv:0,g:null,fb:1};return 1}return 0}
function o3PlMv(x,y,e){const P=O3.pl;if(!P||P.id!=e.pointerId)return 0;P.x=x;P.y=y;if(Math.hypot(x-P.x0,y-P.y0)>10)P.mv=1;if(P.mv)P.g=o3Gnd(x,y);return 1}
function o3PlUp(e){const P=O3.pl;if(!P||P.id!=e.pointerId)return 0;O3.pl=null;if(P.mv&&P.g){if(O3.fb&&!O3.fb.dcd0){const b=O3.fb;if((b.swc||0)>0){return 1}}o3Place(P.g.x,P.g.y)}else if(O3.fb){fbEnd("flee")}else o3Out();return 1}
function o3Swap(u){const m=G.mons[u];if(!m||m.hp<=0||!G.team.includes(u))return;const b=O3.fb;if(b){if(b.swc>0){o3Toast("換人冷卻中…");return}if(b.u==u)return;b.u=u;b.swc=2;const mv=o3Mv({m,dm:o3Dm(m)});b.mv=mv;b.cd=mv.map(_=>0);b.mx=mv.map(x=>1.3+x[2]/75);b.pr=[]}
  if(O3.cu==u&&O3.out)return;O3.cu=u;if(!O3.out)return;for(let k=0;k<30;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+.4,O3.cp.y,"#ff6a6a",3);owMsg(`🔁 換上 <b>${nm(m)}</b>！`)}
function o3FbTap(x,y){const b=O3.fb;if(O3.out||b){for(let i=0;i<Math.min(6,G.team.length);i++){const bx=6+i*22,by=120;if(x>=bx&&x<=bx+20&&y>=by&&y<=by+26){o3Swap(G.team[i]);return 1}}}
  if(!b)return 0;for(let i=0;i<b.mv.length;i++){const bx=266,by=134+i*26;if(x>=bx&&x<=bx+80&&y>=by&&y<=by+24){fbUse(i);O3.bid=-1;return 1}}return 0}
// ---- 招式發射：依威力 1~3 發，帶屬性特效 ----
function fbUse(i){const b=O3.fb;if(!b||b.cd[i]>0||!b.mv[i]||b.end)return;const mv=b.mv[i],p=O3.cp,w=b.w,gy=o3G(p.x,p.y)+.8;b.cd[i]=b.mx[i];const n=mv[2]>=100?3:mv[2]>=65?2:1;
  for(let k=0;k<n;k++)b.pr.push({x:p.x,y:gy,z:p.y,mv,ty:mv[1],h:[],sp:mv[2]>=90?12:16,big:mv[2]>=80,dl:k*.13,off:(k-(n-1)/2)*1.1,kk:1/n*1.2,ang:Math.random()*6});
  b.fx.push({x:p.x,y:gy,z:p.y,ty:mv[1],t:0,d:.45,k:"cast"});p.fl=w.x<p.x}
function fbDodge(){const b=O3.fb;if(!b||b.dcd>0)return;b.dcd=.9;b.inv=.6;const p=O3.cp,w=b.w,dx=w.x-p.x,dy=w.y-p.y,L=Math.hypot(dx,dy)||1,sg=Math.random()<.5?1:-1;b.dv={x:-dy/L*sg*10,y:dx/L*sg*10,t:.3};for(let k=0;k<10;k++)o3Pt(p.x,o3G(p.x,p.y)+.4,p.y,"#fff",2)}
function fbHurt(b,dmg,x,y){const m=G.mons[b.u];m.hp=Math.max(0,m.hp-dmg);b.sh=.28;b.fl.push({x,y:o3G(x,y)+1.1,z:y,t:0,txt:"-"+dmg,c:"#ff6a6a"});if(m.hp<=0){const nx=G.team.find(u=>u!=b.u&&G.mons[u].hp>0);if(nx!=null){owMsg(`💫 <b>${nm(m)}</b> 倒下了！自動換上 <b>${nm(G.mons[nx])}</b>`);b.u=nx;O3.cu=nx;const mv=o3Mv({m:G.mons[nx],dm:o3Dm(G.mons[nx])});b.mv=mv;b.cd=mv.map(_=>0);b.mx=mv.map(x=>1.3+x[2]/75);b.pr=[];b.swc=1.5;b.inv=1;for(let k=0;k<26;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+.5,O3.cp.y,"#ff6a6a",3);return 0}b.end=1;owMsg(`💫 <b>${nm(m)}</b> 倒下了…已收回寶可夢`);O3.cu=null;fbEnd("faint");return 1}return 0}
// 野生方 AI
function fbPre(dt){const b=O3.fb;if(!b)return;const w=b.w;if(!OW.W.includes(w)){fbEnd("cap");return}OW.W=OW.W.filter(x=>x==w);OW.lock=1;w.t=900;
  if(O3.ball&&O3.ball.w==w){w.vx=w.vy=0;return}const p=O3.cp,dx=p.x-w.x,dy=p.y-w.y,d=Math.hypot(dx,dy)||1;w.fl=dx<0;const en=w.f.hp<mh(w.f)*.5?1.25:1;
  if(b.dash&&b.dash.s==2){w.vx=b.dash.ux*16;w.vy=b.dash.uy*16}
  else if(b.dash||b.tel&&b.tel.hold){w.vx=w.vy=0}
  else if(d>3.6){w.vx=dx/d*2.8*en;w.vy=dy/d*2.8*en}else{const sg=(Math.floor(b.t/2.5)%2)?1:-1;w.vx=-dy/d*1.8*sg*en;w.vy=dx/d*1.8*sg*en}
  if(Math.hypot(w.x-OW.px,w.y-OW.py)>22){fbEnd("flee");owMsg("離戰鬥太遠了，連結解除")}}
function fbStep(dt){const b=O3.fb;if(!b||b.end)return;const w=b.w,f=w.f,m=G.mons[b.u],p=O3.cp;b.t+=dt;b.cd=b.cd.map(x=>Math.max(0,x-dt));b.dcd=Math.max(0,b.dcd-dt);b.inv=Math.max(0,b.inv-dt);b.sh=Math.max(0,b.sh-dt);b.swc=Math.max(0,(b.swc||0)-dt);b.ep=b.ep||[];b.tl=b.tl||[];
  if(!OW.W.includes(w)){fbEnd("cap");return}
  const dxp=OW.px-w.x,dyp=OW.py-w.y,lp=Math.hypot(dxp,dyp)||1,ds=Math.hypot(p.x-w.x,p.y-w.y);
  if(b.dv){p.x+=b.dv.x*dt;p.y+=b.dv.y*dt;b.dv.t-=dt;if(b.dv.t<=0)b.dv=null}
  else if(p.stay){p.mv=0}
  else{const pf=Math.hypot(w.x-OW.px,w.y-OW.py)||1,ux=(w.x-OW.px)/pf,uy=(w.y-OW.py)/pf,k=Math.min(2.4,Math.max(0,pf-2.2));let tx=OW.px+ux*k+uy*1.1,ty2=OW.py+uy*k-ux*1.1;const ex=tx-p.x,ey=ty2-p.y,L=Math.hypot(ex,ey)||1;if(L>.9){p.x+=ex/L*Math.min(L,(L>5?11:7)*dt);p.y+=ey/L*Math.min(L,(L>5?11:7)*dt);p.mv=1;p.fl=ex<0}else p.mv=0}
  // 我方投射物
  for(const q of b.pr){if(q.k){if(fbQ(b,q,dt))return;continue}if(q.dl>0){q.dl-=dt;q.x=p.x;q.z=p.y;continue}q.t=(q.t||0)+dt;const tx=w.x,yy=o3G(w.x,w.y)+.8,tz=w.y,dx=tx-q.x,dy=yy-q.y,dz=tz-q.z,L=Math.hypot(dx,dy,dz)||1,v=q.sp*dt;q.h.push([q.x,q.y,q.z]);if(q.h.length>12)q.h.shift();
    if(L<=v+.5||q.t>3){q.dead=1;const dmg=Math.max(1,Math.round(owDmg({m,dm:o3Dm(m)},{m:f},q.mv)*q.kk)),e=eff(q.mv[1],ty(f.id));f.hp=Math.max(0,f.hp-dmg);
      b.fl.push({x:w.x,y:yy+.6+Math.random()*.4,z:w.y,t:0,txt:"-"+dmg+(e>=2?" ▲絕佳":e<1&&e>0?" ▼不佳":e==0?" ✕無效":""),c:e>=2?"#ff8a4a":e<1?"#8ac4ff":"#fff"});
      b.fx.push({x:w.x,y:yy,z:w.y,ty:q.ty,t:0,d:q.big?.95:.7,k:"hit",big:q.big});for(let k=0;k<(q.big?22:12);k++)o3Pt(w.x,yy,w.y,k%3?TC[q.ty]:"#fff",q.big?4:3);b.sh=Math.max(b.sh,q.big?.18:.08);w.vx=w.vy=0;if(f.hp<=0){b.end=1;fbWin(b);return}}
    else{q.x+=dx/L*v+(q.off?Math.cos(q.t*8)*q.off*dt*3:0);q.y+=dy/L*v;q.z+=dz/L*v;if(Math.random()<.7)o3Pt(q.x,q.y,q.z,TC[q.ty],2)}}
  b.pr=b.pr.filter(q=>!q.dead);
  // 野生攻擊（高頻率、多樣）
  const busy=O3.ball&&O3.ball.w==w;
  if(!busy){b.fcd-=dt*1.5*(f.hp<mh(f)*.5?1.3:1);if(!b.dash&&b.fcd<=0&&ds<13)fbFoeAtk(b,ds);}
  for(const T of b.tl){T.t+=dt;if(!T.fired&&T.t>=T.dur){T.fired=1;T.done=1;b.fx.push({x:T.x,y:o3G(T.x,T.y)+.2,z:T.y,ty:T.mv[1],t:0,d:.9,k:"hit",big:1,foe:1});for(let k=0;k<16;k++)o3Pt(T.x,o3G(T.x,T.y)+.3,T.y,TC[T.mv[1]],4);
    if(b.inv<=0&&Math.hypot(p.x-T.x,p.y-T.y)<T.r){const dmg=Math.max(1,Math.round(owDmg({m:f},{m,dm:o3Dm(m)},T.mv)*1.15));if(fbHurt(b,dmg,p.x,p.y))return}else if(Math.hypot(p.x-T.x,p.y-T.y)<T.r+1.6)b.fl.push({x:p.x,y:o3G(p.x,p.y)+1.1,z:p.y,t:0,txt:"回避！",c:"#9fe"})}}
  b.tl=b.tl.filter(T=>!T.done);b.tel=b.tl.length?b.tl[0]:null;
  // 敵方投射物
  for(const q of b.ep){q.x+=q.vx*dt;q.z+=q.vz*dt;q.y=o3G(q.x,q.z)+.9;q.life-=dt;q.h.push([q.x,q.y,q.z]);if(q.h.length>10)q.h.shift();if(Math.random()<.6)o3Pt(q.x,q.y,q.z,TC[q.ty],2);
    if(Math.hypot(q.x-p.x,q.z-p.y)<1.3&&b.inv<=0){q.life=0;b.fx.push({x:p.x,y:q.y,z:p.y,ty:q.ty,t:0,d:.7,k:"hit",foe:1});const dmg=Math.max(1,Math.round(owDmg({m:f},{m,dm:o3Dm(m)},q.mv)*.95));if(fbHurt(b,dmg,p.x,p.y))return}}
  b.ep=b.ep.filter(q=>q.life>0);
  // 衝撞
  const D=b.dash;if(D){D.t+=dt;if(D.s==1&&D.t>=.7){D.s=2;D.t=0}else if(D.s==2){if(!D.hit&&Math.hypot(p.x-w.x,p.y-w.y)<1.7&&b.inv<=0){D.hit=1;b.fx.push({x:p.x,y:o3G(p.x,p.y)+.8,z:p.y,ty:D.mv[1],t:0,d:.8,k:"hit",foe:1,big:1});const dmg=Math.max(1,Math.round(owDmg({m:f},{m,dm:o3Dm(m)},D.mv)*1.3));if(fbHurt(b,dmg,p.x,p.y))return}if(D.t>=.4){b.dash=null;b.fcd=.6+Math.random()*.7}}}
  for(const x of b.fx)x.t+=dt;b.fx=b.fx.filter(x=>x.t<x.d);
  for(const q of b.fl)q.t+=dt;b.fl=b.fl.filter(q=>q.t<1.1)}
function fbFoeAtk(b,ds){const w=b.w,f=w.f,p=O3.cp,fm=mvs(f).filter(x=>x[2]>0),mv=fm.length?fm[Math.floor(Math.random()*Math.min(4,fm.length))]:["撞擊",0,40],r=Math.random();b.fcd=.35+Math.random()*.5;
  if(r<.38){b.tl.push({x:p.x,y:p.y,t:0,dur:.6+mv[2]/340,mv,r:2.5})}
  else if(r<.62){const n=2+Math.floor(Math.random()*3),dx=p.x-w.x,dz=p.y-w.y,L=Math.hypot(dx,dz)||1;for(let k=0;k<n;k++){const a=(k-(n-1)/2)*.22,c=Math.cos(a),s=Math.sin(a),vx=(dx*c-dz*s)/L*10.5,vz=(dx*s+dz*c)/L*10.5;b.ep.push({x:w.x,y:o3G(w.x,w.y)+.9,z:w.y,vx,vz,ty:mv[1],mv,life:2.4,h:[],big:mv[2]>=80})}b.fx.push({x:w.x,y:o3G(w.x,w.y)+.9,z:w.y,ty:mv[1],t:0,d:.4,k:"cast"})}
  else if(r<.8&&ds<8){const dx=p.x-w.x,dz=p.y-w.y,L=Math.hypot(dx,dz)||1;b.dash={s:1,t:0,ux:dx/L,uy:dz/L,mv,hit:0,x0:w.x,y0:w.y}}
  else{for(let k=0;k<3;k++){const a=Math.random()*6.283,rr=k?2.2:0;b.tl.push({x:p.x+Math.cos(a)*rr,y:p.y+Math.sin(a)*rr,t:-k*.3,dur:.8,mv,r:1.6})}}
  o3Toast(`${N[f.id-1]} 使出 ${mv[0]}！`)}
// ---- 屬性特效繪製 ----
function fbStar(c,x,y,r,n,ir,rot){c.beginPath();for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr=i%2?r*ir:r;c[i?"lineTo":"moveTo"](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath()}
function fbArt(c,x,y,r,ty,t,ang,big){const col=TC[ty]||"#fff",g=c.createRadialGradient(x,y,0,x,y,r*2);g.addColorStop(0,"#fff");g.addColorStop(.35,col);g.addColorStop(1,"rgba(255,255,255,0)");c.save();c.translate(x,y);
  const glow=()=>{c.fillStyle=g;c.beginPath();c.arc(0,0,r*2,0,6.283);c.fill()};
  switch(ty){
  case 1:glow();for(let i=0;i<5;i++){const a=t*9+i*1.26,l=r*(1.5+Math.sin(t*14+i)*.4);c.fillStyle=i%2?"#ffd24a":"#ff6a1a";c.beginPath();c.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);c.quadraticCurveTo(Math.cos(a+.5)*l,Math.sin(a+.5)*l,Math.cos(a)*l*1.5,Math.sin(a)*l*1.5);c.quadraticCurveTo(Math.cos(a-.5)*l,Math.sin(a-.5)*l,Math.cos(a)*r*.5,Math.sin(a)*r*.5);c.fill()}break;
  case 2:glow();c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=1.5;c.beginPath();c.arc(0,0,r*(.9+Math.sin(t*12)*.1),0,6.283);c.stroke();for(let i=0;i<4;i++){const a=t*6+i*1.57;c.fillStyle="#bfe0ff";c.beginPath();c.arc(Math.cos(a)*r*1.5,Math.sin(a)*r*1.5,r*.22,0,6.283);c.fill()}break;
  case 3:glow();for(let i=0;i<4;i++){c.save();c.rotate(t*8+i*1.57);c.fillStyle=i%2?"#8fe060":"#4cae3c";c.beginPath();c.ellipse(r*1.2,0,r*.8,r*.3,.4,0,6.283);c.fill();c.restore()}break;
  case 4:glow();c.strokeStyle="#fffbb0";c.lineWidth=2;for(let k=0;k<3;k++){c.beginPath();let px=0,py=0;c.moveTo(0,0);const a=ang+k*2.1+t*20;for(let i=1;i<5;i++){px+=Math.cos(a)*r*.7+(Math.random()-.5)*r;py+=Math.sin(a)*r*.7+(Math.random()-.5)*r;c.lineTo(px,py)}c.stroke()}break;
  case 5:glow();c.fillStyle="#e8fbff";for(let i=0;i<6;i++){c.save();c.rotate(t*5+i*1.047);c.beginPath();c.moveTo(r*.4,0);c.lineTo(r*1.5,-r*.28);c.lineTo(r*2,0);c.lineTo(r*1.5,r*.28);c.closePath();c.fill();c.restore()}break;
  case 6:glow();c.strokeStyle="#ff5040";c.lineWidth=2.5;for(let i=0;i<3;i++){c.globalAlpha=1-i*.3;c.beginPath();c.arc(-i*r*.6,0,r*(1.2-i*.2),-1.2,1.2);c.stroke()}c.globalAlpha=1;c.fillStyle="#fff";fbStar(c,0,0,r*.9,6,.45,t*10);c.fill();break;
  case 7:glow();for(let i=0;i<5;i++){const a=t*4+i*1.26;c.fillStyle="rgba(200,100,230,.75)";c.beginPath();c.arc(Math.cos(a)*r*1.1,Math.sin(a*1.3)*r*1.1,r*(.35+i%2*.2),0,6.283);c.fill()}break;
  case 8:case 12:glow();for(let i=0;i<4;i++){c.save();c.rotate(t*7+i*1.57);c.fillStyle=ty==8?"#a0803c":"#8a8268";c.fillRect(r*.7,-r*.3,r*.7,r*.6);c.restore()}c.fillStyle=ty==8?"#c8a860":"#aaa090";c.beginPath();c.arc(0,0,r*.8,0,6.283);c.fill();break;
  case 9:glow();c.strokeStyle="#fff";c.lineWidth=2.2;for(let i=0;i<3;i++){c.beginPath();c.arc(-i*r*.5,0,r*(1.3+i*.3),-.9+i*.1,.9-i*.1);c.stroke()}break;
  case 10:glow();c.strokeStyle="#ff8ab8";c.lineWidth=1.8;for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,r*(.8+i*.5+Math.sin(t*10)*.15),r*(.35+i*.2),t*3+i,0,6.283);c.stroke()}break;
  case 11:glow();c.fillStyle="#d8ee50";for(let i=0;i<7;i++){const a=t*10+i*.9;c.beginPath();c.arc(Math.cos(a)*r*(.6+i*.18),Math.sin(a*1.4)*r*.9,r*.16,0,6.283);c.fill()}break;
  case 13:glow();c.fillStyle="rgba(40,10,70,.9)";c.beginPath();c.arc(0,0,r*.8,0,6.283);c.fill();c.fillStyle="#ff6aff";c.beginPath();c.arc(-r*.25,-r*.1,r*.14,0,6.283);c.arc(r*.25,-r*.1,r*.14,0,6.283);c.fill();for(let i=0;i<3;i++){c.strokeStyle="rgba(160,100,230,.6)";c.beginPath();c.arc(0,0,r*(1.1+i*.3),t*3+i,t*3+i+1.6);c.stroke()}break;
  case 14:glow();c.strokeStyle="#c8a8ff";c.lineWidth=2;c.beginPath();for(let i=0;i<30;i++){const a=i*.45+t*12,rr=r*(.4+i*.05);c[i?"lineTo":"moveTo"](Math.cos(a)*rr,Math.sin(a)*rr)}c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(0,0,r*.45,0,6.283);c.fill();break;
  case 15:c.fillStyle="rgba(20,8,34,.85)";c.beginPath();c.arc(0,0,r*1.1,0,6.283);c.fill();c.strokeStyle="#9a5ae0";c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(.5+i*.35),t*8+i,t*8+i+3.4);c.stroke()}break;
  case 16:glow();c.fillStyle="#e8ecf8";c.strokeStyle="#7a8098";c.lineWidth=1.2;c.rotate(t*14);fbStar(c,0,0,r*1.5,8,.45,0);c.fill();c.stroke();break;
  case 17:glow();c.fillStyle="#fff";for(let i=0;i<4;i++){const a=t*5+i*1.57;fbStar(c,Math.cos(a)*r*1.2,Math.sin(a)*r*1.2,r*.5,4,.35,a);c.fill()}c.fillStyle="#ffc8e8";fbStar(c,0,0,r*.9,4,.4,t*3);c.fill();break;
  default:glow();c.fillStyle="#fff";fbStar(c,0,0,r*1.1,5,.5,t*9);c.fill()}
  c.restore()}
function fbFxDraw(c,f,t){const o={},p=f.t/f.d,col=TC[f.ty]||"#fff",R=(f.big?2.6:1.8);o3P(f.x,f.y,f.z,o);if(o.z<0)return;const k=o.k,a=1-p,gy=o3G(f.x,f.z)+.05,og={};o3P(f.x,gy,f.z,og);
  if(f.k=="cast"){c.globalAlpha=a*.8;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,.6*k*(.5+p),0,6.283);c.fill();c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(o.x,o.y,.9*k*p+2,0,6.283);c.stroke();c.globalAlpha=1;return}
  // 地面衝擊波
  if(og.z>0){c.globalAlpha=a*.85;c.strokeStyle=col;c.lineWidth=3*a+1;c.beginPath();c.ellipse(og.x,og.y,R*p*k,R*p*k*.38,0,0,6.283);c.stroke();c.strokeStyle="#fff";c.lineWidth=1.2;c.beginPath();c.ellipse(og.x,og.y,R*p*k*.7,R*p*k*.26,0,0,6.283);c.stroke()}
  c.globalAlpha=a;const ty=f.ty,X=o.x,Y=og.z>0?og.y:o.y;
  const rad=(n,l0,l1,w)=>{c.lineWidth=w;for(let i=0;i<n;i++){const an=i/n*6.283+f.x;c.beginPath();c.moveTo(X+Math.cos(an)*l0*k*p*1.5,Y-.6*k+Math.sin(an)*l0*k*p*.7);c.lineTo(X+Math.cos(an)*l1*k*p*1.5,Y-.6*k+Math.sin(an)*l1*k*p*.7);c.stroke()}};
  switch(ty){
  case 1:for(let i=0;i<9;i++){const an=i/9*6.283,h=(1+owh(i,f.x|0,3)*1.6)*(f.big?1.4:1)*Math.sin(Math.min(1,p*1.6)*3.14),bx=X+Math.cos(an)*.8*k*p*1.4,by=Y+Math.sin(an)*.3*k;c.fillStyle=i%2?"#ffd24a":"#ff5a1a";c.beginPath();c.moveTo(bx-.2*k,by);c.quadraticCurveTo(bx,by-h*k*.5,bx,by-h*k);c.quadraticCurveTo(bx+.05*k,by-h*k*.4,bx+.2*k,by);c.fill()}break;
  case 2:for(let i=0;i<10;i++){const an=i/10*6.283,u=p*(1.4+owh(i,3,4)),bx=X+Math.cos(an)*u*k*1.2,by=Y-Math.sin(u*3.14)*1.6*k;c.fillStyle="#bfe4ff";c.beginPath();c.arc(bx,by,.12*k,0,6.283);c.fill()}c.fillStyle="rgba(120,180,255,.5)";c.beginPath();c.ellipse(X,Y-.3*k*Math.sin(p*3.14),.7*k,1.4*k*Math.sin(p*3.14),0,0,6.283);c.fill();break;
  case 3:for(let i=0;i<10;i++){const an=i/10*6.283+p*3,u=p*(1+owh(i,3,5))*1.6;c.save();c.translate(X+Math.cos(an)*u*k,Y-u*k*.8-.4*k);c.rotate(an*3);c.fillStyle=i%2?"#8fe060":"#4cae3c";c.beginPath();c.ellipse(0,0,.2*k,.09*k,0,0,6.283);c.fill();c.restore()}break;
  case 4:if(p<.5){c.strokeStyle="#fffbb0";c.lineWidth=3.2-p*4;c.beginPath();let x=X,y=Y-7*k;c.moveTo(x,y);const s=7*k/6;for(let i=1;i<=6;i++){x=X+(Math.random()-.5)*.9*k*(i<6);y=Y-7*k+i*s;c.lineTo(x,y)}c.stroke();c.fillStyle="rgba(255,255,200,"+(.5-p)+")";c.fillRect(0,0,O3W,O3W)}rad(8,.3,1.5,2);break;
  case 5:for(let i=0;i<8;i++){const an=i/8*6.283,bx=X+Math.cos(an)*.9*k*p*1.4,by=Y+Math.sin(an)*.3*k,h=(1+owh(i,2,2))*k*Math.min(1,p*3);c.fillStyle=i%2?"#e8fbff":"#9ee4f0";c.beginPath();c.moveTo(bx-.14*k,by);c.lineTo(bx,by-h);c.lineTo(bx+.14*k,by);c.fill()}break;
  case 6:c.strokeStyle="#ff6a50";rad(12,.5,2.4,3);c.fillStyle="#fff";fbStar(c,X,Y-.6*k,.9*k*(1-p*.4),8,.4,0);c.fill();break;
  case 7:for(let i=0;i<8;i++){const bx=X+(owh(i,1,6)-.5)*2*k,by=Y-p*(1+owh(i,2,6)*2)*k;c.fillStyle="rgba(200,90,230,.7)";c.beginPath();c.arc(bx,by,(.1+owh(i,3,6)*.2)*k,0,6.283);c.fill()}break;
  case 8:for(let i=0;i<7;i++){const an=i/7*6.283,bx=X+Math.cos(an)*1.1*k*p*1.3,by=Y+Math.sin(an)*.4*k,h=(.9+owh(i,5,5))*k*Math.min(1,p*3);c.fillStyle="#9a7a40";c.beginPath();c.moveTo(bx-.18*k,by);c.lineTo(bx,by-h);c.lineTo(bx+.18*k,by);c.fill()}c.fillStyle="rgba(190,160,100,.5)";c.beginPath();c.ellipse(X,Y-.2*k,1.3*k*p,.5*k*p,0,0,6.283);c.fill();break;
  case 9:c.strokeStyle="#fff";c.lineWidth=2.5;for(let i=0;i<3;i++){c.beginPath();c.arc(X,Y-.6*k,(.8+i*.5)*k*p*1.4,.5+i*2,2+i*2);c.stroke()}break;
  case 10:c.strokeStyle="#ff8ab8";for(let i=0;i<3;i++){c.lineWidth=2.4;c.beginPath();c.ellipse(X,Y-.7*k,(.5+i*.6)*k*p*1.6,(.5+i*.6)*k*p*1.6,0,0,6.283);c.stroke()}break;
  case 11:c.fillStyle="#d8ee50";for(let i=0;i<10;i++){const an=i*.7+p*8;c.beginPath();c.arc(X+Math.cos(an)*k*(.4+p*1.3),Y-.5*k+Math.sin(an*1.3)*.7*k,.09*k,0,6.283);c.fill()}break;
  case 12:for(let i=0;i<6;i++){const bx=X+(owh(i,1,7)-.5)*2.2*k,by=Y-(1-Math.min(1,p*2.5))*4*k;c.fillStyle="#8a8268";c.fillRect(bx-.2*k,by-.3*k,.4*k,.34*k)}c.fillStyle="rgba(170,160,130,.45)";c.beginPath();c.ellipse(X,Y-.2*k,1.2*k*p,.45*k*p,0,0,6.283);c.fill();break;
  case 13:for(let i=0;i<5;i++){const bx=X+(owh(i,1,8)-.5)*1.8*k,by=Y-p*(1.2+i*.4)*k;c.fillStyle="rgba(150,90,220,.7)";c.beginPath();c.ellipse(bx,by,.18*k,.3*k,0,0,6.283);c.fill();c.fillStyle="#fff";c.fillRect(bx-.07*k,by-.06*k,.04*k,.06*k);c.fillRect(bx+.03*k,by-.06*k,.04*k,.06*k)}break;
  case 14:c.fillStyle="rgba(200,170,255,"+.5*a+")";c.fillRect(X-.35*k,Y-8*k,.7*k,8*k);c.strokeStyle="#7038f8";c.lineWidth=3;c.beginPath();c.ellipse(X,Y,2*k*p*1.6,.8*k*p*1.6,0,0,6.283);c.stroke();break;
  case 15:c.fillStyle="rgba(24,8,40,"+.8*(p<.4?p/.4:a)+")";c.beginPath();c.arc(X,Y-.6*k,(p<.4?1.6-p*2:p*2)*k,0,6.283);c.fill();c.strokeStyle="#a060f0";c.lineWidth=2;c.beginPath();c.arc(X,Y-.6*k,(p<.4?1.8-p*2:p*2.2)*k,0,6.283);c.stroke();break;
  case 16:c.strokeStyle="#f4f6ff";c.lineWidth=4*a+1;for(let i=0;i<2;i++){c.beginPath();c.moveTo(X-1.4*k*(i?-1:1),Y-1.8*k);c.lineTo(X+1.4*k*(i?-1:1)*Math.min(1,p*3)-1.4*k*(i?-1:1)*(1-Math.min(1,p*3)),Y-1.8*k+3*k*Math.min(1,p*3));c.stroke()}break;
  case 17:c.fillStyle="#fff";for(let i=0;i<8;i++){const an=i/8*6.283+p*2,u=p*1.6+.3;fbStar(c,X+Math.cos(an)*u*k,Y-.7*k+Math.sin(an)*u*k*.6,.2*k,4,.35,an);c.fill()}c.fillStyle="#ffb0d8";fbStar(c,X,Y-.7*k,.5*k*(1-p),4,.35,p*3);c.fill();break;
  default:c.strokeStyle="#fff";rad(10,.4,2,2.6)}
  c.globalAlpha=1}
function fbDraw(c,t){const b=O3.fb;if(!b)return;const o={};
  for(const T of b.tl){if(T.t<0)continue;const gy=o3G(T.x,T.y)+.05,k=Math.min(1,T.t/T.dur),n=28,col=TC[T.mv[1]]||"#f55";c.strokeStyle="rgba(255,"+Math.round(90+120*(1-k))+",70,"+(.55+.4*Math.sin(t*20))+")";c.lineWidth=2;c.fillStyle="rgba(255,60,40,"+(.12+.22*k)+")";c.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283;o3P(T.x+Math.cos(a)*T.r,gy,T.y+Math.sin(a)*T.r,o);if(o.z<0)continue;if(i==0)c.moveTo(o.x,o.y);else c.lineTo(o.x,o.y)}c.fill();c.stroke();
    c.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283,r=T.r*k;o3P(T.x+Math.cos(a)*r,gy,T.y+Math.sin(a)*r,o);if(o.z<0)continue;if(i==0)c.moveTo(o.x,o.y);else c.lineTo(o.x,o.y)}c.stroke();
    o3P(T.x,gy+(1-k)*5,T.y,o);if(o.z>0)fbArt(c,o.x,o.y,.4*o.k,T.mv[1],t,0,1)}
  const D=b.dash;if(D&&D.s==1){const w=b.w;for(let i=0;i<=10;i++){const u=i/10*7;o3P(w.x+D.ux*u,o3G(w.x,w.y)+.06,w.y+D.uy*u,o);if(o.z<0)continue;c.fillStyle="rgba(255,70,50,"+(.25+.3*Math.sin(t*20+i))+")";c.beginPath();c.arc(o.x,o.y,.45*o.k,0,6.283);c.fill()}}
  const drawP=(q,foe)=>{const col=TC[q.ty]||"#fff";for(let i=0;i<q.h.length;i++){o3P(q.h[i][0],q.h[i][1],q.h[i][2],o);if(o.z<0)continue;c.globalAlpha=i/q.h.length*.55;c.fillStyle=col;c.beginPath();c.arc(o.x,o.y,Math.max(1,(q.big?.32:.2)*o.k*i/q.h.length),0,6.283);c.fill()}c.globalAlpha=1;o3P(q.x,q.y,q.z,o);if(o.z<0)return;fbArt(c,o.x,o.y,(q.big?.5:.34)*o.k,q.ty,t+(q.ang||0),q.ang||0,q.big)};
  for(const q of b.pr){if(q.k)fbQDraw(c,q,t);else if(!(q.dl>0))drawP(q)}for(const q of b.ep||[])drawP(q,1);
  for(const f of b.fx)fbFxDraw(c,f,t);
  for(const q of b.fl){o3P(q.x,q.y+q.t*.9,q.z,o);if(o.z<0)continue;c.globalAlpha=Math.min(1,(1.1-q.t)*2);c.font="bold 13px sans-serif";c.textAlign="center";c.lineWidth=3;c.strokeStyle="#000";c.strokeText(q.txt,o.x,o.y);c.fillStyle=q.c;c.fillText(q.txt,o.x,o.y);c.globalAlpha=1}}
// 隊伍列（換人）＋拖曳置放預覽
{const _h=o3Hud;o3Hud=function(c,t){_h(c,t);try{
  if(O3.out||O3.fb){c.font="8px sans-serif";c.textAlign="center";for(let i=0;i<Math.min(6,G.team.length);i++){const u=G.team[i],m=G.mons[u],bx=6+i*22,by=120,cur=O3.cp&&o3CM()&&o3CM().u==u,al=m.hp>0;c.fillStyle=cur?"rgba(255,210,80,.9)":"rgba(10,16,34,.75)";c.fillRect(bx,by,20,26);c.strokeStyle=cur?"#fff":"rgba(255,255,255,.4)";c.lineWidth=1;c.strokeRect(bx,by,20,26);const im=owIm(m.id,m.s?1:0,m.fm);c.globalAlpha=al?1:.35;if(im.complete&&im.naturalWidth){c.imageSmoothingEnabled=true;c.drawImage(im,bx+1,by+1,18,18)}c.globalAlpha=1;c.fillStyle="#222";c.fillRect(bx+2,by+21,16,3);const r=Math.max(0,m.hp/mh(m));c.fillStyle=r>.5?"#5c5":r>.2?"#ec4":"#e44";c.fillRect(bx+2,by+21,16*r,3)}}
  const P=O3.pl;if(P&&P.mv&&P.g){const g=P.g,o={},n=24;c.strokeStyle="#ffe27a";c.lineWidth=2;c.fillStyle="rgba(255,226,122,.2)";c.beginPath();for(let i=0;i<=n;i++){const a=i/n*6.283;o3P(g.x+Math.cos(a)*1.1,o3G(g.x,g.y)+.05,g.y+Math.sin(a)*1.1,o);if(o.z<0)continue;if(i==0)c.moveTo(o.x,o.y);else c.lineTo(o.x,o.y)}c.fill();c.stroke();o3P(g.x,o3G(g.x,g.y)+.2,g.y,o);if(o.z>0){c.font="bold 10px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.fillText("放開以置放",o.x,o.y-14)}}
  const S2=O3BT.find(b=>b.k=="out");if(!O3.out&&!O3.fb&&!O3.pl){c.font="8px sans-serif";c.textAlign="center";c.fillStyle="rgba(255,255,255,.7)";c.fillText("點＝派出／拖曳＝放置",S2.x,S2.y+S2.r+10)}}catch(e){console.error("hud2",e)}}}
// 戰鬥鏡頭震動
{const _c=o3Cam;o3Cam=function(){_c();const b=O3.fb;if(b&&b.sh>0){const s=b.sh*1.1;O3.cam.x+=(Math.random()-.5)*s;O3.cam.y+=(Math.random()-.5)*s*.6;O3.cam.z+=(Math.random()-.5)*s}}}
// ---- 野外裝飾物（依生態區）----
function o3Decor(c,a,t,night,fog){const tx=a&1023,ty=a>>10,h1=owh(tx,ty,41),x=tx+.5+(owh(tx,ty,42)-.5)*.7,z=ty+.5+(owh(tx,ty,43)-.5)*.7,gy=o3G(x,z),o={};o3P(x,gy,z,o);if(o.z<0)return;const k=o.k,dd=o3Fd(o.z),L=a2=>o3Rgb(o3Mix(a2,fog,dd*dd),1-night*.45),b=o3BioId(tx,ty),sz=.8+owh(tx,ty,44)*.6;c.globalAlpha=1-dd*.7;o3Shadow(c,x,z,.4*sz,.22);
  const blob=(dx,dy,r,col)=>{c.fillStyle=L(col);c.beginPath();c.ellipse(o.x+dx*k,o.y-dy*k,r*k,r*k*.8,0,0,6.283);c.fill()};
  if(b==2){blob(0,.2,.34*sz,[190,160,106]);blob(-.12,.3,.2*sz,[210,180,124]);c.fillStyle=L([120,98,66]);c.fillRect(o.x-.04*k,o.y-.55*k,.08*k,.35*k)}
  else if(b==3){for(let i=0;i<3;i++){c.fillStyle=L(i%2?[200,236,250]:[150,210,238]);c.beginPath();c.moveTo(o.x+(i-1)*.18*k-.08*k,o.y);c.lineTo(o.x+(i-1)*.18*k,o.y-(.5+i%2*.4)*sz*k);c.lineTo(o.x+(i-1)*.18*k+.08*k,o.y);c.fill()}}
  else if(b==4){blob(0,.2,.38*sz,[54,46,48]);blob(.05,.34,.22*sz,[70,58,56]);if(Math.sin(t*3+tx)>0){c.fillStyle="rgba(255,120,40,.8)";c.beginPath();c.arc(o.x+.1*k,o.y-.3*k,.07*k,0,6.283);c.fill()}}
  else if(b==5){c.fillStyle=L([70,50,32]);c.fillRect(o.x-.5*k*sz,o.y-.14*k,1*k*sz,.16*k);for(let i=0;i<3;i++){c.fillStyle=L([180,80,90]);c.beginPath();c.arc(o.x+(i-1)*.18*k,o.y-.2*k,.1*k,Math.PI,0);c.fill()}}
  else if(b==6){for(let i=0;i<4;i++){const cc=[[255,140,190],[255,236,120],[210,170,255],[255,255,255]][i];c.fillStyle=L(cc);c.beginPath();c.arc(o.x+(i-1.5)*.16*k,o.y-.14*k,.08*k,0,6.283);c.fill();c.strokeStyle=L([60,140,60]);c.lineWidth=1;c.beginPath();c.moveTo(o.x+(i-1.5)*.16*k,o.y);c.lineTo(o.x+(i-1.5)*.16*k,o.y-.1*k);c.stroke()}}
  else if(b==7){for(let i=0;i<3;i++){c.fillStyle="rgba("+(i%2?"130,210,255":"180,160,255")+","+(.7+.2*Math.sin(t*3+i))+")";c.beginPath();c.moveTo(o.x+(i-1)*.2*k-.1*k,o.y);c.lineTo(o.x+(i-1)*.2*k,o.y-(.7+i%2*.5)*sz*k);c.lineTo(o.x+(i-1)*.2*k+.1*k,o.y);c.fill()}}
  else if(b==1){blob(0,.22,.3*sz,[150,84,40]);blob(-.1,.3,.18*sz,[200,120,50]);blob(.14,.14,.14,[222,150,60])}
  else{blob(0,.2,.36*sz,[118,116,110]);blob(-.12,.3,.2*sz,[140,138,130]);c.fillStyle="rgba(70,130,60,.7)";c.beginPath();c.ellipse(o.x+.1*k,o.y-.34*k,.18*k,.06*k,0,0,6.283);c.fill()}
  c.globalAlpha=1}
{const _s=fbStart;fbStart=function(w){_s(w);if(O3.fb){const b=O3.fb;b.fx=[];b.ep=[];b.tl=[];b.swc=0;O3.cu=b.u}}}
{const _s=fbStart;fbStart=function(w){_s(w);if(O3.fb)O3.cp.stay=0}}
function o3Mv(p){const v=owMv(p).filter(x=>x[2]>0);return v.length?v:[["撞擊",0,40]]}
