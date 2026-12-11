// ======== 3D 倖存競技場（融合：倖存者自動戰鬥＋3D高低差地形＋即時閃避＋可破壞地面）========
const A3N=64,A3C=2;
const A3Z=[
 {n:"青草原",ts:[3,0,11,9],pal:{g:[88,168,74],w:[58,120,210],a:[190,170,100],r:[128,128,120],i:[205,235,245]},sky:["#5fb4ff","#e4f5ff"]},
 {n:"礫石岩場",ts:[12,8,6,16],pal:{g:[142,128,98],w:[70,110,170],a:[196,160,100],r:[112,108,112],i:[205,235,245]},sky:["#b98c62","#f4e2c6"]},
 {n:"蒼藍海岸",ts:[2,4,9,5],pal:{g:[92,170,138],w:[40,130,222],a:[236,216,150],r:[120,140,152],i:[205,235,245]},sky:["#2f9fff","#d2f2ff"],ice:1},
 {n:"幽暗沼澤",ts:[7,13,15,10],pal:{g:[66,90,78],w:[60,58,112],a:[104,80,112],r:[82,70,102],i:[160,150,200]},sky:["#231a40","#6a5890"],dark:1},
 {n:"熔岩火山",ts:[1,14,8,16],pal:{g:[98,62,52],w:[230,96,28],a:[150,92,62],r:[62,52,58],i:[150,150,160]},sky:["#3a1010","#d8662c"],lava:1,dark:1}
];
const A3W=[
 {n:"晴天",ic:"☀️",up:[1],dn:[2,5],tn:"rgba(255,210,90,.10)"},
 {n:"下雨",ic:"🌧️",up:[2,4],dn:[1],tn:"rgba(50,80,140,.20)",rain:1},
 {n:"沙暴",ic:"🌪️",up:[8,12,16],dn:[3],tn:"rgba(196,150,80,.22)",sand:1},
 {n:"下雪",ic:"❄️",up:[5],dn:[1],tn:"rgba(210,232,255,.14)",snow:1},
 {n:"濃霧",ic:"🌫️",up:[13,17,10],dn:[],tn:"rgba(214,214,232,.24)"}
];
// 屬性 -> 招式型態
const A3SH=["bolt","orb","wave","homing","chain","orb","cone","orb","quake","wave","homing","swarm","rain","homing","wave","cone","bolt","ring"];
const A3SM={bolt:1,orb:1.55,wave:1.1,homing:.95,chain:.85,cone:1.45,quake:2.1,swarm:.36,rain:1.45,ring:1.25};
const A3CD={bolt:.62,orb:1.3,wave:1.5,homing:1.0,chain:1.1,cone:.9,quake:2.2,swarm:1.2,rain:2.0,ring:2.4};
const A3DK=[[[6,.25],[0,.1],[4,.22],[5,.33],[1,.1]],[[1,.34],[2,.18],[8,.16],[11,.1],[4,.22]],[[7,.3],[1,.18],[5,.2],[4,.2],[12,.12]],[[8,.3],[9,.3],[4,.18],[1,.1],[13,.12]],[[10,.34],[1,.28],[8,.1],[14,.28]]],A3DKR=[[3,.5],[2,.2],[10,.3]],A3DR=[.7,.9,.9,.6,0,0,.8,.5,.4,0,.6,.5,0,0,0];
const A3SHN={bolt:"直線彈",orb:"爆裂彈",wave:"貫穿波",homing:"追蹤彈",chain:"連鎖閃電",cone:"近身揮擊",quake:"震地",swarm:"群襲",rain:"天降",ring:"擴散環"};
const A3SURF=[["草地",3,1.15],["水面",2,1.25],["沙地",8,1.15],["岩地",12,1.15],["冰面",5,1.2]];
let A3=null;
function a3rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function a3noise(seed){const R=a3rng(seed),P=new Float32Array(1024);for(let i=0;i<1024;i++)P[i]=R();const n=(x,y)=>P[((y&31)<<5)|(x&31)];return(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return n(xi,yi)*(1-u)*(1-v)+n(xi+1,yi)*u*(1-v)+n(xi,yi+1)*(1-u)*v+n(xi+1,yi+1)*u*v}}
const a3fbm=(nz,x,y)=>nz(x,y)*.55+nz(x*2.1,y*2.1)*.3+nz(x*4.3,y*4.3)*.15;
function a3Zone(r){return r.rift?r.rift:A3Z[r.zi%A3Z.length]}
function a3Gen(r){
  const N=A3N,seed=(Math.random()*1e9)|0,Z=a3Zone(r),H=new Float32Array(N*N),T=new Uint8Array(N*N),Cr=new Float32Array(N*N);
  const n1=a3noise(seed),n2=a3noise(seed+77),n3=a3noise(seed+155),R=a3rng(seed+9),pl=[];
  for(let i=0;i<8;i++)pl.push({x:6+R()*(N-12),z:6+R()*(N-12),r:3+R()*4,h:1.5+R()*1.5});
  for(let z=0;z<N;z++)for(let x=0;x<N;x++){
    let h=(a3fbm(n1,x/9,z/9)-.45)*5;const w=a3fbm(n2,x/14+3,z/14+3);let t=0;
    for(const p of pl){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+2){const k=Math.min(1,Math.max(0,(p.r+1-d)/1.1));h=h*(1-k)+(p.h+Math.max(0,h)*.2)*k}}
    const dc=Math.hypot(x-N/2,z-N/2);if(dc<7){const k=1-dc/7;h=h*(1-k)+.15*k}
    if(w<.3&&dc>8&&h<.8){t=1;h=-.7}else if(w<.38&&h<1)t=2;
    if(h>1.1)t=3;
    if(Z.ice&&t==0&&n3(x/6,z/6)>.7)t=4;
    H[z*N+x]=h;T[z*N+x]=t}
  r.H=H;r.T=T;r.Cr=Cr;
  const D=[],tb=r.rift?A3DKR:A3DK[r.zi%A3Z.length],tt=tb.reduce((a,b)=>a+b[1],0);for(let i=0;i<380;i++){const x=(3+R()*(N-6))*A3C,z=(3+R()*(N-6))*A3C;if(Math.hypot(x-N,z-N)<7)continue;const gi=Math.round(z/A3C)*N+Math.round(x/A3C);if(T[gi]==1)continue;let q=R()*tt,k=tb[0][0];for(const[kk,w]of tb){if(q<w){k=kk;break}q-=w}D.push({x,z,k,s:.75+R()*.75,y:H[gi],h:R()})}
  r.deco=D}
function a3H(x,z){const r=A3.run,N=A3N,gx=Math.max(0,Math.min(N-1.001,x/A3C)),gz=Math.max(0,Math.min(N-1.001,z/A3C)),xi=gx|0,zi=gz|0,fx=gx-xi,fz=gz-zi,H=r.H,a=H[zi*N+xi],b=H[zi*N+xi+1],c=H[(zi+1)*N+xi],d=H[(zi+1)*N+xi+1];return a*(1-fx)*(1-fz)+b*fx*(1-fz)+c*(1-fx)*fz+d*fx*fz}
function a3T(x,z){const r=A3.run,N=A3N,gx=Math.max(0,Math.min(N-1,Math.round(x/A3C))),gz=Math.max(0,Math.min(N-1,Math.round(z/A3C)));return r.T[gz*N+gx]}
function a3Dig(x,z,rad,dep){const r=A3.run,N=A3N,cx=x/A3C,cz=z/A3C,rr=rad/A3C;for(let gz=Math.max(0,Math.floor(cz-rr-1));gz<=Math.min(N-1,Math.ceil(cz+rr+1));gz++)for(let gx=Math.max(0,Math.floor(cx-rr-1));gx<=Math.min(N-1,Math.ceil(cx+rr+1));gx++){const d=Math.hypot(gx-cx,gz-cz);if(d<rr&&r.T[gz*N+gx]!=1){const k=1-d/rr,f=k*k*(3-2*k),i=gz*N+gx;r.H[i]=Math.max(-1.2,r.H[i]-dep*f);r.Cr[i]=Math.min(1,r.Cr[i]+f)}}}
function a3Cam(){const r=A3.run,p=r.p,cy=Math.cos(r.cp),sy=Math.sin(r.cp),d=r.cd;const tx=p.x,ty=p.y+1.2,tz=p.z,cx=tx+Math.sin(r.cyaw)*cy*d,cyy=ty+sy*d,cz=tz+Math.cos(r.cyaw)*cy*d;
  let fx=tx-cx,fy=ty-cyy,fz=tz-cz;const l=Math.hypot(fx,fy,fz);fx/=l;fy/=l;fz/=l;let rx=-fz,rz=fx;const rl=Math.hypot(rx,rz);rx/=rl;rz/=rl;
  r.cam={x:cx,y:cyy,z:cz,fx,fy,fz,rx,rz,ux:-rz*fy,uy:rz*fx-rx*fz,uz:rx*fy}}
function a3P(x,y,z,o){const c=A3.run.cam,dx=x-c.x,dy=y-c.y,dz=z-c.z,zz=dx*c.fx+dy*c.fy+dz*c.fz;if(zz<.4){o.z=-1;return o}const xx=dx*c.rx+dz*c.rz,yy=dx*c.ux+dy*c.uy+dz*c.uz,k=A3.F/zz;o.x=A3.W/2+xx*k;o.y=A3.H*.55-yy*k;o.z=zz;o.k=k;return o}
// ---------- 資料／工具 ----------
function a3Up(){const g=G.a3=G.a3||{};g.coin=g.coin||0;g.up=g.up||{};g.rec=g.rec||[];g.best=g.best||{s:0,c:0};g.runs=g.runs||0;g.rg=g.rg||{};g.kills=g.kills||0;return g}
const A3UP=[["hp","生命強化","最大HP +6%/級",8],["atk","攻擊強化","傷害 +5%/級",8],["spd","速度強化","移動速度 +3%/級",8],["lk","幸運強化","經驗與金幣 +6%/級",8],["st","起始等級","開局等級 +1/級",5]];
const a3UpCost=(k,l)=>Math.floor(60*(l+1)*(l+1)*(k=="st"?1.8:1));
const a3Need=l=>Math.floor(10+l*8+l*l*.9);
const a3Slot=(n,t,pw,tier)=>({n,ty:t,pw,tier,lv:1,sh:A3SH[t],cd:.3,dm:1,cdm:1,pr:0,ar:1,evo:0,fuse:null});
const a3Hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
function a3Tx(x,y,z,t,c){const r=A3.run;if(r.TX.length<46)r.TX.push({x,y,z,t,c:c||"#fff",l:0})}
function a3Part(x,y,z,n,c,sp,l,g,sh){const r=A3.run;for(let i=0;i<n&&r.PT.length<400;i++){const a=Math.random()*6.283,s=Math.random()*sp;r.PT.push({x,y,z,vx:Math.cos(a)*s,vy:Math.random()*sp*.8,vz:Math.sin(a)*s,l:0,m:l*(.6+Math.random()*.6),c,s:.1+Math.random()*.16,g:g==null?9:g,sh})}}
function a3Ban(t,s){const r=A3.run;r.banner=t;r.bt=s||2.6}
function a3WMul(r,t){const w=A3W[r.wi];return w.up.includes(t)?1.3:w.dn.includes(t)?.75:1}
function a3Surf(r,x,z){const s=a3T(x,z),Z=a3Zone(r);if(s==1&&Z.lava)return["熔岩",1,1.25];return A3SURF[s]}
function a3SMul(r,t){const e=a3Surf(r,r.p.x,r.p.z);return e&&e[1]==t?e[2]:1}
function a3Dmg(r,s,k){let d=s.pw*(.55+r.a/85)*A3SM[s.sh]*(1+.22*(s.lv-1))*s.dm*r.atk*(k||1)*a3WMul(r,s.ty)*a3SMul(r,s.ty);if(r.types.includes(s.ty))d*=1.2;if(r.p.y-a3H(r.p.x,r.p.z)>.9)d*=1.15;if(r.orb)d*=1.22;return d}
function a3Opts(t){return t==1?{burn:1}:t==5?{slow:1}:t==7?{psn:1}:t==4?{stun:1}:t==2||t==6||t==15||t==9||t==14?{kb:1}:t==3?{leech:1}:t==17?{leech:1}:{}}
const a3Stage=id=>{let i=id,s=0;while(EV[i-1]){i--;s++}return s};
function a3Pool(r){const Z=a3Zone(r),k=Z.n;if(!r.pc||r.pc.k!=k){const all=ALL.filter(id=>!LG.includes(id)&&ty(id).some(t=>Z.ts.includes(t)));r.pc={k,l:all.map(id=>[id,a3Stage(id)])}}return r.pc.l}
function a3PickId(r){const L=a3Pool(r),mx=Math.floor(r.t/160)+Math.floor(r.zi/2),c=L.filter(x=>x[1]<=mx);const q=c.length?c:L;return q[Math.floor(Math.random()*q.length)][0]}
function a3Mk(r,id,role,x,z,o){o=o||{};const t=ty(id),roleM={m:1,s:.75,c:1.2,h:.9,z:1.5,u:1.1,B:1}[role]||1,scale=(.7+r.a/80)*(1+r.zt/95+r.zi*.45+r.loop*1.2)*(1+r.t/420),hp=58*scale*roleM*(o.hpM||1),st=a3Stage(id);
  return{id,role,x,z,y:a3H(x,z),hp,mx:hp,r:o.r||.7,sz:o.sz||(2+st*.35),sp:(o.sp||(role=="c"?2.6:role=="s"?2.1:role=="z"?2.2:role=="h"?2.4:3))*(.95+Math.random()*.25)*1.22*(1+Math.min(.25,r.t/500)),types:t,fly:t.includes(9),eid:++r.id2,ft:1+Math.random()*2,hf:0,elite:o.elite||0,sg:Math.random()<.5?1:-1,cc:2,hc:2,sc:4}}
function a3Hurt(d,t,from){const r=A3.run,p=r.p;if(p.inv>0||p.dash>0||r.over||r.ultT>0)return;let m=eff(t,r.types);if(m==0)m=.5;d*=m;
  if(p.sh>0){p.sh--;p.inv=.5;a3Tx(p.x,p.y+2.4,p.z,"護盾！","#8cf");a3Part(p.x,p.y+1,p.z,10,"#8cf",4,.5,0);return}
  d=Math.max(1,Math.round(d));p.hp-=d;p.inv=.4;p.hurt=.25;r.shake=.28;a3Tx(p.x,p.y+2.4,p.z,"-"+d,m>1?"#ff4a4a":"#ff8a8a");
  if(p.hp<=0){if(r.sash&&!r.sashU){r.sashU=1;p.hp=1;p.inv=1.6;a3Ban("🎗️ 氣勢頭帶撐住了！",2)}else{p.hp=0;a3End("dead")}}}
function a3Shielded(e){const r=A3.run;if(e.role=="z")return false;for(const s of r.sh||[])if(!s.dead&&s!==e&&Math.hypot(s.x-e.x,s.z-e.z)<5)return true;return false}
function a3Hit(e,d,t,o){if(e.dead)return 0;o=o||{};const r=A3.run;let m=eff(t,e.types),crit=0;if(m==0)m=.35;if(Math.random()<r.crit+(o.cb||0)){crit=1;d*=1.7}d*=m;if(a3Shielded(e))d*=.55;
  e.hp-=d;e.hf=.12;
  if(r.TX.length<30||crit)a3Tx(e.x+(Math.random()-.5)*.8,e.y+e.sz*.9,e.z,(crit?"暴擊 ":"")+Math.round(d)+(m>1?"！":""),crit?"#ffd34a":m>1?"#ffa24a":m<1?"#9bb":"#fff");
  if(o.burn){e.burn=3;e.bd=Math.max(e.bd||0,d*.28)}if(o.slow)e.slow=2.2;if(o.psn){e.psn=4;e.pd=Math.max(e.pd||0,d*.2)}if(o.stun&&!e.boss)e.stun=.4;
  if(o.kb&&!e.boss&&o.fx!=null){const a=Math.atan2(e.x-o.fx,e.z-o.fz);e.x+=Math.sin(a)*.9;e.z+=Math.cos(a)*.9}
  if(o.leech)r.p.hp=Math.min(r.p.mx,r.p.hp+d*.03);
  if(e.boss)r.ult=Math.min(100,r.ult+d/e.mx*40);
  if(e.hp<=0&&!e.dead)a3Kill(e);return d}
function a3Kill(e){const r=A3.run;if(e.dead)return;e.dead=1;r.kills++;if(!e.boss)r.ult=Math.min(100,r.ult+1.1);
  a3Part(e.x,e.y+1,e.z,e.boss?40:10,TC[e.types[0]],e.boss?9:4,.7);
  const v=e.boss?0:(e.elite?6:1)*(1+r.zi*.35+r.loop);for(let i=0;i<(e.elite?3:1)&&!e.boss;i++)r.GM.push({x:e.x+(Math.random()-.5),z:e.z+(Math.random()-.5),y:e.y,v:v/(e.elite?3:1)*(5+r.lv*.6),k:"x"});
  if(Math.random()<(e.elite?1:.07))r.GM.push({x:e.x,z:e.z,y:e.y,v:(e.elite?5:1)*(1+r.zi*.5),k:"c"});
  if(Math.random()<.012)r.GM.push({x:e.x,z:e.z,y:e.y,v:.25,k:"h"});
  if(e.boss)a3BossDown(e)}
