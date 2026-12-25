// ===== v175 統一特效系統（資料驅動）：Blender 算繪的 22 種特效零件（vfx/fx.webp，灰階亮度）× 18 屬性配色 × 參數（力道／持續／震動／慢動作）=====
// 三個戰鬥共用：魔王對決（three.js，VXE.du）、3D 競技場（three.js，VXE.a3；沒有 three 時退回 2D 畫布）、橫向對戰（DOM 上方的 2D 疊層畫布，VXE.sv）。
// 座標一律用「地面 x, 地面 y, 離地高度 h」（公尺），各引擎的 adapter 自己換算。
// 零件：slash claw beam orb burst shock spike tornado bolt circle vortex flame splash smoke shield pillar spark star leaf comet crack bubble
const VX={img:null,ok:0,C:{},T:{}};
(function(){try{const i=new Image();i.onload=()=>{VX.ok=1};i.src="vfx/fx.webp";VX.img=i}catch(e){}})();
// 屬性配色 [主色, 亮色, 煙色]（索引同 TC）
const VXP=[["#f0e6d0","#ffffff","#8a8478"],["#ff5a14","#ffd24a","#3a2c26"],["#2a8cff","#c8f0ff","#9ac8e8"],["#3ad03a","#d8ff8a","#5a7a3a"],["#ffd51a","#fffac0","#6a6a5a"],["#7ae0ff","#ffffff","#d8f4ff"],["#ff4a2a","#ffc89a","#7a5a4a"],["#b03ae0","#7aff6a","#5a2a6a"],["#e0a048","#ffe0a0","#8a6a3a"],["#a8d8ff","#ffffff","#d0e8f8"],["#ff4ab8","#ffd0f0","#7a3a6a"],["#a8d020","#f0ff8a","#5a6a2a"],["#c89860","#f0d8a8","#6a5a48"],["#8a4aff","#d8b8ff","#2a1a3a"],["#6a4aff","#ff8a3a","#3a2a5a"],["#a040d0","#ff6a6a","#1a1020"],["#b8c8e8","#ffffff","#6a7080"],["#ff7ad0","#fff0fa","#e8c0d8"]];
const vxC=t=>VXP[t]||VXP[0];
function vxRGB(c){c=String(c||"#fff").replace("#","");if(c.length==3)c=c.split("").map(x=>x+x).join("");const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255]}
// 依顏色上色的零件格（快取）：亮度→ 顏色→白 的漸層；smoke 用一般混合（煙色、半透明）
function vxTint(p,col,mode){const k=p+col+(mode||"");if(VX.C[k])return VX.C[k];const a=VXA[p];if(!a||!VX.ok)return null;const rows=Math.ceil(a.n/a.c),w=a.c*a.w,h=rows*a.h,cv=document.createElement("canvas");cv.width=w;cv.height=h;const x=cv.getContext("2d");x.drawImage(VX.img,a.x,a.y,w,h,0,0,w,h);
 try{const d=x.getImageData(0,0,w,h),D=d.data,[R,G,B]=vxRGB(col),sm=mode=="n";for(let i=0;i<D.length;i+=4){const L=D[i]/255;if(sm){D[i]=R;D[i+1]=G;D[i+2]=B;D[i+3]=Math.min(255,L*1.25*255)}else{const wt=L>.72?Math.pow((L-.72)/.28,1.6):0;D[i]=R+(255-R)*wt;D[i+1]=G+(255-G)*wt;D[i+2]=B+(255-B)*wt;D[i+3]=Math.min(255,L*2.1*255)}}x.putImageData(d,0,0)}catch(e){}
 const o={cv,w,h,a};VX.C[k]=o;return o}
// ---------------- 引擎 ----------------
const VXE={};
function vxEng(id,ad){const E=VXE[id]||(VXE[id]={id,I:[],Q:[],t:0});E.ad=ad;return E}
// 生成一個零件實例。s: {p 零件, c 顏色, g:[x,y,h] 或 f(t)→[x,y,h]|null, sz 大小(公尺), L 壽命, loop, fps, fr 固定格, rot 角度, spin, gnd 平貼地面, b 底部對齊, a 透明度, fi 淡入秒, fo 淡出比例, gr:[起,終] 縮放, n 一般混合(煙), beam:[A,B] 或 bf()→[A,B], w 光束寬, dir:()→[dx,dy,dh] 依移動方向旋轉}
function vxS(E,s){if(!E||!VXA[s.p])return null;if(E.I.length>210){const o=E.I.shift();try{E.ad.rm(o)}catch(e){}}s.t=0;s.L=s.L||.6;s.a=(s.a==null?1:s.a)*(E.ad.al||1);s.sz=(s.sz||1)*(E.ad.k||1);if(s.w)s.w*=E.ad.k||1;try{E.ad.add(s)}catch(e){return null}E.I.push(s);return s}
// 排程（依引擎時間，會跟著慢動作／暫停）
function vxAt(E,d,fn){if(E)E.Q.push({t:E.t+d,fn})}
function vxPos(s){if(s.beam||s.bf)return null;return s.f?s.f(s.t):s.g}
function vxFrame(s){const a=VXA[s.p];if(s.fr!=null)return Math.min(a.n-1,s.fr);return s.loop?Math.floor(s.t*(s.fps||18))%a.n:Math.min(a.n-1,Math.floor(s.t/s.L*a.n))}
function vxAlpha(s){const k=s.t/s.L;let a=s.a;if(s.fi)a*=Math.min(1,s.t/s.fi);const fo=s.fo==null?.3:s.fo;if(k>1-fo)a*=Math.max(0,(1-k)/fo);return a}
function vxScale(s){const k=Math.min(1,s.t/s.L);return s.gr?s.gr[0]+(s.gr[1]-s.gr[0])*(1-Math.pow(1-k,2)):1}
function vxStep(E,dt){if(!E||!E.ad)return;E.t+=dt;for(let i=E.Q.length-1;i>=0;i--){const q=E.Q[i];if(E.t>=q.t){E.Q.splice(i,1);try{q.fn()}catch(e){}}}
 for(let i=E.I.length-1;i>=0;i--){const s=E.I[i];s.t+=dt;let dead=s.t>=s.L;if(!dead&&s.f&&!s.f(s.t))dead=true;if(!dead&&s.bf&&!s.bf())dead=true;if(dead){E.I.splice(i,1);try{E.ad.rm(s)}catch(e){}continue}try{E.ad.up(s)}catch(e){}}}
