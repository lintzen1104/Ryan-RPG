// ===== 競技場動作化：閃避判定(DODGED/PERFECT)、格擋反擊(PARRY)、技能冷卻圈、大招字卡 =====
{const st=document.createElement("style");st.textContent=`.a3bt #a3g{background:radial-gradient(circle at 40% 35%,#ffe9a0,#c88a1a);color:#3a2200;font-weight:900}`;document.head.appendChild(st)}
function a3Pop(r,t,c,big){r.pops=r.pops||[];r.pops.push({t,c,l:0,big:!!big})}
function a3Parry(){const r=A3&&A3.run;if(!r||r.pause||r.over)return;const p=r.p;if((p.pcd||0)>0)return;p.parry=.22;p.pcd=1.1;a3Part(p.x,p.y+1,p.z,8,"#ffe27a",3,.3,0)}
{const _h=a3Hurt;a3Hurt=function(d,t,from){const r=A3.run,p=r&&r.p;if(!r||r.over)return _h.apply(this,arguments);
  if(p.parry>0&&!(r.ultT>0)){p.parry=0;p.pcd=.25;p.inv=.35;r.hs=Math.max(r.hs||0,.16);r.shake=Math.max(r.shake||0,.3);r.flash=.25;
    const e=(from&&from.hp!=null&&!from.dead)?from:a3Near(p.x,p.z,9);if(e){const dm=Math.max(d*3,e.mx*(e.boss?.04:.25));a3Hit(e,dm,r.types[0],{cb:1});if(!e.boss)e.stun=Math.max(e.stun||0,1.2);a3Impact(e.x,e.y+1,e.z,r.types[0],2.2,1)}
    r.ult=Math.min(100,(r.ult||0)+8);a3Pop(r,"PARRY!","#ffd84a",1);a3Part(p.x,p.y+1.2,p.z,24,"#ffe27a",7,.5,0);return}
  if(p.dash>0&&!(p.inv>0)&&!p.dgd){p.dgd=1;const perfect=p.dash>.13;a3Pop(r,perfect?"PERFECT DODGE":"DODGED",perfect?"#8affff":"#cfe",perfect);if(perfect){r.hs=Math.max(r.hs||0,.22);r.pcr=(r.pcr||0)+3;r.ult=Math.min(100,(r.ult||0)+4)}}
  return _h.apply(this,arguments)}}
// 完美閃避後的 3 次攻擊必定暴擊
{const _x=a3Hit;a3Hit=function(e,d,t,o){const r=A3.run;if(r&&r.pcr>0&&!(o&&o.cb)){o=Object.assign({},o||{},{cb:1});r.pcr--}return _x.call(this,e,d,t,o)}}
{const _p=a3Player;a3Player=function(dt){const r=A3.run,p=r.p;if(p.parry>0)p.parry-=dt;if(p.pcd>0)p.pcd-=dt;if(!(p.dash>0))p.dgd=0;if(A3.k&&A3.k.f&&!A3.fh){A3.fh=1;a3Parry()}if(A3.k&&!A3.k.f)A3.fh=0;
  for(const q of r.pops||[])q.l+=dt;if(r.pops)r.pops=r.pops.filter(q=>q.l<1.1);if(r.uc)r.uc.l+=dt;return _p.call(this,dt)}}
