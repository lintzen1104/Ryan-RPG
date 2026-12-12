// ===== v176 粒子引擎（設計參考 three.quarks，MIT；只參考程式設計，不使用其範例貼圖）=====
// 每個引擎一批 GPU 粒子（THREE.Points＋自訂 shader，加法／一般混合各一批，上限各 1400），橫向對戰用 2D 畫布。
// 粒子行為：發射形狀（點／球／半球／錐／環／圓盤）、隨壽命變色變大小、淡入淡出、重力、阻力（限速）、亂流、自轉、依速度轉向（火花拉長）、
// 逐格動畫（frame over life）、子發射器（碎片拖煙）。貼圖＝vfx/fx.webp 的 Blender 零件（灰階，shader 依顏色上色）。
const VQN=1400;
const vqHex=c=>{const[r,g,b]=vxRGB(c);return[r/255,g/255,b/255]};
const vqR=a=>Array.isArray(a)?a[0]+Math.random()*(a[1]-a[0]):a;
// ---- three.js 批次繪製 ----
const VQ_VS=`attribute float aSize;attribute vec4 aCol;attribute vec4 aRect;attribute vec2 aRot;uniform float uScale;varying vec4 vCol;varying vec4 vRect;varying vec2 vRot;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;float s=aSize*uScale/max(.1,-mv.z);gl_PointSize=clamp(s,1.,420.);vCol=aCol;vRect=aRect;vRot=aRot;}`;
const VQ_FS=`uniform sampler2D map;uniform float uNorm;varying vec4 vCol;varying vec4 vRect;varying vec2 vRot;
void main(){vec2 p=gl_PointCoord-.5;float c=cos(vRot.x),s=sin(vRot.x);p=vec2(c*p.x+s*p.y,-s*p.x+c*p.y);p.y*=vRot.y;p+=.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;
 float L=texture2D(map,vRect.xy+p*vRect.zw).r;vec3 col;float a;
 if(uNorm>.5){col=vCol.rgb;a=min(1.,L*1.25)*vCol.a;}else{float w=L>.72?pow((L-.72)/.28,1.6):0.;col=mix(vCol.rgb,vec3(1.),w);a=min(1.,L*2.1)*vCol.a;}
 if(a<.004)discard;gl_FragColor=vec4(col,a);}`;
function vqBatch(sc,norm){const g=new THREE.BufferGeometry(),f=(n)=>new THREE.BufferAttribute(new Float32Array(VQN*n),n).setUsage(THREE.DynamicDrawUsage);
 g.setAttribute("position",f(3));g.setAttribute("aSize",f(1));g.setAttribute("aCol",f(4));g.setAttribute("aRect",f(4));g.setAttribute("aRot",f(2));g.setDrawRange(0,0);
 let tx=VX.qtex;if(!tx){tx=VX.qtex=new THREE.Texture(VX.img);tx.flipY=false;tx.needsUpdate=true}
 const m=new THREE.ShaderMaterial({uniforms:{map:{value:tx},uScale:{value:500},uNorm:{value:norm?1:0}},vertexShader:VQ_VS,fragmentShader:VQ_FS,transparent:true,depthWrite:false,blending:norm?THREE.NormalBlending:THREE.AdditiveBlending});
 const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=norm?940:990;sc.add(o);return o}
