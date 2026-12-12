// ===== v178 身體動作庫：衝刺、翻滾閃避、旋轉斬、二連旋、左右揮擊、跳躍重擊、後空翻、上勾、咬擊突進、蓄力、踐踏、受擊後仰、施法 =====
// 3D（魔王對決、3D 競技場）：在 A.body 與模型之間插入「身體中心樞紐」A.mg，整隻繞重心旋轉／擠壓伸展；關鍵格以 Catmull-Rom（三次 Hermite）
// 內插，速度連續 → 動作不會一格一格頓。衝刺／翻滾／跳躍時沿路留白色速度線（vx beam），起跳／落地揚塵。
// 橫向對戰（2D 精靈）：Web Animations 依打法播放同名動作＋殘影。
const MVK={
 dash:[.38,[[0,{}],[.15,{sy:.82,sx:1.08,pi:-.15}],[.38,{sy:1.12,sx:.92,pi:.55,z:.25}],[.7,{pi:.28,z:.1}],[1,{}]],1],
 roll:[.42,[[0,{}],[.12,{sy:.8,sx:1.1,pi:.25}],[.55,{pi:3.6,y:.28,sy:.9}],[.84,{pi:6.283,sy:.84,sx:1.1}],[1,{pi:6.283}]],1],
 spin:[.5,[[0,{}],[.16,{sy:.85,sx:1.1,ya:-.6,pi:.1}],[.55,{ya:6.283,y:.15,ro:.14,sy:1.08}],[.8,{ya:6.283,sy:.9,sx:1.06}],[1,{ya:6.283}]]],
 spin2:[.85,[[0,{}],[.12,{sy:.85,sx:1.1,ya:-.6}],[.5,{ya:7.5,y:.3,ro:.2,sy:1.1}],[.78,{ya:12.566,y:.08,sy:.9}],[1,{ya:12.566}]],1],
 swipeR:[.3,[[0,{}],[.28,{ya:-.65,pi:-.06,sy:.94}],[.52,{ya:.75,pi:.28,z:.16,sy:1.05}],[1,{}]]],
 swipeL:[.3,[[0,{}],[.28,{ya:.65,pi:-.06,sy:.94}],[.52,{ya:-.75,pi:.28,z:.16,sy:1.05}],[1,{}]]],
 leap:[.85,[[0,{}],[.18,{sy:.7,sx:1.16,pi:-.1}],[.3,{sy:1.2,sx:.9,y:.6,pi:-.25,z:.1}],[.55,{y:1.45,pi:.3,z:.4}],[.7,{pi:.55,z:.6,sy:1.12,sx:.92}],[.77,{sy:.66,sx:1.22,pi:.2,z:.6}],[.9,{sy:1.05,z:.3}],[1,{}]],1,.7],
 backflip:[.75,[[0,{}],[.15,{sy:.75,sx:1.12}],[.3,{y:.5,sy:1.15,pi:-.6}],[.6,{y:1.1,pi:-3.6,z:-.3}],[.82,{pi:-6.283,z:-.4,sy:.78,sx:1.12}],[1,{pi:-6.283}]],1,.82],
 uppercut:[.55,[[0,{}],[.25,{sy:.75,sx:1.12,pi:.25}],[.45,{y:.8,sy:1.2,sx:.9,pi:-.45,ya:.5}],[.7,{y:.4,pi:-.2,ya:.3}],[.88,{sy:.88}],[1,{}]],0,.45],
 bite:[.4,[[0,{}],[.3,{pi:-.25,z:-.1,sy:1.05}],[.5,{pi:.45,z:.55,sy:.9,sx:1.06}],[.66,{pi:.35,z:.5}],[1,{}]],0,.5],
 charge:[.6,[[0,{}],[.25,{sy:.84,sx:1.08,pi:-.12}],[.9,{sy:.8,sx:1.1,pi:-.16}],[1,{}]]],
 stomp:[.6,[[0,{}],[.3,{y:.35,pi:-.3,sy:1.1}],[.45,{pi:.15,sy:.7,sx:1.2}],[.65,{sy:1.05}],[1,{}]],0,.45],
 recoil:[.32,[[0,{}],[.2,{pi:-.42,z:-.35,sy:.92}],[1,{}]]],
 cast:[.65,[[0,{}],[.2,{sy:.85,sx:1.06}],[.45,{y:.25,sy:1.1,pi:-.2}],[.8,{y:.2,pi:-.1}],[1,{}]]]};