function a3Xp(v){const r=A3.run;r.xp+=v*r.lkB;while(r.xp>=r.need){r.xp-=r.need;r.lv++;r.need=a3Need(r.lv);r.pend=(r.pend||0)+1;if(r.lv==8||r.lv==16||r.lv==26)a3Evolve()}}
function a3Evolve(){const r=A3.run;let id=r.id,ev=0;if(EV[id]&&!LOCK(id+1)){id++;ev=1}r.id=id;r.types=ty(id);r.name=N[id-1];r.a*=ev?1.18:1.08;const p=r.p;p.mx=Math.round(p.mx*(ev?1.2:1.1));p.hp=p.mx;r.flash=.7;a3Ban(ev?"✨ "+r.name+" 進化了！":"✨ 力量覺醒！",3);a3Part(p.x,p.y+1,p.z,40,"#fff",8,1,0)}
// ---------- 開始／結束 ----------
function a3Roll(){const id=ALL[Math.floor(Math.random()*ALL.length)],L=Math.max(5,G.team.length?topL():5),m={u:-1,id,L,xp:0,hp:0,s:Math.random()<.02?1:0,iv:rIV(LG.includes(id))};m.hp=mh(m);return m}
function a3Start(mode,m){
  const g=a3Up();if(!m)return;const up=g.up,a=owSt(m);
  const r={mode,mon:m,u:m.u,id:m.id,L:m.L,a,types:ty(m.id),name:N[m.id-1],s:m.s,t:0,zt:0,zi:0,zones:0,kills:0,coins:0,xp:0,lv:1+Math.min(5,up.st||0),pend:0,loop:0,phase:"zone",boss:null,rift:null,
    E:[],P:[],EP:[],TG:[],GM:[],FX:[],TX:[],PT:[],SL:[],spawn:0,id2:0,wi:0,wt:0,wtm:40,banner:"",bt:0,atk:1+.05*(up.atk||0),spdB:1+.03*(up.spd||0),hpB:1+.06*(up.hp||0),lkB:1+.06*(up.lk||0),
    crit:.05,magR:3.6,regen:0,orb:0,sash:0,sashU:0,pierce:0,ult:0,ultT:0,shake:0,flash:0,over:0,cyaw:0,cp:.4,cd:12.5,shrine:null,mile:60,
    p:{x:A3N,z:A3N,y:0,vy:0,vx:0,vz:0,jmp:0,inv:1,dash:0,dcd:0,dcdM:1.6,sh:0,hurt:0,face:1,mx:0,hp:0,dx:0,dz:1}};
  r.p.mx=Math.round((mh(m)*1.3+90)*r.hpB);r.p.hp=r.p.mx;r.need=a3Need(r.lv);
  A3.run=r;A3.k={};A3.joy=null;a3Gen(r);r.p.y=a3H(r.p.x,r.p.z);a3Weather(r);
  const mv=mvs(m).filter(x=>x[2]>0),f=mv[0]||[MV[r.types[0]][0][0],r.types[0],MV[r.types[0]][0][1]];
  r.SL.push(a3Slot(f[0],f[1],f[2],Math.max(0,MV[f[1]].findIndex(q=>q[0]==f[0]))));
  r.pend=Math.min(5,up.st||0);r.lv=1+r.pend;
  a3Ban((mode=="c"?"區域 1・":"生存・")+A3Z[0].n,3);a3Cam(r);A3.ph="run";A3.ov.innerHTML="";A3.ov.style.display="none";if(!A3.raf){A3.lt=performance.now();A3.raf=requestAnimationFrame(a3Loop)}}
function a3Weather(r){r.wi=Math.floor(Math.random()*A3W.length);r.wt=0;r.wtm=36+Math.random()*16;const w=A3W[r.wi];a3Ban(w.ic+" "+w.n+"：「"+w.up.map(t=>TY[t]).join("/")+"」招式增強"+(w.dn.length?"、「"+w.dn.map(t=>TY[t]).join("/")+"」減弱":""),2.8)}
function a3Inc(k,n){G.sx=G.sx||{};G.sx[k]=(G.sx[k]||0)+(n||1)}
function a3End(res){
  const r=A3.run;if(!r||r.over)return;r.over=res;a3Inc('a3run');a3Inc('a3kill',r.kills);if(res=='win')a3Inc('a3win');const g=a3Up(),mn=Math.floor(r.t/60);
  const coin=Math.floor(r.kills*.35+r.t*.4+r.zones*45+(res=="win"?250:0)),money=Math.floor((r.coins*18+coin*12)*(1+r.L/60));
  g.coin+=coin;G.money+=money;g.runs++;g.kills+=r.kills;let cd="",nw="";
  if(r.mode=="s"){if(r.t>g.best.s){g.best.s=Math.floor(r.t);nw="🏆 新的生存紀錄！"}}else if(res=="win")g.best.c++;
  g.rec.unshift({m:r.mode,t:Math.floor(r.t),lv:r.lv,k:r.kills,z:r.zones,n:r.name,w:res=="win"?1:0,d:new Date().toLocaleDateString()});g.rec=g.rec.slice(0,8);
  if(r.zones>0){try{const c=addCandy(Math.min(3,r.zones));if(c&&c.tot)cd="　"+c.txt}catch(e){}}
  if(res=="win"&&r.rift)g.rg[r.rift.t]=1;let gift="";
  r.sum=`<h3 style="margin:4px 0">${res=="win"?"🏆 通關！":res=="quit"?"🏁 結束挑戰":"💀 倒下了"}</h3>存活 ${mn}分${Math.floor(r.t%60)}秒　等級 Lv${r.lv}　擊倒 ${r.kills}　區域 ${r.zones}<br>🪙 競技點 +${coin}　💰 +$${money}${cd}${gift}<br>${nw}`;
  save();setTimeout(()=>{A3.ph="end";const gs=[],seen={};(r.guards||[]).forEach(q=>{if(!seen[q.id]){seen[q.id]=1;gs.push(q)}});
    if(res=="win"&&gs.length){A3.gs=gs;a3Over(`<div class=card style="text-align:center">${r.sum}</div><div class=a3t>🎁 選擇一隻守護者帶回家</div>`+gs.map((q,i)=>`<button class=a3c style="border-color:${q.rift?"#c04aff":"#ffd34a"}" onclick="a3Take(${i})"><span class=a3i>${owI(q.id,0,44)}</span><span><b>${LG.includes(q.id)?"🌟 ":""}${N[q.id-1]}</b> ${tb(q.id)}<br><small>${q.rift?"最終傳說 Boss":"區域守護者"}・Lv${Math.max(5,r.L)}</small></span></button>`).join("")+bt("不帶走，直接回選單","a3Menu()"))}
    else a3Over(`<div class=card style="text-align:center">${r.sum}</div>`+bt("回到競技場選單","a3Menu()"))},res=="win"?600:1200)}
function a3Take(i){const q=A3.gs[i],r=A3.run;if(!q||!r||r.took)return;r.took=1;let t="";try{const m=newMon(q.id,Math.max(5,r.L));m.mem="3D競技場通關・帶回守護者";const ok=G.team.length<cap();if(ok)G.team.push(m.u);t=`<br>🏅 帶回了 <b>${N[q.id-1]}</b>（${ok?"加入隊伍":"送到寄放區"}）`;save()}catch(e){}
  a3Over(`<div class=card style="text-align:center">${r.sum}${t}</div>`+bt("回到競技場選單","a3Menu()"))}
// ---------- 招式發射 ----------
function a3Near(x,z,mx,ex){const r=A3.run;let b=null,bd=mx*mx;for(const e of r.E){if(e.dead||(ex&&ex.includes(e)))continue;const d=(e.x-x)*(e.x-x)+(e.z-z)*(e.z-z);if(d<bd){bd=d;b=e}}return b}
function a3Fire(s,t){
  const r=A3.run,p=r.p,col=TC[s.ty],dmg=a3Dmg(r,s),o=a3Opts(s.ty),sh=s.sh;
  const pr=(sh=="bolt"||sh=="homing"||sh=="orb"||sh=="wave")?1+s.pr+(s.tier>=2?1:0):1+s.pr,ang=t?Math.atan2(t.x-p.x,t.z-p.z):(p.dx||0)||p.face*1.57,sx=p.x,sy=p.y+1.1,sz=p.z;
  if(sh=="bolt"||sh=="orb"||sh=="wave"||sh=="homing"){
    const sp=sh=="bolt"?20:sh=="orb"?13:sh=="wave"?14:15;
    for(let i=0;i<pr;i++){const a=ang+(i-(pr-1)/2)*.17,dist=t?Math.hypot(t.x-sx,t.z-sz):10;
      r.P.push({x:sx,y:sy,z:sz,vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,vy:t?(t.y+1-sy)/Math.max(.25,dist/sp):0,d:dmg,ty:s.ty,sh,life:sh=="wave"?1.1:1.7,rad:sh=="wave"?1.1*s.ar:.55,pierce:(sh=="wave"?99:s.ty==16?3:s.ty==13?2:0)+r.pierce,hit:[],ex:sh=="orb"?2.3*s.ar:0,home:sh=="homing"?7:0,col,o,sp,s})}
  }else if(sh=="chain"){
    const hs=[];let cur=t,n=3+s.lv+s.pr,px=p.x,py=p.y+1.2,pz=p.z;
    for(let i=0;i<n&&cur;i++){hs.push(cur);a3Impact(cur.x,cur.y+1,cur.z,s.ty,.6,0);r.FX.push({k:"bolt",x:px,y:py,z:pz,x2:cur.x,y2:cur.y+1,z2:cur.z,t:0,m:.22,c:col});a3Hit(cur,dmg*(1-i*.07),s.ty,{stun:1});px=cur.x;py=cur.y+1;pz=cur.z;cur=a3Near(cur.x,cur.z,7,hs)}
  }else if(sh=="cone"){
    const R=4.2*s.ar;r.FX.push({k:"arc",x:p.x,z:p.z,a:ang,r:R,t:0,m:.25,c:col});a3Cone(p,ang,R,s.ty);
    for(const e of r.E){if(e.dead)continue;const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<R+e.r){let da=Math.abs(Math.atan2(dx,dz)-ang);if(da>Math.PI)da=6.283-da;if(da<1.05)a3Hit(e,dmg,s.ty,Object.assign({kb:1,fx:p.x,fz:p.z,cb:s.ty==15?.2:0},o))}}
  }else if(sh=="quake"){
    for(let i=0;i<1+s.pr;i++){const tt=i==0?t:a3Near(p.x,p.z,14,[t]);if(tt)r.TG.push({side:"p",x:tt.x,z:tt.z,r:3.3*s.ar,t:0,tm:.4,d:dmg,ty:s.ty,dig:.9,o})}
  }else if(sh=="rain"){
    const n=3+s.pr+(s.tier>=2?2:0),ex=[];for(let i=0;i<n;i++){const tt=a3Near(p.x,p.z,15,ex);if(!tt)break;ex.push(tt);r.TG.push({side:"p",x:tt.x+(Math.random()-.5),z:tt.z+(Math.random()-.5),r:1.9*s.ar,t:0,tm:.5+i*.12,d:dmg,ty:s.ty,dig:.5,o,fall:1})}
  }else if(sh=="swarm"){
    const n=4+s.pr*2;for(let i=0;i<n;i++){const a=ang+(Math.random()-.5)*1.6;r.P.push({x:sx,y:sy,z:sz,vx:Math.sin(a)*8,vz:Math.cos(a)*8,vy:2+Math.random()*2,d:dmg,ty:s.ty,sh:"homing",life:2,rad:.45,pierce:r.pierce,hit:[],ex:0,home:11,col,o,sp:11,s})}
  }else if(sh=="ring"){
    const R=5.2*s.ar;r.FX.push({k:"ring",x:p.x,z:p.z,r:R,t:0,m:.45,c:col,y:p.y});a3Impact(p.x,p.y+.6,p.z,s.ty,R*.55,1);p.hp=Math.min(p.mx,p.hp+p.mx*.015);
    for(const e of r.E)if(!e.dead&&Math.hypot(e.x-p.x,e.z-p.z)<R+e.r)a3Hit(e,dmg,s.ty,{kb:1,fx:p.x,fz:p.z,leech:1})}
}
function a3Cool(s){return A3CD[s.sh]*(.9+s.pw/250)*s.cdm}
function a3Range(s){return s.sh=="cone"?5.4:s.sh=="ring"?6:s.sh=="chain"?12:s.sh=="quake"||s.sh=="rain"?14:16}
function a3Slots(dt){const r=A3.run;for(const s of r.SL){s.cd-=dt;if(s.cd>0)continue;const rg=Math.max(a3Range(s),s.fuse?a3Range(s.fuse):0),t=a3Near(r.p.x,r.p.z,rg);if(!t)continue;s.cd=a3Cool(s)*(s.fuse?1.25:1);a3Fire(s,t);if(s.fuse)a3Fire(s.fuse,t)}}
// ---------- 大招 ----------
function a3Ult(){const r=A3.run;if(!r||r.pause||r.over||r.ult<100)return;r.ult=0;a3Inc('a3ult');const p=r.p,t=r.types[0],R=15;r.ultT=1.1;p.inv=1.2;r.flash=.5;r.shake=.6;
  r.FX.push({k:"ring",x:p.x,z:p.z,r:R,t:0,m:.9,c:TC[t],y:p.y,big:1});a3Impact(p.x,p.y+.8,p.z,t,R*.45,1);a3Impact(p.x,p.y+1.5,p.z,t,R*.3,1);for(const e of r.E)if(!e.dead&&Math.hypot(e.x-p.x,e.z-p.z)<R&&r.FX.length<60)r.FX.push({k:t==4?"strike":"pillar",x:e.x,y:e.y,z:e.z,t:0,m:.6,c:TC[t],r:1.1});a3Ban("⚡ 終極招式！",1.6);
  const d=r.a*(1.8+r.lv*.13)*r.atk*a3WMul(r,t)*6;for(const e of r.E)if(!e.dead&&Math.hypot(e.x-p.x,e.z-p.z)<R)a3Hit(e,d*(e.boss?.5:1),t,Object.assign({kb:1,fx:p.x,fz:p.z},a3Opts(t)));r.EP.length=0;a3Dig(p.x,p.z,5,.8)}
// ---------- 敵人 ----------
function a3Shoot(e,ang,sp,d,n,spr){const r=A3.run;for(let i=0;i<n;i++){const a=ang+(i-(n-1)/2)*spr;r.EP.push({x:e.x,y:e.y+.9,z:e.z,vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,d,ty:e.types[0],t:0,life:3.2,r:.5,c:TC[e.types[0]]})}}
const a3ED=r=>Math.min(1,.5+r.t/70)*r.p.mx*.1*(1+r.t/180+r.zi*.14+r.loop*.25);
function a3SpawnOne(r,role,x,z,o){const p=r.p;if(x==null){const a=Math.random()*6.283,d=17+Math.random()*5;x=Math.max(4,Math.min(A3N*2-4,p.x+Math.sin(a)*d));z=Math.max(4,Math.min(A3N*2-4,p.z+Math.cos(a)*d))}
  if(!role){const zt=r.zt+r.zi*30,w=[["m",60],["s",zt>18?18:0],["c",zt>32?12:0],["h",zt>45?7:0],["z",zt>55?6:0],["u",zt>70?6:0]],tot=w.reduce((a,b)=>a+b[1],0);let q=Math.random()*tot;role="m";for(const[k,v]of w){if(q<v){role=k;break}q-=v}}
  o=o||{};if(!o.elite&&Math.random()<.06+.015*r.zi){o.elite=1;o.hpM=(o.hpM||1)*3.2}
  const e=a3Mk(r,a3PickId(r),role,x,z,o);if(o.elite)e.sz*=1.4;r.E.push(e);return e}
function a3Enemies(dt){
  const r=A3.run,p=r.p,E=r.E;r.sh=E.filter(e=>e.role=="z"&&!e.dead);const dmgC=Math.max(6,Math.min(1,.5+r.t/70)*p.mx*.1*(1+r.t/180+r.zi*.15+r.loop*.25));
  for(const e of E){if(e.dead)continue;if(e.hf>0)e.hf-=dt;
    if(e.burn>0){e.burn-=dt;e.hp-=e.bd*dt}if(e.psn>0){e.psn-=dt;e.hp-=e.pd*dt}if(e.hp<=0&&!e.dead){a3Kill(e);continue}
    if(e.stun>0){e.stun-=dt;continue}
    const sp=e.sp*(e.slow>0?.5:1);if(e.slow>0)e.slow-=dt;
    const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||.01,ux=dx/d,uz=dz/d;let mx=0,mz=0,cm=1;
    switch(e.role){
      case"m":case"z":mx=ux*sp;mz=uz*sp;break;
      case"s":{if(d>10){mx=ux*sp;mz=uz*sp}else if(d<6){mx=-ux*sp;mz=-uz*sp}else{mx=-uz*sp*e.sg*.7;mz=ux*sp*e.sg*.7}e.ft-=dt;if(e.ft<=0&&d<16){e.ft=1.7+Math.random()*.8;e.sn=(e.sn||0)+1;a3Shoot(e,Math.atan2(dx,dz),10,a3ED(r)*.9,e.sn%3==0?3:1,.3)}break}
      case"c":{if(e.cs=="t"){e.ct-=dt;if(e.ct<=0){e.cs="d";e.ct=.55}}else if(e.cs=="d"){e.ct-=dt;mx=e.dx*14;mz=e.dz*14;cm=1.5;if(e.ct<=0){e.cs="r";e.ct=1.1}}else if(e.cs=="r"){e.ct-=dt;if(e.ct<=0)e.cs=0}else{mx=ux*sp;mz=uz*sp;e.cc-=dt;if(d<12&&e.cc<=0){e.cs="t";e.ct=.8;e.dx=ux;e.dz=uz;e.cc=2.4}}break}
      case"h":{if(d<9){mx=-ux*sp;mz=-uz*sp}else{mx=-uz*sp*e.sg*.5;mz=ux*sp*e.sg*.5}e.hc-=dt;if(e.hc<=0){e.hc=2.6;r.FX.push({k:"ring",x:e.x,z:e.z,r:6,t:0,m:.5,c:"#6f6",y:e.y});for(const o of E)if(!o.dead&&o!==e&&Math.hypot(o.x-e.x,o.z-e.z)<6)o.hp=Math.min(o.mx,o.hp+o.mx*.14)}break}
      case"u":{if(d<9){mx=-ux*sp;mz=-uz*sp}else if(d>13){mx=ux*sp;mz=uz*sp}e.sc-=dt;if(e.sc<=0&&r.E.length<75){e.sc=6;for(let i=0;i<2;i++)a3SpawnOne(r,"m",e.x+(Math.random()-.5)*2,e.z+(Math.random()-.5)*2,{hpM:.45})}break}
      case"B":a3Boss(e,dt,d,ux,uz,dmgC);continue}
    const nx=Math.max(2,Math.min(A3N*2-2,e.x+mx*dt)),nz=Math.max(2,Math.min(A3N*2-2,e.z+mz*dt));e.x=nx;e.z=nz;
    const gh=a3H(e.x,e.z);e.y=e.fly?e.y+(gh+1.4+Math.sin(r.t*3+e.eid)*.3-e.y)*Math.min(1,dt*4):e.y+(gh-e.y)*Math.min(1,dt*10);
    if(d<e.r+.75&&p.y<e.y+e.sz*.75)a3Hurt(dmgC*cm*(e.elite?1.4:1),e.types[0]);
  }
  for(let i=0;i<E.length;i++){const a=E[i];if(a.dead||a.role=="B")continue;for(let j=i+1;j<E.length;j++){const b=E[j];if(b.dead||b.role=="B")continue;const dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz,m=a.r+b.r;if(d2<m*m&&d2>.0001){const d=Math.sqrt(d2),pu=(m-d)*.25;a.x-=dx/d*pu;a.z-=dz/d*pu;b.x+=dx/d*pu;b.z+=dz/d*pu}}}
  r.E=E.filter(e=>!e.dead)}
