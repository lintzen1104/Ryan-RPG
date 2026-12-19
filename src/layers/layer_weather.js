// ===== v212 天氣系統＋游泳＋水流（規範：天氣、游泳／水流）=====
// 天氣 WX：晴／多雲／雨／雷雨／雪／霧／沙塵。每 8 分鐘一個時段（依時段雜湊＋玩家所在生態區決定：雪原的雨變雪、沙漠是沙塵），
// 參數（雲量 cov、雨 rain、雪 snow、霧 fog、沙 sand、雷 storm）每幀往目標平滑過渡（約 20 秒）。
// 3D 表現：天空雲量與顏色（改 sky shader）、霧距、日光／環境光、地面變濕變暗、GPU 雨絲（LineSegments）、雪花／沙塵（Points）、
// 地面雨滴漣漪（實例化圓環）、雷雨閃電（鋸齒光帶＋天空閃白）＋雷聲、雨聲（WebAudio 濾波噪音，跟著音效音量）。舊的 2D 雨在真 3D 時關閉。
// 玩法：天氣讓對應屬性的野生寶可夢更常出現（包裝 wildFoe 重抽）；切換時提示。
// 游泳：真 3D＋主角 num12、步行時可以走進深水（tile 3）游泳：速度 ×0.5、消耗體力（衝刺＝快游）；體力用完 → 水上坐騎來接（沒有就回岸邊）。
// 水流：深水有海流向量場（flow），游泳時會被帶著漂；水面有順著海流移動的白色流紋，游泳時身邊有波紋。
// 不新增存檔欄位（天氣由時間決定）。
const WX={k:0,tg:{cov:0,rain:0,snow:0,fog:0,sand:0,storm:0},c:{cov:0,rain:0,snow:0,fog:0,sand:0,storm:0},slot:-1,bio:-1,o:null,lt:0,nl:0,ac:null,rg:null,sw:{on:0,rip:0},say:-1};
const WX_K=[["☀️","晴朗"],["☁️","多雲"],["🌧️","下雨"],["⛈️","雷雨"],["🌨️","下雪"],["🌫️","起霧"],["🏜️","沙塵"]];
const WX_P=[{},{cov:.55},{cov:.85,rain:.8},{cov:1,rain:1,storm:1},{cov:.8,snow:1,fog:.25},{cov:.45,fog:1},{cov:.35,sand:1,fog:.55}];
const WX_TY={2:[2,4],3:[4,2,15],4:[5],5:[13,10],6:[8,12]};// 天氣偏好屬性（TCN 索引）
function wxBio(){try{return o3BioId(OW.px,OW.py)}catch(e){return 0}}
function wxPick(slot,bio){const h=owh(slot,77,3),h2=owh(slot,91,5);
 if(bio==3)return h<.35?0:h<.55?1:h<.88?4:5;// 雪原
 if(bio==2)return h<.5?0:h<.62?1:6;// 沙漠
 const night=(OW.dk||0)>.3;return h<.42?0:h<.6?1:h<.8?2:h<.88?3:(night||h2<.6)?5:1}
function wxOn(){try{return typeof W3!="undefined"&&W3.ok&&W3.on&&S=="world"}catch(e){return false}}
// ---------- 時段 → 目標 ----------
function wxTarget(){const slot=Math.floor(Date.now()/48e4),bio=wxBio();if(slot==WX.slot&&bio==WX.bio)return;WX.slot=slot;WX.bio=bio;
 let k=wxPick(slot,bio);if(bio==3&&(k==2||k==3))k=4;if(bio!=3&&k==4)k=2;if(window.WX_FORCE!=null)k=WX_FORCE;
 const was=WX.k;WX.k=k;const P=WX_P[k];for(const n in WX.tg)WX.tg[n]=P[n]||0;
 if(was!=k&&WX.say>=0){const m={0:"☀️ 天空放晴了",1:"☁️ 雲層變厚了",2:"🌧️ 開始下雨了：水、電屬性的寶可夢更常出現",3:"⛈️ 雷雨來了：電、水、惡屬性的寶可夢更常出現",4:"🌨️ 下起雪來了：冰屬性的寶可夢更常出現",5:"🌫️ 起霧了：幽靈、超能力屬性的寶可夢更常出現",6:"🏜️ 沙塵暴：地面、岩石屬性的寶可夢更常出現"}[k];try{gnItem(m)}catch(e){try{owMsg(m)}catch(x){}}}WX.say=1}