const MVD={x:0,y:0,z:0,pi:0,ya:0,ro:0,sx:1,sy:1},MVP=Object.keys(MVD);
// 三次 Hermite（Catmull-Rom 切線，端點切線 0）
function mvSample(k,e){const K=MVK[k][1],n=K.length;let i=0;while(i<n-2&&e>K[i+1][0])i++;const a=K[i],b=K[i+1],T=b[0]-a[0],u=Math.max(0,Math.min(1,(e-a[0])/T)),u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2,o={};
 for(const p of MVP){const v=j=>{const q=K[j][1][p];return q==null?MVD[p]:q},m=j=>j<=0||j>=n-1?0:(v(j+1)-v(j-1))/(K[j+1][0]-K[j-1][0]);o[p]=h00*v(i)+h10*T*m(i)+h01*v(i+1)+h11*T*m(i+1)}return o}
// 播放：o={d 秒, hit 落點回呼, sh 蓄力抖動, sc 幅度, g()→[x,y] 地面座標, E()→vx 引擎, c 速度線顏色}
function mvPlay(A,k,o){if(!A||!MVK[k])return;o=o||{};if(A.mv&&A.mv.pri>(o.pri||0)&&A.mv.t<A.mv.d)return;A.mv={k,t:0,d:o.d||MVK[k][0],o,pri:o.pri||0,hit:0}}
function mvPivot(A){if(A.mg)return A.mg;const B=A.body;if(!B||!B.children.length||!(A.ready||A.ok))return null;
 const inner=new THREE.Group(),mg=new THREE.Group();while(B.children.length)inner.add(B.children[0]);mg.add(inner);B.add(mg);
 let H=+(A.H||A.h||2);if(!(H>.2&&H<60))H=2;
 A.mh=H;A.c0=Math.max(.2,Math.min(H,H*.5));inner.position.y=-A.c0;mg.position.y=A.c0;mg.rotation.order="YXZ";A.mg=mg;return mg}
function mvApply(A,dt){const M=A&&A.mv;if(!M&&!(A&&A.mg&&A.mgDirty))return;const mg=mvPivot(A);if(!mg)return;
 if(!M){mg.position.set(0,A.c0,0);mg.rotation.set(0,0,0);mg.scale.set(1,1,1);A.mgDirty=0;return}
 M.t+=dt;let e=Math.min(1,M.t/M.d);const o=M.o,sc=o.sc||1,h=A.mh*.8,P=mvSample(M.k,e);
 let jx=0;if(o.sh&&e>.2&&e<.92)jx=Math.sin(M.t*70)*.025*h;
 mg.position.set(P.x*h*sc+jx,A.c0+P.y*h*sc,P.z*h*sc);mg.rotation.set(P.pi*(Math.abs(P.pi)>3?1:sc),P.ya,P.ro*sc);mg.scale.set(1+(P.sx-1)*sc,1+(P.sy-1)*sc,1+(P.sx-1)*sc);A.mgDirty=1;
 const hitE=MVK[M.k][3];if(hitE!=null&&!M.hit&&e>=hitE){M.hit=1;try{o.hit&&o.hit()}catch(x){}mvDust(A,1.3)}
 if(MVK[M.k][2])mvStreak(A,dt,M.k=="roll"||M.k=="backflip"?.6:1);
 if(e>=1){A.mv=null}}
// 速度線＋揚塵（用 vx 引擎；g() 回傳目前地面座標）
function mvStreak(A,dt,w){const M=A.mv,o=M.o;if(!o.g||!o.E)return;const E=o.E();if(!E)return;const g=o.g();if(!g)return;M.st=(M.st||0)+dt;
 if(!M.lp){M.lp=g;mvDust(A,1);return}if(M.st<.033)return;M.st=0;const dx=g[0]-M.lp[0],dy=g[1]-M.lp[1],L=Math.hypot(dx,dy);const sz=(A.mh||2)*(A.sk||1);
 if(L>.04){const nx=-dy/L,ny=dx/L;for(let i=0;i<3;i++){const j=(i-1)*.22*sz,hh=sz*(.3+.22*i)+Math.random()*.1*sz,a=[M.lp[0]-dx*.8+nx*j,M.lp[1]-dy*.8+ny*j,hh],b=[g[0]+nx*j,g[1]+ny*j,hh];
  vxS(E,{p:"beam",c:i==1?(o.c||"#cfe8ff"):"#ffffff",beam:[a,b],w:.06*sz*w,L:.2,fi:0,fo:.95,a:.95})}}
 M.lp=g}