// ---------- 守護者／傳說 ----------
function a3SpawnBoss(r,rift){const Z=a3Zone(r);let id;
  let lg=0;if(rift){id=r.rift.id}else if(r.zi>=3||r.loop>=1){let c=LG.filter(i=>i>0&&ty(i).some(t=>Z.ts.includes(t)));if(!c.length)c=LG.filter(i=>i>0);id=c[Math.floor(Math.random()*c.length)];lg=1}else{const c=ALL.filter(i=>!LG.includes(i)&&ty(i).some(t=>Z.ts.includes(t))&&!EV[i-1]).sort((a,b)=>B0(b)-B0(a)).slice(0,12);id=c[Math.floor(Math.random()*c.length)]}
  const p=r.p,a=Math.random()*6.283,x=Math.max(8,Math.min(A3N*2-8,p.x+Math.sin(a)*14)),z=Math.max(8,Math.min(A3N*2-8,p.z+Math.cos(a)*14));
  const e=a3Mk(r,id,"B",x,z,{hpM:rift?320:lg?130:105,sz:rift?6.2:5,r:rift?2.2:1.8,sp:2.1});e.boss=1;e.rift=!!rift;e.ai=2;e.step=0;e.fly=false;r.boss=e;r.E.push(e);r.phase=rift?"rift":"boss";r.ult=Math.min(100,r.ult+25);
  a3Ban((rift?"⚠️ 傳說現身：":"⚠️ 區域守護者：")+N[id-1],3.2);r.shake=.5}
function a3Boss(e,dt,d,ux,uz,dmgC){const r=A3.run,p=r.p,ph2=e.hp<e.mx*.5;
  if(e.cs=="t"){e.ct-=dt;if(e.ct<=0){e.cs="d";e.ct=.6}}else if(e.cs=="d"){e.ct-=dt;e.x=Math.max(3,Math.min(A3N*2-3,e.x+e.dx*15*dt));e.z=Math.max(3,Math.min(A3N*2-3,e.z+e.dz*15*dt));if(d<e.r+.8&&p.y<e.y+e.sz*.7)a3Hurt(dmgC*1.8,e.types[0]);if(e.ct<=0){e.cs=0;e.ai=1.2}}
  else{const sp=e.sp*(e.slow>0?.5:1)*(ph2?1.25:1);if(e.slow>0)e.slow-=dt;if(d>4){e.x+=ux*sp*dt;e.z+=uz*sp*dt}if(d<e.r+.8&&p.y<e.y+e.sz*.7)a3Hurt(dmgC*1.3,e.types[0]);
    e.ai-=dt;if(e.ai<=0){e.ai=(e.rift?(e.hp<e.mx*.25?1.0:ph2?1.3:2):(ph2?1.8:2.6));const s=e.step++%(e.rift?5:4),t0=e.types[0],ed=a3ED(r)*(e.rift?1.3:1);
      if(s==0){r.TG.push({side:"e",x:p.x,z:p.z,r:e.rift?3.6:3.2,t:0,tm:1.05,d:ed*2.2,ty:t0,dig:.9});if(ph2)r.TG.push({side:"e",x:p.x+(Math.random()-.5)*8,z:p.z+(Math.random()-.5)*8,r:3,t:0,tm:1.25,d:ed*2.2,ty:t0,dig:.6})}
      else if(s==1){a3Shoot(e,Math.atan2(p.x-e.x,p.z-e.z),9,ed,e.rift?11:7,.28)}
      else if(s==2){if(e.rift){for(let i=0;i<5;i++)r.TG.push({side:"e",x:p.x+(Math.random()-.5)*14,z:p.z+(Math.random()-.5)*14,r:2.6,t:0,tm:.9+i*.18,d:ed*2,ty:t0,dig:.5})}else for(let i=0;i<3;i++)a3SpawnOne(r,null,e.x+(Math.random()-.5)*5,e.z+(Math.random()-.5)*5,{hpM:.6})}
      else if(s==4){a3Shoot(e,r.t*2,7.5,ed*.8,16,.3927);for(let i=0;i<3;i++)r.TG.push({side:"e",x:p.x+(Math.random()-.5)*10,z:p.z+(Math.random()-.5)*10,r:2.8,t:0,tm:1+i*.2,d:ed*2.2,ty:t0,dig:.6})}
      else{e.cs="t";e.ct=.9;e.dx=ux;e.dz=uz}}}
  e.y+=(a3H(e.x,e.z)-e.y)*Math.min(1,dt*10)}
function a3BossDown(e){const r=A3.run;r.EP.length=0;r.TG=r.TG.filter(t=>t.side!="e");for(const o of r.E)if(o!==e&&!o.dead){o.hp=0;o.dead=1;a3Part(o.x,o.y+1,o.z,6,TC[o.types[0]],4,.6);r.GM.push({x:o.x,z:o.z,y:o.y,v:3,k:"x"})}
  for(let i=0;i<10;i++)r.GM.push({x:e.x+(Math.random()-.5)*5,z:e.z+(Math.random()-.5)*5,y:e.y,v:14,k:"x"});for(let i=0;i<6;i++)r.GM.push({x:e.x+(Math.random()-.5)*5,z:e.z+(Math.random()-.5)*5,y:e.y,v:4,k:"c"});
  r.boss=null;r.zones++;r.shake=.7;r.flash=.5;a3Inc('a3boss');if(LG.includes(e.id))a3Inc('a3lg');(r.guards=r.guards||[]).push({id:e.id,rift:!!e.rift});
  if(e.rift){a3End("win");return}
  r.phase="bond";r.bondT=1.4;a3Ban("🏆 守護者被擊倒！",2.4)}
// ---------- 彈道／陷阱／拾取 ----------
function a3Proj(dt){const r=A3.run;
  for(const q of r.P){q.life-=dt;if(q.life<=0){if(q.ex)a3Boom(q);q.dead=1;continue}
    if(q.home){if(!q.tg||q.tg.dead||(q.tt-=dt)<=0){q.tg=a3Near(q.x,q.z,18);q.tt=.3}if(q.tg){const dx=q.tg.x-q.x,dz=q.tg.z-q.z,d=Math.hypot(dx,dz)||1,tv=Math.min(1,dt*q.home*.9);let vx=q.vx/q.sp,vz=q.vz/q.sp;vx+=(dx/d-vx)*tv;vz+=(dz/d-vz)*tv;const l=Math.hypot(vx,vz)||1;q.vx=vx/l*q.sp;q.vz=vz/l*q.sp;q.vy+=((q.tg.y+1)-q.y)*dt*3;q.vy*=.96}}
    q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;a3Trail(q);
    if(q.y<a3H(q.x,q.z)+.05&&q.ex){a3Boom(q);q.dead=1;continue}
    for(const e of r.E){if(e.dead||q.hit.includes(e))continue;const rr=q.rad+e.r;if(Math.abs(q.x-e.x)>rr||Math.abs(q.z-e.z)>rr)continue;if(Math.hypot(q.x-e.x,q.z-e.z)<rr&&Math.abs(q.y-(e.y+e.sz*.4))<e.sz*.7+1){
      q.hit.push(e);if(q.ex){a3Boom(q);q.dead=1;break}a3Impact(q.x,q.y,q.z,q.ty,.7,0);a3Hit(e,q.d,q.ty,Object.assign({fx:q.x-q.vx,fz:q.z-q.vz},q.o));if(q.pierce--<=0){q.dead=1;break}}}}
  r.P=r.P.filter(q=>!q.dead);
  for(const b of r.EP){b.t+=dt;b.x+=b.vx*dt;b.z+=b.vz*dt;a3Trail({x:b.x,y:b.y,z:b.z,ty:b.ty,rad:.4,col:b.c});if(b.t>b.life){b.dead=1;continue}const p=r.p;if(Math.abs(b.x-p.x)<1.1&&Math.abs(b.z-p.z)<1.1&&Math.hypot(b.x-p.x,b.z-p.z)<b.r+.6&&p.y<b.y+.55&&p.y+1.9>b.y-.3){a3Hurt(b.d,b.ty);a3Impact(b.x,b.y,b.z,b.ty,.7,0);b.dead=1}}
  r.EP=r.EP.filter(b=>!b.dead);
  for(const g of r.TG){g.t+=dt;if(g.t<g.tm)continue;g.dead=1;r.FX.push({k:"ring",x:g.x,z:g.z,r:g.r,t:0,m:.35,c:TC[g.ty],y:a3H(g.x,g.z)});a3Impact(g.x,a3H(g.x,g.z)+.3,g.z,g.ty,g.r*.7,g.dig>.6?1:0);if(g.ty==4)r.FX.push({k:"strike",x:g.x,y:a3H(g.x,g.z),z:g.z,t:0,m:.25,c:TC[4]});if(g.dig>.6)a3CrackFx(g.x,g.z,g.r*1.3,"#2a1a0a");r.shake=Math.max(r.shake,.18);
    if(g.dig)a3Dig(g.x,g.z,g.r*.85,g.dig);
    if(g.side=="e"){const p=r.p;if(Math.hypot(p.x-g.x,p.z-g.z)<g.r&&p.y-a3H(g.x,g.z)<1.0)a3Hurt(g.d,g.ty)}else for(const e of r.E)if(!e.dead&&Math.hypot(e.x-g.x,e.z-g.z)<g.r+e.r)a3Hit(e,g.d,g.ty,Object.assign({kb:1,fx:g.x,fz:g.z},g.o||{}))}
  r.TG=r.TG.filter(g=>!g.dead)}
function a3Boom(q){const r=A3.run;r.FX.push({k:"ring",x:q.x,z:q.z,r:q.ex,t:0,m:.3,c:q.col,y:q.y});a3Impact(q.x,q.y,q.z,q.ty,q.ex*.8,1);
  for(const e of r.E)if(!e.dead&&Math.hypot(e.x-q.x,e.z-q.z)<q.ex+e.r)a3Hit(e,q.d*(q.hit.includes(e)?1:.85),q.ty,Object.assign({kb:q.ty==2,fx:q.x,fz:q.z},q.o))}
function a3Gems(dt){const r=A3.run,p=r.p;for(const g of r.GM){const dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz);if(d<r.magR||g.mg){g.mg=1;const s=(10+(d<2?10:0))*dt;g.x+=dx/(d||1)*s;g.z+=dz/(d||1)*s}g.y=a3H(g.x,g.z);
    if(d<.9){g.dead=1;if(g.k=="x")a3Xp(g.v);else if(g.k=="c"){r.coins+=Math.round(g.v*r.lkB);a3Tx(p.x,p.y+2.2,p.z,"🪙","#fd4")}else{p.hp=Math.min(p.mx,p.hp+p.mx*.18);a3Tx(p.x,p.y+2.2,p.z,"+HP","#6f6")}}}
  r.GM=r.GM.filter(g=>!g.dead)}
// ---------- 玩家 ----------
function a3Player(dt){const r=A3.run,p=r.p,k=A3.k;
  if(k.q)r.cyaw-=2.2*dt;if(k.e)r.cyaw+=2.2*dt;if(k.pu)r.cp=Math.min(1.1,r.cp+dt);if(k.pd)r.cp=Math.max(.18,r.cp-dt);
  let ix=(k.d?1:0)-(k.a?1:0),iy=(k.w?1:0)-(k.s?1:0);if(A3.joy){ix+=A3.joy.x;iy-=A3.joy.y}if(A3.bot){ix=A3.bot.x;iy=A3.bot.y}const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}
  const sy=Math.sin(r.cyaw),cy=Math.cos(r.cyaw);let wx=ix*cy-iy*sy,wz=-ix*sy-iy*cy;
  const surf=a3Surf(r,p.x,p.z),T=a3T(p.x,p.z);let spd=7*r.spdB*(T==1?.7:1);
  if(p.dcd>0)p.dcd-=dt;if(p.dash>0)p.dash-=dt;
  if((k.shift||A3.dashReq)&&p.dcd<=0&&p.dash<=0){A3.dashReq=0;p.dash=.22;p.dcd=p.dcdM;const dl=Math.hypot(wx,wz);p.dx=dl>.1?wx/dl:Math.sin(r.cyaw+Math.PI);p.dz=dl>.1?wz/dl:Math.cos(r.cyaw+Math.PI);if(dl<=.1){p.dx=-sy;p.dz=-cy}a3Part(p.x,p.y+.5,p.z,10,"#fff",4,.4,0)}A3.dashReq=0;
  let tvx=wx*spd,tvz=wz*spd;if(p.dash>0){tvx=p.dx*20;tvz=p.dz*20}
  const ice=T==4&&p.y-a3H(p.x,p.z)<.2;const f=ice?Math.min(1,dt*2.2):Math.min(1,dt*14);p.vx+=(tvx-p.vx)*f;p.vz+=(tvz-p.vz)*f;
  if(Math.abs(wx)+Math.abs(wz)>.1){p.face=wx>0?1:-1;p.fx=wx;p.fz=wz}
  const mv=(nx,nz)=>{nx=Math.max(2,Math.min(A3N*2-2,nx));nz=Math.max(2,Math.min(A3N*2-2,nz));if(a3H(nx,nz)>p.y+.62)return false;for(const d of r.deco){const rr=A3DR[d.k]*d.s;if(rr>0&&Math.abs(d.x-nx)<rr&&Math.abs(d.z-nz)<rr&&Math.hypot(d.x-nx,d.z-nz)<rr&&p.y<d.y+(d.k==3?1.5:2.2))return false}p.x=nx;p.z=nz;return true};
  if(!mv(p.x+p.vx*dt,p.z+p.vz*dt)){if(!mv(p.x+p.vx*dt,p.z)){p.vx=0}if(!mv(p.x,p.z+p.vz*dt)){p.vz=0}}
  const gh=a3H(p.x,p.z);
  if((k.space||A3.jumpReq)&&!A3.jh){if(p.y<=gh+.08){p.vy=9.2;p.jmp=1}else if(p.jmp==1){p.vy=8;p.jmp=2;a3Part(p.x,p.y,p.z,8,"#fff",3,.4,0)}A3.jh=1}A3.jumpReq=0;if(!k.space)A3.jh=0;
  p.vy-=24*dt;p.y+=p.vy*dt;if(p.y<=gh){if(p.vy<-12)a3Part(p.x,gh,p.z,8,"#bbb",3,.4);p.y=gh;p.vy=0;p.jmp=0}
  if(p.inv>0)p.inv-=dt;if(p.hurt>0)p.hurt-=dt;
  if(r.regen>0)p.hp=Math.min(p.mx,p.hp+p.mx*r.regen*dt);
  if(r.orb){p.hp-=p.mx*.008*dt;if(p.hp<1)p.hp=1}
  if(T==1&&a3Zone(r).lava&&!r.types.includes(1)&&p.y<gh+.3){a3Hurt(p.mx*.025,1);p.inv=.3}
  if(r.ultT>0)r.ultT-=dt}
// ---------- 主迴圈 ----------
function a3Step(dt){const r=A3.run;if(!r||r.over||r.pause)return;
  r.t+=dt;r.zt+=dt;r.wt+=dt;if(r.wt>r.wtm)a3Weather(r);
  a3Player(dt);if(r.over)return;a3Slots(dt);
  const Z=a3Zone(r),ph=r.phase;
  if(ph=="zone"||ph=="boss"||ph=="rift"){
    const rate=(.8+r.zt/22+r.zi*.25+r.loop*.5)*(ph=="zone"?1.1:ph=="boss"?.4:.45)*(r.mode=="s"?1.15:1)*1.35,mx=Math.min(90,16+Math.floor(r.zt/3.5)+r.zi*7+r.loop*9);
    if(ph=="zone"){r.pk=(r.pk==null?28:r.pk)-dt;if(r.pk<=0){r.pk=24;for(let i=0;i<10;i++){const a=i/10*6.283+Math.random()*.3;a3SpawnOne(r,i%5==0?"c":"m",Math.max(4,Math.min(A3N*2-4,r.p.x+Math.sin(a)*13)),Math.max(4,Math.min(A3N*2-4,r.p.z+Math.cos(a)*13)),{hpM:.7})}a3Ban("⚠️ 魔物包圍！",1.6)}}
    r.spawn+=dt*rate;while(r.spawn>=1){r.spawn--;if(r.E.length<mx)a3SpawnOne(r)}
    if(ph=="zone"){
      if(r.mode=="c"&&r.zt>=100||r.mode=="s"&&r.zt>=90)a3SpawnBoss(r,0);
      else if(r.mode=="s"&&r.t>=r.mile){r.mile+=60;r.p.hp=Math.min(r.p.mx,r.p.hp+r.p.mx*.3);r.pend++;a3Ban("🚩 里程碑 "+Math.floor(r.t/60)+" 分鐘！回復並獲得一次升級",2.6)}}
    if(ph=="rift"&&!r.boss&&!r.riftSp){r.riftSp=1}
  }else if(ph=="bond"){r.bondT-=dt;if(r.bondT<=0&&!r.pause){r.phase="shrine";a3Bond()}}
  else if(ph=="shrine"&&r.shrine&&Math.hypot(r.p.x-r.shrine.x,r.p.z-r.shrine.z)<2.4){r.phase="boon";a3Boons()}
  a3Enemies(dt);a3Proj(dt);a3Gems(dt);a3Amb(r,dt);
  for(const f of r.FX)f.t+=dt;r.FX=r.FX.filter(f=>f.t<f.m);
  for(const q of r.PT){q.l+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.vy-=q.g*dt;if(q.y<0)q.y=0}r.PT=r.PT.filter(q=>q.l<q.m);
  for(const t of r.TX){t.l+=dt;t.y+=dt*1.4}r.TX=r.TX.filter(t=>t.l<.9);
  if(r.bt>0)r.bt-=dt;if(r.shake>0)r.shake-=dt;if(r.flash>0)r.flash-=dt;
  if(r.pend>0&&!r.pause&&r.phase!="bond"&&r.phase!="boon"&&!r.over)a3LevelUp()}