function vqRect(p,fr){const a=VXA[p],W=2048,H=VX.img&&VX.img.height||2560,f=Math.max(0,Math.min(a.n-1,fr|0));return[(a.x+(f%a.c)*a.w)/W,(a.y+Math.floor(f/a.c)*a.h)/H,a.w/W,a.h/H]}
// ---- 粒子 ----
// o: {p 零件, fr 固定格|"life" 逐格|"rand", n, at:[x,y,h], sh:{k,r,dir:[dx,dy,dh],ang}, life, spd, sz, sz1 終點倍率, c0, c1, a, fin 淡入比例, g 重力, drag, rot, rs 自轉速度, al 依速度轉向, tb 亂流, nb 一般混合, sub:{dt,fn(q)} 子發射}
function vqBurst(E,o){if(!E||!VX.ok||!VXA[o.p])return;const P=E.P||(E.P=[]),k=E.ad.k||1,n=Math.round(vqR(o.n||1));const sh=o.sh||{},c0=vqHex(o.c0||"#fff"),c1=vqHex(o.c1||o.c0||"#fff");
 for(let i=0;i<n;i++){if(P.length>=VQN*1.8)P.shift();let dx,dy,dh;const K=sh.k||"sphere";
  if(K=="ring"||K=="disc"){const a=Math.random()*6.283;dx=Math.cos(a);dy=Math.sin(a);dh=sh.up||0}
  else if(K=="cone"){const D=sh.dir||[0,0,1],ang=sh.ang||.4,a=Math.random()*6.283,r=Math.tan(ang)*Math.sqrt(Math.random());let ux=1,uy=0,uz=0;if(Math.abs(D[0])>.9){ux=0;uy=1}const ax=D[1]*uz-D[2]*uy,ay=D[2]*ux-D[0]*uz,az=D[0]*uy-D[1]*ux,bx=D[1]*az-D[2]*ay,by=D[2]*ax-D[0]*az,bz=D[0]*ay-D[1]*ax;dx=D[0]+(ax*Math.cos(a)+bx*Math.sin(a))*r;dy=D[1]+(ay*Math.cos(a)+by*Math.sin(a))*r;dh=D[2]+(az*Math.cos(a)+bz*Math.sin(a))*r;const l=Math.hypot(dx,dy,dh)||1;dx/=l;dy/=l;dh/=l}
  else if(K=="point"){dx=dy=0;dh=0}else{const u=K=="hemi"?Math.random():Math.random()*2-1,a=Math.random()*6.283,r=Math.sqrt(1-u*u);dx=Math.cos(a)*r;dy=Math.sin(a)*r;dh=u}
  const r0=(sh.r||0)*k*(K=="disc"?Math.random():1),sp=vqR(o.spd||0)*k*(sh.inv?-1:1),L=vqR(o.life||.5),a=VXA[o.p];
  const q={p:o.p,x:o.at[0]+dx*r0,y:o.at[1]+dy*r0,h:o.at[2]+(K=="ring"||K=="disc"?0:dh*r0),vx:dx*sp,vy:dy*sp,vh:dh*sp,t:0,L,s0:vqR(o.sz||1)*k,s1:o.sz1==null?1:o.sz1,c0,c1,a:(o.a==null?1:o.a)*Math.pow(E.ad.al||1,.6),fin:o.fin||0,g:(o.g||0)*k,dr:o.drag||0,rot:o.rot==null?Math.random()*6.283:vqR(o.rot),rs:vqR(o.rs||0),al:o.al,tb:(o.tb||0)*k,nb:!!o.nb,st:o.st||1,
   fr:o.fr=="life"?-1:o.fr=="rand"?Math.floor(Math.random()*a.n):(o.fr||0),fl:o.fr=="life",sub:o.sub,sd:Math.random()*99,ss:0};
  if(o.v0){q.vx+=o.v0[0]*k;q.vy+=o.v0[1]*k;q.vh+=o.v0[2]*k}P.push(q)}}
// 持續發射（跟著 f() 位置，回傳 null 時停止）
function vqEmit(E,dur,rate,f,o){let acc=0,t=0;E.EM=E.EM||[];E.EM.push({u:dt=>{t+=dt;if(t>dur)return 1;const at=f(t);if(!at)return 1;acc+=dt*rate;const n=Math.floor(acc);if(n>0){acc-=n;vqBurst(E,Object.assign({},o,{n,at}))}return 0}})}
function vqStep(E,dt){if(!E)return;if(E.EM)for(let i=E.EM.length-1;i>=0;i--){let d=1;try{d=E.EM[i].u(dt)}catch(e){}if(d)E.EM.splice(i,1)}const P=E.P;if(!P)return;
 for(let i=P.length-1;i>=0;i--){const q=P[i];q.t+=dt;if(q.t>=q.L){P.splice(i,1);continue}
  if(q.dr){const f=Math.max(0,1-q.dr*dt);q.vx*=f;q.vy*=f;q.vh*=f}q.vh-=q.g*dt;
  if(q.tb){const T=q.tb,s=q.sd+q.t*2.2;q.vx+=Math.sin(q.y*1.7+s)*T*dt;q.vy+=Math.cos(q.x*1.3+s*1.1)*T*dt;q.vh+=Math.sin(q.x+q.y+s*.7)*T*.5*dt}
  q.x+=q.vx*dt;q.y+=q.vy*dt;q.h+=q.vh*dt;if(q.h<0&&q.g>0){q.h=0;q.vh*=-.3;q.vx*=.6;q.vy*=.6}q.rot+=q.rs*dt;
  if(q.sub){q.ss+=dt;if(q.ss>=q.sub.dt){q.ss=0;try{q.sub.fn(q)}catch(e){}}}}}