function vxClear(E){if(!E)return;for(const s of E.I)try{E.ad.rm(s)}catch(e){}E.I.length=0;E.Q.length=0}
// ---- three.js adapter ----
function vxThree(scene,cam,map,k,ts){
 const tex=(p,c,n)=>{const key=p+c+(n||"");let T=VX.T[key];const tn=vxTint(p,c,n);if(!tn)return null;if(!T){T=new THREE.CanvasTexture(tn.cv);VX.T[key]=T}const sv=T.source.version;const t=T.clone();t.source.version=sv;t.repeat.set(tn.a.w/tn.w,tn.a.h/tn.h);t.userData.tn=tn;return t};
 const setUV=(s)=>{const t=s.o.material.map;if(!t)return;const a=VXA[s.p],tn=t.userData.tn,fr=vxFrame(s);if(fr===s._fr)return;s._fr=fr;t.offset.set((fr%a.c)*a.w/tn.w,1-(Math.floor(fr/a.c)+1)*a.h/tn.h)};
 const v=new THREE.Vector3(),v2=new THREE.Vector3();
 const ang=(P,D)=>{v.copy(map(P[0],P[1],P[2])).project(cam);v2.copy(map(P[0]+D[0],P[1]+D[1],P[2]+D[2])).project(cam);return Math.atan2(v2.y-v.y,(v2.x-v.x)*(cam.aspect||1))};
 return{k:k||1,ts,sc:scene,
  add(s){const t=tex(s.p,s.c,s.n?"n":"");if(!t)throw 0;const bl=s.n?THREE.NormalBlending:THREE.AdditiveBlending;let o;
   if(s.gnd){o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:t,transparent:true,blending:bl,depthWrite:false,side:THREE.DoubleSide,fog:false,polygonOffset:true,polygonOffsetFactor:-2}));o.rotation.order="YXZ";o.renderOrder=900}
   else{o=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,blending:bl,depthWrite:false,depthTest:!!s.dt,fog:false}));o.renderOrder=s.n?950:1000;if(s.b)o.center.set(.5,.04)}
   s.o=o;s._fr=-1;this.up(s);scene.add(o)},
  up(s){const o=s.o,m=o.material;setUV(s);m.opacity=vxAlpha(s);const sc=s.sz*vxScale(s),a=VXA[s.p];
   if(s.beam||s.bf){const[A,B]=s.bf?s.bf():s.beam,pa=map(A[0],A[1],A[2]),pb=map(B[0],B[1],B[2]);o.position.copy(pa).add(pb).multiplyScalar(.5);o.scale.set(pa.distanceTo(pb),(s.w||1)*vxScale(s),1);m.rotation=ang(A,[B[0]-A[0],B[1]-A[1],B[2]-A[2]]);return}
   const P=vxPos(s);if(!P)return;o.position.copy(map(P[0],P[1],P[2]+(s.gnd?.04:0)));
   if(s.gnd){o.rotation.x=-Math.PI/2;o.rotation.y=0;o.rotation.z=(s.rot||0)+(s.spin||0)*s.t;o.scale.set(sc,sc,1)}
   else{o.scale.set(sc*a.w/a.h,sc,1);let r=(s.rot||0)+(s.spin||0)*s.t;if(s.dir){const D=s.dir(s.t);if(D)r+=ang(P,D)}m.rotation=r}},
  rm(s){const o=s.o;if(!o)return;o.parent&&o.parent.remove(o);o.material.map&&o.material.map.dispose();o.material.dispose();o.geometry&&o.geometry.type=="PlaneGeometry"&&o.geometry.dispose();s.o=null}}}
// ---- 2D canvas adapter（proj(x,y,h)→{x,y,s 每公尺像素,ok}；gy 地面壓扁比例）----
function vx2D(proj,k,gy,ts){return{k:k||1,ts,gy:gy||.42,add(){},up(){},rm(){},
 draw(E,c){if(!c||!E.I.length)return;c.save();for(const s of E.I){const tn=vxTint(s.p,s.c,s.n?"n":"");if(!tn)continue;const a=VXA[s.p],fr=vxFrame(s),sx=(fr%a.c)*a.w,sy=Math.floor(fr/a.c)*a.h,al=vxAlpha(s);if(al<=.01)continue;c.globalAlpha=Math.min(1,al);c.globalCompositeOperation=s.n?"source-over":"lighter";
  if(s.beam||s.bf){const[A,B]=s.bf?s.bf():s.beam,p=proj(A[0],A[1],A[2]),q=proj(B[0],B[1],B[2]);if(!p.ok||!q.ok)continue;const L=Math.hypot(q.x-p.x,q.y-p.y),hh=(s.w||1)*vxScale(s)*(p.s+q.s)/2;c.setTransform(1,0,0,1,0,0);c.translate((p.x+q.x)/2,(p.y+q.y)/2);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));c.drawImage(tn.cv,sx,sy,a.w,a.h,-L/2,-hh/2,L,hh);continue}
  const P=vxPos(s);if(!P)continue;const o=proj(P[0],P[1],P[2]);if(!o.ok)continue;const H=s.sz*vxScale(s)*o.s,W=H*a.w/a.h;c.setTransform(1,0,0,1,0,0);c.translate(o.x,o.y);let r=(s.rot||0)+(s.spin||0)*s.t;
  if(s.gnd){c.scale(1,this.gy);c.rotate(r);c.drawImage(tn.cv,sx,sy,a.w,a.h,-W/2,-H/2,W,H);continue}
  if(s.dir){const D=s.dir(s.t);if(D){const q=proj(P[0]+D[0],P[1]+D[1],P[2]+D[2]);r+=Math.atan2(q.y-o.y,q.x-o.x)}}else r=-r;c.rotate(r);c.drawImage(tn.cv,sx,sy,a.w,a.h,-W/2,s.b?-H*.96:-H/2,W,H)}c.restore()}}}