function a3Loop(ts){if(S!="a3"||!A3||!A3.run){if(A3)A3.raf=0;return}
  const r=A3.run,dt=Math.min(.05,(ts-A3.lt)/1000||0);A3.lt=ts;
  try{if(!r.pause&&A3.ph=="run")a3Step(dt);a3Render()}catch(e){console.error(e)}
  A3.raf=requestAnimationFrame(a3Loop)}
// ---------- 卡片／羈絆／神殿 ----------
function a3Over(html){A3.ov.innerHTML=html;A3.ov.style.display="flex";if(A3.run)A3.run.pause=1}
function a3Close(){A3.ov.style.display="none";A3.ov.innerHTML="";if(A3.run)A3.run.pause=0}
const a3Vit=[["hp","❤️","生命強化","最大HP +15%（並回復同量）",r=>{const p=r.p,a=Math.round(p.mx*.15);p.mx+=a;p.hp+=a}],["atk","💪","攻擊強化","所有招式傷害 +12%",r=>r.atk*=1.12],["spd","👟","速度強化","移動速度 +8%",r=>r.spdB*=1.08],["mag","🧲","磁力","拾取範圍 +30%",r=>r.magR*=1.3],["lk","🍀","幸運","經驗與金幣 +15%",r=>r.lkB*=1.15],["dash","💨","疾風","閃避冷卻 -15%",r=>r.p.dcdM*=.85],["sh","🛡️","護盾","獲得 1 層護盾（可擋一次傷害）",r=>r.p.sh=Math.min(3,r.p.sh+1)],["crit","🎯","會心","暴擊率 +8%",r=>r.crit+=.08],["reg","💚","再生","每秒回復 0.4% HP",r=>r.regen+=.004]];
const a3Itm=[["leftovers","🍃","吃剩的東西","每秒回復 1.5% 最大HP",r=>r.regen+=.015],["orb","🔮","生命寶珠","傷害 +22%，但每秒損失 0.8% HP",r=>r.orb=1],["sash","🎗️","氣勢頭帶","每個區域有一次致命傷時撐住",r=>r.sash=1],["scope","🔭","貫穿鏡","所有彈道多貫穿 1 隻",r=>r.pierce++],["charm","🧿","護符","終極招式充能 +40%",r=>r.ult=Math.min(100,r.ult+40)]];
function a3Cards(){const r=A3.run,own=r.SL,W=[],names=own.map(s=>s.n),have=r.items=r.items||[];
  const add=(w,c)=>W.push([w,c]);
  if(own.length<6){const ts=[...new Set(r.types)],cand=[],mm=r.mon;
    try{mvs(mm).filter(x=>x[2]>0&&!names.includes(x[0])).forEach(x=>cand.push([x[0],x[1],x[2],Math.max(0,MV[x[1]].findIndex(q=>q[0]==x[0])),"夥伴招式"]))}catch(e){}
    for(const t of ts)for(let i=0;i<4;i++)if(i<=Math.floor(r.lv/4)+1&&!names.includes(MV[t][i][0])&&!cand.some(c=>c[0]==MV[t][i][0]))cand.push([MV[t][i][0],t,MV[t][i][1],i,"本系招式"]);
    for(let k=0;k<2;k++){const t=Math.floor(Math.random()*18),i=Math.min(3,Math.floor(Math.random()*(1+r.lv/5)));if(!names.includes(MV[t][i][0]))cand.push([MV[t][i][0],t,MV[t][i][1],i,"屬性覆蓋"])}
    cand.sort(()=>Math.random()-.5);cand.slice(0,3).forEach(c=>add(own.length<3?7:3.5,{ic:"✨",t:"習得「"+c[0]+"」",d:TY[c[1]]+"系・威力"+c[2]+"・"+A3SHN[A3SH[c[1]]]+"（"+c[4]+"）",c:TC[c[1]],f:()=>{own.push(a3Slot(c[0],c[1],c[2],c[3]))}}))}
  own.forEach(s=>{
    if(s.lv>=5&&!s.evo&&s.tier<3){const nt=s.tier+1,nm2=MV[s.ty][nt][0];add(30,{ic:"🌟",t:"進化「"+s.n+"」→「"+nm2+"」",d:"威力提升為 "+MV[s.ty][nt][1]+"，傷害再 +30%",c:"#ffd34a",f:()=>{s.tier=nt;s.n=nm2;s.pw=MV[s.ty][nt][1];s.evo=1;s.dm*=1.3;s.lv=3}})}
    if(s.lv<5){const o=[["dm","威力 +25%",()=>s.dm*=1.25],["cd","冷卻 -12%",()=>s.cdm*=.88],["ar","範圍 +20%",()=>s.ar*=1.2]];if(["bolt","orb","homing","wave","swarm","quake","rain"].includes(s.sh))o.push(["pr","發射數 +1",()=>s.pr++]);
      o.sort(()=>Math.random()-.5);add(3,{ic:"⬆️",t:"強化「"+s.n+"」Lv"+s.lv+"→"+(s.lv+1),d:o[0][1]+"（並提升等級傷害）",c:TC[s.ty],f:()=>{o[0][2]();s.lv++}})}});
  a3Vit.forEach(v=>add(2,{ic:v[1],t:v[2],d:v[3],c:"#7fb",f:()=>v[4](r)}));
  a3Itm.filter(v=>!have.includes(v[0])).forEach(v=>add(1.6,{ic:v[1],t:"道具：「"+v[2]+"」",d:v[3],c:"#e8b",f:()=>{v[4](r);have.push(v[0])}}));
  const out=[];for(let i=0;i<3&&W.length;i++){const tot=W.reduce((a,b)=>a+b[0],0);let q=Math.random()*tot,j=0;for(;j<W.length;j++){q-=W[j][0];if(q<=0)break}j=Math.min(j,W.length-1);out.push(W[j][1]);W.splice(j,1)}return out}
function a3LevelUp(){const r=A3.run;r.pend--;const c=a3Cards();if(!c.length)return;A3.cards=c;a3Over(`<div class=a3t>⬆️ 升級！Lv${r.lv}　選擇一項強化</div>`+c.map((x,i)=>`<button class=a3c style="border-color:${x.c}" onclick="a3Pick(${i})"><span class=a3i>${x.ic}</span><span><b>${x.t}</b><br><small>${x.d}</small></span></button>`).join(""))}
function a3Pick(i){const c=(A3.cards||[])[i];if(!c)return;c.f();A3.cards=null;a3Close();a3Part(A3.run.p.x,A3.run.p.y+1,A3.run.p.z,16,c.c,6,.6,0)}
function a3Bond(){const r=A3.run,ss=r.SL.filter(s=>!s.fuse);
  if(ss.length<2){a3Shrine();return}
  const pairs=[];for(let i=0;i<ss.length;i++)for(let j=0;j<ss.length;j++)if(i!=j)pairs.push([ss[i],ss[j]]);pairs.sort(()=>Math.random()-.5);const pk=pairs.slice(0,3);
  A3.pairs=pk;a3Over(`<div class=a3t>🔗 羈絆！將兩招融合，同一格同時發射</div>`+pk.map((q,i)=>`<button class=a3c style="border-color:${TC[q[0].ty]}" onclick="a3Fuse(${i})"><span class=a3i>🔗</span><span><b>${q[0].n} ＋ ${q[1].n}</b><br><small>${TY[q[0].ty]}＋${TY[q[1].ty]}　一起發射（冷卻 +25%），騰出一個招式欄</small></span></button>`).join("")+`<button class=a3c onclick="A3.pairs=null;a3Close();a3Shrine()"><span class=a3i>⏭</span><span><b>暫不融合</b></span></button>`)}
function a3Fuse(i){const q=A3.pairs[i],r=A3.run;A3.pairs=null;q[0].fuse=q[1];r.SL=r.SL.filter(s=>s!==q[1]);a3Close();a3Ban("🔗 羈絆成立："+q[0].n+"＋"+q[1].n,2.4);a3Shrine()}
function a3Flat(x,z,rad){const r=A3.run,N=A3N,h0=Math.max(0,a3H(x,z)),cx=x/A3C,cz=z/A3C,rr=rad/A3C;for(let gz=Math.max(0,Math.floor(cz-rr-1));gz<=Math.min(N-1,Math.ceil(cz+rr+1));gz++)for(let gx=Math.max(0,Math.floor(cx-rr-1));gx<=Math.min(N-1,Math.ceil(cx+rr+1));gx++){const d=Math.hypot(gx-cx,gz-cz);if(d<rr+1){const k=Math.min(1,Math.max(0,(rr+1-d)/1.2)),i=gz*N+gx;r.H[i]=r.H[i]*(1-k)+h0*k;if(d<rr&&r.T[i]==1)r.T[i]=0}}}
function a3Shrine(){const r=A3.run;r.phase="shrine";const a=Math.random()*6.283;r.shrine={x:Math.max(8,Math.min(A3N*2-8,r.p.x+Math.sin(a)*8)),z:Math.max(8,Math.min(A3N*2-8,r.p.z+Math.cos(a)*8))};a3Flat(r.shrine.x,r.shrine.z,3);a3Ban("⛩️ 神殿出現了！走過去獲得祝福",3)}
function a3Boons(){const r=A3.run,B=[["💖","完全回復","HP 全滿並獲得 1 層護盾",()=>{r.p.hp=r.p.mx;r.p.sh=Math.min(3,r.p.sh+1)}],["📈","傳說祝福","立即升 2 級",()=>{r.pend+=2}],["⚔️","戰神之力","所有招式等級 +1（上限 5）",()=>r.SL.forEach(s=>{if(s.lv<5)s.lv++})],["💎","寶藏","獲得 200 枚金幣並全招式傷害 +10%",()=>{r.coins+=200;r.atk*=1.1}],["🔥","血性","傷害 +20%，最大HP +10%",()=>{r.atk*=1.2;r.p.mx=Math.round(r.p.mx*1.1);r.p.hp=r.p.mx}],["⚡","覺醒","終極招式立刻充滿，移動速度 +8%",()=>{r.ult=100;r.spdB*=1.08}]];
  B.sort(()=>Math.random()-.5);const c=B.slice(0,3);A3.boons=c;a3Over(`<div class=a3t>⛩️ 神殿的祝福</div>`+c.map((x,i)=>`<button class=a3c style="border-color:#ffd34a" onclick="a3Boon(${i})"><span class=a3i>${x[0]}</span><span><b>${x[1]}</b><br><small>${x[2]}</small></span></button>`).join(""))}
function a3Boon(i){const c=A3.boons[i],r=A3.run;A3.boons=null;c[3]();a3Close();r.shrine=null;a3Next()}
function a3MkRift(){const t=Math.floor(Math.random()*18),c=a3Hex(TC[t]),mix=(k,o)=>c.map((v,i)=>Math.max(0,Math.min(255,Math.round(v*k+(o?o[i]:0)))));let ids=LG.filter(i=>ty(i).includes(t));if(!ids.length)ids=LG.filter(i=>i>0);const id=ids[Math.floor(Math.random()*ids.length)];
  return{n:"傳說裂隙・"+TY[t]+"系",t,id,ts:[t],rift:1,ice:t==5,lava:t==1,pal:{g:mix(.5,[20,20,28]),w:mix(.4,[10,10,70]),a:mix(.7,[10,10,10]),r:mix(.3,[16,16,24]),i:mix(.9,[40,40,40])},sky:["#07070f",TC[t]]}}
function a3Next(){const r=A3.run;r.zi++;
  if(r.mode=="c"&&r.zi>=5){r.rift=a3MkRift();r.phase="rift";r.zt=0;r.zones=Math.max(r.zones,5)}
  else{if(r.mode=="s"&&r.zi>=5){r.zi=0;r.loop++}r.phase="zone";r.zt=0}
  a3Gen(r);const p=r.p;p.x=p.z=A3N;p.y=a3H(p.x,p.z);p.vx=p.vz=0;r.E=[];r.P=[];r.EP=[];r.TG=[];r.GM=[];r.FX=[];r.sashU=0;r.shrine=null;r.pc=null;a3Weather(r);
  if(r.rift){a3Ban("⚠️ "+r.rift.n,3);setTimeout(()=>{if(A3&&A3.run===r&&!r.over)a3SpawnBoss(r,1)},2500)}else a3Ban((r.mode=="c"?"區域 "+(r.zi+1)+"・":"生存・第"+(r.loop+1)+"輪・")+a3Zone(r).n,3)}
// ---------- 繪製 ----------
const a3Mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
function a3Ring(c,x,z,rad,fill,stroke,lw){const o={},n=26;c.beginPath();let ok=0;for(let i=0;i<=n;i++){const a=i/n*6.2832,px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad;a3P(px,a3H(px,pz)+.08,pz,o);if(o.z<0)continue;if(!ok){c.moveTo(o.x,o.y);ok=1}else c.lineTo(o.x,o.y)}if(!ok)return;c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||2;c.stroke()}}
function a3Img(id,s){try{const im=owIm(id,s?1:0);return im&&im.complete&&im.naturalWidth>0?im:null}catch(e){return null}}
function a3Sprite(c,id,s,x,y,z,size,flip,alpha,tint,hf){const o={};a3P(x,y,z,o);if(o.z<0)return;const w=size*o.k,im=a3Img(id,s);if(alpha!=null)c.globalAlpha=alpha;
  if(im){const ar=im.naturalHeight/im.naturalWidth,h=w*ar;c.save();c.translate(o.x,o.y);if(flip)c.scale(-1,1);c.drawImage(im,-w/2,-h*.96,w,h);if(hf){c.globalCompositeOperation="lighter";c.globalAlpha=.55;c.drawImage(im,-w/2,-h*.96,w,h)}c.restore()}
  else{c.fillStyle=tint||"#888";c.beginPath();c.arc(o.x,o.y-w*.4,w*.35,0,6.283);c.fill()}c.globalAlpha=1}
function a3Shadow(c,x,z,rad,al){const o={};a3P(x,a3H(x,z)+.05,z,o);if(o.z<0)return;c.fillStyle="rgba(0,0,0,"+(al||.35)+")";c.beginPath();c.ellipse(o.x,o.y,rad*o.k,rad*o.k*.38,0,0,6.283);c.fill()}
const A3SUN=2.4;
let A3STAR=null,A3CLD=null;
function a3SkyCloud(c,x,y,w,h,alpha,night,t,seed){
  c.save();c.globalAlpha=alpha;
  const lobes=[[-.48,.1,.3,.46],[-.24,-.13,.34,.62],[.08,-.2,.4,.76],[.4,-.02,.34,.58],[.62,.12,.24,.4]];
  // shaded underside
  let sh=c.createRadialGradient(x,y+h*.38,1,x,y+h*.38,w*.72);sh.addColorStop(0,night?'rgba(75,86,130,.22)':'rgba(85,112,150,.2)');sh.addColorStop(1,'rgba(70,90,130,0)');
  c.fillStyle=sh;c.beginPath();c.ellipse(x,y+h*.4,w*.8,h*.55,0,0,6.283);c.fill();
  for(let i=0;i<lobes.length;i++){const [dx,dy,rx,ry]=lobes[i],cx=x+dx*w,cy=y+dy*h,rr=w*rx,hh=h*ry;
    const g=c.createRadialGradient(cx-rr*.2,cy-hh*.34,1,cx,cy,Math.max(rr,hh)*1.25);
    g.addColorStop(0,night?'rgba(222,225,255,.32)':'rgba(255,255,255,.92)');g.addColorStop(.55,night?'rgba(153,169,220,.25)':'rgba(239,248,255,.8)');g.addColorStop(1,'rgba(170,195,230,0)');
    c.fillStyle=g;c.beginPath();c.ellipse(cx,cy,rr,hh,0,0,6.283);c.fill();
  }
  c.globalAlpha*=.22;c.strokeStyle=night?'#d4dcff':'#fff';c.lineWidth=1*uSafe(c);c.beginPath();c.ellipse(x-w*.08,y-h*.08,w*.46,h*.38,0,Math.PI*1.08,Math.PI*1.9);c.stroke();c.restore();
}
function uSafe(c){return 1}
function a3Sky(c,r,Z,W,Hh,u){
  const cam=r.cam,hl=Math.hypot(cam.fx,cam.fz)||1,o={};a3P(cam.x+cam.fx/hl*900,cam.y,cam.z+cam.fz/hl*900,o);const hy=Math.max(Hh*.06,Math.min(Hh*.85,o.z>0?o.y:Hh*.3));
  const g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,Z.sky[0]);g.addColorStop(1,Z.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,hy+1);c.fillStyle=Z.sky[1];c.fillRect(0,hy,W,Hh-hy);
  if(!A3STAR){const R=a3rng(5);A3STAR=[];for(let i=0;i<90;i++){const a=R()*6.283,e=.08+R()*.9;A3STAR.push([Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e),R()])}A3CLD=[];for(let i=0;i<9;i++)A3CLD.push([R()*6.283,.12+R()*.3,.7+R()*.9,R()])}
  const sd=[Math.sin(A3SUN)*.9,.3,Math.cos(A3SUN)*.9];
  if(Z.dark){c.fillStyle="#fff";for(const t of A3STAR){a3P(cam.x+t[0]*600,cam.y+t[1]*600,cam.z+t[2]*600,o);if(o.z>0&&o.y<hy){c.globalAlpha=.35+.5*Math.abs(Math.sin(r.t*1.3+t[3]*9));c.fillRect(o.x,o.y,1.6*u,1.6*u)}}c.globalAlpha=1}
  a3P(cam.x+sd[0]*700,cam.y+sd[1]*700,cam.z+sd[2]*700,o);
  if(o.z>0){const rs=Z.dark?(Z.lava?"255,120,60":"190,200,255"):"255,236,170",gr=c.createRadialGradient(o.x,o.y,0,o.x,o.y,170*u);gr.addColorStop(0,"rgba("+rs+",.9)");gr.addColorStop(.18,"rgba("+rs+",.35)");gr.addColorStop(1,"rgba("+rs+",0)");c.fillStyle=gr;c.fillRect(o.x-170*u,o.y-170*u,340*u,340*u);c.fillStyle="rgb("+rs+")";c.beginPath();c.arc(o.x,o.y,(Z.dark?17:24)*u,0,6.283);c.fill()}
  const cc=Z.dark?"150,140,190":"255,255,255";
  for(let ci=0;ci<A3CLD.length;ci++){const cl=A3CLD[ci],a=cl[0]+r.t*.004*cl[2],e=cl[1];a3P(cam.x+Math.sin(a)*Math.cos(e)*700,cam.y+Math.sin(e)*700,cam.z+Math.cos(a)*Math.cos(e)*700,o);if(o.z<0||o.y>hy)continue;const sz=112*u*cl[2],alpha=Z.dark?.42:.78;a3SkyCloud(c,o.x,o.y,sz,sz*.31,alpha,Z.dark,r.t,ci)}
  const th=Math.atan2(cam.fx,cam.fz),mc=a3Hex(Z.sky[1]),rc=Z.pal.r;
  for(let L=0;L<3;L++){const mix=[.3,.5,.72][L],hgt=[.075,.055,.04][L]*Hh,fr=[2.3,3.7,6.1][L],ph=L*2.1,col=a3Mix(mc,[rc[0]*.8,rc[1]*.8,rc[2]*.85],mix);c.fillStyle="rgb("+(col[0]|0)+","+(col[1]|0)+","+(col[2]|0)+")";c.beginPath();c.moveTo(0,hy+2);for(let x=0;x<=W;x+=7){const az=th-Math.atan((x-W/2)/A3.F),h=(Math.sin(az*fr+ph)*.5+Math.sin(az*fr*2.7+ph*1.7)*.28+Math.sin(az*fr*6.1)*.12+.9)*.5;c.lineTo(x,hy-h*hgt*(1.4-L*.15)+2)}c.lineTo(W,hy+2);c.closePath();c.fill();
    if(Z.lava&&L==2){c.strokeStyle="rgba(255,120,50,.6)";c.lineWidth=2*u;c.stroke()}}
  return hy}
