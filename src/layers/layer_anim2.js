// ===== v240 動作精緻化第一批（主角 num12）：煞車、加減速重心、翻越崖頂、腳步聲 =====
// 1) 加減速重心：依加速度讓上身前傾（起跑）／後仰（煞車），彈簧回正，有自然的過衝
// 2) 急停煞車：跑速 >3.4 m/s 在 0.3 秒內停下 → 播 StopWalk 前段（約 0.9 秒）＋腳下揚塵
// 3) 翻越崖頂：攀爬中往上爬到坡變緩（不再攀爬）→ 小跳躍撐上去（JumpAir→Land），像原神爬到頂的翻身
// 4) 腳步聲：腳掌著地的相位（由 Walk 動作量出）觸發 WebAudio 合成腳步（草／石路／沙／雪／淺水／木橋），
//    依速度調整音量與音色；落地重音；攀爬時手抓岩壁的輕響。音量跟 G.ow.snd.se。不使用任何錄音素材或 AI 聲音。
const AN2={pv:0,acc:0,pa:0,pav:0,stopT:0,hiV:0,hiT:0,lph:0,clT:0,cph:0,ac:null,nb:null,air:0,fc:[.3,.8]};
function an2AC(){if(AN2.ac)return AN2.ac;try{AN2.ac=(typeof wxAC=="function"&&wxAC())||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AN2.ac}
function an2Noise(ac){if(AN2.nb)return AN2.nb;const n=ac.sampleRate*.5,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l*.6+w*.4;d[i]=l}AN2.nb=b;return b}
function an2Vol(){try{return G.ow.snd&&G.ow.snd.se!=null?G.ow.snd.se:.8}catch(e){return .8}}
// 地面材質
function an2Surf(px,py){try{const t=owT(px|0,py|0);if(typeof N12!="undefined"&&N12.swim)return"swim";if(typeof RD!="undefined"&&RD.brT&&RD.brT[(py|0)*OWN+(px|0)]!=null)return"wood";
 if(t==4||(typeof O3WL!="undefined"&&o3G(px,py)<O3WL+.06))return"water";if(t==17||t==8)return"snow";if(t==5)return"sand";if(t==6||t==7||t==9)return"stone";
 if(typeof rdOnRoad=="function"&&Math.abs(px-OW.px)<.5&&rdOnRoad()>.5)return"stone";if(typeof O3!="undefined"&&O3.bio){const b=O3.bio[(py|0)*OWN+(px|0)];if(b==3)return"snow";if(b==2)return"sand"}return"grass"}catch(e){return"grass"}}
const AN2S={grass:{f:900,q:.7,d:.09,g:.55,hp:300,t:"lowpass"},stone:{f:2400,q:1.4,d:.05,g:.6,hp:500,tk:1},sand:{f:1500,q:.5,d:.11,g:.45,hp:600},snow:{f:700,q:.6,d:.14,g:.6,hp:150,cr:1},water:{f:1300,q:.8,d:.16,g:.5,hp:400,sp:1},wood:{f:450,q:2.2,d:.08,g:.75,hp:120,tk:1},swim:{f:900,q:.6,d:.22,g:.35,hp:200,sp:1}};
function an2Step(kind,pw){const ac=an2AC();if(!ac||ac.state!="running")return;const V=an2Vol()*pw;if(V<=.01)return;const s=AN2S[kind]||AN2S.grass,t=ac.currentTime,r=.9+Math.random()*.2;
 try{const src=ac.createBufferSource();src.buffer=an2Noise(ac);src.playbackRate.value=r;const bp=ac.createBiquadFilter();bp.type="bandpass";bp.frequency.value=s.f*r;bp.Q.value=s.q;const hp=ac.createBiquadFilter();hp.type="highpass";hp.frequency.value=s.hp;
  const g=ac.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(s.g*V*.32,t+.006);g.gain.exponentialRampToValueAtTime(.001,t+s.d*(s.cr?1.3:1));
  src.connect(hp);hp.connect(bp);bp.connect(g);g.connect(ac.destination);src.start(t,Math.random()*.3,s.d+.1);
  if(s.tk){// 硬地面的低頻「咚」
   const o=ac.createOscillator(),og=ac.createGain();o.type="sine";o.frequency.setValueAtTime(kind=="wood"?150:110,t);o.frequency.exponentialRampToValueAtTime(55,t+.07);og.gain.setValueAtTime(V*.18*s.g,t);og.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(og);og.connect(ac.destination);o.start(t);o.stop(t+.1)}
  if(s.cr){// 雪：細碎的擠壓聲
   for(let i=1;i<4;i++){const c=ac.createBufferSource();c.buffer=an2Noise(ac);const f=ac.createBiquadFilter();f.type="bandpass";f.frequency.value=2800+Math.random()*1500;f.Q.value=3;const cg=ac.createGain();const tt=t+i*.018+Math.random()*.01;cg.gain.setValueAtTime(V*.08,tt);cg.gain.exponentialRampToValueAtTime(.001,tt+.03);c.connect(f);f.connect(cg);cg.connect(ac.destination);c.start(tt,Math.random()*.4,.05)}}
  if(s.sp){// 水：一聲短促的潑濺
   const c=ac.createBufferSource();c.buffer=an2Noise(ac);const f=ac.createBiquadFilter();f.type="highpass";f.frequency.setValueAtTime(800,t);f.frequency.linearRampToValueAtTime(3500,t+.12);const cg=ac.createGain();cg.gain.setValueAtTime(V*.14,t+.02);cg.gain.exponentialRampToValueAtTime(.001,t+.2);c.connect(f);f.connect(cg);cg.connect(ac.destination);c.start(t+.02,Math.random()*.3,.22)}
 }catch(e){}}