// ---------------- 特效原件（所有模式共用）----------------
const vxR=(a,b)=>a+Math.random()*(b-a);
function vxShake(E,v){try{E.ad.shake&&E.ad.shake(v)}catch(e){}}
function vxSlow(E,v){try{E.ad.slow&&E.ad.slow(v)}catch(e){}}
// 屬性招牌（G=地面點, R=範圍）
function vxSig(E,t,G,R,big){const[c,c2,cs]=vxC(t),x=G[0],y=G[1],S=(o)=>vxS(E,o),m=big?1.3:1;R=R||1.5;
 switch(t){
  case 1:S({p:"flame",c,g:[x,y,0],sz:R*1.6*m,L:.9,loop:1,b:1,gr:[.3,1.1],fo:.4});for(let i=0;i<3;i++){const a=i*2.1,r=R*.6;S({p:"flame",c:c2,g:[x+Math.cos(a)*r,y+Math.sin(a)*r,0],sz:R*.9,L:.7+i*.1,loop:1,fps:22,b:1,gr:[.2,1]})}for(let i=0;i<3;i++)vxAt(E,.15+i*.1,()=>S({p:"smoke",c:cs,n:1,g:[x+vxR(-.5,.5)*R,y+vxR(-.5,.5)*R,R*.8+i*.3],sz:R*1.4,L:1.1,a:.55,gr:[.6,1.4]}));break;
  case 2:S({p:"splash",c,g:[x,y,0],sz:R*1.8*m,L:.8,b:1});S({p:"shock",c:c2,g:[x,y,0],sz:R*2.4,L:.6,gnd:1});for(let i=0;i<6;i++){const a=Math.random()*6.283,r=Math.random()*R,h0=vxR(.2,1),sp=vxR(.8,1.6);S({p:"bubble",c:c2,f:k=>[x+Math.cos(a)*r,y+Math.sin(a)*r,h0+k*sp],sz:vxR(.18,.35)*R,L:vxR(.6,1),fi:.1})}break;
  case 3:case 11:for(let i=0;i<14;i++){const a0=Math.random()*6.283,r0=vxR(.3,1)*R,w=vxR(5,9),h0=vxR(0,.4);S({p:"leaf",c:i%3?c:c2,f:k=>[x+Math.cos(a0+k*w)*r0*(1+k),y+Math.sin(a0+k*w)*r0*(1+k),h0+k*2.4],sz:R*.28,L:vxR(.7,1.1),loop:1,fps:vxR(14,24)})}S({p:"shock",c,g:[x,y,0],sz:R*2,L:.5,gnd:1});break;
  case 4:for(let i=0;i<(big?5:3);i++)vxAt(E,i*.08,()=>{S({p:"bolt",c:c2,g:[x+vxR(-.6,.6)*R,y+vxR(-.6,.6)*R,0],sz:R*2.4*m,L:.32,b:1,fo:.5});S({p:"spark",c,g:[x,y,.8],sz:R*1.6,L:.35})});vxShake(E,.2);break;
  case 5:S({p:"spike",c,g:[x,y,0],sz:R*1.6*m,L:1.1,b:1,fo:.2});S({p:"spike",c:c2,g:[x+R*.5,y-R*.3,0],sz:R*1.1,L:1,b:1});for(let i=0;i<8;i++){const a=Math.random()*6.283,r=Math.random()*R*1.3,h=vxR(.5,2.2);S({p:"star",c:c2,f:k=>[x+Math.cos(a)*r,y+Math.sin(a)*r,h-k*.8],sz:R*.35,L:.7,fi:.05})}S({p:"smoke",c:cs,n:1,g:[x,y,.5],sz:R*2,L:.9,a:.5,gr:[.5,1.3]});break;
  case 6:S({p:"shock",c,g:[x,y,0],sz:R*3*m,L:.5,gnd:1});S({p:"shock",c:c2,g:[x,y,0],sz:R*2,L:.4,gnd:1});S({p:"spark",c:c2,g:[x,y,1],sz:R*2.2,L:.4});S({p:"star",c:"#ffffff",g:[x,y,1],sz:R*1.6,L:.3});vxShake(E,.25);break;
  case 7:for(let i=0;i<8;i++){const a=Math.random()*6.283,r=Math.random()*R,sp=vxR(.6,1.4);S({p:"bubble",c:i%3?c:c2,f:k=>[x+Math.cos(a)*r,y+Math.sin(a)*r,.2+k*sp],sz:vxR(.2,.4)*R,L:vxR(.7,1.2),fi:.15})}S({p:"smoke",c,g:[x,y,.6],sz:R*2.2,L:1.2,a:.5,gr:[.5,1.4]});break;
  case 8:S({p:"crack",c,g:[x,y,0],sz:R*2.6*m,L:1,gnd:1,rot:Math.random()*6});S({p:"spike",c,g:[x,y,0],sz:R*1.3,L:.9,b:1});S({p:"smoke",c:cs,n:1,g:[x,y,.4],sz:R*2.4,L:1,a:.6,gr:[.4,1.3]});vxShake(E,.25);break;
  case 9:S({p:"tornado",c,g:[x,y,0],sz:R*2.2*m,L:.9,loop:1,fps:24,b:1,gr:[.5,1.1],fi:.1});for(let i=0;i<6;i++){const a0=Math.random()*6.283;S({p:"leaf",c:"#ffffff",f:k=>[x+Math.cos(a0+k*9)*R*.7,y+Math.sin(a0+k*9)*R*.7,k*2.5],sz:R*.25,L:.9,loop:1})}break;
  case 10:S({p:"vortex",c,g:[x,y,0],sz:R*2.4*m,L:1,loop:1,gnd:1,spin:-3,gr:[.3,1.1],fi:.1});S({p:"circle",c:c2,g:[x,y,0],sz:R*2.8,L:1,gnd:1,spin:2,fi:.15});S({p:"burst",c,g:[x,y,1],sz:R*1.6,L:.5});break;
  case 12:S({p:"spike",c,g:[x,y,0],sz:R*1.7*m,L:1,b:1});S({p:"crack",c,g:[x,y,0],sz:R*2.4,L:.9,gnd:1});for(let i=0;i<2;i++)S({p:"smoke",c:cs,n:1,g:[x+vxR(-.4,.4)*R,y,.3],sz:R*1.8,L:1,a:.6,gr:[.5,1.3]});vxShake(E,.2);break;
  case 13:S({p:"vortex",c,g:[x,y,0],sz:R*2.6*m,L:1.1,loop:1,gnd:1,spin:4,fi:.1});for(let i=0;i<3;i++)S({p:"smoke",c:cs,n:1,g:[x+vxR(-.5,.5)*R,y+vxR(-.5,.5)*R,.5+i*.4],sz:R*1.6,L:1.2,a:.7,gr:[.4,1.4]});S({p:"orb",c,g:[x,y,1],sz:R*1.2,L:.6,loop:1,gr:[1,.2]});break;
  case 14:S({p:"tornado",c,g:[x,y,0],sz:R*2.4*m,L:1,loop:1,fps:26,b:1,gr:[.4,1.1]});S({p:"flame",c:c2,g:[x,y,0],sz:R*1.5,L:.8,loop:1,b:1});S({p:"pillar",c,g:[x,y,0],sz:R*2.6,L:.7,loop:1,b:1,gr:[.3,1]});break;
  case 15:S({p:"claw",c:c2,g:[x,y,1],sz:R*2*m,L:.4,rot:vxR(-.3,.3)});S({p:"vortex",c,g:[x,y,0],sz:R*2.2,L:.8,loop:1,gnd:1,spin:-5});S({p:"smoke",c:cs,n:1,g:[x,y,.6],sz:R*2,L:.9,a:.6,gr:[.6,1.3]});break;
  case 16:S({p:"spike",c,g:[x,y,0],sz:R*1.5*m,L:.9,b:1});S({p:"spark",c:c2,g:[x,y,1],sz:R*2,L:.4});for(let i=0;i<3;i++)S({p:"star",c:c2,g:[x+vxR(-1,1)*R*.6,y,vxR(.4,1.8)],sz:R*.6,L:.4});break;
  case 17:for(let i=0;i<12;i++){const a=Math.random()*6.283,r=vxR(.2,1.2)*R,h=vxR(.2,2);vxAt(E,i*.03,()=>S({p:"star",c:i%2?c:c2,g:[x+Math.cos(a)*r,y+Math.sin(a)*r,h],sz:R*vxR(.3,.6),L:.6}))}S({p:"circle",c,g:[x,y,0],sz:R*2.4*m,L:.9,gnd:1,spin:1.5,fi:.1});break;
  default:S({p:"spark",c,g:[x,y,1],sz:R*2*m,L:.4});S({p:"star",c:c2,g:[x,y,1],sz:R*1.2,L:.3});S({p:"shock",c,g:[x,y,0],sz:R*2,L:.45,gnd:1})}}
// 命中：白閃＋爆發＋衝擊波＋火花＋屬性招牌（big=暴擊／重擊）
function vxImpact(E,t,G,R,big,o){o=o||{};const[c,c2]=vxC(t),h=G[2]!=null?G[2]:1;R=(R||1.2)*(o.pw||1);
 vxS(E,{p:"burst",c,g:[G[0],G[1],h],sz:R*1.7*(big?1.4:1),L:.5});vxS(E,{p:"star",c:"#ffffff",g:[G[0],G[1],h],sz:R*(big?2:1.2),L:.22});vxS(E,{p:"spark",c:c2,g:[G[0],G[1],h],sz:R*1.8,L:.4});
 vxS(E,{p:"shock",c,g:[G[0],G[1],0],sz:R*2.4*(big?1.4:1),L:.5,gnd:1});if(big){vxS(E,{p:"shock",c:"#ffffff",g:[G[0],G[1],0],sz:R*3.4,L:.6,gnd:1});vxShake(E,o.sh||.3);if(o.slow)vxSlow(E,o.slow)}
 if(big||o.sig!==0)vxSig(E,t,[G[0],G[1],0],R*(big?1:.75),big)}