function a3Detail(c,r,Z,t,gx,gz,k,S2,vx,vy,d,u){
  if(d>30)return;const h1=((gx*2654435761)^(gz*40503))>>>0,n=d<14?3:1;const x0=vx[k],y0=vy[k],x1=vx[k+1],y1=vy[k+1],x2=vx[k+S2],y2=vy[k+S2];
  for(let i=0;i<n;i++){const hh=((h1>>>(i*5))&31)/31,hv=((h1>>>(i*5+3))&31)/31,px=x0+(x1-x0)*hh+(x2-x0)*hv*.8,py=y0+(y1-y0)*hh+(y2-y0)*hv*.8,sc=Math.max(1,(x1-x0)*.16);
    if(t==0){c.strokeStyle=hh>.5?"rgba(255,255,170,.4)":"rgba(20,60,20,.35)";c.lineWidth=Math.max(1,u*.9);c.beginPath();c.moveTo(px,py);c.lineTo(px+(hv-.5)*sc,py-sc*1.5);c.stroke();if(hv>.93&&d<18){c.fillStyle=hh>.5?"#ffd84a":"#ff8ab0";c.fillRect(px,py-sc,Math.max(1.5,sc*.5),Math.max(1.5,sc*.5))}}
    else if(t==2){c.fillStyle="rgba(120,90,50,.28)";c.fillRect(px,py,Math.max(1,sc*.5),Math.max(1,sc*.3))}
    else if(t==3){c.strokeStyle="rgba(30,30,40,.3)";c.lineWidth=u;c.beginPath();c.moveTo(px,py);c.lineTo(px+sc*.9,py+sc*.5);c.stroke()}
    else if(t==1){const sp=Math.sin(r.t*3+gx*2.1+gz*1.7+i);if(sp>.82){c.fillStyle=Z.lava?"rgba(255,230,120,.8)":"rgba(255,255,255,.65)";c.fillRect(px,py,Math.max(1.5,sc*.8),Math.max(1,sc*.25))}}
    else if(t==4){if(hh>.6){c.fillStyle="rgba(255,255,255,.55)";c.fillRect(px,py,Math.max(1,sc*.4),Math.max(1,sc*.4))}}}}
function a3Render(){
  const r=A3.run,c=A3.cx,W=A3.W,Hh=A3.H,u=A3.u,Z=a3Zone(r),p=r.p;a3Cam();
  if(r.shake>0){const s=r.shake*.5;r.cam.x+=(Math.random()-.5)*s;r.cam.y+=(Math.random()-.5)*s}
  const hz=a3Hex(Z.sky[1]);a3Sky(c,r,Z,W,Hh,u);
  // 地形
  const N=A3N,R=20,pcx=Math.round(p.x/A3C),pcz=Math.round(p.z/A3C),S2=2*R+1,vx=A3.vx&&A3.vx.length==S2*S2?A3.vx:(A3.vx=new Float32Array(S2*S2)),vy=A3.vy&&A3.vy.length==S2*S2?A3.vy:(A3.vy=new Float32Array(S2*S2)),vz=A3.vz&&A3.vz.length==S2*S2?A3.vz:(A3.vz=new Float32Array(S2*S2)),o={};
  for(let j=0;j<S2;j++)for(let i=0;i<S2;i++){const gx=pcx-R+i,gz=pcz-R+j,k=j*S2+i;if(gx<0||gz<0||gx>=N||gz>=N){vz[k]=-1;continue}a3P(gx*A3C,r.H[gz*N+gx],gz*A3C,o);vx[k]=o.x;vy[k]=o.y;vz[k]=o.z}
  const cells=A3.cells||(A3.cells=[]);cells.length=0;
  for(let j=0;j<S2-1;j++)for(let i=0;i<S2-1;i++){const k=j*S2+i;if(vz[k]<0||vz[k+1]<0||vz[k+S2]<0||vz[k+S2+1]<0)continue;cells.push([(vz[k]+vz[k+1]+vz[k+S2]+vz[k+S2+1])*.25,i,j])}
  cells.sort((a,b)=>b[0]-a[0]);
  const pal=Z.pal,fogK=r.wi==4?.6:1,tm=r.t,SL=[Math.sin(A3SUN)*.5,.8,Math.cos(A3SUN)*.5],sdp=Math.hypot(...SL),rock=pal.r;
  for(const[d,i,j]of cells){const gx=pcx-R+i,gz=pcz-R+j,k=j*S2+i,gi=gz*N+gx,t=r.T[gi];
    const hx=gx>0&&gx<N-1?r.H[gi-1]-r.H[gi+1]:0,hz2=gz>0&&gz<N-1?r.H[gi-N]-r.H[gi+N]:0,nl=Math.hypot(hx,4,hz2),dot=(hx*SL[0]+4*SL[1]+hz2*SL[2])/nl/sdp,sh=Math.max(.38,Math.min(1.3,.5+.62*dot)),steep=Math.min(1,Math.max(0,(Math.hypot(hx,hz2)-1.1)/1.6));
    const P=pal[t==1?"w":t==2?"a":t==3?"r":t==4?"i":"g"];let col=t==1?[P[0],P[1],P[2]]:a3Mix(P,rock,steep*.85);
    const nz=(((gx*73856093)^(gz*19349663))&255)/255-.5;let f=sh*(1+nz*.12)+Math.max(-.2,r.H[gi])*.03;
    if(t==1){f=1+Math.sin(tm*2+gx*.7+gz*.5)*.07;if(Z.lava)f=1.1+Math.sin(tm*3+gx+gz)*.22;if(!Z.lava&&gx>0&&gx<N-1&&gz>0&&gz<N-1&&(r.T[gi-1]!=1||r.T[gi+1]!=1||r.T[gi-N]!=1||r.T[gi+N]!=1))col=a3Mix(col,[235,245,255],.45)}
    if(r.Cr[gi]>0){f*=1-r.Cr[gi]*.42;if(r.Cr[gi]>.5)col=a3Mix(col,[50,38,30],.35)}
    col=[col[0]*f,col[1]*f,col[2]*f];const fg=Math.max(0,Math.min(1,(d-22)/(26*fogK)));if(fg>0)col=a3Mix(col,hz,fg*(r.wi==4?1:.92));
    const s="rgb("+(col[0]|0)+","+(col[1]|0)+","+(col[2]|0)+")";c.fillStyle=s;c.strokeStyle=s;c.lineWidth=1;c.beginPath();c.moveTo(vx[k],vy[k]);c.lineTo(vx[k+1],vy[k+1]);c.lineTo(vx[k+S2+1],vy[k+S2+1]);c.lineTo(vx[k+S2],vy[k+S2]);c.closePath();c.fill();c.stroke();
    if(fg<.5&&steep<.6)a3Detail(c,r,Z,t,gx,gz,k,S2,vx,vy,d,u)}
  // 地面特效
  for(const g of r.TG){const k=Math.min(1,g.t/g.tm),col=g.side=="e"?"255,70,60":"255,255,255";a3Ring(c,g.x,g.z,g.r,"rgba("+col+","+(.12+.22*k)+")","rgba("+col+",.8)",2*u);a3Ring(c,g.x,g.z,g.r*k,"rgba("+col+",.18)",null)}
  for(const f of r.FX){const k=f.t/f.m;if(f.k=="ring")a3Ring(c,f.x,f.z,f.r*(f.big?k:Math.min(1,k*1.6)),"rgba("+a3Hex(f.c).join(",")+","+(.35*(1-k))+")","rgba("+a3Hex(f.c).join(",")+","+(1-k)+")",(f.big?6:3)*u);else if(f.k=="arc"){const o2={},cc=a3Hex(f.c).join(",");c.beginPath();let first=1;for(let q=-1;q<=11;q++){const a=f.a-1.05+(q/10)*2.1,rr=q<0||q>10?0:f.r*Math.min(1,k*3);const px=f.x+Math.sin(a)*rr,pz=f.z+Math.cos(a)*rr;a3P(px,a3H(px,pz)+.1,pz,o2);if(o2.z<0)continue;if(first){c.moveTo(o2.x,o2.y);first=0}else c.lineTo(o2.x,o2.y)}c.closePath();c.fillStyle="rgba("+cc+","+(.55*(1-k))+")";c.fill()}}
  for(const f of r.FX)a3FxGround(c,f,f.t/f.m,u);
  for(const e of r.E){if(e.cs=="t"){const o1={},o2={},w=.8,nx=-e.dz*w,nz=e.dx*w,L=e.role=="B"?10:8;const A=[[e.x+nx,e.z+nz],[e.x-nx,e.z-nz],[e.x-nx+e.dx*L,e.z-nz+e.dz*L],[e.x+nx+e.dx*L,e.z+nz+e.dz*L]];c.beginPath();let ok=1;A.forEach((q,i)=>{a3P(q[0],a3H(q[0],q[1])+.1,q[1],o1);if(o1.z<0){ok=0;return}i?c.lineTo(o1.x,o1.y):c.moveTo(o1.x,o1.y)});if(ok){c.closePath();c.fillStyle="rgba(255,60,50,.3)";c.fill();c.strokeStyle="rgba(255,90,70,.8)";c.lineWidth=2;c.stroke()}}}
  if(r.shrine){const sh=r.shrine;a3Ring(c,sh.x,sh.z,2.4,"rgba(255,220,120,"+(.15+.1*Math.sin(r.t*4))+")","rgba(255,220,120,.9)",3*u)}
  // 實體排序
  const L=A3.list||(A3.list=[]);L.length=0;const pp={};
  for(const d of r.deco){const dx=d.x-p.x,dz=d.z-p.z;if(dx*dx+dz*dz>1400)continue;a3P(d.x,d.y,d.z,pp);if(pp.z>0)L.push([pp.z,0,d])}
  for(const e of r.E){a3P(e.x,e.y,e.z,pp);if(pp.z>0)L.push([pp.z,1,e])}
  for(const g of r.GM){a3P(g.x,g.y,g.z,pp);if(pp.z>0)L.push([pp.z,2,g])}
  for(const q of r.P){a3P(q.x,q.y,q.z,pp);if(pp.z>0)L.push([pp.z,3,q])}
  for(const q of r.EP){a3P(q.x,q.y,q.z,pp);if(pp.z>0)L.push([pp.z,4,q])}
  for(const q of r.PT){a3P(q.x,q.y,q.z,pp);if(pp.z>0)L.push([pp.z,5,q])}
  if(r.shrine){a3P(r.shrine.x,a3H(r.shrine.x,r.shrine.z),r.shrine.z,pp);if(pp.z>0)L.push([pp.z,6,r.shrine])}
  a3P(p.x,p.y,p.z,pp);L.push([pp.z,7,p]);
  L.sort((a,b)=>b[0]-a[0]);
  for(const[z,k,e]of L){const q={};
    if(k==0){a3P(e.x,e.y,e.z,q);a3Deco(c,e,q,z,Z,r)}
    else if(k==1){a3Shadow(c,e.x,e.z,e.sz*.4,.35);
      if(e.elite||e.boss){a3P(e.x,e.y,e.z,q);c.strokeStyle=e.boss?"rgba(255,80,60,.8)":"rgba(255,215,80,.85)";c.lineWidth=2*u;c.beginPath();c.ellipse(q.x,q.y,e.sz*.5*q.k,e.sz*.2*q.k,0,0,6.283);c.stroke()}
      const al=e.stun>0?.7:1;a3Sprite(c,e.id,0,e.x,e.y,e.z,e.sz,r.p.x<e.x,al,TC[e.types[0]],e.hf>0);
      if(e.slow>0||e.burn>0||e.psn>0){a3P(e.x,e.y+e.sz,e.z,q);c.font=(11*u)+"px sans-serif";c.textAlign="center";c.fillText((e.burn>0?"🔥":"")+(e.slow>0?"❄️":"")+(e.psn>0?"☠️":""),q.x,q.y)}
      if(e.hp<e.mx&&!e.boss){a3P(e.x,e.y+e.sz*1.02,e.z,q);const bw=e.sz*.7*q.k;c.fillStyle="rgba(0,0,0,.6)";c.fillRect(q.x-bw/2,q.y,bw,3*u);c.fillStyle=e.role=="h"?"#5f5":"#f55";c.fillRect(q.x-bw/2,q.y,bw*Math.max(0,e.hp/e.mx),3*u)}
      if(e.role=="h"||e.role=="z"||e.role=="s"||e.role=="u"||e.role=="c"){a3P(e.x,e.y+e.sz*1.15,e.z,q);c.font=(11*u)+"px sans-serif";c.textAlign="center";c.fillText({h:"💚",z:"🛡️",s:"🏹",u:"📯",c:"💢"}[e.role],q.x,q.y-3*u)}}
    else if(k==2){a3P(e.x,e.y+.5+Math.sin(r.t*5+e.x)*.12,e.z,q);const rr=(e.k=="x"?.2:e.k=="c"?.26:.3)*q.k;c.fillStyle=e.k=="x"?"#58f0ff":e.k=="c"?"#ffd84a":"#5f7";c.strokeStyle="#fff";c.lineWidth=1;c.beginPath();c.arc(q.x,q.y,Math.max(2,rr),0,6.283);c.fill();c.stroke()}
    else if(k==3)a3DrawProj(c,e,q,u,r,0)
    else if(k==4)a3DrawProj(c,e,q,u,r,1)
    else if(k==5){a3P(e.x,e.y,e.z,q);a3DrawPt(c,e,q,1-e.l/e.m,u)}
    else if(k==6){a3P(e.x,a3H(e.x,e.z),e.z,q);const h=4*q.k,w=.7*q.k;c.fillStyle="rgba(255,225,130,.9)";c.fillRect(q.x-w/2,q.y-h,w,h);const gr=c.createRadialGradient(q.x,q.y-h,0,q.x,q.y-h,h*.6);gr.addColorStop(0,"rgba(255,240,170,.9)");gr.addColorStop(1,"rgba(255,220,120,0)");c.fillStyle=gr;c.beginPath();c.arc(q.x,q.y-h,h*.6,0,6.283);c.fill()}
    else{a3Shadow(c,p.x,p.z,1.0,.4);const al=p.inv>0&&Math.floor(r.t*20)%2?.45:1;if(r.ultT>0){a3P(p.x,p.y+1,p.z,q);c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.arc(q.x,q.y,2.4*q.k,0,6.283);c.fill()}
      a3Sprite(c,r.id,r.s,p.x,p.y,p.z,2.5,p.face<0,al,"#4af",p.hurt>0);if(p.sh>0){a3P(p.x,p.y+1.1,p.z,q);c.strokeStyle="rgba(120,200,255,.85)";c.lineWidth=2*u;c.beginPath();c.arc(q.x,q.y,1.5*q.k,0,6.283);c.stroke()}if(r.p2&&window.coDraw)coDraw(c,r,u,q)}}
  for(const f of r.FX)if(f.k=="bolt"){const o1={},o2={};a3P(f.x,f.y,f.z,o1);a3P(f.x2,f.y2,f.z2,o2);if(o1.z<0||o2.z<0)continue;c.strokeStyle="#fff";c.lineWidth=3*u;c.globalAlpha=1-f.t/f.m;c.beginPath();c.moveTo(o1.x,o1.y);const n=6;for(let i=1;i<n;i++){const t=i/n;c.lineTo(o1.x+(o2.x-o1.x)*t+(Math.random()-.5)*14*u,o1.y+(o2.y-o1.y)*t+(Math.random()-.5)*14*u)}c.lineTo(o2.x,o2.y);c.stroke();c.strokeStyle=f.c;c.lineWidth=1.5*u;c.stroke();c.globalAlpha=1}
  for(const f of r.FX)if(f.k!="bolt"&&f.k!="ring"&&f.k!="arc"&&f.k!="crack")a3FxLate(c,f,u,r);
  for(const g of r.TG)if(g.fall||(g.side=="e"&&!g.dig))a3FallDraw(c,g,u,r);
  // 傷害數字
  c.textAlign="center";for(const t of r.TX){a3P(t.x,t.y,t.z,pp);if(pp.z<0)continue;c.globalAlpha=Math.max(0,1-t.l/.9);c.font="bold "+Math.max(10,Math.min(26,16*Math.min(1.4,pp.k/45)))*u+"px sans-serif";c.lineWidth=3*u;c.strokeStyle="rgba(0,0,0,.85)";c.strokeText(t.t,pp.x,pp.y);c.fillStyle=t.c;c.fillText(t.t,pp.x,pp.y);c.globalAlpha=1}
  a3Weath(c,r,W,Hh,u);a3HUD(c,r,W,Hh,u,Z)}
