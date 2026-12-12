// ===== v180 招式精緻度（對照 PokéBorne 影片）：3D 緞帶刀光／螺旋緞帶、放射速度線、卡通雲團、衝刺拖尾緞帶 =====
// 緞帶 vxRib(E,path(u)→[x,y,h],o)：沿參數路徑前進的寬帶（頭往前跑、尾巴追上），中間白、邊緣屬性色，依路徑切線＋鏡頭方向展開。
//   three 引擎用動態 BufferGeometry＋自訂 shader（一般混合、深度測試開、不寫深度：會被角色擋住，像影片纏繞在身上）；2D 引擎畫成漸層折線。
// 動態拖尾 vxTrail(E,getPos,dur,o)：每幀記錄位置，畫成會淡出的緞帶（衝刺、翻滾、跳躍）。
// 放射速度線 vxRays(E,G,o)、卡通雲團 vxPuff(E,t,G,R,o)（執行時用 canvas 畫的賽璐璐雲，白色＋屬性色陰影）。
// 掛在 vxImpact／vxSlash／vxUlt／VXARCH.vortex・storm／mvPlay（衝刺類）上，三種戰鬥自動套用。
{const _d=vx2D;vx2D=function(proj){const ad=_d.apply(this,arguments);ad.proj=proj;const dr=ad.draw;ad.draw=function(E,c){dr.call(this,E,c);try{vxRibDraw2(E,c,proj)}catch(e){}};return ad}}
{const _s=vxStep;vxStep=function(E,dt){_s.apply(this,arguments);try{vxRibStep(E,dt)}catch(e){}}}
{const _c=vxClear;vxClear=function(E){_c.apply(this,arguments);try{if(E&&E.RB){E.RB.forEach(r=>{if(r.m){r.m.parent&&r.m.parent.remove(r.m);r.m.geometry.dispose()}});E.RB=[]}}catch(e){}}}
const VXRN=40;let VXRM=null;
function vxRibMat(){if(VXRM)return VXRM;VXRM=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,side:THREE.DoubleSide,
 vertexShader:"attribute float aA;attribute vec2 aU;varying float vA;varying vec2 vU;void main(){vA=aA;vU=aU;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform vec3 uC;uniform vec3 uE;uniform float uCore;varying float vA;varying vec2 vU;void main(){float d=abs(vU.y-.5)*2.;float core=smoothstep(.75,.0,d)*uCore;vec3 c=mix(uE,vec3(1.),core);c=mix(c,uC,smoothstep(.55,1.,d)*.6);float a=vA*smoothstep(1.,.62,d)*(.55+.45*smoothstep(0.,.25,vU.x));gl_FragColor=vec4(c,a);}"});return VXRM}
// o: {c 屬性主色, e 邊色, w 寬, len 帶長(0..1), L 頭跑完時間, fo 尾巴收時間, a 透明度, core 白芯 0..1, dyn 動態點列}
function vxRib(E,path,o){if(!E||!E.ad)return null;o=o||{};const r={path,t:0,L:o.L||.45,fo:o.fo||.25,len:o.len||.45,w:(o.w||.5)*2.2*(E.ad.k||1),a:(o.a==null?.95:o.a)*Math.min(1,(E.ad.al||1)*2.6),c:o.c||"#ffffff",e:o.e||o.c||"#ffffff",core:o.core==null?1:o.core,dyn:o.dyn};
 if(E.ad.sc&&E.ad.map&&typeof THREE!="undefined"){const g=new THREE.BufferGeometry(),n=VXRN+1;g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*2*3),3));g.setAttribute("aA",new THREE.BufferAttribute(new Float32Array(n*2),1));const U=new Float32Array(n*4);for(let i=0;i<n;i++){U[i*4]=i/VXRN;U[i*4+1]=0;U[i*4+2]=i/VXRN;U[i*4+3]=1}g.setAttribute("aU",new THREE.BufferAttribute(U,2));
  const I=[];for(let i=0;i<VXRN;i++){const a=i*2;I.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(I);const m=vxRibMat().clone();m.uniforms={uC:{value:new THREE.Color(r.c)},uE:{value:new THREE.Color(r.e)},uCore:{value:r.core}};const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=980;E.ad.sc.add(me);r.m=me}
 (E.RB||(E.RB=[])).push(r);if(E.RB.length>24){const q=E.RB.shift();if(q.m){q.m.parent&&q.m.parent.remove(q.m);q.m.geometry.dispose()}}return r}