function mvDust(A,s){const M=A.mv;if(!M)return;const o=M.o;if(!o.g||!o.E)return;const E=o.E(),g=o.g();if(!E||!g)return;const sz=(A.mh||2)*(A.sk||1)*s;
 vxS(E,{p:"smoke",c:"#d8d0c0",n:1,g:[g[0],g[1],.2*sz],sz:.9*sz,L:.55,a:.45,gr:[.5,1.4]});vxS(E,{p:"shock",c:"#ffffff",g:[g[0],g[1],0],sz:1.1*sz,L:.35,gnd:1,a:.5})}
// 打法 → 動作
const MV_ARCH={crescent:"spin",xslash:"dash",orb:"cast",beam:"charge",storm:"backflip",erupt:"stomp",meteor:"leap",vortex:"spin2",petal:"spin",rush:"dash",bubble:"bite",shards:"cast"};

// ---------------- 魔王對決 ----------------
function mvDuA(b){return typeof D3!="undefined"&&D3&&D3.A?D3.A[b?1:0]:null}
function mvDuO(b,o){o=o||{};o.g=()=>{const s=b?DU.b:DU.p;return s?[s.x,s.y]:null};o.E=()=>{try{return vxDuE()}catch(e){return null}};return o}
{const _s=d3ActorStep;d3ActorStep=function(A,o,dt,t,isB,face){const r=_s.apply(this,arguments);try{if(A&&A.ready){A.sk=1;mvApply(A,dt*(DU.hs>0?.12:1))}}catch(e){}return r}}
{const _a=duAtk;duAtk=function(){const p=DU.p,a0=p.atkT;const r=_a.apply(this,arguments);try{if(p.atkT>a0||(p.atkT==.2&&a0!=.2)){const k=p.combo==2?"spin":p.combo==1?"swipeL":"swipeR";mvPlay(mvDuA(0),k,mvDuO(0,{d:p.combo==2?.42:.28}))}}catch(e){}return r}}
{const _d=duDash;duDash=function(){const p=DU.p,t0=p.dashT;const r=_d.apply(this,arguments);try{if(p.dashT!==t0){const[ix,iy]=[p.vx,p.vy],[ax,ay]=duAim(),fw=(ix*ax+iy*ay)/(Math.hypot(ix,iy)*Math.hypot(ax,ay)||1);mvPlay(mvDuA(0),fw>.3?"dash":"roll",mvDuO(0,{pri:2,d:fw>.3?.32:.38}))}}catch(e){}return r}}
{const _k=duSkill;duSkill=function(i){const p=DU.p,k0=p["s"+i];const r=_k.apply(this,arguments);try{if(p["s"+i]>k0){const s=DU.sk[i-1],A=vxArch(s[0],s[1]);mvPlay(mvDuA(0),MV_ARCH[A]||"cast",mvDuO(0,{pri:1,c:VXP[s[1]]?VXP[s[1]][1]:"#fff",hit:()=>{try{DU.shake=Math.max(DU.shake||0,.35)}catch(e){}}}))}}catch(e){}return r}}
{const _u=duUlt;duUlt=function(){const p=DU.p,u0=p.ult;const r=_u.apply(this,arguments);try{if(u0>=100&&p.ult<100){const t=DU.sk[0][1];mvPlay(mvDuA(0),"leap",mvDuO(0,{pri:3,d:1,c:VXP[t]?VXP[t][1]:"#fff",hit:()=>{try{DU.shake=Math.max(DU.shake||0,.6);DU.hs=Math.max(DU.hs||0,.1);const E=vxDuE();if(E)vxImpact(E,t,[DU.p.x,DU.p.y,.4],1.6,1,{sig:0})}catch(e){}}}))}}catch(e){}return r}}
{const _t=duTele;duTele=function(a){const r=_t.apply(this,arguments);try{mvPlay(mvDuA(1),"charge",mvDuO(1,{d:Math.max(.3,(a.tw||1)*.95),sh:1,sc:.8}))}catch(e){}return r}}
if(typeof duExec=="function"){const _x=duExec;duExec=function(a){const r=_x.apply(this,arguments);try{const sh=a&&a.sh,k=sh=="line"||sh=="charge"?"dash":sh=="cone"?"bite":sh=="circle"?"leap":"stomp";mvPlay(mvDuA(1),k,mvDuO(1,{d:k=="leap"?.6:null,sc:.75,c:"#ff9a8a",hit:()=>{try{DU.shake=Math.max(DU.shake||0,.4)}catch(e){}}}))}catch(e){}return r}}
// 受擊／格擋：監看狀態上升緣
{const _s=d3ActorStep;d3ActorStep=function(A,o,dt,t,isB,face){try{if(A&&A.ready&&DU){if(!isB){const h=DU.p.hurt||0;if(h>(A._h||0)+.05)mvPlay(A,"recoil",mvDuO(0,{sc:.9}));A._h=h}else{const f=DU.b.flash||0;if(f>(A._h||0)+.05&&!A.mv)mvPlay(A,"recoil",mvDuO(1,{sc:DU.b.stag>0?.8:.3,d:.25}));A._h=f;const pp=DU.pops.length&&DU.pops[DU.pops.length-1];if(pp&&pp!==A._pp){A._pp=pp;if(pp.t=="PARRY!"){mvPlay(A,"recoil",mvDuO(1,{pri:2,sc:1.2,d:.45}));mvPlay(mvDuA(0),"uppercut",mvDuO(0,{pri:2}))}}}}}catch(e){}return _s.apply(this,arguments)}}