function a3Deco(c,d,q,z,Z,r){
  const s=q.k*d.s,k=d.k,P=Z.pal,F=(col,m)=>a3Fog(r,Z,[Math.min(255,col[0]*m),Math.min(255,col[1]*m),Math.min(255,col[2]*m)],z),x=q.x,y=q.y,fg=Math.max(0,1-Math.max(0,z-24)/22);if(fg<=.02)return;
  const sh=(w)=>{c.fillStyle="rgba(0,0,0,"+.22*fg+")";c.beginPath();c.ellipse(x+s*.35,y,w*s,w*s*.3,0,0,6.283);c.fill()};
  const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(x+p[0]*s,y-p[1]*s):c.moveTo(x+p[0]*s,y-p[1]*s));c.closePath();c.fill()};
  const circ=(cx,cy,rr,col)=>{c.fillStyle=col;c.beginPath();c.arc(x+cx*s,y-cy*s,rr*s,0,6.283);c.fill()};
  const G=P.g,gk=d.h>.5?1:.85;
  if(k==0){sh(1.1);poly([[-.12,0],[-.12,1],[.12,1],[.12,0]],F([90,60,40],1));for(let i=0;i<3;i++){const b=.7+i*1.0,w=1.5-i*.42,h=1.7;poly([[-w,b],[0,b+h],[0,b]],F(G,.62*gk));poly([[w,b],[0,b+h],[0,b]],F(G,.42*gk))}}
  else if(k==6){sh(1.4);poly([[-.15,0],[-.1,1.8],[.12,1.8],[.17,0]],F([96,64,40],1));circ(-.8,2.2,1,F(G,.55*gk));circ(.8,2.2,1,F(G,.5*gk));circ(0,2.9,1.25,F(G,.7*gk));circ(-.35,3.15,.7,F(G,.95*gk));circ(.4,2.4,.45,F(G,.85*gk))}
  else if(k==7){sh(1);c.strokeStyle=F([120,90,60],1);c.lineWidth=Math.max(2,.26*s);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+.1*s,y-2*s,x+.7*s,y-3.7*s);c.stroke();for(let i=0;i<7;i++){const a=i/7*6.283,ex=x+.7*s+Math.cos(a)*1.9*s,ey=y-3.7*s+Math.sin(a)*.5*s+.9*s*(Math.abs(Math.cos(a)));c.strokeStyle=F(G,.9);c.lineWidth=Math.max(2,.22*s);c.beginPath();c.moveTo(x+.7*s,y-3.7*s);c.quadraticCurveTo(x+.7*s+Math.cos(a)*1.1*s,y-4.4*s,ex,ey);c.stroke()}}
  else if(k==8){sh(.8);c.strokeStyle=F([84,70,62],1);c.lineCap="round";c.lineWidth=Math.max(2,.22*s);c.beginPath();c.moveTo(x,y);c.lineTo(x+.1*s,y-1.8*s);c.stroke();c.lineWidth=Math.max(1.5,.12*s);c.beginPath();c.moveTo(x+.1*s,y-1.2*s);c.lineTo(x-.8*s,y-2.3*s);c.moveTo(x+.1*s,y-1.7*s);c.lineTo(x+.9*s,y-2.7*s);c.moveTo(x+.1*s,y-1.8*s);c.lineTo(x,y-3*s);c.stroke();c.lineCap="butt"}
  else if(k==1){sh(1.1);const R=P.r;poly([[-1,0],[-.8,.7],[-.15,1.15],[.7,.9],[1,0]],F(R,.95));poly([[-.8,.7],[-.15,1.15],[0,.45],[-1,0]],F(R,1.25));poly([[.7,.9],[1,0],[.05,0],[0,.45]],F(R,.65));if(d.h>.6)poly([[-.6,.62],[-.15,1.1],[.2,1],[-.1,.7]],F(G,.8))}
  else if(k==2){sh(1);const R=P.r;poly([[-.55,0],[-.5,2.6],[.5,2.6],[.55,0]],F(R,.85));poly([[-.55,0],[-.5,2.6],[-.2,2.6],[-.2,0]],F(R,1.2));poly([[-.7,2.6],[.7,2.6],[.6,3],[-.6,3]],F(R,1.05));for(let i=1;i<4;i++)poly([[-.55,i*.65],[.55,i*.65],[.55,i*.65+.05],[-.55,i*.65+.05]],F(R,.55));if(Z.rift){c.globalCompositeOperation="lighter";circ(0,1.6,.22,"rgba("+a3Hex(TC[Z.t]).join(",")+",.9)");c.globalCompositeOperation="source-over"}}
  else if(k==3){const C=a3Hex(TC[Z.t!=null?Z.t:r.types[0]]);sh(.7);c.globalCompositeOperation="lighter";const g=c.createRadialGradient(x,y-s,0,x,y-s,1.8*s);g.addColorStop(0,"rgba("+C.join(",")+",.55)");g.addColorStop(1,"rgba("+C.join(",")+",0)");c.fillStyle=g;c.beginPath();c.arc(x,y-s,1.8*s,0,6.283);c.fill();c.globalCompositeOperation="source-over";poly([[0,2.4],[-.5,1.1],[0,0],[.5,1.1]],F(C,1.1));poly([[0,2.4],[-.5,1.1],[0,1.2]],F(C,1.5));poly([[0,2.4],[.5,1.1],[0,1.2]],F(C,.75));poly([[.5,0],[.9,1.1],[.5,1.7],[.2,.9]],F(C,.9))}
  else if(k==4){sh(1);circ(-.5,.35,.55,F(G,.6*gk));circ(.5,.35,.5,F(G,.55*gk));circ(0,.6,.65,F(G,.8*gk));circ(-.15,.8,.3,F(G,1.05))}
  else if(k==5){c.strokeStyle=F(G,.55);c.lineWidth=Math.max(1,.05*s);for(let i=0;i<7;i++){const dx=(i-3)*.18;c.beginPath();c.moveTo(x+dx*s,y);c.lineTo(x+dx*s*1.5,y-.5*s-(i%3)*.12*s);c.stroke()}const cl=d.h>.66?"#ff8ab0":d.h>.33?"#ffe05a":"#fff";for(let i=0;i<5;i++)circ((i-2)*.24,.5+(i%3)*.12,.09,F(i%2?[255,220,90]:(cl=="#fff"?[255,255,255]:cl=="#ff8ab0"?[255,138,176]:[255,224,90]),1))}
  else if(k==9){sh(.5);poly([[-.07,0],[-.07,.55],[.07,.55],[.07,0]],F([210,200,190],1));c.globalCompositeOperation="lighter";circ(0,.65,.9,"rgba(120,255,200,.18)");c.globalCompositeOperation="source-over";c.fillStyle=F([90,230,180],1);c.beginPath();c.ellipse(x,y-.6*s,.45*s,.26*s,0,Math.PI,0);c.fill();circ(-.15,.7,.05,"rgba(255,255,255,.8)");circ(.12,.66,.04,"rgba(255,255,255,.8)")}
  else if(k==10){sh(.7);const C=Z.lava?[255,110,40]:a3Hex(TC[Z.t!=null?Z.t:1]),R=P.r;for(const[o,h]of[[-.5,1.3],[0,2.3],[.5,1.5]]){poly([[o-.35,0],[o,h],[o+.35,0]],F(R,.55));poly([[o,h],[o+.35,0],[o+.05,0]],F(R,.35));c.strokeStyle="rgba("+C.join(",")+",.8)";c.lineWidth=Math.max(1,.04*s);c.beginPath();c.moveTo(x+(o-.35)*s,y);c.lineTo(x+o*s,y-h*s);c.stroke()}}
  else if(k==11){sh(.6);c.fillStyle=F([84,150,84],1);c.beginPath();c.roundRect?c.roundRect(x-.22*s,y-1.8*s,.44*s,1.8*s,.2*s):c.rect(x-.22*s,y-1.8*s,.44*s,1.8*s);c.fill();c.beginPath();c.roundRect?c.roundRect(x+.2*s,y-1.3*s,.5*s,.2*s,.1*s):c.rect(x+.2*s,y-1.3*s,.5*s,.2*s);c.fill();c.beginPath();c.roundRect?c.roundRect(x+.55*s,y-1.9*s,.2*s,.7*s,.1*s):c.rect(x+.55*s,y-1.9*s,.2*s,.7*s);c.fill()}
  else if(k==12){c.strokeStyle=F([255,120,140],1);c.lineCap="round";c.lineWidth=Math.max(2,.12*s);for(const[a,h]of[[-.5,1],[0,1.5],[.5,.9]]){c.beginPath();c.moveTo(x+a*.3*s,y);c.lineTo(x+a*s,y-h*s);c.lineTo(x+a*s*1.5,y-h*s*1.3);c.stroke()}c.lineCap="butt"}
  else if(k==13){c.strokeStyle=F(G,1.15);c.lineWidth=Math.max(1,.06*s);for(let i=0;i<7;i++){const dx=(i-3)*.14,sw=Math.sin(r.t*1.5+i+d.x)*.1;c.beginPath();c.moveTo(x+dx*s,y);c.lineTo(x+(dx*1.6+sw)*s,y-1.3*s-(i%3)*.2*s);c.stroke()}}
  else{c.globalCompositeOperation="lighter";const g=c.createRadialGradient(x,y,0,x,y,1.2*s);g.addColorStop(0,"rgba(255,160,60,.9)");g.addColorStop(1,"rgba(255,60,20,0)");c.fillStyle=g;c.beginPath();c.ellipse(x,y,1.2*s,.5*s,0,0,6.283);c.fill();c.globalCompositeOperation="source-over";const fl=Math.sin(r.t*8+d.x);poly([[-.15,0],[0,.5+fl*.15],[.15,0]],"rgba(255,200,80,.9)")}
}
function a3Amb(r,dt){const Z=a3Zone(r),p=r.p;if(r.PT.length>340||Math.random()>dt*30)return;const a=Math.random()*6.283,d=4+Math.random()*16,x=p.x+Math.cos(a)*d,zz=p.z+Math.sin(a)*d;if(x<2||zz<2||x>A3N*2-2||zz>A3N*2-2)return;
  const gh=a3H(x,zz),C=Z.rift?TC[Z.t]:Z.lava?"#ff8a3a":Z.dark?"#9fffd0":Z.ice?"#e8f6ff":(r.zi==1?"#d8c49a":"#fff6b0");
  r.PT.push({x,y:gh+(Z.lava?.2:.6+Math.random()*1.6),z:zz,vx:(Math.random()-.5)*.6,vy:Z.lava?1.4+Math.random():.15+Math.random()*.3,vz:(Math.random()-.5)*.6,l:0,m:4+Math.random()*3,c:C,s:.09+Math.random()*.08,g:0})}
function a3Fog(r,Z,col,d){const f=Math.max(0,Math.min(1,(d-20)/24));const m=a3Mix(col,a3Hex(Z.sky[1]),f*.9);return"rgb("+(m[0]|0)+","+(m[1]|0)+","+(m[2]|0)+")"}
function a3Weath(c,r,W,Hh,u){const w=A3W[r.wi];c.fillStyle=w.tn;c.fillRect(0,0,W,Hh);
  if(w.rain){c.strokeStyle="rgba(190,210,255,.5)";c.lineWidth=1.2*u;c.beginPath();for(let i=0;i<70;i++){const x=((i*73+r.t*185)%(W+40))-20,y=((i*127+r.t*510)%(Hh+24))-12;c.moveTo(x,y);c.lineTo(x-4*u,y+16*u)}c.stroke()}
  else if(w.snow){c.fillStyle="rgba(255,255,255,.8)";for(let i=0;i<50;i++){const x=(i*97%W+Math.sin(r.t*.7+i)*9+W)%W,y=(i*151+r.t*(18+i%5)*8)%(Hh+8);c.fillRect(x,y,2.2*u,2.2*u)}}
  else if(w.sand){c.strokeStyle="rgba(220,180,110,.35)";c.lineWidth=1.5*u;c.beginPath();for(let i=0;i<40;i++){const x=((i*61+r.t*150)%(W+40))-20,y=(i*83%Hh);c.moveTo(x,y);c.lineTo(x+30*u,y+3*u)}c.stroke()}
  if(r.flash>0){c.fillStyle="rgba(255,255,255,"+Math.min(.7,r.flash)+")";c.fillRect(0,0,W,Hh)}
  if(r.p.hurt>0){c.fillStyle="rgba(255,0,0,"+r.p.hurt*.8+")";c.fillRect(0,0,W,Hh)}
  const vg=c.createRadialGradient(W/2,Hh/2,Hh*.35,W/2,Hh/2,Hh*.85);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.4)");c.fillStyle=vg;c.fillRect(0,0,W,Hh)}
function a3HUD(c,r,W,Hh,u,Z){const p=r.p,m=Math.floor(r.t/60),s=Math.floor(r.t%60);c.textBaseline="alphabetic";
  const bar=(x,y,w,h,k,col,bg)=>{c.fillStyle=bg||"rgba(0,0,0,.55)";c.fillRect(x,y,w,h);c.fillStyle=col;c.fillRect(x,y,w*Math.max(0,Math.min(1,k)),h)};
  c.font="bold "+12*u+"px sans-serif";c.textAlign="left";c.fillStyle="#fff";c.fillText(r.name+"  Lv"+r.lv,10*u,16*u);
  bar(10*u,20*u,170*u,13*u,p.hp/p.mx,p.hp/p.mx<.3?"#f44":"#4ce06a");c.fillStyle="#fff";c.font=11*u+"px sans-serif";c.fillText(Math.ceil(p.hp)+" / "+p.mx,14*u,30.5*u);
  bar(10*u,36*u,170*u,5*u,r.xp/r.need,"#58d8ff");
  for(let i=0;i<p.sh;i++){c.fillText("🛡️",10*u+i*16*u,56*u)}
  c.textAlign="center";c.font="bold "+16*u+"px sans-serif";c.fillStyle="#fff";c.strokeStyle="rgba(0,0,0,.7)";c.lineWidth=3*u;c.strokeText(m+":"+String(s).padStart(2,"0"),W/2,20*u);c.fillText(m+":"+String(s).padStart(2,"0"),W/2,20*u);
  c.font=10*u+"px sans-serif";c.fillText(Z.n+(r.mode=="s"?"（第"+(r.loop+1)+"輪）":"")+"　"+A3W[r.wi].ic+A3W[r.wi].n,W*.67,35*u);
  const sf=a3Surf(r,p.x,p.z);c.fillText("地形："+sf[0]+(p.y-a3H(p.x,p.z)>.9?"・高處+15%":""),W*.67,48*u);
  c.textAlign="right";c.font=12*u+"px sans-serif";c.fillText("擊倒 "+r.kills,W-10*u,16*u);c.fillText("🪙 "+r.coins,W-10*u,32*u);c.fillText("敵 "+r.E.length,W-10*u,48*u);
  // 招式欄
  c.textAlign="center";r.SL.forEach((s,i)=>{const x=10*u+i*40*u,y=Hh-52*u,w=36*u;c.fillStyle="rgba(10,14,30,.75)";c.fillRect(x,y,w,w);c.fillStyle=TC[s.ty];c.fillRect(x,y,w,4*u);
    c.fillStyle="#fff";c.font="bold "+9*u+"px sans-serif";c.fillText(s.n.slice(0,3),x+w/2,y+16*u);c.font=8*u+"px sans-serif";c.fillText("Lv"+s.lv+(s.evo?"★":"")+(s.fuse?"🔗":""),x+w/2,y+28*u);
    const k=Math.max(0,s.cd/a3Cool(s));if(k>0){c.fillStyle="rgba(0,0,0,.55)";c.fillRect(x,y+w*(1-k),w,w*k)}});
  // 大招／閃避
  c.textAlign="left";c.font=10*u+"px sans-serif";c.fillStyle="#fff";c.fillText("終極 "+(r.ult>=100?"（R／⚡）":Math.floor(r.ult)+"%"),10*u,Hh-8*u);bar(70*u,Hh-17*u,110*u,8*u,r.ult/100,r.ult>=100?"#ffd34a":"#a86cff");
  c.fillText("閃避 "+(p.dcd>0?p.dcd.toFixed(1)+"s":"就緒"),190*u,Hh-8*u);
  if(r.boss){const b=r.boss,bw=Math.min(W*.6,360*u),x=W/2-bw/2;bar(x,60*u,bw,12*u,b.hp/b.mx,r.boss.rift?"#c04aff":"#ff5a4a");c.textAlign="center";c.fillStyle="#fff";c.font="bold "+11*u+"px sans-serif";c.fillText((b.rift?"傳說・":"守護者・")+N[b.id-1]+"　"+TY[b.types[0]],W/2,70*u)}
  if(r.phase=="zone"&&r.mode=="c"&&r.zt>60){c.textAlign="center";c.font=10*u+"px sans-serif";c.fillStyle="rgba(255,255,255,.8)";c.fillText("守護者將在 "+Math.max(0,Math.ceil(100-r.zt))+" 秒後現身",W/2,62*u)}
  if(r.shrine){const q={};a3P(r.shrine.x,2,r.shrine.z,q);if(q.z>0&&(q.x<0||q.x>W||q.y<0||q.y>Hh)){const a=Math.atan2(r.shrine.x-p.x,r.shrine.z-p.z)-r.cyaw+Math.PI;c.save();c.translate(W/2+Math.sin(a)*W*.3,Hh*.45-Math.cos(a)*Hh*.28);c.font=22*u+"px sans-serif";c.fillText("⛩️",0,0);c.restore()}}
  if(r.bt>0){c.textAlign="center";c.globalAlpha=Math.min(1,r.bt);c.font="bold "+17*u+"px sans-serif";c.lineWidth=4*u;c.strokeStyle="rgba(0,0,0,.8)";c.strokeText(r.banner,W/2,Hh*.3);c.fillStyle="#ffe9a8";c.fillText(r.banner,W/2,Hh*.3);c.globalAlpha=1}
  if(A3.joyO){c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=3*u;c.beginPath();c.arc(A3.joyO.x*A3.dpr,A3.joyO.y*A3.dpr,44*A3.dpr,0,6.283);c.stroke();c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.arc((A3.joyO.x+(A3.joy?A3.joy.x:0)*44)*A3.dpr,(A3.joyO.y+(A3.joy?A3.joy.y:0)*44)*A3.dpr,18*A3.dpr,0,6.283);c.fill()}}