// 起手：腳下魔法陣＋光柱＋星光
function vxCast(E,t,G,R){const[c,c2]=vxC(t);R=R||1.2;vxS(E,{p:"circle",c,g:[G[0],G[1],0],sz:R*2.6,L:.8,gnd:1,spin:2.5,fi:.12,gr:[.6,1]});vxS(E,{p:"pillar",c:c2,g:[G[0],G[1],0],sz:R*2.2,L:.45,loop:1,b:1,a:.7,gr:[.4,1]});vxS(E,{p:"star",c:c2,g:[G[0],G[1],1.2],sz:R*1.2,L:.35})}
// 斬擊：刀光（角度 a 為畫面角度）＋十字火花
function vxSlash(E,t,C,a,R,claw){const[c,c2]=vxC(t);vxS(E,{p:claw?"claw":"slash",c,g:C,sz:R*2.2,L:.36,rot:a,fo:.4});vxS(E,{p:"slash",c:"#ffffff",g:C,sz:R*1.8,L:.28,rot:a+.25});vxS(E,{p:"spark",c:c2,g:C,sz:R*1.4,L:.3})}
// 飛行物：p 零件，A→B，dur 秒，arc 拋物線高度；拖尾粒子；到達時 onHit
function vxFly(E,p,t,A,B,dur,sz,arc,onHit,o){o=o||{};const[c,c2]=vxC(t),P=k=>{const e=Math.min(1,k/dur);return[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e,A[2]+(B[2]-A[2])*e+Math.sin(Math.PI*e)*(arc||0)]};
 const s=vxS(E,Object.assign({p,c:o.c||c,f:k=>k<=dur?P(k):null,sz,L:dur+.02,loop:1,fps:20,fo:.05,dir:p=="comet"||p=="slash"?(k=>{const a=P(k),b=P(k+.02);return[b[0]-a[0],b[1]-a[1],b[2]-a[2]]}):null},o.s||{}));
 if(o.trail!==0){const n=Math.max(2,Math.round(dur/.05));for(let i=0;i<n;i++)vxAt(E,i*dur/n,()=>{const q=P(i*dur/n);vxS(E,{p:i%2?"star":"spark",c:i%3?c2:c,g:q,sz:sz*.5,L:.3,fr:i%2?2:4})})}
 vxAt(E,dur,()=>{try{onHit&&onHit()}catch(e){}});return s}
// 光束：A→B 持續 dur 秒（bf 可以跟著角色移動）
function vxBeam(E,t,A,B,dur,w,bf){const[c,c2]=vxC(t);vxS(E,{p:"beam",c,beam:bf?null:[A,B],bf,w:w||1,L:dur,loop:1,fps:24,fi:.08,fo:.25,gr:[.5,1]});vxS(E,{p:"beam",c:c2,beam:bf?null:[A,B],bf,w:(w||1)*.45,L:dur,loop:1,fps:30,fi:.05,fo:.25});
 const n=Math.round(dur/.12);for(let i=0;i<n;i++)vxAt(E,i*.12,()=>{const[a,b]=bf?bf()||[A,B]:[A,B];vxS(E,{p:"orb",c,g:a,sz:(w||1)*1.3,L:.16,loop:1});vxS(E,{p:i%2?"burst":"spark",c:i%2?c:c2,g:b,sz:(w||1)*1.8,L:.3})})}