function vxRibSpan(r){const k=r.t/r.L,hd=Math.min(1,k),tl=k<=1?Math.max(0,hd-r.len):Math.min(1,hd-r.len+(r.t-r.L)/r.fo*(1+r.len));return[Math.max(0,tl),hd]}
function vxRibPts(r){if(r.dyn){const H=r.dyn.h;if(H.length<2)return null;const k=r.t>r.L?Math.max(0,1-(r.t-r.L)/r.fo):1;const P=[];for(let i=0;i<=VXRN;i++){const f=i/VXRN*(H.length-1),j=Math.floor(f),q=f-j,A=H[j],B=H[Math.min(H.length-1,j+1)];P.push([A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q,A[2]+(B[2]-A[2])*q,Math.pow(i/VXRN,1.4)*k])}return P}
 const[a,b]=vxRibSpan(r);if(b-a<.002)return null;const P=[];for(let i=0;i<=VXRN;i++){const u=a+(b-a)*i/VXRN,p=r.path(u),e=i/VXRN;P.push([p[0],p[1],p[2],Math.sin(Math.PI*Math.min(1,e*1.15))*.4+e*.6])}return P}
function vxRibStep(E,dt){if(!E||!E.RB||!E.RB.length||!(E.ad&&E.ad.sc))return;const ad=E.ad,cam=ad.cam;const v=new THREE.Vector3(),pa=[],cp=cam?cam.position:null;
 for(let k=E.RB.length-1;k>=0;k--){const r=E.RB[k];r.t+=dt;if(r.dyn){const p=r.dyn.g&&r.t<=r.L?r.dyn.g():null;if(p){const H=r.dyn.h,l=H[H.length-1];if(!l||Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2])>.05)H.push(p);if(H.length>30)H.shift()}}
  if(r.t>r.L+r.fo){if(r.m){r.m.parent&&r.m.parent.remove(r.m);r.m.geometry.dispose()}E.RB.splice(k,1);continue}
  if(!r.m)continue;const P=vxRibPts(r),g=r.m.geometry,pos=g.attributes.position.array,al=g.attributes.aA.array;if(!P){r.m.visible=false;continue}r.m.visible=true;
  const W=P.map(p=>ad.map(p[0],p[1],p[2]).clone());for(let i=0;i<W.length;i++){const a=W[Math.max(0,i-1)],b=W[Math.min(W.length-1,i+1)],tg=b.clone().sub(a);const toC=cp?cp.clone().sub(W[i]):new THREE.Vector3(0,1,0);let sd=tg.cross(toC);const L=sd.length()||1;sd.multiplyScalar(r.w*(.25+.75*Math.sin(Math.PI*Math.min(1,i/VXRN*1.05+.02)))/L/2);
   pos[i*6]=W[i].x-sd.x;pos[i*6+1]=W[i].y-sd.y;pos[i*6+2]=W[i].z-sd.z;pos[i*6+3]=W[i].x+sd.x;pos[i*6+4]=W[i].y+sd.y;pos[i*6+5]=W[i].z+sd.z;const aa=P[i][3]*r.a;al[i*2]=al[i*2+1]=aa}
  g.attributes.position.needsUpdate=true;g.attributes.aA.needsUpdate=true}}