function vqLook(q){const k=q.t/q.L,e=1-Math.pow(1-k,2),s=q.s0*(1+(q.s1-1)*e);let a=q.a*(q.fin&&k<q.fin?k/q.fin:1)*(k>.55?Math.max(0,(1-k)/.45):1);const c=[q.c0[0]+(q.c1[0]-q.c0[0])*k,q.c0[1]+(q.c1[1]-q.c0[1])*k,q.c0[2]+(q.c1[2]-q.c0[2])*k];
 const fr=q.fl?Math.floor(k*VXA[q.p].n):q.fr;return{s,a,c,fr}}
// three：寫入批次緩衝
const vqV=typeof THREE!="undefined"?null:null;
function vqUp3(E){const ad=E.ad;if(!ad||!ad.sc||!ad.map||!E.P)return;const P=E.P;if(!E.PB){if(!P.length)return;E.PB=[vqBatch(ad.sc,0),vqBatch(ad.sc,1)]}
 const cam=ad.cam,R=ad.R&&ad.R(),hgt=R?R.domElement.height:900,us=hgt/(2*Math.tan((cam.fov||50)*Math.PI/360));const V=new THREE.Vector3(),V2=new THREE.Vector3();
 const cnt=[0,0];for(const q of P){const b=q.nb?1:0;if(cnt[b]>=VQN)continue;const i=cnt[b]++,g=E.PB[b].geometry,A=g.attributes,lk=vqLook(q),w=ad.map(q.x,q.y,q.h);
  A.position.array.set([w.x,w.y,w.z],i*3);let rot=q.rot,st=q.st;
  if(q.al){V.copy(w).project(cam);V2.copy(ad.map(q.x+q.vx*.05,q.y+q.vy*.05,q.h+q.vh*.05)).project(cam);rot=-Math.atan2(V2.y-V.y,(V2.x-V.x)*(cam.aspect||1));const sp=Math.hypot(q.vx,q.vy,q.vh);st=Math.max(1,Math.min(5,q.st*sp*.08))}
  A.aSize.array[i]=lk.s*(q.al?Math.max(1,st*.6):1);A.aCol.array.set([lk.c[0],lk.c[1],lk.c[2],lk.a],i*4);A.aRect.array.set(vqRect(q.p,lk.fr),i*4);A.aRot.array.set([rot,st],i*2)}
 for(let b=0;b<2;b++){const o=E.PB[b],g=o.geometry;g.setDrawRange(0,cnt[b]);for(const k of["position","aSize","aCol","aRect","aRot"])g.attributes[k].needsUpdate=true;o.material.uniforms.uScale.value=us}}