// 12 種打法的「純演出」版（橫向對戰使用；也可給任何模式當大招演出）。A 攻擊方地面點、B 目標地面點、hb 身體高度
const VXARCH={
 crescent(E,t,A,B,pw,hb){const a=[A[0],A[1],hb],b=[B[0],B[1],hb];vxFly(E,"slash",t,a,b,.3,1.6*pw,.3,()=>{vxSlash(E,t,b,.4,1.2*pw);vxImpact(E,t,[B[0],B[1],hb],1.1*pw,0)},{s:{spin:-22}});vxAt(E,.36,()=>vxFly(E,"slash",t,b,a,.3,1.4*pw,-.2,null,{s:{spin:-22},trail:0}))},
 xslash(E,t,A,B,pw,hb){vxS(E,{p:"spark",c:vxC(t)[1],g:[A[0],A[1],hb],sz:2,L:.25});[0,.1,.2].forEach((d,i)=>vxAt(E,d,()=>{vxSlash(E,t,[B[0],B[1],hb],[-.8,.8,0][i],1.3*pw,i==2);if(i==2)vxImpact(E,t,[B[0],B[1],hb],1.2*pw,1,{slow:.12})}))},
 orb(E,t,A,B,pw,hb){const[c]=vxC(t),a=[A[0],A[1],hb+.3];vxCast(E,t,A,1);vxS(E,{p:"orb",c,g:a,sz:1.2*pw,L:.4,loop:1,gr:[.2,1.2],fo:.05});vxAt(E,.38,()=>vxFly(E,"orb",t,a,[B[0],B[1],hb],.32,1.2*pw,.4,()=>{vxImpact(E,t,[B[0],B[1],hb],1.6*pw,1,{sh:.4});vxS(E,{p:"smoke",c:vxC(t)[2],n:1,g:[B[0],B[1],hb],sz:2.6*pw,L:1,a:.5,gr:[.5,1.3]})}))},
 beam(E,t,A,B,pw,hb){vxCast(E,t,A,.9);vxAt(E,.15,()=>{vxBeam(E,t,[A[0],A[1],hb],[B[0],B[1],hb],.85,.9*pw);vxShake(E,.15)});vxAt(E,.9,()=>vxImpact(E,t,[B[0],B[1],hb],1.4*pw,1))},
 storm(E,t,A,B,pw,hb){const[c,c2]=vxC(t);vxS(E,{p:"circle",c,g:[B[0],B[1],0],sz:4*pw,L:1.3,gnd:1,spin:1.5,fi:.15});for(let i=0;i<6;i++)vxAt(E,.1+i*.15,()=>{vxS(E,{p:"smoke",c:i%2?"#ffffff":c2,n:1,g:[B[0]+vxR(-1,1),B[1]+vxR(-.6,.6),vxR(.5,2)],sz:2*pw,L:.9,a:.55,gr:[.5,1.3]});vxS(E,{p:"star",c:c2,f:k=>[B[0]+vxR(-1.2,1.2),B[1],2.6-k*3],sz:.4,L:.8})});vxAt(E,.9,()=>{vxSig(E,t,B,1.4*pw,1);vxImpact(E,t,[B[0],B[1],hb],1.2*pw,0,{sig:0})})},
 erupt(E,t,A,B,pw,hb){const N=5;for(let i=1;i<=N;i++)vxAt(E,i*.08,()=>{const e=i/N,x=A[0]+(B[0]-A[0])*e,y=A[1]+(B[1]-A[1])*e,[c,c2]=vxC(t);vxS(E,{p:"crack",c,g:[x,y,0],sz:1.4*pw,L:.7,gnd:1,rot:i});vxS(E,{p:i==N?"pillar":"spike",c:i%2?c:c2,g:[x,y,0],sz:(i==N?2.6:1.2)*pw,L:.6,b:1,loop:i==N?1:0});vxS(E,{p:"smoke",c:vxC(t)[2],n:1,g:[x,y,.3],sz:1.2,L:.6,a:.5,gr:[.5,1.2]});if(i==N)vxImpact(E,t,[x,y,hb],1.3*pw,1)})},
 meteor(E,t,A,B,pw,hb){const[c]=vxC(t);vxS(E,{p:"circle",c,g:[B[0],B[1],0],sz:3.6*pw,L:1.2,gnd:1,spin:2,fi:.1});for(let i=0;i<4;i++)vxAt(E,.15+i*.14,()=>{const x=B[0]+vxR(-.8,.8),y=B[1]+vxR(-.4,.4);vxFly(E,"comet",t,[x+3,y,7],[x,y,0],.26,1.3*pw,0,()=>{vxImpact(E,t,[x,y,.6],.9*pw,i==3,{sig:i==3?1:0});vxS(E,{p:"crack",c,g:[x,y,0],sz:1.6,L:.8,gnd:1})})})},
 vortex(E,t,A,B,pw,hb){const[c,c2]=vxC(t);vxS(E,{p:"vortex",c,g:[B[0],B[1],0],sz:3.4*pw,L:1.3,loop:1,gnd:1,spin:-4,fi:.15,gr:[1.2,.4]});vxS(E,{p:"circle",c:c2,g:[B[0],B[1],0],sz:3.8*pw,L:1.3,gnd:1,spin:2,fi:.15});for(let i=0;i<7;i++){const a0=i/7*6.283;vxS(E,{p:"star",c:i%2?c:c2,f:k=>{const r=1.8*(1-k/1.1);return[B[0]+Math.cos(a0+k*6)*r,B[1]+Math.sin(a0+k*6)*r*.6,hb+Math.sin(k*5+i)*.3]},sz:.6,L:1.1})}vxAt(E,1.1,()=>vxImpact(E,t,[B[0],B[1],hb],1.7*pw,1,{slow:.15}))},
 petal(E,t,A,B,pw,hb){const[c,c2]=vxC(t),lf=(t==3||t==11)?"leaf":(t==17?"star":"leaf");for(let i=0;i<10;i++)vxAt(E,i*.04,()=>{const s=[A[0]+vxR(-.5,.5),A[1]+vxR(-.3,.3),hb+vxR(-.3,.5)];vxFly(E,lf,t,s,[B[0]+vxR(-.3,.3),B[1],hb+vxR(-.3,.3)],vxR(.3,.45),.6,vxR(-1,1.2),()=>vxS(E,{p:"spark",c:c2,g:[B[0],B[1],hb],sz:1,L:.25}),{c:i%2?c:c2,trail:0})});vxAt(E,.6,()=>vxImpact(E,t,[B[0],B[1],hb],1.1*pw,0))},
 rush(E,t,A,B,pw,hb){const[c]=vxC(t);vxS(E,{p:"shock",c,g:[A[0],A[1],0],sz:2,L:.4,gnd:1});vxS(E,{p:"smoke",c:vxC(t)[2],n:1,g:[A[0],A[1],.4],sz:1.6,L:.6,a:.5,gr:[.5,1.2]});vxFly(E,"comet",t,[A[0],A[1],hb],[B[0],B[1],hb],.16,1.8*pw,0,()=>{vxImpact(E,t,[B[0],B[1],hb],1.6*pw,1,{sh:.45,slow:.14});vxS(E,{p:"crack",c,g:[B[0],B[1],0],sz:2.4,L:.9,gnd:1})})},
 bubble(E,t,A,B,pw,hb){const[c,c2]=vxC(t);for(let i=0;i<5;i++)vxAt(E,i*.07,()=>{const s=[A[0],A[1],hb+vxR(-.2,.4)],e=[B[0]+vxR(-.6,.6),B[1]+vxR(-.3,.3),hb+vxR(-.4,.4)];vxFly(E,"bubble",t,s,e,vxR(.45,.6),vxR(.5,.8)*pw,vxR(.2,.8),()=>{vxS(E,{p:"splash",c:c2,g:[e[0],e[1],e[2]-.5],sz:1,L:.4,b:1});vxS(E,{p:"smoke",c,g:e,sz:1.2,L:.6,a:.6})},{c:i%2?c:c2,trail:0})});vxAt(E,.75,()=>vxSig(E,t,B,1.2*pw))},
 shards(E,t,A,B,pw,hb){const[c,c2]=vxC(t);for(let i=0;i<6;i++){const a0=i/6*6.283;vxS(E,{p:"star",c:i%2?c:c2,f:k=>[A[0]+Math.cos(a0+k*9)*1.1,A[1]+Math.sin(a0+k*9)*.6,hb+.5],sz:.7,L:.4});vxAt(E,.4+i*.05,()=>vxFly(E,"comet",t,[A[0]+Math.cos(a0)*1.1,A[1],hb+.5],[B[0]+vxR(-.3,.3),B[1],hb+vxR(-.3,.3)],.18,.8*pw,0,()=>vxS(E,{p:"spark",c:c2,g:[B[0],B[1],hb],sz:1.2,L:.3}),{trail:0}))}vxAt(E,.75,()=>vxImpact(E,t,[B[0],B[1],hb],1.2*pw,1))}};
// 大招：巨大魔法陣＋光柱＋三波屬性招牌
function vxUlt(E,t,G,R){const[c,c2]=vxC(t);R=R||3;vxS(E,{p:"circle",c,g:[G[0],G[1],0],sz:R*2.8,L:1.8,gnd:1,spin:1.2,fi:.2});vxS(E,{p:"circle",c:c2,g:[G[0],G[1],0],sz:R*1.6,L:1.8,gnd:1,spin:-2.4,fi:.3});vxS(E,{p:"pillar",c,g:[G[0],G[1],0],sz:R*3,L:1.2,loop:1,b:1,gr:[.3,1.2],fi:.2});
 [.3,.7,1.1].forEach((d,i)=>vxAt(E,d,()=>{vxSig(E,t,[G[0]+vxR(-.3,.3)*R,G[1]+vxR(-.3,.3)*R,0],R*(.8+i*.25),1);vxShake(E,.35)}));vxAt(E,1.3,()=>{vxImpact(E,t,[G[0],G[1],1],R*.9,1,{sh:.6,slow:.2});vxS(E,{p:"shock",c:"#ffffff",g:[G[0],G[1],0],sz:R*4,L:.8,gnd:1})})}