// ---------- 天空／光線／霧 ----------
{const _s=o3Sky;o3Sky=function(){const r=_s.apply(this,arguments);try{const c=WX.c,cov=c.cov,mixc=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
  const gr=c.storm>.3?[70,76,92]:[132,140,152],k=cov*.85;r.top=mixc(r.top,gr,k);r.hor=mixc(r.hor,[176,182,192],k*.85);r.fog=mixc(r.fog,[178,184,194],k*.8);
  if(c.sand>.01){r.top=mixc(r.top,[196,160,110],c.sand*.6);r.hor=mixc(r.hor,[222,186,130],c.sand*.8);r.fog=mixc(r.fog,[214,176,120],c.sand*.85)}
  if(c.fog>.01){r.hor=mixc(r.hor,[214,218,224],c.fog*.6);r.fog=mixc(r.fog,[206,212,220],c.fog*.7)}
  const n=Math.min(1,(OW.dk||0)/.55);if(n>0){r.top=mixc(r.top,[8,12,28],n*.75);r.hor=mixc(r.hor,[26,34,60],n*.7);r.fog=mixc(r.fog,[22,30,52],n*.7)}
  if(WX.fl>0){const f=Math.min(1,WX.fl);r.top=mixc(r.top,[220,228,255],f*.8);r.hor=mixc(r.hor,[230,236,255],f*.7)}}catch(e){}return r}}
function wxSkyPatch(){const m=W3.skm;if(!m||m.userData.wx)return;m.userData.wx=1;m.uniforms.uCov={value:0};
 m.fragmentShader="uniform float uCov;\n"+m.fragmentShader.replace("cl=smoothstep(.48,.78,","cl=smoothstep(.48-uCov*.42,.78-uCov*.3,").replace("vec3 cc=mix(vec3(1.,.99,.97),","vec3 cc=mix(mix(vec3(1.,.99,.97),vec3(.5,.53,.58),uCov),");m.needsUpdate=true}
{const _l=w3Light;w3Light=function(t){const r=_l.apply(this,arguments);try{const c=WX.c;wxSkyPatch();W3.skm.uniforms.uCov.value=c.cov;
  const fg=Math.max(c.fog,c.sand*.8,c.rain*.35,c.snow*.4);W3.sc.fog.near*=1-fg*.88;W3.sc.fog.far*=1-fg*.66;W3.wm.uniforms.uFN.value=W3.sc.fog.near;W3.wm.uniforms.uFF.value=W3.sc.fog.far;
  W3.sun.intensity*=1-c.cov*.62;W3.R.toneMappingExposure=1-c.cov*.22-c.storm*.08+(WX.fl||0)*.35;W3.hemi.intensity*=1-c.cov*.4;if(WX.fl>0){W3.hemi.intensity+=WX.fl*1.6;W3.amb&&(W3.amb.intensity=(W3.amb.userData.b0??(W3.amb.userData.b0=W3.amb.intensity))+WX.fl*.8)}else if(W3.amb&&W3.amb.userData.b0!=null)W3.amb.intensity=W3.amb.userData.b0;
  const wet=Math.max(c.rain,c.snow*.3);if(!W3.tm.userData.c0)W3.tm.userData.c0=W3.tm.color.clone();W3.tm.color.copy(W3.tm.userData.c0).multiplyScalar(1-wet*.22-c.cov*.12);if(c.snow>.01)W3.tm.color.lerp(new THREE.Color(1,1,1.04),c.snow*.18);
  for(const n in W3.PM)W3.PM[n].mt.color.multiplyScalar(1-wet*.15-c.cov*.08)}catch(e){}return r}}