// 2D：每顆粒子 drawImage（顏色取起始／結束色兩段的上色快取）
const vqHx=c=>"#"+c.map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,"0")).join("");
function vqDraw2(E,c,proj){const P=E.P;if(!P||!P.length)return;c.save();for(const q of P){const lk=vqLook(q);if(lk.a<.01)continue;const o=proj(q.x,q.y,q.h);if(!o.ok)continue;const k=q.t/q.L,tn=vxTint(q.p,vqHx(k<.5?q.c0:q.c1),q.nb?"n":"");if(!tn)continue;const a=VXA[q.p],fr=Math.max(0,Math.min(a.n-1,lk.fr));
  const S=lk.s*o.s;c.setTransform(1,0,0,1,o.x,o.y);let rot=q.rot,sx=1;if(q.al){const o2=proj(q.x+q.vx*.05,q.y+q.vy*.05,q.h+q.vh*.05);rot=Math.atan2(o2.y-o.y,o2.x-o.x);sx=Math.max(1,Math.min(4,Math.hypot(q.vx,q.vy,q.vh)*.08*q.st))}
  c.rotate(rot);c.globalAlpha=Math.min(1,lk.a);c.globalCompositeOperation=q.nb?"source-over":"lighter";c.drawImage(tn.cv,(fr%a.c)*a.w,Math.floor(fr/a.c)*a.h,a.w,a.h,-S*sx/2,-S/2/(q.al?sx*.5:1),S*sx,S/(q.al?sx*.5:1))}c.restore()}
// 接上既有引擎：three adapter 記下 map／cam／renderer；2D adapter 畫粒子；vxStep 推進粒子；vxClear 清掉
{const _t=vxThree;vxThree=function(scene,cam,map,k,ts){const ad=_t.apply(this,arguments);ad.map=map;ad.cam=cam;ad.R=()=>(typeof D3!="undefined"&&D3&&D3.scene===scene)?D3.R:(typeof AT!="undefined"&&AT.sc===scene)?AT.R:null;return ad}}
{const _d=vx2D;vx2D=function(proj){const ad=_d.apply(this,arguments),dr=ad.draw;ad.draw=function(E,c){dr.call(this,E,c);try{vqDraw2(E,c,proj)}catch(e){}};return ad}}
{const _s=vxStep;vxStep=function(E,dt){_s.apply(this,arguments);try{vqStep(E,dt);if(E&&E.ad&&E.ad.map)vqUp3(E)}catch(e){}}}
{const _c=vxClear;vxClear=function(E){_c.apply(this,arguments);if(!E)return;E.P=[];E.EM=[];if(E.PB){E.PB.forEach(o=>{o.parent&&o.parent.remove(o);o.geometry.dispose();o.material.dispose()});E.PB=null}}}
// sv 迴圈：有粒子時也要繼續跑
{const _l=vxSvLoop;vxSvLoop=function(){const E=VXE.sv;if(E&&E.P&&E.P.length&&!E.I.length&&!E.Q.length){E.Q.push({t:E.t+.05,fn:()=>{}})}return _l.apply(this,arguments)}}
// ================= 配方（quarks 風分層）=================
// 分層爆炸：閃光→火球→拉長火花→上捲煙→擴散煙環→餘燼→帶煙尾碎片
function vqBoom(E,t,G,R,big){const[c,c2,cs]=vxC(t),at=[G[0],G[1],G[2]==null?1:G[2]],m=big?1.35:1;
 vqBurst(E,{p:"star",fr:3,n:1,at,life:.18,sz:R*2.8*m,sz1:1.5,c0:"#ffffff",c1:c2,sh:{k:"point"}});
 vqBurst(E,{p:"burst",fr:"rand",n:[8,12],at,sh:{k:"sphere",r:R*.15},spd:[R*2.5,R*5],drag:7,life:[.28,.5],sz:[R*.7,R*1.1],sz1:1.6,c0:c2,c1:c,rs:[-3,3],tb:2});
 vqBurst(E,{p:"comet",fr:"rand",n:big?[34,46]:[18,26],at,sh:{k:"sphere",r:R*.1},spd:[R*7,R*15],drag:2.6,g:9,life:[.25,.55],sz:[R*.22,R*.38],sz1:.3,c0:"#ffffff",c1:c2,al:1,st:1.1});
 vqBurst(E,{p:"smoke",fr:"rand",n:big?10:6,at:[at[0],at[1],at[2]*.7],sh:{k:"cone",dir:[0,0,1],ang:.7,r:R*.2},spd:[R*.8,R*2.2],drag:2,g:-1.2,life:[.8,1.4],sz:[R*.9,R*1.3],sz1:2.2,c0:cs,c1:cs,a:.5,fin:.12,rs:[-1.2,1.2],nb:1});
 vqBurst(E,{p:"smoke",fr:"rand",n:big?10:5,at:[at[0],at[1],.2],sh:{k:"ring",r:R*.2},spd:[R*4,R*7],drag:5,life:[.6,1],sz:[R*.6,R*.9],sz1:2,c0:cs,c1:cs,a:.4,fin:.1,rs:[-1,1],nb:1});
 vqBurst(E,{p:"star",fr:2,n:big?24:12,at,sh:{k:"sphere",r:R*.4},spd:[R*1,R*3],drag:1.5,g:-1.4,tb:R*3,life:[.8,1.6],sz:[R*.12,R*.2],sz1:.4,c0:c2,c1:c});
 if(big)vqBurst(E,{p:"orb",fr:0,n:4,at,sh:{k:"cone",dir:[0,0,1],ang:.9},spd:[R*6,R*10],g:14,life:[.6,.9],sz:R*.18,sz1:.5,c0:c2,c1:c,sub:{dt:.035,fn:q=>vqBurst(E,{p:"smoke",fr:"rand",n:1,at:[q.x,q.y,q.h],life:[.4,.7],sz:R*.35,sz1:2,c0:cs,c1:cs,a:.45,rs:[-1,1],nb:1})}})}