// 招式名稱→打法（layer_skills 的 skArch，沒有時退回屬性預設）
function vxArch(n,t){try{return skArch(n,t)}catch(e){return"orb"}}
// ================= 魔王對決（three.js）=================
function vxDuE(){if(typeof D3=="undefined"||!D3||!D3.scene||!D3.ok)return null;const E=VXE.du;if(E&&E.ad&&E.ad.sc===D3.scene)return E;if(E)vxClear(E);
 return vxEng("du",Object.assign(vxThree(D3.scene,D3.cam,(x,y,h)=>new THREE.Vector3(x,h,-y),1),{al:.42,shake:v=>{DU.shake=Math.max(DU.shake||0,v)},slow:v=>{DU.slow=Math.max(DU.slow||0,v*2)}}))}
{let lt=0;const _s=d3Sync;d3Sync=function(){const nw=(typeof DU!="undefined"&&DU&&DU.fx)?DU.fx.filter(f=>!f._vx):[];nw.forEach(f=>f._vx=1);const r=_s.apply(this,arguments);
 try{const E=vxDuE();if(E){for(const f of nw){const c=f.c||"#fff",t=f.t!=null?f.t:FX2T(c);
   if(f.k=="burst")vxImpact(E,t,[f.x,f.y,1],Math.max(.8,(f.r||2)*.6),(f.r||2)>=2.2,{sig:(f.r||2)>=1.6?1:0});
   else if(f.k=="slash"){const C=[f.x+Math.cos(f.a)*f.r*.6,f.y+Math.sin(f.a)*f.r*.6,1.1];const v=new THREE.Vector3(C[0],1.1,-C[1]).project(D3.cam),w=new THREE.Vector3(C[0]+Math.cos(f.a),1.1,-(C[1]+Math.sin(f.a))).project(D3.cam);vxSlash(E,t,C,Math.atan2(w.y-v.y,(w.x-v.x)*D3.cam.aspect)-Math.PI/2,f.r*.6,0)}
   else if(f.k=="beam"){const B=[f.x+Math.cos(f.a)*f.len,f.y+Math.sin(f.a)*f.len,1.1];vxS(E,{p:"beam",c,beam:[[f.x,f.y,1.1],B],w:(f.w||1)*.7,L:(f.L||.16)+.04,loop:1,fps:30,fo:.4,a:.6});vxS(E,{p:"spark",c:vxC(t)[1],g:B,sz:1.6,L:.25})}
   else if(f.k=="ring")vxS(E,{p:"shock",c,g:[f.x,f.y,0],sz:(f.r1||1.4)*2.2,L:(f.L||.25)+.15,gnd:1})}
  const now=performance.now(),dt=Math.min(.05,(now-(lt||now))/1000);lt=now;const k=DU&&DU.hs>0?.06:DU&&DU.slow>0?.4:1;vxStep(E,dt*k)}}catch(e){}return r}}
{const _d=duelStart;duelStart=function(){try{vxClear(VXE.du)}catch(e){}return _d.apply(this,arguments)}}
// 技能起手：魔法陣＋光柱（每種打法都有）；終極技：大招演出
{const _k=duSkill;duSkill=function(i){const p=DU&&DU.p,rd=p&&!(p["s"+i]>0)&&!(p.dash>0);const r=_k.apply(this,arguments);try{if(rd&&p["s"+i]>0){const E=vxDuE(),s=DU.sk[i-1];if(E){vxCast(E,s[1],[p.x,p.y],1.1);const A=vxArch(s[0],s[1]);if(A=="beam"||A=="orb")vxS(E,{p:"orb",c:vxC(s[1])[0],f:()=>{const[ax,ay]=duAim();return[p.x+ax*.9,p.y+ay*.9,1.2]},sz:.9,L:.5,loop:1,gr:[.3,1.1]});if(A=="storm"||A=="meteor"||A=="vortex")vxS(E,{p:"circle",c:vxC(s[1])[1],g:[DU.b.x,DU.b.y,0],sz:6,L:1.6,gnd:1,spin:-1.6,fi:.2})}}}catch(e){}return r}}
{const _u=duUlt;duUlt=function(){const ok=DU&&DU.p.ult>=100;const r=_u.apply(this,arguments);try{const E=vxDuE();if(ok&&E)vxUlt(E,DU.sk[0][1],[DU.b.x,DU.b.y],3.2)}catch(e){}return r}}
// ================= 3D 競技場 =================
function vxA3E(){if(typeof A3=="undefined"||!A3||!A3.run)return null;const map=(x,y,h)=>new THREE.Vector3(x,a3H(x,y)+h,y);
 if(typeof AT!="undefined"&&AT.on&&AT.sc&&AT.cam&&typeof THREE!="undefined"){const E=VXE.a3;if(E&&E.ad&&E.ad.sc===AT.sc)return E;if(E)vxClear(E);return vxEng("a3",Object.assign(vxThree(AT.sc,AT.cam,map,1.15),{al:.7,shake:v=>{A3.run.shake=Math.max(A3.run.shake||0,v)},slow:v=>{A3.run.hs=Math.max(A3.run.hs||0,v*.6)}}))}
 const E=VXE.a3;if(E&&E.ad&&E.ad.draw&&!E.ad.sc)return E;if(E)vxClear(E);const o={};return vxEng("a3",Object.assign(vx2D((x,y,h)=>{a3P(x,a3H(x,y)+h,y,o);return{x:o.x,y:o.y,s:A3.F/Math.max(1,o.z),ok:o.z>0}},1.15,.5),{shake:v=>{A3.run.shake=Math.max(A3.run.shake||0,v)}}))}