// ---------------- 3D 競技場 ----------------
function mvA3O(get,o){o=o||{};o.g=get;o.E=()=>{try{return vxA3E()}catch(e){return null}};return o}
{const _p=atPose;atPose=function(A,x,y,z,tx,tz,dt,t,st){const r=_p.apply(this,arguments);try{if(A&&A.ok){if(st.atk&&!A._pa&&!A.mv&&A!==AT.ents.get("p"))mvPlay(A,["bite","swipeR","swipeL"][Math.random()*3|0],{sc:.8});A._pa=!!st.atk;
 if(st.hf&&!A._hf&&!A.mv)mvPlay(A,"recoil",{sc:.6,d:.25});A._hf=!!st.hf;A.sk=1;mvApply(A,dt)}}catch(e){}return r}}
{const _f=atFrame;atFrame=function(dt){const r=_f.apply(this,arguments);try{const R=A3.run,p=R&&R.p,A=AT.ents&&AT.ents.get("p");if(p&&A){const d=p.dash||0;if(d>0&&!(A._dd>0)){const fw=((p.dx||0)*(p.fx||0)+(p.dz||0)*(p.fz||0));mvPlay(A,fw>.3?"dash":"roll",mvA3O(()=>[p.x,p.z],{pri:2,d:.36}))}A._dd=d}}catch(e){}return r}}
{const _f=vxA3Fire;vxA3Fire=function(s,t){const r=_f.apply(this,arguments);try{const p=A3.run.p,A=AT.ents.get("p"),k=MV_ARCH[vxArch(s.n,s.ty)]||"cast";mvPlay(A,k,mvA3O(()=>[p.x,p.z],{pri:1,c:VXP[s.ty]?VXP[s.ty][1]:"#fff",hit:()=>{try{A3.run.shake=Math.max(A3.run.shake||0,.3)}catch(e){}}}))}catch(e){}return r}}