// 屬性附加層
function vqTypeFx(E,t,G,R){const[c,c2,cs]=vxC(t),at=[G[0],G[1],G[2]==null?1:G[2]],gr=[G[0],G[1],.1];
 switch(t){
  case 1:vqBurst(E,{p:"flame",fr:"rand",n:10,at:gr,sh:{k:"disc",r:R*.8},spd:[R*1.5,R*3],v0:[0,0,R*2],drag:2,life:[.35,.6],sz:[R*.6,R*1],sz1:.4,c0:c2,c1:c});vqBurst(E,{p:"star",fr:2,n:20,at:gr,sh:{k:"disc",r:R},spd:[R,R*2],v0:[0,0,R*3],tb:R*4,life:[.8,1.4],sz:R*.1,c0:c2,c1:"#ff3a10"});break;
  case 2:vqBurst(E,{p:"bubble",fr:0,n:24,at,sh:{k:"hemi",r:R*.3},spd:[R*3,R*6],g:12,drag:.6,life:[.5,.8],sz:[R*.1,R*.2],c0:c2,c1:c});vqBurst(E,{p:"smoke",fr:"rand",n:6,at:gr,sh:{k:"ring"},spd:[R*3,R*5],drag:4,life:.7,sz:R*.7,sz1:1.8,c0:"#d8f0ff",c1:"#a8d0f0",a:.35,nb:1});break;
  case 3:case 11:vqBurst(E,{p:"leaf",fr:"life",n:18,at,sh:{k:"sphere",r:R*.3},spd:[R*2,R*4],drag:2,g:1.2,tb:R*6,life:[.9,1.5],sz:[R*.22,R*.32],c0:c,c1:c2,rs:[-6,6]});break;
  case 4:vqBurst(E,{p:"comet",fr:"rand",n:30,at,sh:{k:"sphere"},spd:[R*10,R*20],drag:4,life:[.12,.3],sz:R*.3,c0:"#ffffff",c1:c,al:1,st:1.6});vqBurst(E,{p:"bolt",fr:"rand",n:3,at:gr,sh:{k:"disc",r:R*.8},life:.2,sz:R*1.4,c0:c2,c1:c,rot:0});break;
  case 5:vqBurst(E,{p:"star",fr:3,n:26,at,sh:{k:"sphere",r:R*.3},spd:[R*3,R*7],g:6,drag:1.5,life:[.6,1.1],sz:[R*.15,R*.3],c0:"#ffffff",c1:c,rs:[-4,4]});vqBurst(E,{p:"smoke",fr:"rand",n:8,at:gr,sh:{k:"ring"},spd:[R*2,R*4],drag:3,life:1,sz:R*.8,sz1:2,c0:"#e8f8ff",c1:"#c8e8ff",a:.4,nb:1});break;
  case 6:vqBurst(E,{p:"comet",fr:"rand",n:20,at,sh:{k:"ring"},spd:[R*9,R*14],drag:3,life:.3,sz:R*.35,c0:"#ffffff",c1:c,al:1});break;
  case 7:vqBurst(E,{p:"bubble",fr:0,n:20,at:gr,sh:{k:"disc",r:R},spd:[R*.3,R*.8],v0:[0,0,R*1.2],tb:R*2,life:[.8,1.5],sz:[R*.12,R*.3],c0:c,c1:c2,fin:.2});break;
  case 8:case 12:vqBurst(E,{p:"spike",fr:8,n:10,at:gr,sh:{k:"cone",dir:[0,0,1],ang:.8},spd:[R*4,R*8],g:16,life:[.6,1],sz:[R*.2,R*.35],c0:c2,c1:c,rs:[-8,8]});vqBurst(E,{p:"smoke",fr:"rand",n:10,at:gr,sh:{k:"ring",r:R*.3},spd:[R*3,R*6],drag:3.5,g:-.5,life:[.9,1.4],sz:R*.9,sz1:2.2,c0:cs,c1:cs,a:.55,nb:1,rs:[-1,1]});break;
  case 9:vqBurst(E,{p:"smoke",fr:"rand",n:12,at,sh:{k:"ring",r:R*.5},spd:[R*3,R*5],drag:2,tb:R*5,life:.8,sz:R*.5,sz1:1.8,c0:"#ffffff",c1:c,a:.35});break;
  case 10:vqBurst(E,{p:"star",fr:3,n:24,at,sh:{k:"sphere",r:R*1.6,inv:1},spd:[R*2,R*3],life:.5,sz:R*.22,c0:c2,c1:c,rs:[-3,3]});break;
  case 13:case 15:vqBurst(E,{p:"smoke",fr:"rand",n:14,at,sh:{k:"sphere",r:R*.4},spd:[R,R*2.5],drag:1,tb:R*6,g:-1,life:[.9,1.5],sz:R*.6,sz1:1.8,c0:c,c1:cs,a:.5,rs:[-2,2]});break;
  case 14:vqBurst(E,{p:"flame",fr:"rand",n:12,at,sh:{k:"sphere",r:R*.3},spd:[R*3,R*6],drag:3,tb:R*4,life:[.4,.7],sz:R*.7,sz1:.4,c0:c2,c1:c});break;
  case 16:vqBurst(E,{p:"comet",fr:"rand",n:26,at,sh:{k:"hemi"},spd:[R*8,R*14],g:12,drag:1.5,life:[.3,.6],sz:R*.25,c0:"#ffffff",c1:"#a8b8d8",al:1});break;
  case 17:vqBurst(E,{p:"star",fr:3,n:30,at,sh:{k:"sphere",r:R*.5},spd:[R,R*3],drag:1.2,g:-.8,tb:R*3,life:[.8,1.5],sz:[R*.15,R*.3],c0:"#ffffff",c1:c,rs:[-3,3]});break}}