const A3Q=[];// 競技場技能邏輯 {t 延遲, fn} 或 {u(dt)→done}
function a3q(d,fn){A3Q.push({t:d,fn})}
function a3qu(u){A3Q.push({u})}
{const _s=a3Step;a3Step=function(dt){const r=_s.apply(this,arguments);try{const R=A3.run;if(R&&!R.over&&!R.pause){const d=dt;for(let i=A3Q.length-1;i>=0;i--){const q=A3Q[i];let done=0;try{if(q.u)done=q.u(d);else{q.t-=d;if(q.t<=0){q.fn();done=1}}}catch(e){done=1}if(done)A3Q.splice(i,1)}}}catch(e){}return r}}
{let lt=0;const _r=a3Render;a3Render=function(){let E=null;try{E=vxA3E();if(E){const now=performance.now(),dt=Math.min(.05,(now-(lt||now))/1000);lt=now;const R=A3.run;vxStep(E,R&&R.pause?0:dt*(R&&R.hs>0?.1:1))}}catch(e){}const r=_r.apply(this,arguments);try{if(E&&E.ad.draw)E.ad.draw(E,A3.cx)}catch(e){}return r}}
{const _a=a3Start;a3Start=function(){A3Q.length=0;try{vxClear(VXE.a3)}catch(e){}return _a.apply(this,arguments)}}
// 12 種打法套到競技場自動技能（傷害以原本的 a3Dmg 為基準，總量與原形狀相近）
function vxA3Fire(s,t){const r=A3.run,p=r.p,ty=s.ty,d=a3Dmg(r,s),o=a3Opts(ty),A=vxArch(s.n,ty),E=vxA3E(),pw=Math.min(1.5,.85+s.lv*.1);
 const hitR=(x,z,R,dm,ex)=>{let n=0;for(const e of r.E){if(e.dead)continue;if(Math.hypot(e.x-x,e.z-z)<R+(e.r||.5)){a3Hit(e,dm,ty,Object.assign({},o,ex||{}));n++}}return n};
 const hb=e=>(e.sz||1)*.7,P0=[p.x,p.z,1.1],tx=t.x,tz=t.z;
 switch(A){
  case"crescent":{const L=Math.hypot(tx-p.x,tz-p.z)||1,q={x:p.x,z:p.z,vx:(tx-p.x)/L*18,vz:(tz-p.z)/L*18,l:0,cd:new Map()};E&&vxS(E,{p:"slash",c:vxC(ty)[0],f:()=>q.l<1.4?[q.x,q.z,1.1]:null,sz:2.2*pw,L:1.5,fr:7,spin:-20,fo:.05});
   a3qu(dt=>{q.l+=dt;if(q.l>.42){const dx=p.x-q.x,dz=p.z-q.z,L2=Math.hypot(dx,dz)||1;q.vx+=(dx/L2*26-q.vx)*Math.min(1,dt*6);q.vz+=(dz/L2*26-q.vz)*Math.min(1,dt*6);if(L2<1&&q.l>.6)return 1}q.x+=q.vx*dt;q.z+=q.vz*dt;
    for(const e of r.E){if(e.dead||Math.hypot(e.x-q.x,e.z-q.z)>1.3+(e.r||.5))continue;const c=q.cd.get(e)||0;if(c>q.l)continue;q.cd.set(e,q.l+.25);a3Hit(e,d*.7,ty,o);E&&vxS(E,{p:"spark",c:vxC(ty)[1],g:[e.x,e.z,hb(e)],sz:1.4,L:.25})}if(E&&Math.random()<.5)vxS(E,{p:"star",c:vxC(ty)[1],g:[q.x,q.z,1.1],sz:.5,L:.25});return q.l>1.4});break}
  case"xslash":[0,.1,.2].forEach((dl,i)=>a3q(dl,()=>{if(t.dead&&i>0)return;hitR(t.x,t.z,2.2,d*(i==2?.8:.5),{cb:.1});E&&vxSlash(E,ty,[t.x,t.z,hb(t)],[-.8,.8,0][i],1.4*pw,i==2);if(i==2&&E)vxImpact(E,ty,[t.x,t.z,hb(t)],1.2*pw,1,{sh:.25})}));E&&vxS(E,{p:"spark",c:vxC(ty)[1],g:P0,sz:1.5,L:.25});break;
  case"orb":{E&&vxCast(E,ty,[p.x,p.z],.9);E&&vxS(E,{p:"orb",c:vxC(ty)[0],f:()=>[p.x,p.z,1.6],sz:1.6*pw,L:.32,loop:1,gr:[.2,1],fo:.02});a3q(.3,()=>{const B=[t.x,t.z,hb(t)],dur=Math.min(.6,Math.hypot(t.x-p.x,t.z-p.z)/16);E?vxFly(E,"orb",ty,[p.x,p.z,1.6],B,dur,1.4*pw,.6,()=>{hitR(B[0],B[1],2.6,d*1.7,{kb:1,fx:B[0],fz:B[1]});vxImpact(E,ty,B,1.6*pw,1,{sh:.3})}):a3q(dur,()=>hitR(B[0],B[1],2.6,d*1.7))});break}
  case"beam":{const a=Math.atan2(tx-p.x,tz-p.z),Ln=13,bf=()=>[[p.x+Math.sin(a)*.8,p.z+Math.cos(a)*.8,1.1],[p.x+Math.sin(a)*Ln,p.z+Math.cos(a)*Ln,1.1]];E&&vxBeam(E,ty,null,null,.78,1.1*pw,bf);
   for(let i=0;i<6;i++)a3q(i*.12,()=>{const sx=p.x,sz=p.z,ux=Math.sin(a),uz=Math.cos(a);for(const e of r.E){if(e.dead)continue;const dx=e.x-sx,dz=e.z-sz,al=dx*ux+dz*uz;if(al<0||al>Ln)continue;if(Math.abs(dx*uz-dz*ux)<1.1+(e.r||.5))a3Hit(e,d*.36,ty,i==5?o:{})}});break}
  case"storm":{const x=t.x,z=t.z;E&&vxS(E,{p:"circle",c:vxC(ty)[0],g:[x,z,0],sz:7*pw,L:1.7,gnd:1,spin:1.4,fi:.15});for(let i=0;i<6;i++)a3q(i*.25,()=>{hitR(x,z,3.2,d*.32,i%2?{slow:1}:o);if(E){vxS(E,{p:"smoke",c:i%2?"#ffffff":vxC(ty)[1],n:1,g:[x+vxR(-1.5,1.5),z+vxR(-1.5,1.5),vxR(.5,2)],sz:2.6,L:.9,a:.5,gr:[.5,1.3]});if(i%2==0)vxSig(E,ty,[x+vxR(-1,1),z+vxR(-1,1)],1.3*pw)}});break}
  case"erupt":{const N=5;for(let i=1;i<=N;i++)a3q(i*.09,()=>{const e=i/N,x=p.x+(tx-p.x)*e*1.1,z=p.z+(tz-p.z)*e*1.1;hitR(x,z,1.5,d*.5,i==N?o:{});if(E){const[c,c2]=vxC(ty);vxS(E,{p:"crack",c,g:[x,z,0],sz:1.8,L:.7,gnd:1,rot:i});vxS(E,{p:i==N?"pillar":"spike",c:i%2?c:c2,g:[x,z,0],sz:(i==N?3:1.6)*pw,L:.6,b:1,loop:i==N?1:0});if(i==N)vxImpact(E,ty,[x,z,1],1.2*pw,1)}});break}
  case"meteor":{const n=3+(s.pr||0),ex=[];for(let i=0;i<n;i++){const tt=i==0?t:a3Near(p.x,p.z,15,ex);if(!tt)break;ex.push(tt);const x=tt.x+vxR(-.5,.5),z=tt.z+vxR(-.5,.5);E&&vxS(E,{p:"circle",c:vxC(ty)[0],g:[x,z,0],sz:3.6,L:.75+i*.15,gnd:1,spin:3,fi:.1});
    a3q(.4+i*.15,()=>{E?vxFly(E,"comet",ty,[x+4,z+2,9],[x,z,0],.3,1.8*pw,0,()=>{hitR(x,z,1.9,d*.9,o);vxImpact(E,ty,[x,z,.6],1.1*pw,i==n-1,{sig:1});vxS(E,{p:"crack",c:vxC(ty)[0],g:[x,z,0],sz:2.2,L:.9,gnd:1})}):hitR(x,z,1.9,d*.9,o)})}break}
  case"vortex":{const x=t.x,z=t.z;E&&VXARCH.vortex(E,ty,[p.x,p.z],[x,z],pw*1.3,1);let k=0,n=0;a3qu(dt=>{k+=dt;for(const e of r.E){if(e.dead||e.boss)continue;const dx=x-e.x,dz=z-e.z,L=Math.hypot(dx,dz);if(L<4.5&&L>.4){e.x+=dx/L*dt*3;e.z+=dz/L*dt*3}}if(k>=n*.3){n++;hitR(x,z,3.5,d*.2)}if(k>=1.1){hitR(x,z,3,d*.9,Object.assign({kb:1,fx:x,fz:z},o));return 1}});break}
  case"petal":{const n=5+(s.pr||0)*2,col=TC[ty];for(let i=0;i<n;i++){const a=Math.atan2(tx-p.x,tz-p.z)+(Math.random()-.5)*1.8,q={x:p.x,y:p.y+1.1,z:p.z,vx:Math.sin(a)*8,vz:Math.cos(a)*8,vy:1.5+Math.random()*2,d:d*.42,ty,sh:"homing",life:2,rad:.45,pierce:r.pierce||0,hit:[],ex:0,home:11,col,o,sp:11,s};r.P.push(q);
    E&&vxS(E,{p:(ty==3||ty==11)?"leaf":"star",c:i%2?vxC(ty)[0]:vxC(ty)[1],f:()=>r.P.includes(q)?[q.x,q.z,q.y-a3H(q.x,q.z)]:null,sz:.9,L:2.1,loop:1,fps:20,fo:.05})}break}
  case"rush":{const sx=p.x,sz=p.z,L=Math.hypot(tx-sx,tz-sz)||1,ex2=sx+(tx-sx)/L*Math.max(0,L-1.3),ez=sz+(tz-sz)/L*Math.max(0,L-1.3);if(L>11){a3Fire0(s,t);return}p.inv=Math.max(p.inv||0,.45);let k=0;E&&vxS(E,{p:"smoke",c:vxC(ty)[2],n:1,g:[sx,sz,.4],sz:2,L:.6,a:.6,gr:[.5,1.3]});E&&vxS(E,{p:"comet",c:vxC(ty)[0],f:()=>k<.2?[p.x,p.z,1]:null,sz:2.4*pw,L:.22,dir:()=>[tx-sx,tz-sz,0],loop:1});
   a3qu(dt=>{k+=dt;const e=Math.min(1,k/.16);p.x=sx+(ex2-sx)*e;p.z=sz+(ez-sz)*e;if(e<1)return 0;hitR(tx,tz,2.6,d*1.5,Object.assign({kb:1,fx:sx,fz:sz},o));if(E){vxImpact(E,ty,[tx,tz,1],1.6*pw,1,{sh:.4});vxS(E,{p:"crack",c:vxC(ty)[0],g:[tx,tz,0],sz:2.6,L:.9,gnd:1})}return 1});break}
  case"bubble":{const col=TC[ty];for(let i=0;i<3;i++)a3q(i*.1,()=>{const a=Math.atan2(tx-p.x,tz-p.z)+(i-1)*.3,q={x:p.x,y:p.y+1.1,z:p.z,vx:Math.sin(a)*9,vz:Math.cos(a)*9,vy:0,d:d*.6,ty,sh:"orb",life:1.6,rad:.55,pierce:0,hit:[],ex:1.9,home:4,col,o:Object.assign({psn:1},o),sp:9,s};r.P.push(q);
    E&&vxS(E,{p:"bubble",c:vxC(ty)[i%2],f:k=>r.P.includes(q)?[q.x,q.z,q.y-a3H(q.x,q.z)+Math.sin(k*9)*.15]:null,sz:1.1,L:1.7,fo:.05,dt:0})});break}
  case"shards":{const col=TC[ty],M=[];for(let i=0;i<5;i++){const a0=i/5*6.283;E&&vxS(E,{p:"star",c:vxC(ty)[i%2],f:k=>[p.x+Math.cos(a0+k*10)*1.3,p.z+Math.sin(a0+k*10)*1.3,1.5],sz:1,L:.45,loop:1});
    a3q(.45+i*.06,()=>{const tt=a3Near(p.x,p.z,16,M.length<3?[]:M)||t;M.push(tt);const ang=Math.atan2(tt.x-p.x,tt.z-p.z),q={x:p.x,y:p.y+1.5,z:p.z,vx:Math.sin(ang)*22,vz:Math.cos(ang)*22,vy:0,d:d*.45,ty,sh:"bolt",life:1,rad:.5,pierce:1,hit:[],ex:0,home:6,col,o,sp:22,s};r.P.push(q);
     E&&vxS(E,{p:"comet",c:vxC(ty)[0],f:()=>r.P.includes(q)?[q.x,q.z,q.y-a3H(q.x,q.z)]:null,sz:1.3,L:1.1,loop:1,dir:()=>[q.vx,q.vz,0],fo:.05})})}break}
  default:a3Fire0(s,t)}
 E&&Math.random()<.5&&vxS(E,{p:"star",c:vxC(ty)[1],g:P0,sz:1,L:.2})}