addEventListener("keydown",e=>{if(S=="a3"&&A3&&A3.k&&e.key.toLowerCase()=="f")A3.k.f=1});addEventListener("keyup",e=>{if(A3&&A3.k&&e.key.toLowerCase()=="f")A3.k.f=0});
{const _b=a3Build;a3Build=function(){const had=A3.root;_b.apply(this,arguments);if(had||!A3.root)return;const bt=A3.root.querySelector(".a3bt");if(!bt)return;const g=document.createElement("button");g.id="a3g";g.textContent="擋";bt.insertBefore(g,bt.firstChild);g.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();a3Parry()})}}
// 大招字卡
{const _u=a3Ult;a3Ult=function(){const r=A3.run;const ok=r&&!r.pause&&!r.over&&r.ult>=100;_u.apply(this,arguments);if(ok){const s=(r.SL||[]).slice().sort((a,b)=>b.pw-a.pw)[0];r.uc={n:(s&&s.n)||"終極爆發",ty:(s&&s.ty)||r.types[0],l:0}}}}
{const _H=a3HUD;a3HUD=function(c,r,W,Hh,u,Z){_H.apply(this,arguments);try{const p=r.p;c.save();
  // 技能冷卻圈（威力最高兩招＋閃避＋格擋）
  const SL=(r.SL||[]).slice().sort((a,b)=>b.pw-a.pw).slice(0,2),items=SL.map(s=>({n:s.n,k:Math.max(0,s.cd)/Math.max(.01,a3Cool(s)),col:TC[s.ty]})).concat([{n:"閃避",k:Math.max(0,p.dcd||0)/(p.dcdM||1),col:"#cfe"},{n:"格擋",k:Math.max(0,p.pcd||0)/1.1,col:"#ffd84a"}]);
  const R=15*u,gap=44*u,x0=W/2-gap*(items.length-1)/2,y=Hh-82*u;
  items.forEach((it,i)=>{const x=x0+i*gap;c.fillStyle="rgba(10,14,30,.8)";c.beginPath();c.arc(x,y,R,0,6.283);c.fill();c.strokeStyle=it.k>0?"#556":it.col;c.lineWidth=2.5*u;c.stroke();
    if(it.k>0){c.fillStyle="rgba(0,0,0,.55)";c.beginPath();c.moveTo(x,y);c.arc(x,y,R,-1.5708,-1.5708+6.283*Math.min(1,it.k));c.closePath();c.fill()}
    c.fillStyle=it.k>0?"#99a":"#fff";c.font="bold "+8*u+"px sans-serif";c.textAlign="center";c.fillText(it.n.slice(0,4),x,y+R+10*u);c.font="bold "+11*u+"px sans-serif";c.fillText(it.k>0?"…":"✓",x,y+3*u)});
  if(p.parry>0){c.strokeStyle="rgba(255,216,74,.9)";c.lineWidth=4*u;c.beginPath();c.arc(W/2,Hh*.55,40*u,0,6.283);c.stroke()}
  if(r.pcr>0){c.fillStyle="#8affff";c.font="bold "+10*u+"px sans-serif";c.textAlign="center";c.fillText("必定暴擊 ×"+r.pcr,W/2,Hh-112*u)}
  // 浮字
  (r.pops||[]).forEach((q,i)=>{const a=q.l<.15?q.l/.15:Math.max(0,1-(q.l-.6)/.5),sc=q.l<.12?2-q.l/.12:1;c.globalAlpha=a;c.font="900 "+(q.big?26:18)*u*sc+"px sans-serif";c.textAlign="center";c.lineWidth=5*u;c.strokeStyle="#000";const yy=Hh*.5-q.l*18*u-i*24*u;c.strokeText(q.t,W/2,yy);c.fillStyle=q.c;c.fillText(q.t,W/2,yy)});c.globalAlpha=1;
  // 大招字卡
  const uc=r.uc;if(uc&&uc.l<1.6){const k=uc.l,a=k<.15?k/.15:k>1.2?Math.max(0,1-(k-1.2)/.4):1,sl=k<.15?(1-k/.15)*W:0;c.globalAlpha=a;const bh=46*u,by=Hh*.2;c.fillStyle="rgba(0,0,0,.72)";c.fillRect(0,by-bh/2,W,bh);c.fillStyle=TC[uc.ty];c.fillRect(0,by-bh/2,W,3*u);c.fillRect(0,by+bh/2-3*u,W,3*u);
    c.font="900 "+28*u+"px serif";c.textAlign="center";c.lineWidth=6*u;c.strokeStyle="#000";c.strokeText(uc.n,W/2+sl,by+10*u);const g=c.createLinearGradient(0,by-14*u,0,by+12*u);g.addColorStop(0,"#fff");g.addColorStop(1,TC[uc.ty]);c.fillStyle=g;c.fillText(uc.n,W/2+sl,by+10*u);c.globalAlpha=1}
  c.restore()}catch(e){}}}