// ---------- UI／輸入／選單 ----------
function a3Build(){if(A3.root)return;const rt=document.createElement("div");rt.className="a3root";rt.innerHTML='<canvas class=a3cv></canvas><div class=a3ov style="display:none"></div><div class=a3bt><button id=a3j>跳</button><button id=a3d>閃</button><button id=a3u>⚡</button></div><button class=a3pz id=a3p>⏸</button>';
  A3.root=rt;A3.cv=rt.querySelector(".a3cv");A3.ov=rt.querySelector(".a3ov");A3.cx=A3.cv.getContext("2d");const cv=A3.cv;
  const pr=(id,f)=>{const b=rt.querySelector(id);b.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();f()})};
  pr("#a3j",()=>{A3.jumpReq=1;setTimeout(()=>{if(!(A3.k||{}).space)A3.jh=0},60)});pr("#a3d",()=>{A3.dashReq=1});pr("#a3u",()=>a3Ult());pr("#a3p",()=>a3Pause());
  const pos=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top,b.width]};
  cv.addEventListener("pointerdown",e=>{if(!A3.run||A3.run.pause)return;cv.setPointerCapture(e.pointerId);const[x,y,w]=pos(e);if(x<w*.5){A3.joyO={x,y,id:e.pointerId};A3.joy={x:0,y:0}}else A3.cam0={x,y,id:e.pointerId};e.preventDefault()});
  cv.addEventListener("pointermove",e=>{const[x,y]=pos(e);if(A3.joyO&&e.pointerId==A3.joyO.id){let dx=x-A3.joyO.x,dy=y-A3.joyO.y;const m=Math.hypot(dx,dy),R=44;if(m>R){A3.joyO.x+=dx/m*(m-R);A3.joyO.y+=dy/m*(m-R);dx=dx/m*R;dy=dy/m*R}const q=Math.min(1,Math.hypot(dx,dy)/R);A3.joy=q<.12?{x:0,y:0}:{x:dx/R,y:dy/R}}
    else if(A3.cam0&&e.pointerId==A3.cam0.id&&A3.run){A3.run.cyaw-=(x-A3.cam0.x)*.009;A3.run.cp=Math.max(.18,Math.min(1.1,A3.run.cp+(y-A3.cam0.y)*.005));A3.cam0.x=x;A3.cam0.y=y}});
  const up=e=>{if(A3.joyO&&e.pointerId==A3.joyO.id){A3.joyO=null;A3.joy=null}if(A3.cam0&&e.pointerId==A3.cam0.id)A3.cam0=null};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{if(A3.run){A3.run.cd=Math.max(6,Math.min(18,A3.run.cd+e.deltaY*.01));e.preventDefault()}},{passive:false});
  window.addEventListener("resize",a3Resize)}
function a3Resize(){if(!A3||!A3.root||!A3.root.isConnected)return;const cv=A3.cv,b=A3.root.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);A3.dpr=dpr;cv.width=Math.max(200,Math.round(b.width*dpr));cv.height=Math.max(200,Math.round(b.height*dpr));A3.W=cv.width;A3.H=cv.height;A3.u=Math.max(.6,A3.H/560);A3.F=Math.min(A3.H,A3.W*1.3)*.85}
function a3Mount(){const ph=$("a3ph");if(!ph)return;a3Build();ph.replaceWith(A3.root);a3Resize();
  if(A3.run&&!A3.raf){A3.lt=performance.now();A3.raf=requestAnimationFrame(a3Loop)}
  if(A3.run&&A3.ph=="run"&&A3.run.pause&&A3.ov.style.display=="none")a3Pause()}
function a3Pause(){const r=A3.run;if(!r||r.over||r.pause)return;a3Over(`<div class=a3t>⏸ 暫停</div><button class=a3c onclick="a3Close()"><span class=a3i>▶</span><span><b>繼續</b></span></button><button class=a3c onclick="a3Quit()"><span class=a3i>🏁</span><span><b>結束挑戰並結算</b><br><small>已獲得的競技點與金幣會保留</small></span></button><div class=a3h>操作：WASD／搖桿移動　空白鍵／「跳」跳躍（可二段）　Shift／「閃」閃避（無敵）　R／⚡ 終極招式　拖曳右半邊／Q E 轉動視角　滾輪縮放</div>`)}
function a3Quit(){const r=A3.run;a3Close();if(r&&!r.over)a3End("quit")}
function a3Menu(){if(A3){A3.ph="menu";if(A3.run)A3.run.over=A3.run.over||"x";A3.run=null;if(A3.ov){A3.ov.style.display="none";A3.ov.innerHTML=""}}draw()}
function a3Go(){a3Build();const m=A3.roll||a3Roll();A3.roll=null;a3Start(A3.mode,m);draw()}
function a3Reroll(){if((A3.rr||0)<=0)return;A3.rr--;A3.roll=a3Roll();draw()}
function a3Mode(m){A3.mode=m;draw()}
function a3Buy(k){const g=a3Up(),l=g.up[k]||0,def=A3UP.find(x=>x[0]==k),c=a3UpCost(k,l);if(l>=def[3]||g.coin<c)return;g.coin-=c;g.up[k]=l+1;draw()}
function a3S(){
  if(!A3)A3={ph:"menu",mode:"c",sel:null,k:{},run:null};
  if(A3.ph=="run"||A3.ph=="end")return`<div id=a3ph></div>`;
  const g=a3Up();if(!G.team.length)return`<h3>🌐 3D 倖存競技場</h3><div class=card>需要至少一隻隊伍寶可夢。</div>`+bt("返回","go('home')");
  if(!A3.roll){A3.roll=a3Roll();A3.rr=3}
  const m=A3.roll,mv=mvs(m).filter(x=>x[2]>0).slice(0,3).map(x=>`<span class=chip style="background:${TC[x[1]]};color:#000">${x[0]}</span>`).join(" ");
  const team=`<div class=card style="display:flex;align-items:center;gap:10px;border-color:#ffd34a">${owI(m.id,m.s,72)}<div style=flex:1><b style="font-size:17px">${LG.includes(m.id)?"🌟 ":""}${N[m.id-1]}${m.s?"（色違）":""}</b> Lv${m.L} ${tb(m.id)}<br><small>HP ${Math.round((mh(m)*1.3+90)*(1+.06*(g.up.hp||0)))}　起始招式：</small> ${mv||"—"}<br><small>每次挑戰都會隨機抽出夥伴（任何寶可夢都有機會，包含傳說），等級＝你隊伍的最高等級</small></div></div>`+bt("🎲 重抽夥伴（剩 "+A3.rr+" 次）","a3Reroll()",A3.rr<=0);
  const ups=A3UP.map(([k,n,d,mx])=>{const l=g.up[k]||0,c=a3UpCost(k,l);return`<div class=card style="display:flex;align-items:center;gap:8px"><div style=flex:1><b>${n}</b> Lv${l}/${mx}<br><small>${d}</small></div>${bt(l>=mx?"已滿":"🪙"+c,"a3Buy('"+k+"')",l>=mx||g.coin<c)}</div>`}).join("");
  const rec=g.rec.length?g.rec.map(x=>`<small>${x.d}　${x.m=="c"?"經典":"生存"}　${x.n}　${Math.floor(x.t/60)}分${x.t%60}秒　Lv${x.lv}　擊倒${x.k}${x.w?" 🏆通關":""}</small>`).join("<br>"):"<small>還沒有紀錄</small>";
  const lg=Object.keys(g.rg).length;
  return`<h3>🌐 3D 倖存競技場</h3><div class=card><small>3D 地形有高低差，可以跳躍、二段跳、閃避。夥伴會自動攻擊，你負責走位、閃避與選擇強化。<br>
• <b>屬性相剋</b>：招式對敵人的屬性有倍率，敵人也會用屬性打你<br>• <b>天氣與地形</b>：下雨水系增強、沙暴地面／岩石增強；水面、沙地、岩地、冰面也有加成<br>• <b>升級三選一</b>：新招式、招式強化、進化招式、道具<br>• <b>羈絆</b>：擊敗守護者後，把兩招融合成一格同時發射<br>• <b>可破壞地面</b>：震地、天降、守護者的重擊會留下彈坑<br>• 經典：5 個區域各有守護者，最後挑戰「傳說裂隙」（通關後可從擊敗的守護者中選一隻帶回家）　生存：無限輪迴，比存活時間</small></div>
<div class=card><b>🪙 競技點：${g.coin}</b>　<small>最佳生存 ${Math.floor(g.best.s/60)}分${g.best.s%60}秒　經典通關 ${g.best.c} 次　裂隙首通 ${lg}/18</small></div>
<h4>本次出戰夥伴（隨機）</h4>${team}<h4>選擇模式</h4>
<div class=card style="display:flex;gap:8px">${bt("⚔️ 經典（區域＋傳說裂隙）","a3Mode('c')",0,A3.mode=="c"?"pri":"")}${bt("♾️ 生存（無限輪迴）","a3Mode('s')",0,A3.mode=="s"?"pri":"")}</div>
${bt("▶ 帶著「"+N[m.id-1]+"」開始（"+(A3.mode=="c"?"經典":"生存")+"）","a3Go()",0,"pri")}
<h4>永久強化</h4>${ups}<h4>本機紀錄</h4><div class=card>${rec}<br><small>（排行榜為本機紀錄，線上共鬥／全球排名無法在單機網頁實現）</small></div>`+bt("返回","go('home')")}
{const _d=draw;draw=function(){_d.apply(this,arguments);if(S=="a3")a3Mount()}}
document.addEventListener("keydown",e=>{if(S!="a3"||!A3||!A3.run||A3.ph!="run")return;const k=e.key.toLowerCase(),M={w:"w",a:"a",s:"s",d:"d",arrowup:"w",arrowdown:"s",arrowleft:"q",arrowright:"e",q:"q",e:"e"};if(k==" "){A3.k.space=1;e.preventDefault()}else if(k=="shift")A3.k.shift=1;else if(k=="r")a3Ult();else if(k=="escape")a3Pause();else if(M[k]){A3.k[M[k]]=1;if(k.startsWith("arrow"))e.preventDefault()}});
document.addEventListener("keyup",e=>{if(!A3||!A3.k)return;const k=e.key.toLowerCase(),M={w:"w",a:"a",s:"s",d:"d",arrowup:"w",arrowdown:"s",arrowleft:"q",arrowright:"e",q:"q",e:"e"};if(k==" ")A3.k.space=0;else if(k=="shift")A3.k.shift=0;else if(M[k])A3.k[M[k]]=0});
window.addEventListener("blur",()=>{if(A3)A3.k={}});
{const st=document.createElement("style");st.textContent=`.a3root{position:relative;width:100%;max-width:820px;height:min(74vh,640px);min-height:380px;margin:6px auto;background:#000;border-radius:12px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
.a3cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.a3ov{position:absolute;inset:0;background:rgba(8,10,24,.8);flex-direction:column;justify-content:center;align-items:center;gap:9px;padding:12px;overflow:auto;z-index:5}
.a3t{font-size:18px;font-weight:bold;color:#ffe9a8;margin-bottom:4px;text-align:center}
.a3c{display:flex!important;align-items:center;gap:12px;width:min(520px,94%);text-align:left;background:linear-gradient(#2d3548,#252c40)!important;border:2px solid #667!important;border-radius:12px!important;padding:10px 14px!important;color:#fff;font-size:14px;line-height:1.5;margin:0!important}
.a3i{font-size:28px;flex:none}.a3c small{color:#b9c2da}.a3h{color:#9aa6c4;font-size:12px;max-width:520px;text-align:center;line-height:1.6}
.a3bt{position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:10px;z-index:3}
.a3bt button{width:62px;height:62px;border-radius:50%;border:2px solid rgba(255,255,255,.6);background:rgba(30,40,70,.55);color:#fff;font-size:18px;font-weight:bold;margin:0;padding:0}
.a3pz{position:absolute;left:auto;right:8px;top:62px;width:34px;height:34px;border-radius:8px;border:1px solid rgba(255,255,255,.5);background:rgba(20,28,50,.55);color:#fff;margin:0;padding:0;z-index:3}`;document.head.appendChild(st)}
// 入口按鈕
{const _h=home;home=function(){const h=_h.apply(this,arguments);return G.team.length?h+bt("🌐 3D倖存競技場","go('a3')"):h}}

// ---------- 專屬特效（v93）----------
function a3NH(s){let h=0;for(const ch of s||"")h=(h*31+ch.charCodeAt(0))>>>0;return h}
function a3Kw(n,h){n=n||"";if(/斬|刀|爪|切|劈|鐮|翼|啄/.test(n))return"cres";if(/針|箭|刺|槍|彈|錐/.test(n))return"dart";if(/輪|旋|渦|環|圈/.test(n))return"wheel";if(/爆|炸|砲|炮|轟|隕/.test(n))return"star";return["a","b","c"][h%3]}
const A3TR={0:["star",.5,.3,1],1:["smoke",-2.5,.45,1.2],2:["drop",6,.4,.9],3:["leaf",1.5,.5,1],4:["spark",0,.2,1],5:["shard",2,.5,.9],6:["star",0,.25,1],7:["o",-1.5,.6,1.1],8:["rock",8,.45,.8],9:["leaf",-.5,.5,.9],10:["star",-1,.45,1],11:["o",0,.35,.7],12:["rock",8,.45,.9],13:["smoke",-2,.6,1.3],14:["spark",0,.35,1],15:["smoke",-.5,.5,1.3],16:["spark",3,.3,1],17:["star",-1.5,.6,1]};
const A3PC={0:"#fff",1:"#ffd24a",2:"#bfe4ff",3:"#c9f58a",4:"#fff",5:"#fff",6:"#ffd0b0",7:"#d9a0ff",8:"#8a6a3a",9:"#fff",10:"#ffd0e8",11:"#d4f070",12:"#8a7a50",13:"#c9a8ff",14:"#7fb0ff",15:"#c03050",16:"#fff",17:"#fff"};
function a3PS(x,y,z,vx,vy,vz,m,c,s,g,sh){const r=A3.run;if(r.PT.length>400)return;r.PT.push({x,y,z,vx,vy,vz,l:0,m,c,s,g,sh})}
function a3Trail(q,enemy){const r=A3.run,T=A3TR[q.ty]||A3TR[0];if(r.PT.length>380||Math.random()>.7)return;const rad=(q.rad||.5);
  const col=Math.random()<.4?(A3PC[q.ty]||"#fff"):(q.col||TC[q.ty]);const j=()=>(Math.random()-.5)*.5;
  a3PS(q.x+j()*rad,q.y+j()*rad,q.z+j()*rad,j()*1.2,T[1]<0?1.2:j(),j()*1.2,T[2]*(.7+Math.random()*.6),col,.12*T[3]+Math.random()*.1,T[1],T[0])}
// 命中／爆發
function a3Impact(x,y,z,ty,sz,big){const r=A3.run,T=A3TR[ty]||A3TR[0],col=TC[ty],pc=A3PC[ty]||"#fff",n=Math.round((6+sz*4)*(big?1.8:1)),sp=3+sz*2.2;
  for(let i=0;i<n;i++){const a=Math.random()*6.283,s=sp*(.4+Math.random()*.8);let c=Math.random()<.5?col:pc;
    let vy=Math.random()*sp*.9,g=T[1]==0?3:T[1],sh=T[0],m=T[2]*1.6*(.7+Math.random()*.6),sz2=(.14+Math.random()*.2)*T[3];
    if(ty==1){vy=1+Math.random()*3;g=-2.5;sh=i%3?"smoke":"o"}
    else if(ty==2){vy=2+Math.random()*sp;g=9;sh="drop"}
    else if(ty==3){g=1.5;sh="leaf"}
    else if(ty==4||ty==16||ty==14){sh="spark";g=0;m*=.7}
    else if(ty==5){sh="shard";g=5}
    else if(ty==6){sh="star";g=0;m*=.6}
    else if(ty==8||ty==12){sh="rock";g=11;vy=3+Math.random()*sp}
    else if(ty==9){sh="leaf";g=-.5;c="#fff"}
    else if(ty==13||ty==15){sh="smoke";g=-1.5}
    else if(ty==17||ty==10||ty==0){sh="star";g=-1.2}
    a3PS(x,y,z,Math.cos(a)*s,vy,Math.sin(a)*s,m,c,sz2,g,sh)}
  r.FX.push({k:"flash",x,y,z,t:0,m:.18+sz*.05,c:col,s:sz*(big?2.2:1.2)});
  if(ty==8||ty==12||ty==6&&big)a3CrackFx(x,z,sz*1.4,ty==6?"#fff":"#2a1a0a");
  if(ty==10||ty==14||ty==17||ty==5&&big)r.FX.push({k:"ring",x,z,r:sz*1.1,t:0,m:.35,c:col,y})}
function a3CrackFx(x,z,R,col){const r=A3.run,ln=[],n=7+(Math.random()*4|0);for(let i=0;i<n;i++){const a=Math.random()*6.283,L=R*(.5+Math.random()*.7),mid=.4+Math.random()*.2,j=(Math.random()-.5)*.6;ln.push([a,L,j,mid])}
  r.FX.push({k:"crack",x,z,t:0,m:1.1,ln,c:col,R})}
function a3Cone(p,ang,R,ty){const r=A3.run,T=A3TR[ty]||A3TR[0];for(let i=0;i<14;i++){const a=ang+(Math.random()-.5)*2,d=R*(.3+Math.random()*.8);const px=p.x+Math.sin(a)*d,pz=p.z+Math.cos(a)*d;
    a3PS(px,p.y+.8+Math.random()*.8,pz,Math.sin(a)*4,ty==1?1.5:Math.random()*2,Math.cos(a)*4,T[2]*1.4,Math.random()<.5?TC[ty]:(A3PC[ty]||"#fff"),(.16+Math.random()*.2)*T[3],T[1],T[0])}
  r.FX.push({k:"slash",x:p.x,y:p.y+1,z:p.z,a:ang,r:R*.9,t:0,m:.25,c:TC[ty]})}