const a3Fire0=a3Fire;
a3Fire=function(s,t){if(!t||!A3||!A3.run)return a3Fire0.apply(this,arguments);try{vxA3Fire(s,t)}catch(e){console.error(e);try{a3Fire0(s,t)}catch(_){}}};
// 原本的命中（投射物、爆炸、敵方攻擊）也加上 Blender 特效
{const _h=a3Hit;a3Hit=function(e,d,t,o){const was=e&&!e.dead;const r=_h.apply(this,arguments);try{if(was&&A3&&A3.run){const E=vxA3E();if(E&&E.I.length<60&&(e.dead||e.boss||Math.random()<.5)){const big=!!(e.dead||(o&&o.kb)||A3.run.lastCrit);vxImpact(E,t||0,[e.x,e.z,(e.sz||1)*.7],.7+(e.boss?.6:0),big&&Math.random()<.6,{sig:e.dead||e.boss?1:0})}}}catch(_){}return r}}
{const _u=a3Ult;a3Ult=function(){const R=A3&&A3.run,ok=R&&!R.pause&&!R.over&&R.ult>=100;const r=_u.apply(this,arguments);try{const E=vxA3E();if(ok&&E)vxUlt(E,R.types[0],[R.p.x,R.p.z],5)}catch(e){}return r}}
// ================= 橫向對戰（DOM 上方 2D 疊層）=================
// 舞台座標（公尺）：寬 6.6m；位置由百分比換算
const VXSV={cv:null,raf:0,W:1,H:1,R:null};
function vxSvE(){let E=VXE.sv;if(E)return E;return vxEng("sv",Object.assign(vx2D((x,y,h)=>{const s=VXSV.W/6.6;return{x:x*s,y:y*s-h*s,s,ok:1}},1,.32),{shake:v=>{const s=document.querySelector(".svS");if(s&&s.animate)s.animate([{transform:"translate(0,0)"},{transform:`translate(${v*14}px,${-v*8}px)`},{transform:`translate(${-v*10}px,${v*6}px)`},{transform:"translate(0,0)"}],{duration:260})}}))}
function vxSvPt(px,py){return[px/100*6.6,py/100*VXSV.H/VXSV.W*6.6]}
function vxSvLoop(){const E=VXE.sv,st=document.querySelector(".svS");if(!E||(!E.I.length&&!E.Q.length)||!st){VXSV.raf=0;if(VXSV.cv)VXSV.cv.style.display="none";return}
 let c=VXSV.cv;if(!c||!c.isConnected){c=VXSV.cv=document.createElement("canvas");c.id="vxSv";c.style.cssText="position:fixed;pointer-events:none;z-index:9000;left:0;top:0";document.body.appendChild(c)}
 const r=st.getBoundingClientRect(),dp=Math.min(2,devicePixelRatio||1);if(c.width!=Math.round(r.width*dp)||c.height!=Math.round(r.height*dp)){c.width=Math.round(r.width*dp);c.height=Math.round(r.height*dp)}c.style.display="block";c.style.left=r.left+"px";c.style.top=r.top+"px";c.style.width=r.width+"px";c.style.height=r.height+"px";VXSV.W=c.width;VXSV.H=c.height;
 const now=performance.now(),dt=Math.min(.05,(now-(VXSV.lt||now))/1000);VXSV.lt=now;const x=c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);vxStep(E,dt);E.ad.draw(E,x);VXSV.raf=requestAnimationFrame(vxSvLoop)}
function vxSvPlay(mv,mine){try{if(!VX.ok||!mv)return;const st=document.querySelector(".svS");if(st){const r=st.getBoundingClientRect();VXSV.W=r.width;VXSV.H=r.height}const E=vxSvE(),t=mv[1]||0,A=vxArch(mv[0],t),me=vxSvPt(28,74),fo=vxSvPt(73,46),a=mine?me:fo,b=mine?fo:me,pw=Math.max(.8,Math.min(1.4,(mv[2]||70)/90));
 (VXARCH[A]||VXARCH.orb)(E,t,a,b,pw*(mine?1:.85),.7);if(!VXSV.raf){VXSV.lt=0;VXSV.raf=requestAnimationFrame(vxSvLoop)}}catch(e){console.error(e)}}
{const SVV={};const _b=battle;battle=function(){let ff=null,fm=null;try{if(B&&B.sv){ff=FXQ.get(B.foes[B.fi]);fm=FXQ.get(G.mons[B.act]);ff=ff&&ff.mv&&ff.mv.slice();fm=fm&&fm.mv&&fm.mv.slice()}}catch(e){}
 const h=_b.apply(this,arguments);try{if(B&&B.sv&&typeof h=="string"&&h.indexOf("svS")>=0){const f=B.foes[B.fi],me=G.mons[B.act],kf="f"+B.fi+(f&&(f.u||f.id)),km="m"+B.act,pf=SVV[kf],pm=SVV[km];SVV[kf]=f&&f.hp;SVV[km]=me&&me.hp;
  if(pf!=null&&f.hp<pf&&ff)setTimeout(()=>vxSvPlay(ff,1),30);if(pm!=null&&me.hp<pm&&fm)setTimeout(()=>vxSvPlay(fm,0),30)}}catch(e){}return h}}