// 集氣：粒子從周圍往中心吸
function vqCharge(E,t,f,dur,R){const[c,c2]=vxC(t);vqEmit(E,dur,60,f,{p:"star",fr:2,sh:{k:"sphere",r:R*1.6,inv:1},spd:[R*3,R*4.5],life:.38,sz:R*.16,sz1:.3,c0:c2,c1:"#ffffff"});vqEmit(E,dur,30,f,{p:"comet",fr:"rand",sh:{k:"sphere",r:R*1.8,inv:1},spd:[R*4,R*6],life:.32,sz:R*.25,c0:c,c1:c2,al:1})}
// 拖尾：依屬性不同的尾巴
function vqTrail(E,t,f,dur,sz){const[c,c2,cs]=vxC(t),fire=t==1||t==14;vqEmit(E,dur,70,f,{p:fire?"flame":t==3||t==11?"leaf":"star",fr:fire||t==3||t==11?"rand":2,sh:{k:"sphere",r:sz*.15},spd:[.2,.8],tb:2,life:[.25,.45],sz:[sz*.35,sz*.55],sz1:.2,c0:c2,c1:c,rs:[-4,4]});
 vqEmit(E,dur,26,f,{p:"smoke",fr:"rand",sh:{k:"sphere",r:sz*.1},spd:[.1,.4],life:[.4,.7],sz:sz*.45,sz1:2,c0:fire?"#3a2c26":cs,c1:cs,a:.35,nb:1,rs:[-1,1]})}