// 單顆圖形（螢幕座標）
function a3Poly(c,pts){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()}
function a3Glow(c,r,col,a){const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,"rgba(0,0,0,0)");c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,6.283);c.fill();c.globalAlpha=1}
function a3Art(c,ty,x,y,R,ang,t,kw,enemy,sh){
  const col=TC[ty],hi=A3PC[ty]||"#fff";c.save();c.translate(x,y);
  if(enemy)a3Glow(c,R*2.2,"rgba(255,50,50,.55)",.6);else a3Glow(c,R*2.2,col,.55);
  const sp=t*(kw=="wheel"?9:5);
  if(sh=="wave"||kw=="cres"&&ty!=14){c.rotate(ang);c.fillStyle=ty==15?"#2a0a20":col;c.strokeStyle=ty==15?"#e0306a":hi;c.lineWidth=Math.max(1.5,R*.18);c.beginPath();c.arc(-R*.6,0,R*1.5,-1.0,1.0);c.arc(-R*.2,0,R*1.2,1.0,-1.0,true);c.closePath();c.fill();c.stroke()}
  else switch(ty){
  case 0:{c.rotate(sp*.4);const P=[];for(let i=0;i<10;i++){const a=i/10*6.283-1.57,rr=i%2?R*.45:R*1.2;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle="#fff";c.fill();c.strokeStyle=col;c.lineWidth=R*.15;c.stroke();break}
  case 1:{if(kw=="wheel"||kw=="c"){c.rotate(sp*.5);for(let i=0;i<6;i++){c.rotate(1.047);c.fillStyle=i%2?"#ff8a2a":"#ffd24a";c.beginPath();c.moveTo(R*.4,0);c.quadraticCurveTo(R*1.1,-R*.5,R*1.5,R*.1);c.quadraticCurveTo(R*1,R*.2,R*.4,R*.3);c.fill()}c.strokeStyle="#ff6a1a";c.lineWidth=R*.2;c.beginPath();c.arc(0,0,R*.5,0,6.283);c.stroke()}
    else if(kw=="star"){c.rotate(sp*.2);const P=[];for(let i=0;i<16;i++){const a=i/16*6.283,rr=i%2?R*.7:R*1.6;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle="#ff7a1a";c.fill();c.beginPath();c.arc(0,0,R*.7,0,6.283);c.fillStyle="#ffe070";c.fill()}
    else{c.rotate(ang);c.fillStyle="#ff6a1a";c.beginPath();c.moveTo(R*1.2,0);c.quadraticCurveTo(R*.2,-R*1.1,-R*1.9,0);c.quadraticCurveTo(R*.2,R*1.1,R*1.2,0);c.fill();c.fillStyle="#ffd24a";c.beginPath();c.moveTo(R*.9,0);c.quadraticCurveTo(R*.1,-R*.55,-R*.9,0);c.quadraticCurveTo(R*.1,R*.55,R*.9,0);c.fill()}break}
  case 2:{c.rotate(ang);c.fillStyle=col;c.beginPath();c.moveTo(-R*1.7,0);c.quadraticCurveTo(-R*.4,-R*1.0,R*.7,-R*.55);c.arc(R*.2,0,R*.75,-.9,.9);c.quadraticCurveTo(-R*.4,R*1.0,-R*1.7,0);c.fill();c.fillStyle="rgba(255,255,255,.7)";c.beginPath();c.arc(R*.15,-R*.25,R*.22,0,6.283);c.fill();c.strokeStyle="#cfe8ff";c.lineWidth=R*.12;c.stroke();break}
  case 3:{c.rotate(sp*1.4);for(let i=0;i<2;i++){c.rotate(3.1416);c.fillStyle=i?"#4fa63a":col;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(R*.9,-R*.9,R*1.6,0);c.quadraticCurveTo(R*.9,R*.7,0,0);c.fill();c.strokeStyle="#2e7a24";c.lineWidth=R*.1;c.beginPath();c.moveTo(0,0);c.lineTo(R*1.3,0);c.stroke()}break}
  case 4:{c.rotate(sp*.3);const P=[];for(let i=0;i<12;i++){const a=i/12*6.283,rr=(i%2?R*.55:R*1.4)*(.8+Math.random()*.4);P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle=col;c.fill();c.fillStyle="#fff";c.beginPath();c.arc(0,0,R*.5,0,6.283);c.fill();c.strokeStyle="#fff";c.lineWidth=R*.1;c.beginPath();c.moveTo(-R*1.6,0);for(let i=1;i<5;i++)c.lineTo(-R*1.6+i*R*.4,(Math.random()-.5)*R*.8);c.stroke();break}
  case 5:{c.rotate(sp*.3);for(let i=0;i<3;i++){c.rotate(1.047);c.fillStyle=i==0?"#fff":col;c.beginPath();c.moveTo(-R*1.3,0);c.lineTo(0,-R*.35);c.lineTo(R*1.3,0);c.lineTo(0,R*.35);c.closePath();c.fill()}c.strokeStyle="#fff";c.lineWidth=R*.1;c.beginPath();c.arc(0,0,R*.35,0,6.283);c.stroke();break}
  case 6:{c.rotate(sp*.2);const P=[];for(let i=0;i<14;i++){const a=i/14*6.283,rr=i%2?R*.8:R*1.45;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle="#ffcf5a";c.fill();c.strokeStyle="#c03028";c.lineWidth=R*.2;c.stroke();c.fillStyle="#c03028";c.beginPath();c.arc(0,0,R*.6,0,6.283);c.fill();c.fillStyle="#ffd0b0";c.fillRect(-R*.35,-R*.35,R*.7,R*.35);break}
  case 7:{for(let i=0;i<3;i++){const a=sp*.6+i*2.09,ox=Math.cos(a)*R*.7,oy=Math.sin(a)*R*.7,rr=R*(.55+.12*Math.sin(t*6+i));c.fillStyle=i?"#8a2fa0":col;c.beginPath();c.arc(ox,oy,rr,0,6.283);c.fill();c.fillStyle="rgba(255,255,255,.4)";c.beginPath();c.arc(ox-rr*.3,oy-rr*.3,rr*.25,0,6.283);c.fill()}c.fillStyle="#3a0a4a";c.beginPath();c.arc(0,0,R*.4,0,6.283);c.fill();break}
  case 8:case 12:{c.rotate(sp*.7);const P=[];const k0=ty==8?7:6;for(let i=0;i<k0;i++){const a=i/k0*6.283,rr=R*(1+.25*Math.sin(i*2.3));P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle=ty==8?"#a8844a":"#8a8070";c.fill();c.strokeStyle=ty==8?"#5a3f1a":"#4a4236";c.lineWidth=R*.18;c.stroke();c.fillStyle="rgba(255,255,255,.25)";c.beginPath();c.arc(-R*.3,-R*.3,R*.3,0,6.283);c.fill();break}
  case 9:{c.rotate(ang);c.fillStyle="#fff";c.strokeStyle="#bfe0ff";c.lineWidth=R*.15;c.beginPath();c.arc(-R*.5,0,R*1.5,-1.1,1.1);c.arc(-R*.1,0,R*1.15,1.1,-1.1,true);c.closePath();c.fill();c.stroke();break}
  case 10:{for(let i=0;i<3;i++){const rr=R*(.45+.4*i+.15*Math.sin(t*8-i));c.strokeStyle=i?"#ff9ac0":"#fff";c.lineWidth=R*.2;c.globalAlpha=.9-i*.2;c.beginPath();c.arc(0,0,rr,0,6.283);c.stroke()}c.globalAlpha=1;c.fillStyle="#ff4a8a";c.beginPath();c.arc(0,0,R*.3,0,6.283);c.fill();break}
  case 11:{for(let i=0;i<4;i++){const a=sp*.9+i*1.57,ox=Math.cos(a)*R*.9,oy=Math.sin(a*1.3)*R*.7;c.fillStyle=i%2?"#d4f070":col;c.beginPath();c.ellipse(ox,oy,R*.38,R*.26,a,0,6.283);c.fill();c.fillStyle="rgba(255,255,255,.55)";c.beginPath();c.ellipse(ox,oy-R*.25,R*.3,R*.14,a,0,6.283);c.fill()}break}
  case 13:{c.rotate(ang+1.57);c.fillStyle="#6a3fb0";c.beginPath();c.moveTo(0,-R*1.7);c.quadraticCurveTo(R*1.1,-R*.2,R*.6,R*.7);c.quadraticCurveTo(0,R*1.2,-R*.6,R*.7);c.quadraticCurveTo(-R*1.1,-R*.2,0,-R*1.7);c.fill();c.fillStyle="#fff";c.beginPath();c.ellipse(-R*.3,0,R*.2,R*.3,0,0,6.283);c.ellipse(R*.3,0,R*.2,R*.3,0,0,6.283);c.fill();c.fillStyle="#ff3a6a";c.beginPath();c.arc(-R*.3,R*.05,R*.1,0,6.283);c.arc(R*.3,R*.05,R*.1,0,6.283);c.fill();break}
  case 14:{c.rotate(ang);for(let i=-1;i<=1;i+=2){c.fillStyle=i<0?"#7038f8":"#4a90ff";c.beginPath();c.moveTo(R*1.3,i*R*.1);c.quadraticCurveTo(0,i*R*1.5,-R*1.4,i*R*.2);c.quadraticCurveTo(0,i*R*.7,R*1.3,i*R*.1);c.fill()}c.fillStyle="#fff";c.beginPath();c.arc(0,0,R*.3,0,6.283);c.fill();break}
  case 15:{c.rotate(ang);c.fillStyle="#1a0816";c.strokeStyle="#d02a60";c.lineWidth=R*.2;c.beginPath();c.arc(-R*.5,0,R*1.5,-1.2,1.2);c.arc(-R*.1,0,R*1.1,1.2,-1.2,true);c.closePath();c.fill();c.stroke();c.fillStyle="rgba(120,60,160,.5)";c.beginPath();c.arc(-R*.2,0,R*.5,0,6.283);c.fill();break}
  case 16:{c.rotate(sp*1.2);const P=[];for(let i=0;i<16;i++){const a=i/16*6.283,rr=i%2?R*.95:R*1.3;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle="#c8ccd8";c.fill();c.strokeStyle="#6a7088";c.lineWidth=R*.15;c.stroke();c.fillStyle="#6a7088";c.beginPath();c.arc(0,0,R*.4,0,6.283);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(0,0,R*.18,0,6.283);c.fill();break}
  case 17:{c.rotate(sp*.15);const P=[];for(let i=0;i<8;i++){const a=i/8*6.283,rr=i%2?R*.3:R*1.5;P.push([Math.cos(a)*rr,Math.sin(a)*rr])}a3Poly(c,P);c.fillStyle="#ffc4de";c.fill();c.strokeStyle="#ff7ab0";c.lineWidth=R*.12;c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(0,0,R*.35,0,6.283);c.fill();break}
  default:a3Glow(c,R*1.4,"#fff",1)}
  c.restore()}
function a3DrawProj(c,e,q,u,r,enemy){a3P(e.x,e.y,e.z,q);if(q.z<0)return;const q2={};a3P(e.x+(e.vx||0)*.06,e.y+(e.vy||0)*.06,e.z+(e.vz||0)*.06,q2);const ang=Math.atan2(q2.y-q.y,q2.x-q.x);
  const base=enemy?.55:(e.rad||.5)*1.25,tr=enemy?1:(e.s&&e.s.tier?1+.12*e.s.tier:1),R=Math.max(4,base*q.k*tr),kw=a3Kw(e.s&&e.s.n,a3NH(e.s&&e.s.n));
  a3Art(c,e.ty,q.x,q.y,R,ang,r.t+(e.x*3),kw,enemy,e.sh);
  if(enemy){c.strokeStyle="rgba(255,70,60,.9)";c.lineWidth=Math.max(1.5,u*1.5);c.beginPath();c.arc(q.x,q.y,R*1.45,0,6.283);c.stroke()}}
function a3DrawPt(c,e,q,al,u){const sz=Math.max(1.5,e.s*q.k),sh=e.sh;c.globalAlpha=Math.max(0,al);
  if(!sh){c.fillStyle=e.c;c.fillRect(q.x-sz/2,q.y-sz/2,sz,sz)}
  else if(sh=="o"){c.fillStyle=e.c;c.beginPath();c.arc(q.x,q.y,sz*.7,0,6.283);c.fill()}
  else if(sh=="smoke"){c.globalAlpha=Math.max(0,al*.55);c.fillStyle=e.c;c.beginPath();c.arc(q.x,q.y,sz*(.8+(1-al)*1.6),0,6.283);c.fill()}
  else if(sh=="drop"){c.fillStyle=e.c;c.beginPath();c.ellipse(q.x,q.y,sz*.45,sz*.75,0,0,6.283);c.fill()}
  else if(sh=="leaf"){c.save();c.translate(q.x,q.y);c.rotate(e.l*9+e.x*2);c.fillStyle=e.c;c.beginPath();c.ellipse(0,0,sz*.9,sz*.4,0,0,6.283);c.fill();c.restore()}
  else if(sh=="star"){c.strokeStyle=e.c;c.lineWidth=Math.max(1,sz*.35);const s=sz*1.1;c.beginPath();c.moveTo(q.x-s,q.y);c.lineTo(q.x+s,q.y);c.moveTo(q.x,q.y-s);c.lineTo(q.x,q.y+s);c.stroke()}
  else if(sh=="shard"){c.save();c.translate(q.x,q.y);c.rotate(e.l*6+e.z);c.fillStyle=e.c;a3Poly(c,[[0,-sz],[sz*.5,0],[0,sz],[-sz*.5,0]]);c.fill();c.restore()}
  else if(sh=="spark"){const q2={};a3P(e.x-e.vx*.07,e.y-e.vy*.07,e.z-e.vz*.07,q2);c.strokeStyle=e.c;c.lineWidth=Math.max(1,sz*.3);c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q2.x,q2.y);c.stroke()}
  else if(sh=="rock"){c.save();c.translate(q.x,q.y);c.rotate(e.l*7+e.x);c.fillStyle=e.c;c.fillRect(-sz*.5,-sz*.5,sz,sz*.8);c.restore()}
  else{c.fillStyle=e.c;c.fillRect(q.x-sz/2,q.y-sz/2,sz,sz)}
  c.globalAlpha=1}
// 地面／空中特效
function a3FxGround(c,f,k,u){if(f.k!="crack")return;const o={},al=1-Math.max(0,(k-.5)*2);c.strokeStyle=f.c;c.globalAlpha=Math.max(0,al);c.lineWidth=Math.max(1.5,2.4*u);
  for(const [a,L,j,mid] of f.ln){const gr=Math.min(1,k*5),L2=L*gr;c.beginPath();let ok=0;for(let i=0;i<=6;i++){const d=L2*i/6,aa=a+(i>3?j:-j*.3)*(i/6),px=f.x+Math.cos(aa)*d,pz=f.z+Math.sin(aa)*d;a3P(px,a3H(px,pz)+.12,pz,o);if(o.z<0)continue;if(!ok){c.moveTo(o.x,o.y);ok=1}else c.lineTo(o.x,o.y)}c.stroke()}c.globalAlpha=1}
function a3FxLate(c,f,u,r){const k=f.t/f.m,o={};
  if(f.k=="flash"){a3P(f.x,f.y,f.z,o);if(o.z<0)return;const R=Math.max(6,f.s*o.k*1.6);c.save();c.translate(o.x,o.y);const g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,"rgba(255,255,255,"+(.9*(1-k))+")");const cc=a3Hex(f.c).join(",");g.addColorStop(.4,"rgba("+cc+","+(.6*(1-k))+")");g.addColorStop(1,"rgba("+cc+",0)");c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,6.283);c.fill();c.restore()}
  else if(f.k=="slash"){const cc=a3Hex(f.c).join(",");c.strokeStyle="rgba(255,255,255,"+(1-k)+")";c.lineWidth=Math.max(2,4*u*(1-k));c.beginPath();let first=1;for(let q=0;q<=12;q++){const a=f.a-1.0+(q/12)*2.0,rr=f.r*Math.min(1,k*3+.15);const px=f.x+Math.sin(a)*rr,pz=f.z+Math.cos(a)*rr;a3P(px,f.y+Math.sin(q/12*3.14)*.25,pz,o);if(o.z<0)continue;if(first){c.moveTo(o.x,o.y);first=0}else c.lineTo(o.x,o.y)}c.stroke();c.strokeStyle="rgba("+cc+","+(.9*(1-k))+")";c.lineWidth=Math.max(1,2*u);c.stroke()}
  else if(f.k=="strike"){const o2={};a3P(f.x,f.y,f.z,o);a3P(f.x,f.y+16,f.z,o2);if(o.z<0||o2.z<0)return;c.globalAlpha=1-k;c.strokeStyle="#fff";c.lineWidth=Math.max(2,5*u*(1-k));c.beginPath();c.moveTo(o.x,o.y);const n=8;for(let i=1;i<n;i++){const t=i/n;c.lineTo(o.x+(o2.x-o.x)*t+(Math.random()-.5)*18*u*(1-t),o.y+(o2.y-o.y)*t)}c.lineTo(o2.x,o2.y);c.stroke();c.strokeStyle=f.c;c.lineWidth=Math.max(1,2*u);c.stroke();c.globalAlpha=1}
  else if(f.k=="pillar"){const o2={};a3P(f.x,f.y,f.z,o);a3P(f.x,f.y+14,f.z,o2);if(o.z<0||o2.z<0)return;const w=Math.max(4,f.r*o.k*(1-k*.6)),cc=a3Hex(f.c).join(",");const g=c.createLinearGradient(0,o2.y,0,o.y);g.addColorStop(0,"rgba("+cc+",0)");g.addColorStop(1,"rgba("+cc+","+(.7*(1-k))+")");c.fillStyle=g;c.fillRect(o.x-w,o2.y,w*2,o.y-o2.y)}}
// 落下物（陷阱／雨）
function a3FallDraw(c,g,u,r){const k=Math.min(1,g.t/g.tm),gy=a3H(g.x,g.z),h=(1-k)*13,o={};a3P(g.x,gy+h,g.z,o);if(o.z<0)return;const enemy=g.side=="e";
  if(g.ty==4){const o2={};a3P(g.x,gy+16,g.z,o2);const o0={};a3P(g.x,gy,g.z,o0);c.globalAlpha=Math.max(0,(k-.55)*2.2);c.strokeStyle="#fff";c.lineWidth=Math.max(1.5,3.5*u);c.beginPath();c.moveTo(o2.x,o2.y);for(let i=1;i<8;i++){const t=i/8;c.lineTo(o2.x+(o0.x-o2.x)*t+(Math.random()-.5)*16*u*(1-t),o2.y+(o0.y-o2.y)*t)}c.lineTo(o0.x,o0.y);c.stroke();c.globalAlpha=1;return}
  const R=Math.max(5,(g.r*.32)*o.k),kw=a3Kw("",0);a3Art(c,g.ty,o.x,o.y,R,1.5708,r.t*2+g.x,kw,enemy,"orb");
  if(enemy){c.strokeStyle="rgba(255,70,60,.9)";c.lineWidth=Math.max(1.5,1.5*u);c.beginPath();c.arc(o.x,o.y,R*1.45,0,6.283);c.stroke()}
  if(Math.random()<.5){const col=Math.random()<.5?TC[g.ty]:(A3PC[g.ty]||"#fff"),T=A3TR[g.ty]||A3TR[0];a3PS(g.x+(Math.random()-.5)*.5,gy+h,g.z+(Math.random()-.5)*.5,0,T[1]<0?.5:0,0,T[2],col,.14*T[3],T[1],T[0])}}