// ---------------- 橫向對戰（2D 精靈）----------------
function mvSvKF(k,s){const T=(x,y,extra)=>`translate(${x*s}%,${y}%) ${extra||""}`;switch(k){
 case"spin":case"spin2":return[[{transform:"none"},{transform:T(-6,0,"scale(1.1,.9)"),offset:.15},{transform:T(16,-8,`rotateY(${k=="spin2"?720:360}deg) scale(.96,1.06)`),offset:.62},{transform:T(4,0,`rotateY(${k=="spin2"?720:360}deg) scale(1.06,.94)`),offset:.82},{transform:`rotateY(${k=="spin2"?720:360}deg)`}],k=="spin2"?820:620,0];
 case"dash":return[[{transform:"none"},{transform:T(-8,2,"scale(1.1,.88)"),offset:.15},{transform:T(46,-12*s,`skewX(${-14*s}deg) scale(1.16,.92)`),offset:.38},{transform:T(50,-14*s,"scale(1.05)"),offset:.55},{transform:"none"}],560,1];
 case"roll":case"backflip":return[[{transform:"none"},{transform:T(-4,4,"scale(1.1,.85)"),offset:.15},{transform:T(10,-40,`rotate(${-200*s}deg)`),offset:.55},{transform:T(0,0,`rotate(${-360*s}deg) scale(1.12,.86)`),offset:.85},{transform:`rotate(${-360*s}deg)`}],700,1];
 case"leap":return[[{transform:"none"},{transform:"scale(1.12,.78)",offset:.16},{transform:T(10,-62,`rotate(${-10*s}deg) scale(.94,1.1)`),offset:.5},{transform:T(16,4,"scale(1.2,.76)"),offset:.72},{transform:T(6,0,"scale(.96,1.05)"),offset:.86},{transform:"none"}],760,1];
 case"stomp":return[[{transform:"none"},{transform:"translateY(-22%) rotate(-6deg) scale(.96,1.08)",offset:.3},{transform:"translateY(3%) scale(1.18,.8)",offset:.48},{transform:"scale(.97,1.04)",offset:.68},{transform:"none"}],600,0];
 case"bite":return[[{transform:"none"},{transform:T(-7,0,"scale(.96,1.05)"),offset:.3},{transform:T(30,-9*s,"scale(1.14,.92)"),offset:.5},{transform:T(24,-7*s),offset:.66},{transform:"none"}],460,0];
 case"charge":return[[{transform:"none",filter:"brightness(1)"},{transform:"scale(1.08,.86)",offset:.25,filter:"brightness(1.3)"},{transform:"translateX(-2%) scale(1.1,.84)",offset:.5,filter:"brightness(1.6)"},{transform:"translateX(2%) scale(1.1,.84)",offset:.75,filter:"brightness(1.9)"},{transform:"none",filter:"brightness(1)"}],620,0];
 case"uppercut":return[[{transform:"none"},{transform:"scale(1.12,.76)",offset:.25},{transform:T(8,-34,`rotate(${-12*s}deg) scale(.9,1.2)`),offset:.48},{transform:"none"}],560,0];
 default:return[[{transform:"none",filter:"brightness(1)"},{transform:"scale(1.06,.88)",offset:.2},{transform:"translateY(-10%) scale(.96,1.1)",offset:.5,filter:"brightness(1.6)"},{transform:"translateY(-6%)",offset:.8},{transform:"none",filter:"brightness(1)"}],650,0]}}
function mvSv(mine,k){try{const st=document.querySelector(".svS");if(!st)return;const el=st.querySelector(mine?'.spr[style*="left:"]':'.spr[style*="right:"]');if(!el||!el.animate)return;const s=mine?1:-1,[kf,d,ghost]=mvSvKF(k,s);
 el.animate(kf,{duration:d,easing:"cubic-bezier(.25,.8,.25,1)"});
 if(ghost)for(let i=1;i<=3;i++){const g=el.cloneNode(true);g.classList.add("mvGh");g.style.pointerEvents="none";g.style.zIndex=1;el.parentNode.insertBefore(g,el);const a=g.animate(kf.map(f=>Object.assign({},f,{opacity:.5-i*.12})),{duration:d,delay:i*38,easing:"cubic-bezier(.25,.8,.25,1)",fill:"both"});a.onfinish=()=>g.remove();setTimeout(()=>g.remove(),d+400)}}catch(e){}}
(function(){const s=document.createElement("style");s.textContent=".svS .mvGh{filter:brightness(2.2) saturate(.4) blur(1px);mix-blend-mode:screen}.svS .mvGh .fxw{display:none}";document.head.appendChild(s)})();
{const _p=vxSvPlay;vxSvPlay=function(mv,mine){try{if(mv&&mv[0])mvSv(mine,MV_ARCH[vxArch(mv[0],mv[1]||0)]||"cast")}catch(e){}return _p.apply(this,arguments)}}
// 魔王對決：多層加法特效＋bloom 疊在一起會整片白。bloom 強度 ×0.55、門檻提高（只讓真正的白熱核心發光）
{const _s=d3ActorStep;d3ActorStep=function(){try{const b=D3&&D3.bloom;if(b&&!b._mv){b._mv=1;let v=b.strength;Object.defineProperty(b,"strength",{get(){return v*.55},set(x){v=x},configurable:true});if(b.threshold!=null)b.threshold=.96}}catch(e){}return _s.apply(this,arguments)}}
// 舊的魔王對決爆發光暈（v165 d3Glow，半徑 = 爆發 ×3.2，流星一次 4 個 → 整片白）：縮小、變淡；彩色素材爆炸已經接手
{const _g=d3Glow;d3Glow=function(x,y,h,s,c,a){return _g.call(this,x,y,h,Math.min(s*.42,3.2),c,(a==null?1:a)*.55)}}