// ---------- 粒子（建一次）----------
function wxBuild(){if(WX.o||!W3.sc)return;const low=(navigator.hardwareConcurrency||8)<=4||innerWidth<700,o=WX.o={};const R=Math.random;
 // 雨絲（面向鏡頭的細長四邊形，手機上也看得到）
 {const N=low?2600:5200,pos=new Float32Array(N*12),at=new Float32Array(N*8),idx=new Uint32Array(N*6);for(let i=0;i<N;i++){const x=R()*70,y=R()*34,z=R()*70;for(let k=0;k<4;k++){pos.set([x,y,z],i*12+k*3);at[i*8+k*2]=k&1?1:-1;at[i*8+k*2+1]=k>>1}idx.set([i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2],i*6)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("aSE",new THREE.BufferAttribute(at,2));g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uA:{value:0},uW:{value:new THREE.Vector2(.18,.06)},uCol:{value:new THREE.Color(.82,.87,.96)}},
   vertexShader:`attribute vec2 aSE;uniform float uT;uniform vec3 uC;uniform vec2 uW;varying vec2 vE;varying float vD;void main(){vec3 w=position;w.y-=uT*16.;w.xz+=uW*uT*16.;
    vec3 p=uC+mod(w-uC+vec3(20.,10.,20.),vec3(40.,22.,40.))-vec3(20.,10.,20.);p.y-=aSE.y*.9;p.xz-=uW*aSE.y*.9;
    vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));float d=length(cameraPosition-p);p+=r*aSE.x*(.012+d*.0016);vE=aSE;vD=d;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
   fragmentShader:`uniform float uA;uniform vec3 uCol;varying vec2 vE;varying float vD;void main(){float a=uA*.55*(.2+.8*vE.y)*(1.-abs(vE.x))*smoothstep(.6,2.5,vD)*smoothstep(28.,12.,vD);gl_FragColor=vec4(uCol,a);}`});
  o.rain=new THREE.Mesh(g,m);o.rain.frustumCulled=false;W3.sc.add(o.rain)}
 // 雪／沙（Points）
 const pts=(N,sp,col,sz)=>{const pos=new Float32Array(N*3),ph=new Float32Array(N);for(let i=0;i<N;i++){pos.set([R()*60,R()*30,R()*60],i*3);ph[i]=R()*6.28}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));g.setAttribute("aP",new THREE.BufferAttribute(ph,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:0},uC:{value:new THREE.Vector3()},uA:{value:0},uV:{value:new THREE.Vector3(...sp)},uCol:{value:new THREE.Color(...col)},uS:{value:sz}},
   vertexShader:`attribute float aP;uniform float uT,uS;uniform vec3 uC,uV;varying float vA;void main(){vec3 w=position+uV*uT;w.x+=sin(uT*.9+aP)*.6;w.z+=cos(uT*.7+aP*1.3)*.6;
    vec3 p=uC+mod(w-uC+vec3(20.,8.,20.),vec3(40.,20.,40.))-vec3(20.,8.,20.);vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=uS*(.6+.4*fract(aP*7.))*300./max(1.,-mv.z);vA=smoothstep(26.,6.,-mv.z);}`,
   fragmentShader:`uniform float uA;uniform vec3 uCol;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;gl_FragColor=vec4(uCol,uA*vA*smoothstep(.5,.1,r));}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;W3.sc.add(p);return p};
 o.snow=pts(low?2500:5000,[.4,-1.6,.25],[1,1,1],.34);o.sand=pts(low?2200:4500,[9,-.4,3],[.72,.54,.32],.26);
 // 地面漣漪＋游泳波紋（同一池）、海流紋
 const rg=new THREE.RingGeometry(.7,1,24);rg.rotateX(-Math.PI/2);const rm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 o.rip=new THREE.InstancedMesh(rg,rm,160);o.rip.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.rip.frustumCulled=false;o.rip.count=0;o.ripL=[];W3.sc.add(o.rip);
 const fgm=new THREE.PlaneGeometry(1,1);fgm.rotateX(-Math.PI/2);const ft=new THREE.CanvasTexture((()=>{const c=document.createElement("canvas");c.width=64;c.height=16;const x=c.getContext("2d"),g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.7,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,5,64,6);return c})());
 o.flow=new THREE.InstancedMesh(fgm,new THREE.MeshBasicMaterial({map:ft,color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),70);o.flow.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.flow.frustumCulled=false;o.flow.count=0;o.flowL=[];W3.sc.add(o.flow)}
