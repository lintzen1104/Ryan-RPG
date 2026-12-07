// ===== v127：3D 競技場「雙人共鬥」=====
// 第二位英雄（P2）：預設由 AI 操控（跟隨、閃躲、自動攻擊）；電腦版可用 I J K L 手動操控、O 閃避、U 跳躍。
// 難度：魔物 HP×2、出怪量×2、傷害×1.3；區域守護者／傳說 HP×3、傷害×1.5。
{
const CO_HP=2,CO_BOSS=3;
const hero=(r,h,fn)=>{const o=[r.p,r.types,r.SL,r.a];r.p=h;r.types=h===r.p2?r.pt:r.t1;if(h===r.p2){r.SL=r.SL2;r.a=r.pa}try{return fn()}finally{r.p=o[0];r.types=o[1];r.SL=o[2];r.a=o[3]}};
const mkP=(m,x,z)=>({x,z,y:0,vy:0,vx:0,vz:0,jmp:0,inv:1,dash:0,dcd:0,dcdM:1.6,sh:0,hurt:0,face:1,mx:1,hp:1,dx:0,dz:1,fx:0,fz:1,ai:0});
// ---- 開局 ----
const _st=a3Start;a3Start=function(mode,m){_st.apply(this,arguments);const r=A3&&A3.run;if(!r||!A3.co)return;
  try{const tm=(G.team||[]).map(u=>G.mons[u]).filter(x=>x&&x.u!==m.u&&x!==m),m2=tm.length?tm[Math.floor(Math.random()*tm.length)]:a3Roll();
    r.co=1;r.t1=r.types;r.pid=m2.id;r.ps=m2.s;r.pa=owSt(m2);r.pt=ty(m2.id);r.pn=N[m2.id-1];
    const q=mkP(m2,r.p.x+2.5,r.p.z);q.mx=Math.round((mh(m2)*1.3+90)*r.hpB);q.hp=q.mx;q.y=a3H(q.x,q.z);r.p2=q;
    r.SL2=[];const mv=mvs(m2).filter(x=>x[2]>0).slice(0,2);if(!mv.length)mv.push([MV[r.pt[0]][0][0],r.pt[0],MV[r.pt[0]][0][1]]);
    mv.forEach(f=>r.SL2.push(a3Slot(f[0],f[1],f[2],Math.max(0,MV[f[1]].findIndex(z=>z[0]==f[0])))));
    a3Ban("👥 雙人共鬥！夥伴："+r.pn+"（魔物×2、守護者×3）",3.4)}catch(e){console.error(e);r.co=0;r.p2=null}};
// ---- 難度 ----
const _mk=a3Mk;a3Mk=function(r,id,role,x,z,o){const e=_mk(r,id,role,x,z,o);if(r&&r.co){const k=role=="B"?CO_BOSS:CO_HP;e.hp*=k;e.mx*=k}return e};
const _hu=a3Hurt;a3Hurt=function(d,t,from){const r=A3&&A3.run;if(r&&r.p2){if(r.p.down)return;d*=(r.boss&&!r.boss.dead&&r.phase!="zone")?1.5:1.3}return _hu.call(this,d,t,from)};
const _ed=a3Step;a3Step=function(dt){const r=A3&&A3.run;_ed(dt);if(r&&r.co&&!r.over&&!r.pause&&(r.phase=="zone"||r.phase=="boss"||r.phase=="rift")){r.cx2=(r.cx2||0)+dt*(.8+r.zt/22+r.zi*.25+r.loop*.5)*(r.phase=="zone"?1.1:.4)*1.35;while(r.cx2>=1){r.cx2--;if(r.E.length<Math.min(130,24+Math.floor(r.zt/3)+r.zi*10))a3SpawnOne(r)}}};
// ---- 玩家 ----
const _pl=a3Player;a3Player=function(dt){const r=A3&&A3.run;if(r&&r.p2){if(r.p.down){const p=r.p;p.vx=p.vz=0;if(p.hurt>0)p.hurt-=dt;if(p.inv>0)p.inv-=dt;if(r.ultT>0)r.ultT-=dt;coDown(r,p,dt)}else _pl(dt);coP2(r,dt)}else _pl(dt)};
function coDown(r,h,dt){h.dt=(h.dt||0)+dt;const o=h===r.p?r.p2:r.p;if(!o.down&&Math.hypot(o.x-h.x,o.z-h.z)<3)h.dt+=dt*2;
  if(h.dt>=18){h.down=0;h.dt=0;h.hp=Math.round(h.mx*.5);h.inv=2;a3Tx(h.x,h.y+2.4,h.z,"復活！","#6f6");a3Part(h.x,h.y+1,h.z,14,"#6f6",5,.6,0)}}
const A2={};document.addEventListener("keydown",e=>{A2[e.key.toLowerCase()]=1});document.addEventListener("keyup",e=>{A2[e.key.toLowerCase()]=0});
function coP2(r,dt){const q=r.p2,p=r.p;if(q.down){q.vx=q.vz=0;coDown(r,q,dt);return}
  if(q.inv>0)q.inv-=dt;if(q.hurt>0)q.hurt-=dt;if(q.dcd>0)q.dcd-=dt;if(q.dash>0)q.dash-=dt;if(r.regen>0)q.hp=Math.min(q.mx,q.hp+q.mx*r.regen*dt);q.hp=Math.min(q.mx,q.hp+q.mx*.004*dt);
  let ix=0,iz=0,human=A2.i||A2.j||A2.k||A2.l;
  if(human){const ax=(A2.l?1:0)-(A2.j?1:0),ay=(A2.i?1:0)-(A2.k?1:0),sy=Math.sin(r.cyaw),cy=Math.cos(r.cyaw);ix=ax*cy-ay*sy;iz=-ax*sy-ay*cy;if(A2.o&&q.dcd<=0){q.dash=.22;q.dcd=q.dcdM;const l=Math.hypot(ix,iz)||1;q.dx=ix/l;q.dz=iz/l}if(A2.u&&q.y<=a3H(q.x,q.z)+.08){q.vy=9.2;A2.u=0}}
  else{let near=null,bd=64;for(const e of r.E){if(e.dead)continue;const d=(e.x-q.x)**2+(e.z-q.z)**2;if(d<bd){bd=d;near=e}}
    const dp=Math.hypot(p.x-q.x,p.z-q.z);
    if(near&&bd<30){const d=Math.sqrt(bd)||1;ix=(q.x-near.x)/d;iz=(q.z-near.z)/d;const s=(q.fz||0);ix+=-iz*.5*(q.sg||1);iz+=ix*.5*(q.sg||1);if(d<2.4&&q.dcd<=0){q.dash=.22;q.dcd=q.dcdM;q.dx=ix;q.dz=iz}}
    else if(dp>6.5){ix=(p.x-q.x)/dp;iz=(p.z-q.z)/dp}else if(dp<2.5){ix=(q.x-p.x)/(dp||1);iz=(q.z-p.z)/(dp||1)}
    if(dp>22){q.x=p.x+2;q.z=p.z+2;q.y=a3H(q.x,q.z)}
    if(Math.random()<dt*.15)q.sg=-(q.sg||1)}
  const l=Math.hypot(ix,iz);if(l>1){ix/=l;iz/=l}
  let spd=6.8*r.spdB,tx=ix*spd,tz=iz*spd;if(q.dash>0){tx=q.dx*20;tz=q.dz*20}
  const f=Math.min(1,dt*12);q.vx+=(tx-q.vx)*f;q.vz+=(tz-q.vz)*f;if(Math.abs(ix)+Math.abs(iz)>.1){q.face=ix>0?1:-1;q.fx=ix;q.fz=iz}
  const mv=(nx,nz)=>{nx=Math.max(2,Math.min(A3N*2-2,nx));nz=Math.max(2,Math.min(A3N*2-2,nz));if(a3H(nx,nz)>q.y+.62)return false;for(const d of r.deco){const rr=A3DR[d.k]*d.s;if(rr>0&&Math.abs(d.x-nx)<rr&&Math.abs(d.z-nz)<rr&&Math.hypot(d.x-nx,d.z-nz)<rr&&q.y<d.y+(d.k==3?1.5:2.2))return false}q.x=nx;q.z=nz;return true};
  if(!mv(q.x+q.vx*dt,q.z+q.vz*dt)){if(!mv(q.x+q.vx*dt,q.z))q.vx=0;if(!mv(q.x,q.z+q.vz*dt))q.vz=0}
  const gh=a3H(q.x,q.z);q.vy-=24*dt;q.y+=q.vy*dt;if(q.y<=gh){q.y=gh;q.vy=0}
  if(a3T(q.x,q.z)==1&&a3Zone(r).lava&&q.y<gh+.3&&!r.pt.includes(1)){a3Hurt(q.mx*.025*dt*4,1)}}
// ---- 攻擊（P1 倒下時不攻擊；P2 用自己的招式與屬性）----
const _sl=a3Slots;a3Slots=function(dt){const r=A3&&A3.run;if(!r||!r.p2)return _sl(dt);
  if(!r.p.down)_sl(dt);
  if(!r.p2.down){for(const s of r.SL2){s.lv=1+Math.floor(r.lv/4);s.dm=1+r.lv*.03}hero(r,r.p2,()=>_sl(dt))}};
// ---- 敵人：各追最近的英雄 ----
const _en=a3Enemies;a3Enemies=function(dt){const r=A3&&A3.run;if(!r||!r.p2||(r.p.down&&r.p2.down))return _en(dt);
  if(r.p.down||r.p2.down){const T=r.p.down?r.p2:r.p;return hero(r,T,()=>_en(dt))}
  const A=r.p,B=r.p2,gA=[],gB=[];for(const e of r.E){const dA=(e.x-A.x)**2+(e.z-A.z)**2,dB=(e.x-B.x)**2+(e.z-B.z)**2;(e.role=="B"?(e.tg||(e.tg=dA<=dB?"a":"b"))=="a":dA<=dB)?gA.push(e):gB.push(e)}
  r.E=gA;hero(r,A,()=>_en(dt));const oa=r.E;r.E=gB;hero(r,B,()=>_en(dt));r.E=oa.concat(r.E);r.sh=r.E.filter(e=>e.role=="z"&&!e.dead)};
// ---- 彈幕／落雷也打得到 P2 ----
const hurt2=(d,t)=>{const r=A3.run,q=r.p2;if(!q||q.down||q.inv>0||q.dash>0)return;hero(r,q,()=>{const o=r.p;_hu.call(null,d*((r.boss&&!r.boss.dead&&r.phase!="zone")?1.5:1.3),t)})};
const _pr=a3Proj;a3Proj=function(dt){const r=A3&&A3.run;if(!r||!r.p2)return _pr(dt);const q=r.p2;
  if(!q.down)for(const g of r.TG)if(g.side=="e"&&g.t+dt>=g.tm&&Math.hypot(q.x-g.x,q.z-g.z)<g.r&&q.y-a3H(g.x,g.z)<1.0)hurt2(g.d,g.ty);
  _pr(dt);
  if(!q.down)for(const b of r.EP){if(b.dead)continue;if(Math.abs(b.x-q.x)<1.1&&Math.abs(b.z-q.z)<1.1&&Math.hypot(b.x-q.x,b.z-q.z)<b.r+.6&&q.y<b.y+.55&&q.y+1.9>b.y-.3){hurt2(b.d,b.ty);a3Impact(b.x,b.y,b.z,b.ty,.7,0);b.dead=1}}
  r.EP=r.EP.filter(b=>!b.dead)};
const _gm=a3Gems;a3Gems=function(dt){const r=A3&&A3.run;if(r&&r.p2&&r.p.down){hero(r,r.p2,()=>_gm(dt));return}_gm(dt);if(r&&r.p2&&!r.p2.down)hero(r,r.p2,()=>_gm(dt))};
// ---- 倒下／結束 ----
const _ae=a3End;a3End=function(res){const r=A3&&A3.run;
  if(r&&r.p2&&res=="dead"&&!r.over){const h=r.p.hp<=0&&!r.p.down?r.p:(r.p2.hp<=0&&!r.p2.down?r.p2:null);
    if(h){h.down=1;h.dt=0;h.hp=0;a3Tx(h.x,h.y+2.4,h.z,"倒下了！","#f66");a3Ban((h===r.p?"你":"夥伴")+"倒下了！"+(h===r.p?"夥伴":"另一位")+"靠近可加速救援（18 秒後自動復活）",2.4);if(!(r.p.down&&r.p2.down))return}}
  return _ae.apply(this,arguments)};
{const _e2=a3End;a3End=function(res){const r=A3&&A3.run,was=r&&r.over;_e2.apply(this,arguments);if(res=="win"&&!was&&r&&r.co){try{addFrag(.1);r.sum+="<br>👥 雙人共鬥額外獎勵：祈願碎片 +0.1"}catch(e){}}}}
// ---- 繪製 ----
a3Render=(f=>function(){const r=A3&&A3.run;if(r&&r.p2)r.cxp=1;return f.apply(this,arguments)})(a3Render);
window.coDraw=function(c,r,u,q){const p=r.p2;if(!p)return;a3Shadow(c,p.x,p.z,1.0,.4);const al=p.down?.35:(p.inv>0&&Math.floor(r.t*20)%2?.45:1);
  a3Sprite(c,r.pid,r.ps,p.x,p.y,p.z,2.5,p.face<0,al,"#fa4",p.hurt>0);
  a3P(p.x,p.y+3.1,p.z,q);if(q.z<0)return;const w=46*u,x=q.x-w/2,y=q.y-4*u;c.fillStyle="rgba(0,0,0,.6)";c.fillRect(x,y,w,5*u);c.fillStyle=p.down?"#888":"#ffb347";c.fillRect(x,y,w*Math.max(0,p.hp/p.mx),5*u);
  c.font="bold "+(10*u)+"px sans-serif";c.textAlign="center";c.fillStyle="#ffd9a0";c.fillText(p.down?"💤 P2 倒下":"P2",q.x,y-3*u)};
{const _hd=a3HUD;a3HUD=function(c,r,W,Hh,u,Z){_hd.apply(this,arguments);if(!r.p2)return;const p=r.p2,w=120*u,x=W/2-w/2,y=62*u;c.save();c.fillStyle="rgba(10,16,34,.7)";c.fillRect(x-4*u,y-3*u,w+8*u,16*u);c.fillStyle="rgba(0,0,0,.5)";c.fillRect(x,y,w,10*u);c.fillStyle=p.down?"#777":"#ffb347";c.fillRect(x,y,w*Math.max(0,p.hp/p.mx),10*u);c.font="bold "+(9*u)+"px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.fillText("P2 "+r.pn+"　"+Math.ceil(p.hp)+"/"+p.mx+(r.p.down?"　（你已倒下）":""),W/2,y+8*u);c.restore()}}
// ---- 選單開關 ----
window.a3Co=function(){A3.co=!A3.co;draw()};
{const _s=a3S;a3S=function(){let h=_s.apply(this,arguments);if(A3&&(A3.ph=="run"||A3.ph=="end"))return h;const on=A3&&A3.co;
  return h.replace("<h4>永久強化</h4>",`<div class=card style="border-color:${on?"#ffb347":"#2b3e6a"}"><b>👥 雙人共鬥：${on?"開啟":"關閉"}</b><br><small>夥伴由隊伍隨機派出，AI 自動操控（電腦版可用 I J K L 移動、O 閃避、U 跳躍手動操控）。倒下後 18 秒復活，兩人都倒下才失敗。<br>難度：魔物血量 ×2、出怪量 ×2、傷害 ×1.3；守護者／傳說血量 ×3、傷害 ×1.5。通關額外 +0.1 祈願碎片。</small><br>`+bt(on?"關閉雙人共鬥":"開啟雙人共鬥","a3Co()",0,on?"pri":"")+`</div><h4>永久強化</h4>`)}}
}