// ================= 套到既有特效（所有模式共用）=================
{const _i=vxImpact;vxImpact=function(E,t,G,R,big,o){_i.apply(this,arguments);try{if(!E||(E.P&&E.P.length>VQN*1.4))return;const RR=(R||1.2)*((o&&o.pw)||1);vqBoom(E,t,[G[0],G[1],G[2]==null?1:G[2]],RR*.85,big);if(big||!(o&&o.sig===0))vqTypeFx(E,t,[G[0],G[1],G[2]==null?1:G[2]],RR*.8)}catch(e){}}}
{const _c=vxCast;vxCast=function(E,t,G,R){_c.apply(this,arguments);try{vqCharge(E,t,()=>[G[0],G[1],1.1],.35,R||1);vqBurst(E,{p:"star",fr:2,n:16,at:[G[0],G[1],.05],sh:{k:"ring",r:(R||1)*1.2},spd:.3,v0:[0,0,2.5],life:[.5,.8],sz:(R||1)*.15,c0:vxC(t)[1],c1:vxC(t)[0]})}catch(e){}}}
{const _f=vxFly;vxFly=function(E,p,t,A,B,dur,sz,arc,onHit,o){o=Object.assign({},o||{});const tr=o.trail!==0;if(tr)o.trail=0;const s=_f.call(this,E,p,t,A,B,dur,sz,arc,onHit,o);try{if(s&&tr)vqTrail(E,t,()=>E.I.includes(s)&&s.f?s.f(s.t):null,dur+.05,sz||1)}catch(e){}return s}}
{const _b=vxBeam;vxBeam=function(E,t,A,B,dur,w,bf){_b.apply(this,arguments);try{const[c,c2]=vxC(t),W=w||1;let ab=bf?bf():[A,B];vqEmit(E,dur,80,k=>{ab=bf?bf()||ab:[A,B];const[a,b]=ab,e=Math.random();return[a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e]},{p:"comet",fr:"rand",sh:{k:"sphere",r:W*.2},spd:[W*2,W*5],drag:3,life:[.15,.3],sz:W*.25,c0:"#ffffff",c1:c2,al:1});
 vqEmit(E,dur,26,k=>{const[a,b]=ab;return b},{p:"burst",fr:"rand",sh:{k:"sphere",r:W*.3},spd:[W*2,W*4],drag:5,life:.3,sz:W*.6,sz1:1.6,c0:c2,c1:c,rs:[-3,3]})}catch(e){}}}
{const _u=vxUlt;vxUlt=function(E,t,G,R){_u.apply(this,arguments);try{R=R||3;vqCharge(E,t,()=>[G[0],G[1],1.2],1.1,R*.6);vqEmit(E,1.2,40,()=>[G[0],G[1],.1],{p:"star",fr:2,sh:{k:"disc",r:R*1.1},spd:.2,v0:[0,0,R*1.5],tb:R,life:[.8,1.2],sz:R*.07,c0:vxC(t)[1],c1:vxC(t)[0]});vxAt(E,1.3,()=>{vqBoom(E,t,[G[0],G[1],1.2],R*.9,1);vqTypeFx(E,t,[G[0],G[1],1.2],R)})}catch(e){}}}
// 每種打法：飛行物多一層屬性粒子環繞（大範圍類別）
{const _s=vxSig;vxSig=function(E,t,G,R,big){_s.apply(this,arguments);try{if(!E||(E.P&&E.P.length>VQN))return;vqTypeFx(E,t,[G[0],G[1],.6],(R||1.5)*.7)}catch(e){}}}