// ---------- 閃電 ----------
function wxBolt(){const o=WX.o;if(!o)return;const a=Math.random()*6.283,d=45+Math.random()*80,bx=OW.px+Math.cos(a)*d,bz=OW.py+Math.sin(a)*d,g0=o3G(bx,bz);
 const P=[];let x=bx,z=bz;for(let y=70;y>g0;y-=3+Math.random()*4){P.push([x,y,z]);x+=(Math.random()-.5)*4;z+=(Math.random()-.5)*4}P.push([x,g0,z]);
 const cam=W3.cam.position,v=[],idx=[];const W=.55;P.forEach((p,i)=>{const dx=cam.x-p[0],dz=cam.z-p[2],L=Math.hypot(dx,dz)||1,px=-dz/L*W,pz=dx/L*W;v.push(p[0]-px,p[1],p[2]-pz,p[0]+px,p[1],p[2]+pz);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);const m=new THREE.MeshBasicMaterial({color:0xe6eeff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 const me=new THREE.Mesh(g,m);me.frustumCulled=false;W3.sc.add(me);const t0=performance.now();WX.fl=1;
 const f=()=>{const t=(performance.now()-t0)/1000;m.opacity=t<.35?(Math.sin(t*60)>-.3?1:.3):Math.max(0,1-(t-.35)*4);if(t<.7&&me.parent)requestAnimationFrame(f);else{W3.sc.remove(me);g.dispose();m.dispose()}};f();
 wxThunder(d)}
// ---------- 聲音 ----------
function wxVol(){try{return G.ow.snd?(G.ow.snd.se??.8):.8}catch(e){return .8}}
function wxAC(){if(WX.ac)return WX.ac;try{WX.ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return WX.ac}
addEventListener("pointerdown",()=>{const a=wxAC();if(a&&a.state=="suspended")a.resume()},{passive:true});
function wxNoise(A,sec){const b=A.createBuffer(1,A.sampleRate*sec,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=w*.6+l*3}return b}
function wxRainSnd(amt){const A=WX.ac;if(!A||A.state!="running")return;if(!WX.rg){const s=A.createBufferSource();s.buffer=wxNoise(A,2);s.loop=true;const f=A.createBiquadFilter();f.type="bandpass";f.frequency.value=1400;f.Q.value=.5;const f2=A.createBiquadFilter();f2.type="highshelf";f2.frequency.value=4000;f2.gain.value=-8;const g=A.createGain();g.gain.value=0;s.connect(f);f.connect(f2);f2.connect(g);g.connect(A.destination);s.start();WX.rg=g}
 WX.rg.gain.setTargetAtTime(amt*.16*wxVol(),A.currentTime,.4)}
function wxThunder(d){const A=WX.ac;if(!A||A.state!="running")return;const t=A.currentTime+d/340*.5,s=A.createBufferSource();s.buffer=wxNoise(A,3.5);const f=A.createBiquadFilter();f.type="lowpass";f.frequency.value=180+Math.random()*120;const g=A.createGain(),v=.55*wxVol()*Math.min(1,60/d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.08);g.gain.exponentialRampToValueAtTime(v*.4,t+.6);g.gain.linearRampToValueAtTime(v*.7,t+.9);g.gain.exponentialRampToValueAtTime(.001,t+3.3);s.connect(f);f.connect(g);g.connect(A.destination);s.start(t);s.stop(t+3.5)}
// ---------- 水流（海流向量場）----------
function wxFlow(x,y){const a=Math.sin(x*.021+y*.013)*1.6+Math.cos(y*.017-x*.009)*1.3+Math.sin((x+y)*.006)*2.2,s=.32+.22*Math.sin(x*.011)*Math.cos(y*.014);return[Math.cos(a)*s,Math.sin(a)*s]}
function wxDeep(x,y){try{return owT(Math.floor(x),Math.floor(y))==3}catch(e){return false}}
// ---------- 游泳 ----------
function wxSwimOk(){try{return wxOn()&&n12On()&&!N12.fail&&!G.ow.m&&!(window.EX&&EX.gl)&&!(typeof SXR!="undefined"&&SXR.on)}catch(e){return false}}
{const _f=exFree;exFree=function(t,tx,ty){if(t==3&&wxSwimOk())return true;return _f.apply(this,arguments)}}
function wxWaterId(){try{const o=owMo();if(!o.mt||!o.mt.length)return 0;o.pk=o.pk||{};let id=o.pk[1];if(!(id&&o.mt.includes(id)&&MT.find(x=>x[0]==id&&x[1]==1))){const m=MT.find(x=>x[1]==1&&o.mt.includes(x[0]));id=m?m[0]:0}return id}catch(e){return 0}}
function wxRescue(){let id=wxWaterId();
 if(id){try{owMount(id);gnItem("🌊 "+N[id-1]+" 游過來接住了你！")}catch(e){id=0}}
 if(!id){let best=null;for(let r=1;r<=30&&!best;r+=1)for(let a=0;a<16;a++){const q=a/16*6.283,x=OW.px+Math.cos(q)*r,y=OW.py+Math.sin(q)*r;if(!wxDeep(x,y)&&owFree(x,y)){best=[x,y];break}}
  if(best){OW.px=best[0];OW.py=best[1]}try{gnItem("💦 游不動了……被浪打回岸邊")}catch(e){}}
 if(typeof CAM!="undefined"){CAM.st=Math.max(CAM.st,35);CAM.ex=0}}
{const _p=o3Pre;o3Pre=function(dt){_p.apply(this,arguments);if(S!="world")return;try{
 const s=dt/1000,sw=wxSwimOk()&&wxDeep(OW.px,OW.py);if(typeof N12!="undefined")N12.swim=sw;WX.sw.on=sw;
 if(sw){if(OW.j)OW.j={x:OW.j.x*.5,y:OW.j.y*.5};const C=typeof CAM!="undefined"?CAM:null;
  if(C){const mv=!!OW.j;C.idle=0;C.st=Math.max(0,C.st-s*(mv?(C.run?14:5):2.5));if(C.st<=0){wxRescue();return}}
  const f=wxFlow(OW.px,OW.py),nx=OW.px+f[0]*s,ny=OW.py+f[1]*s;if(wxDeep(nx,ny)){OW.px=nx;OW.py=ny}}
 if(typeof O3!="undefined"&&wxOn())O3.rain=0}catch(e){console.error("wx",e)}}}
{const _j=n12Jump;n12Jump=function(){if(typeof N12!="undefined"&&N12.swim)return;return _j.apply(this,arguments)}}
// 天氣讓對應屬性的野生寶可夢更常出現
{const _w=wildFoe;wildFoe=function(){let f=_w.apply(this,arguments);try{const T=WX_TY[WX.k];if(T&&wxOn()&&Math.random()<.45){for(let i=0;i<10;i++){const g=_w.apply(this,arguments);if(g&&T.some(t=>ty(g.id).includes(t))){f=g;break}}}}catch(e){}return f}}
// ---------- 每幀 ----------
function wxStep(tm){if(!wxOn()){if(WX.o)for(const k of["rain","snow","sand","rip","flow"])WX.o[k].visible=false;if(WX.rg&&WX.ac)WX.rg.gain.setTargetAtTime(0,WX.ac.currentTime,.3);return}
 wxBuild();wxTarget();const t=tm/1000,dt=Math.min(.1,Math.max(0,t-(WX.lt||t)));WX.lt=t;const c=WX.c,k=Math.min(1,dt/6);for(const n in c)c[n]+=(WX.tg[n]-c[n])*k;
 if(window.WX_FAST)for(const n in c)c[n]=WX.tg[n];
 const o=WX.o,cp=W3.cam.position;
 o.rain.visible=c.rain>.02;o.rain.material.uniforms.uT.value=t;o.rain.material.uniforms.uC.value.copy(cp);o.rain.material.uniforms.uA.value=c.rain*(1-(Math.min(1,(OW.dk||0)/.55))*.4);
 for(const p of[o.snow,o.sand]){const a=p===o.snow?c.snow:c.sand;p.visible=a>.02;const u=p.material.uniforms;u.uT.value=t;u.uC.value.copy(cp);u.uA.value=a*(p===o.snow?.95:.85)}
 // 閃電
 WX.fl=Math.max(0,(WX.fl||0)-dt*3.5);if(c.storm>.5&&t>WX.nl){WX.nl=t+5+Math.random()*11;if(WX.nl-t>0)wxBolt()}
 wxRainSnd(c.rain);if(c.rain>.3)WX.lr=performance.now();
 // 漣漪（雨滴）＋游泳波紋
 const L=o.ripL,M=new THREE.Matrix4(),col=new THREE.Color();
 if(c.rain>.05){const n=Math.floor(c.rain*dt*60+Math.random());for(let i=0;i<n&&L.length<150;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*12,x=OW.px+Math.cos(a)*r,z=OW.py+Math.sin(a)*r;L.push({x,z,y:o3G(x,z)+.03,t:0,d:.55,s:.35})}}
 if(WX.sw.on){WX.sw.rip-=dt;if(WX.sw.rip<=0){WX.sw.rip=OW.j?.28:.7;L.push({x:OW.px,z:OW.py,y:O3WL+.02,t:0,d:1.4,s:1.6})}}
 let n=0;for(let i=L.length-1;i>=0;i--){const r=L[i];r.t+=dt;if(r.t>r.d){L.splice(i,1);continue}}
 for(const r of L){const u=r.t/r.d,s=r.s*(.25+u);M.makeScale(s,1,s);M.setPosition(r.x,r.y,r.z);o.rip.setMatrixAt(n,M);const a=(1-u)*(r.s>1?.2:.4);o.rip.setColorAt(n,col.setRGB(a,a,a*1.05));n++}
 o.rip.count=n;o.rip.visible=n>0;o.rip.instanceMatrix.needsUpdate=true;if(o.rip.instanceColor)o.rip.instanceColor.needsUpdate=true;
 // 海流紋：玩家附近的深水
 const F=o.flowL;if(F.length<60&&Math.random()<dt*40){const a=Math.random()*6.283,r=3+Math.random()*16,x=OW.px+Math.cos(a)*r,z=OW.py+Math.sin(a)*r;if(wxDeep(x,z))F.push({x,z,t:0,d:2+Math.random()*2,l:.8+Math.random()*1.2})}
 let m=0;const q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0),S3=new THREE.Vector3(),P=new THREE.Vector3();
 for(let i=F.length-1;i>=0;i--){const f=F[i];f.t+=dt;const v=wxFlow(f.x,f.z);f.x+=v[0]*dt*2.2;f.z+=v[1]*dt*2.2;if(f.t>f.d||!wxDeep(f.x,f.z)){F.splice(i,1);continue}}
 for(const f of F){const v=wxFlow(f.x,f.z),u=f.t/f.d,a=Math.sin(u*Math.PI)*.3;q.setFromAxisAngle(Y,-Math.atan2(v[1],v[0]));M.compose(P.set(f.x,O3WL+.03,f.z),q,S3.set(f.l*(.6+Math.hypot(v[0],v[1])*1.5),1,.25));o.flow.setMatrixAt(m,M);o.flow.setColorAt(m,col.setRGB(a,a,a));m++}
 o.flow.count=m;o.flow.visible=m>0;o.flow.instanceMatrix.needsUpdate=true;if(o.flow.instanceColor)o.flow.instanceColor.needsUpdate=true;
 // 室內窗外：雨天變灰
 try{if(typeof INR!="undefined"&&INR.glass&&INR.on)INR.glass.color.lerp(new THREE.Color(.55,.6,.68),c.cov*.5)}catch(e){}}
{const _w=w3Frame;w3Frame=function(tm){try{wxStep(tm)}catch(e){console.error("wx",e)}return _w.apply(this,arguments)}}
// 雨後彩虹：最近 5 分鐘內下過雨、現在雲量低、白天
function wxRainbow(){return WX.c.cov<.3&&performance.now()-(WX.lr||-1e9)<3e5}
// 大地圖／除錯：目前天氣
function wxNow(){return WX_K[WX.k]}