function an2Dust(x,y,n,c){try{if(typeof vqBurst!="function"||typeof exE!="function")return;const sf=an2Surf(x,y);if(sf=="water"||sf=="swim")c="#eaf6ff";else if(sf=="snow")c="#f4f8ff";else if(sf=="sand")c=c||"#e2cfa0";const E=exE();if(E)vqBurst(E,{p:"smoke",n:n||8,at:[x,y,.06],life:[.45,.85],sz:[.22,.5],sz1:2,c0:c||"#d8cdb4",c1:c||"#d8cdb4",sh:{k:"disc",r:.35},spd:[.5,1.2],drag:2.6,g:-.25,a:.4})}catch(e){}}
{const _n=n12Step;n12Step=function(tm){const r=_n.apply(this,arguments);try{if(typeof N12=="undefined"||!N12.R||!n12On()||typeof S=="undefined"||S!="world")return r;const R=N12.R,t=tm/1000,dt=Math.min(.05,Math.max(0,t-(AN2.lt||t)));AN2.lt=t;if(dt<=0)return r;
  const v=N12.v||0,rd=G.ow.m||0,climb=N12.cl,ground=!rd&&!N12.air&&!climb&&!N12.swim&&!(window.EX&&EX.gl);
  // 1) 加減速重心
  const a=(v-AN2.pv)/dt;AN2.pv=v;AN2.acc+=(a-AN2.acc)*Math.min(1,dt*8);
  const tgt=ground?Math.max(-.16,Math.min(.12,AN2.acc*.018)):0;const k=90,c=11;AN2.pav+=(k*(tgt-AN2.pa)-c*AN2.pav)*dt;AN2.pa+=AN2.pav*dt;
  if(R.lean)R.lean.rotation.x+=AN2.pa;
  // 2) 急停
  if(v>3.4){AN2.hiV=v;AN2.hiT=t}
  if(ground&&AN2.hiV>3.4&&v<1.4&&t-AN2.hiT<.5&&!N12.top&&R.act.StopWalk&&t-AN2.stopT>1.2){AN2.stopT=t;AN2.hiV=0;n12One("StopWalk",1.5);if(N12.top){N12.top.d=.75;N12.top.fi=.05;N12.top.fo=.25}
   an2Dust(OW.px+(O3.fx||0)*.4,OW.py+(O3.fy||0)*.4,10);an2Step(an2Surf(OW.px,OW.py),1.1)}
  if(N12.top&&N12.top.n=="StopWalk"&&v>1.6)N12.top.t=Math.max(N12.top.t,N12.top.d-N12.top.fo);
  // 3) 翻越崖頂
  if(AN2.wasCl&&!climb&&!rd&&!N12.air&&!N12.js&&AN2.clUp&&t-AN2.clT>.4){N12.air=1;N12.jv=3.4;N12.jy=Math.max(N12.jy||0,.05);N12.top=null;AN2.clT=t;an2Step("stone",.7)}
  if(climb){AN2.clUp=(N12.cph!=null)&&v>.08&&((N12.cph||0)!==AN2.cph0)&&(((N12.cph||0)-AN2.cph0+1)%1)<.5;AN2.cph0=N12.cph||0}
  AN2.wasCl=climb;
  // 4) 腳步聲（相位跨過著地點）
  const W=N12.w,lw=(W.w||0)+(W.r||0)+(W.s||0);
  if(ground&&lw>.35&&v>.3){const ph=N12.ph||0,p0=AN2.lph;for(const fc of AN2.fc){const crossed=p0<=ph?(p0<fc&&ph>=fc):(p0<fc||ph>=fc);if(crossed){const pw=Math.min(1.2,.35+v*.16);an2Step(an2Surf(OW.px,OW.py),pw);if(v>4.5&&Math.random()<.35)an2Dust(OW.px,OW.py,3)}}}
  if(N12.swim&&v>.2){const ph=N12.ph||0;if(Math.floor(t*1.6)!=AN2.sw){AN2.sw=Math.floor(t*1.6);an2Step("swim",.7)}}
  AN2.lph=N12.ph||0;
  // 攀爬：手抓岩壁
  if(climb&&v>.08){const cp=N12.cph||0,q=Math.floor(cp*2);if(q!=AN2.cq){AN2.cq=q;an2Step("stone",.35)}}
  // 落地重音
  if(AN2.air&&!N12.air){an2Step(an2Surf(OW.px,OW.py),1.4);an2Dust(OW.px,OW.py,AN2.fv>7?14:6)}AN2.air=N12.air;if(N12.air)AN2.fv=-N12.jv;
 }catch(e){}return r}}