function vxRibDraw2(E,c,proj){if(!E.RB||!E.RB.length)return;if(!E.ad.sc)for(let k=E.RB.length-1;k>=0;k--){const r=E.RB[k];if(r._2t==null)r._2t=0;}
 c.save();c.setTransform(1,0,0,1,0,0);c.lineCap="round";for(const r of E.RB){if(r.m)continue;const P=vxRibPts(r);if(!P)continue;const S=P.map(p=>proj(p[0],p[1],p[2]));
  for(let pass=0;pass<2;pass++){c.strokeStyle=pass?"#ffffff":r.c;c.globalCompositeOperation=pass?"lighter":"source-over";for(let i=1;i<S.length;i++){const a=S[i-1],b=S[i];if(!a.ok||!b.ok)continue;const w=r.w*(a.s+b.s)/2*(pass?.35:.9)*Math.sin(Math.PI*Math.min(1,i/VXRN*1.05+.02));c.globalAlpha=Math.min(1,P[i][3]*r.a*(pass?.9:.75));c.lineWidth=Math.max(1,w);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}}c.restore()}
// 2D 引擎在沒有 three 時也要推進緞帶時間
{const _s=vxStep;vxStep=function(E,dt){_s.apply(this,arguments);try{if(E&&E.RB&&!(E.ad&&E.ad.sc)){for(let k=E.RB.length-1;k>=0;k--){const r=E.RB[k];r.t+=dt;if(r.dyn&&r.t<=r.L&&r.dyn.g){const p=r.dyn.g();if(p){r.dyn.h.push(p);if(r.dyn.h.length>30)r.dyn.h.shift()}}if(r.t>r.L+r.fo)E.RB.splice(k,1)}}}catch(e){}}}
// ---- 路徑 ----
function vxSpiral(G,R,turns,h0,h1,a0,dir){return u=>{const a=(a0||0)+(dir||1)*u*turns*6.2832,r=R*(1-.35*u);return[G[0]+Math.cos(a)*r,G[1]+Math.sin(a)*r,h0+(h1-h0)*u]}}
function vxArc(C,R,a0,a1,h,tilt){return u=>{const a=a0+(a1-a0)*u;return[C[0]+Math.cos(a)*R,C[1]+Math.sin(a)*R,h+Math.sin(a-a0)*(tilt||0)]}}
function vxTrail(E,g,dur,o){o=o||{};return vxRib(E,null,Object.assign({L:dur,fo:.28,w:.8,len:1},o,{dyn:{g,h:[]}}))}
// ---- 放射速度線 ----
function vxRays(E,G,o){if(!E)return;o=o||{};const n=o.n||12,L=o.L||.3,r0=o.r0||.4,r1=o.r1||3.2,t0=E.t,c=o.c||"#ffffff";
 for(let i=0;i<n;i++){const a=i/n*6.2832+Math.random()*.4,el=(Math.random()-.3)*.9,d=[Math.cos(a)*Math.cos(el),Math.sin(a)*Math.cos(el),Math.sin(el)],len=r1*(.6+Math.random()*.6);
  vxS(E,{p:"beam",c:i%3?c:"#ffffff",bf:()=>{const k=Math.min(1,(E.t-t0)/L),e=1-Math.pow(1-k,3),a1=r0+len*e,a0=r0+len*Math.max(0,e-.45);return[[G[0]+d[0]*a0,G[1]+d[1]*a0,G[2]+d[2]*a0],[G[0]+d[0]*a1,G[1]+d[1]*a1,G[2]+d[2]*a1]]},w:(o.w||.09)*1.6*(.6+Math.random()*.8),L,fi:0,fo:.6,a:Math.min(2.2,1/((E.ad&&E.ad.al)||1))})}}
// ---- 卡通雲團（runtime canvas 零件）----
function vxPuffCv(col){const S=128,cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d"),[r,g,b]=vxRGB(col),sh=`rgb(${(r*.45+200*.55)|0},${(g*.45+205*.55)|0},${(b*.45+230*.55)|0})`;
 const B=[[64,74,34],[40,80,24],[88,80,26],[54,52,26],[78,54,22],[30,92,16],[100,92,16]];x.fillStyle="rgba(40,40,70,.18)";B.forEach(([cx,cy,R])=>{x.beginPath();x.arc(cx+2,cy+4,R+3,0,6.283);x.fill()});
 x.fillStyle=sh;B.forEach(([cx,cy,R])=>{x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill()});x.fillStyle="#ffffff";B.forEach(([cx,cy,R])=>{x.beginPath();x.arc(cx-R*.18,cy-R*.22,R*.82,0,6.283);x.fill()});
 x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.arc(50,48,7,0,6.283);x.fill();return cv}
VXA.puff={x:0,y:0,w:128,h:128,n:1,c:1,rgba:1,cv:1,hu:-1};
{const _t=vxTint;vxTint=function(p,col,mode){const a=VXA[p];if(a&&a.cv){const k="cv"+p+col;return VX.C[k]||(VX.C[k]={cv:vxPuffCv(col),w:a.w,h:a.h,a})}return _t.apply(this,arguments)}}
function vxPuff(E,t,G,R,o){if(!E)return;o=o||{};const n=o.n||6,c=vxC(t)[o.dark?2:1];for(let i=0;i<n;i++){const a=i/n*6.2832+Math.random()*.5,r=R*(.35+Math.random()*.55),p=[G[0]+Math.cos(a)*r,G[1]+Math.sin(a)*r*.7,(G[2]||0)+Math.random()*R*.7],dl=Math.random()*.12;
  vxAt(E,dl,()=>vxS(E,{p:"puff",c,n:1,f:k=>[p[0]+Math.cos(a)*k*.6,p[1]+Math.sin(a)*k*.4,p[2]+k*.5],sz:R*(.55+Math.random()*.45),L:(o.L||.9)+Math.random()*.3,gr:[.35,1.15],fo:.35,a:1/((E.ad&&E.ad.al)||1)}))}}
// ---- 接上配方 ----
const VXPUFT={0:1,2:1,5:1,9:1,17:1,10:1,4:1};
{const _i=vxImpact;vxImpact=function(E,t,G,R,big,o){const r=_i.apply(this,arguments);try{R=(R||1.2)*((o&&o.pw)||1);const h=G[2]!=null?G[2]:1,P=[G[0],G[1],h],[c,c2]=vxC(t);
  vxRays(E,P,{n:big?16:7,r1:R*(big?3.2:2),c:c2,L:big?.34:.24,w:big?.11:.07});
  if(big){vxS(E,{p:"vf_elden",c,g:[G[0],G[1],0],sz:R*3.4,L:.9,gnd:1,spin:1.1,fi:.06,a:.9,n:0});if(VXPUFT[t])vxPuff(E,t,[G[0],G[1],h*.4],R*1.3,{n:7})}}catch(e){}return r}}
{const _s=vxSlash;vxSlash=function(E,t,C,a,R,claw){const r=_s.apply(this,arguments);try{const[c,c2]=vxC(t),R2=(R||1)*1.25,ga=(a||0)+Math.PI/2,sgn=Math.random()<.5?1:-1;
  vxRib(E,vxArc([C[0]-Math.cos(ga)*R2*.6,C[1]-Math.sin(ga)*R2*.6],R2,ga-1.5*sgn,ga+1.5*sgn,C[2]||1,R2*.35*sgn),{c:c2,e:c,w:R2*.55,L:.17,fo:.2,len:.75});
  if(claw)for(let k=1;k<3;k++)vxAt(E,k*.06,()=>vxRib(E,vxArc([C[0],C[1]],R2*(1-k*.12),ga-1.2,ga+1.2,(C[2]||1)+k*.25-.25,R2*.2),{c:c2,e:c,w:R2*.3,L:.15,fo:.18,len:.7}))}catch(e){}return r}}
{const _u=vxUlt;vxUlt=function(E,t,G,R){const r=_u.apply(this,arguments);try{R=R||3;const[c,c2]=vxC(t);for(let i=0;i<3;i++)vxAt(E,.15+i*.12,()=>vxRib(E,vxSpiral([G[0],G[1]],R*.75,1.6,.1,R*1.2,i*2.1,1),{c:c2,e:c,w:R*.4,L:.75,fo:.35,len:.55}));
  vxAt(E,.55,()=>{vxRays(E,[G[0],G[1],1.2],{n:20,r1:R*2.2,c:c2,L:.4,w:.13});vxPuff(E,t,[G[0],G[1],.4],R*.9,{n:9,L:1.2})})}catch(e){}return r}}
for(const k of["vortex","storm"]){const f=VXARCH[k];VXARCH[k]=function(E,t,A,B,pw,hb){const r=f.apply(this,arguments);try{const[c,c2]=vxC(t);for(let i=0;i<2;i++)vxAt(E,.05+i*.18,()=>vxRib(E,vxSpiral([B[0],B[1]],1.7*pw,1.4,.2,hb+1.6,i*3.1,k=="storm"?-1:1),{c:c2,e:c,w:.9*pw,L:.8,fo:.3,len:.5}));if(k=="storm")vxPuff(E,t,[B[0],B[1],hb],1.6*pw,{n:8,L:1.3})}catch(e){}return r}}
{const f=VXARCH.crescent;VXARCH.crescent=function(E,t,A,B,pw,hb){const r=f.apply(this,arguments);try{const[c,c2]=vxC(t),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy)||1;vxRib(E,u=>{const s=Math.sin(u*Math.PI);return[A[0]+dx*u-dy/L*s*1.2,A[1]+dy*u+dx/L*s*1.2,hb+.2]},{c:c2,e:c,w:.9*pw,L:.32,fo:.2,len:.35})}catch(e){}return r}}
{const f=VXARCH.rush;VXARCH.rush=function(E,t,A,B,pw,hb){const r=f.apply(this,arguments);try{const[c,c2]=vxC(t);vxRib(E,u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,hb],{c:c2,e:c,w:1.1*pw,L:.16,fo:.3,len:.9})}catch(e){}return r}}
// 衝刺類動作：身後拖一條寬緞帶（中間白、邊緣屬性色）
{const _m=mvPlay;mvPlay=function(A,k,o){const r=_m.apply(this,arguments);try{if(o&&o.g&&o.E&&/dash|roll|leap|backflip|spin2/.test(k)&&A&&A.mv&&A.mv.k==k){const E=o.E();if(E){const h=(A.mh||2)*.55,g=()=>{const p=o.g();return p?[p[0],p[1],h+(A.mg?A.mg.position.y-A.c0:0)]:null};vxTrail(E,g,A.mv.d,{c:o.c||"#cfe8ff",e:o.c||"#9ad0ff",w:(A.mh||2)*.42,a:.8})}}}catch(e){}return r}}
