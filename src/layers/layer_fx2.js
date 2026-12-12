// ===== v171 招式特效大改：魔王對決（3D 屬性招牌特效）、3D 競技場（衝擊波／火花／屬性粒子）、橫向對戰（DOM 爆發特效） =====
// 屬性索引同 TC：0一般 1火 2水 3草 4電 5冰 6格鬥 7毒 8地面 9飛行 10超能 11蟲 12岩石 13幽靈 14龍 15惡 16鋼 17妖精
const FX2T=(c)=>{const i=TC.indexOf(c);return i<0?0:i};
// ---------------- 魔王對決（three.js） ----------------
const FX2={L:[],last:0};
function fx2Up(){const now=performance.now(),dt=Math.min(.05,(now-(FX2.last||now))/1000);FX2.last=now;for(let i=FX2.L.length-1;i>=0;i--){const f=FX2.L[i];f.t+=dt;let done=0;try{done=f.u(f,dt)}catch(e){done=1}if(done||f.t>(f.L||2)){try{f.o&&f.o.parent&&f.o.parent.remove(f.o);f.o&&f.o.traverse&&f.o.traverse(n=>{n.geometry&&n.geometry.dispose();n.material&&n.material.dispose&&n.material.dispose()})}catch(e){}FX2.L.splice(i,1)}}}
function fx2Mat(col,op){return new THREE.MeshBasicMaterial({color:new THREE.Color(col),transparent:true,opacity:op==null?1:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide})}
// 地刺（冰／岩／地面／鋼／水晶）：從地面竄出、停留、沉下
function fx2Spikes(x,y,col,n,R,h,solid){const g=new THREE.Group(),sc=D3.scene,K=[];for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.6,r=R*(.25+Math.random()*.85),hh=h*(.5+Math.random()*.7),geo=new THREE.ConeGeometry(.18+Math.random()*.22,hh,5);geo.translate(0,hh/2,0);
  const m=solid?new THREE.MeshStandardMaterial({color:new THREE.Color(col),emissive:new THREE.Color(col).multiplyScalar(.35),roughness:.35,metalness:.1,flatShading:true,transparent:true}):fx2Mat(col,.85);const me=new THREE.Mesh(geo,m);me.position.set(x+Math.cos(a)*r,0,-(y+Math.sin(a)*r));me.rotation.set((Math.random()-.5)*.6,Math.random()*6,(Math.random()-.5)*.6);me.scale.y=.01;me.userData.d=Math.random()*.12;g.add(me);K.push(me)}
 sc.add(g);FX2.L.push({o:g,t:0,L:1.6,u:f=>{for(const me of K){const t=f.t-me.userData.d;const s=t<0?.01:t<.14?t/.14:t<.9?1:Math.max(.01,1-(t-.9)/.6);me.scale.y=s;me.material.opacity=Math.min(1,s*1.3)}}});
 for(let i=0;i<24;i++)d3Emit(x+(Math.random()-.5)*R*1.6,y+(Math.random()-.5)*R*1.6,.2,i%2?col:"#ffffff",{sp:4,up:4,g:9,k:1,s:.2+Math.random()*.25})}
// 螺旋漩渦（幽靈／惡／超能／龍／毒）：粒子沿螺旋上升
function fx2Vortex(x,y,col,col2,R,H,L){FX2.L.push({t:0,L:L||1.1,u:(f,dt)=>{const n=6;for(let i=0;i<n;i++){const a=f.t*9+i/n*6.283,rr=R*(1-f.t/(L||1.1)*.6),h=(f.t/(L||1.1))*H+Math.random()*.4;d3Emit(x+Math.cos(a)*rr,y+Math.sin(a)*rr,h,i%2?col:col2,{sp:.4,up:1.5,g:-.5,k:i%3?1:2,s:.22+Math.random()*.2,L:.5})}}})}
// 火焰龍捲（火）：上升火柱＋餘燼
function fx2Fire(x,y,R){d3Pillar(x,y,R*.55,"#ff7a2a",.7);FX2.L.push({t:0,L:.9,u:f=>{for(let i=0;i<8;i++){const a=Math.random()*6.283,r=Math.random()*R*.7;d3Emit(x+Math.cos(a)*r,y+Math.sin(a)*r,.3+Math.random()*1.5,i%3?"#ff8a2a":i%2?"#ffd84a":"#ff3a1a",{sp:1.2,up:6+Math.random()*5,g:-1,k:2,s:.35+Math.random()*.4,L:.6})}}})}
// 水花皇冠（水）：一圈水珠往上噴再落下＋多重漣漪
function fx2Splash(x,y,R){for(let i=0;i<46;i++){const a=i/46*6.283;d3Emit(x+Math.cos(a)*R*.6,y+Math.sin(a)*R*.6,.2,i%3?"#6ab8ff":"#e8f6ff",{vx:Math.cos(a)*3,vy:Math.sin(a)*3,vz:5+Math.random()*4,sp:.4,g:14,k:1,s:.22+Math.random()*.2,L:.9})}
 for(let k=0;k<3;k++)setTimeout(()=>{try{d3Ring(x,y,R*.2,R*(1+k*.5),"#8ad0ff",.6)}catch(e){}},k*140)}
// 落雷（電）
function fx2Thunder(x,y,R){for(let k=0;k<4;k++)setTimeout(()=>{try{d3Bolt(x+(Math.random()-.5)*R,y+(Math.random()-.5)*R,"#fff27a",11);d3Glow(x,y,.5,R*2.6,"#fff27a",.18);for(let i=0;i<14;i++)d3Emit(x,y,.3,i%2?"#fff27a":"#ffffff",{sp:7,up:3,g:8,k:1,s:.18})}catch(e){}},k*90)}
// 葉片旋風（草／蟲）
function fx2Leaves(x,y,R,col){FX2.L.push({t:0,L:1,u:f=>{for(let i=0;i<5;i++){const a=f.t*7+i*1.25,r=R*(.4+f.t*.7);d3Emit(x+Math.cos(a)*r,y+Math.sin(a)*r,.4+f.t*2.2,i%2?col:"#d8ff8a",{sp:.6,up:1,g:1.5,k:1,s:.3,L:.7})}}})}
// 星屑（妖精／一般暴擊）
function fx2Stars(x,y,R,col){for(let i=0;i<34;i++){const a=Math.random()*6.283,r=Math.random()*R;d3Emit(x+Math.cos(a)*r,y+Math.sin(a)*r,.5+Math.random()*2,i%2?col:"#ffffff",{sp:2,up:2,g:1,k:2,s:.3+Math.random()*.35,L:.9})}d3Glow(x,y,1.2,R*2.4,col,.35)}
// 衝擊波：地面雙環＋白閃＋碎屑（格鬥／一般／地面）
function fx2Shock(x,y,R,col){d3Ring(x,y,R*.1,R*1.6,"#ffffff",.32);d3Ring(x,y,R*.2,R*2.2,col,.5);d3Glow(x,y,1,R*3,"#ffffff",.12);for(let i=0;i<26;i++){const a=Math.random()*6.283;d3Emit(x,y,.2,i%2?"#d8c8a8":col,{vx:Math.cos(a)*7,vy:Math.sin(a)*7,vz:2+Math.random()*3,sp:.5,g:12,k:1,s:.2,L:.6})}}
function fx2Sig(t,x,y,R,col){switch(t){case 1:fx2Fire(x,y,R);break;case 2:fx2Splash(x,y,R);break;case 4:fx2Thunder(x,y,R);break;case 3:case 11:fx2Leaves(x,y,R,col);break;
 case 5:fx2Spikes(x,y,"#bff0ff",9,R,2.2,1);break;case 12:fx2Spikes(x,y,"#b89a6a",8,R,1.9,1);break;case 8:fx2Spikes(x,y,"#c8a058",7,R,1.4,1);fx2Shock(x,y,R,"#c8a058");break;case 16:fx2Spikes(x,y,"#d8d8f0",8,R,1.8,1);break;
 case 13:case 15:fx2Vortex(x,y,"#9a5aff","#2a0a3a",R,4,1.2);break;case 10:fx2Vortex(x,y,"#ff6ac8","#ffd0f0",R,3,.9);for(let k=0;k<3;k++)setTimeout(()=>{try{d3Ring(x,y,.2,R*(1.2+k*.4),"#ff6ac8",.5)}catch(e){}},k*120);break;
 case 14:fx2Vortex(x,y,"#7a5aff","#ff6a3a",R*1.2,5,1.2);d3Pillar(x,y,R*.4,"#7a5aff",.6);break;case 7:fx2Vortex(x,y,"#b04ad0","#6aff6a",R,2,1);break;case 17:fx2Stars(x,y,R,"#ff9ad8");break;case 9:fx2Leaves(x,y,R,"#d8f0ff");break;case 6:fx2Shock(x,y,R*1.1,"#ff7a5a");break;default:fx2Shock(x,y,R,col)}}
{const _s=d3Sync;d3Sync=function(){const nw=DU?DU.fx.filter(f=>!f._3):[];const r=_s.apply(this,arguments);try{fx2Up();for(const f of nw){const c=f.c||"#fff",t=f.t!=null?f.t:FX2T(c);
  if(f.k=="burst"){const R=f.r||2;if(R>=1.4||Math.random()<.5)fx2Sig(t,f.x,f.y,Math.max(1.2,R),c)}
  else if(f.k=="slash"){// 刀光加厚：白色核心＋外層殘影＋火花線
   const cx=f.x-Math.cos(f.a)*1.2,cy=f.y-Math.sin(f.a)*1.2;d3Slash(cx,cy,1.25,f.a+.12*(f.f?-1:1),1.1+f.r*.5,"#ffffff",f.f,0);if(f.r>1.6)fx2Shock(f.x+Math.cos(f.a)*f.r,f.y+Math.sin(f.a)*f.r,1,c);
   for(let i=0;i<10;i++){const a=f.a+(Math.random()-.5)*1.4;d3Emit(f.x+Math.cos(f.a)*f.r*.8,f.y+Math.sin(f.a)*f.r*.8,1.2,i%2?"#fff":c,{vx:Math.cos(a)*9,vy:Math.sin(a)*9,vz:1,sp:.3,g:4,k:1,s:.14,L:.35})}}
  else if(f.k=="beam"){fx2Sig(t,f.x+Math.cos(f.a)*f.len,f.y+Math.sin(f.a)*f.len,1.6,c);fx2Vortex(f.x,f.y,c,"#ffffff",.8,2.4,.5)}}}catch(e){}return r}}
// 終極技：全螢幕速度線＋屬性色閃光（DOM，疊在畫布上）
function fx2UltFlash(col){const R=document.getElementById("duRoot");if(!R)return;const d=document.createElement("div");d.className="fx2Ult";d.style.setProperty("--c",col);R.appendChild(d);setTimeout(()=>d.remove(),1100)}
{let lastUlt=0;setInterval(()=>{try{if(!DU||!DU.p)return;if(DU.dark>0&&performance.now()-lastUlt>2000){lastUlt=performance.now();fx2UltFlash(TC[ty(DU.me.id)[0]]||"#fff")}}catch(e){}},120)}
// ---------------- 3D 競技場（2D 疊層） ----------------
const AFX=[];
{const _h=a3Hit;a3Hit=function(e,d,t,o){const was=e&&!e.dead,hp0=e&&e.hp;const r=_h.apply(this,arguments);try{if(was&&A3&&A3.run){const crit=r&&A3.run.lastCrit;const y=(e.y!=null?e.y:a3H(e.x,e.z))+(e.sz||1)*.8;AFX.push({x:e.x,y,z:e.z,t:0,ty:t==null?0:t,big:!!(e.boss||e.dead||d>40),kill:!!e.dead})}}catch(_){}return r}}
{const _r=a3Render;a3Render=function(){const r=_r.apply(this,arguments);try{afxDraw()}catch(e){}return r}}
function afxDraw(){if(!A3||!A3.run||!A3.cx||!AFX.length)return;const c=A3.cx,o={},dt=1/60;if(AFX.length>40)AFX.splice(0,AFX.length-40);c.save();c.globalCompositeOperation="lighter";
 for(let i=AFX.length-1;i>=0;i--){const f=AFX[i];f.t+=dt;const L=f.kill?.7:.45;if(f.t>L){AFX.splice(i,1);continue}a3P(f.x,f.y,f.z,o);if(o.z<0)continue;const k=f.t/L,col=TC[f.ty]||"#fff",sc=A3.F/Math.max(1,o.z)*(f.big?1.6:1),X=o.x,Y=o.y;
  // 核心白閃
  if(k<.35){const a=1-k/.35,g=c.createRadialGradient(X,Y,0,X,Y,sc*.9);g.addColorStop(0,`rgba(255,255,255,${.95*a})`);g.addColorStop(.4,col);g.addColorStop(1,"rgba(0,0,0,0)");c.globalAlpha=a;c.fillStyle=g;c.fillRect(X-sc,Y-sc,sc*2,sc*2)}
  // 衝擊波環
  c.globalAlpha=(1-k)*.9;c.strokeStyle=col;c.lineWidth=Math.max(1,sc*.08*(1-k));c.beginPath();c.ellipse(X,Y,sc*(.3+k*1.3),sc*(.3+k*1.3)*.62,0,0,6.283);c.stroke();
  if(f.big){c.strokeStyle="#fff";c.lineWidth=Math.max(1,sc*.04*(1-k));c.beginPath();c.ellipse(X,Y,sc*(.2+k*1.9),sc*(.2+k*1.9)*.62,0,0,6.283);c.stroke()}
  // 放射火花線
  const n=f.big?12:7;c.lineCap="round";for(let j=0;j<n;j++){const a=j/n*6.283+f.ty,r0=sc*(.25+k*.9),r1=r0+sc*.45*(1-k);c.strokeStyle=j%2?"#fff":col;c.lineWidth=Math.max(1,sc*.05*(1-k));c.beginPath();c.moveTo(X+Math.cos(a)*r0,Y+Math.sin(a)*r0*.8);c.lineTo(X+Math.cos(a)*r1,Y+Math.sin(a)*r1*.8);c.stroke()}
  // 屬性招牌：火往上竄、水往下落、電鋸齒、冰菱形、草葉
  c.globalAlpha=1-k;c.fillStyle=col;for(let j=0;j<6;j++){const a=j*1.047+f.t*3,rr=sc*(.4+k*.8);let px=X+Math.cos(a)*rr,py=Y+Math.sin(a)*rr*.7;if(f.ty==1)py-=k*sc*1.2;if(f.ty==2)py+=k*k*sc*1.2;const s=sc*.09*(1-k*.5);c.beginPath();if(f.ty==5){c.moveTo(px,py-s*1.6);c.lineTo(px+s,py);c.lineTo(px,py+s*1.6);c.lineTo(px-s,py)}else if(f.ty==3||f.ty==11){c.ellipse(px,py,s*1.5,s*.6,a,0,6.283)}else c.arc(px,py,s,0,6.283);c.fill()}
  if(f.ty==4&&k<.5){c.strokeStyle="#fff27a";c.lineWidth=Math.max(1,sc*.04);c.beginPath();let px=X,py=Y-sc*1.6;c.moveTo(px,py);for(let s=0;s<5;s++){px+=(Math.random()-.5)*sc*.5;py+=sc*.32;c.lineTo(px,py)}c.stroke()}}
 c.restore()}
// ---------------- 橫向對戰（DOM 爆發） ----------------
const SVX={};
{const _b=battle;battle=function(){let ff=null,fm=null;try{if(B&&B.sv){ff=FXQ.get(B.foes[B.fi]);fm=FXQ.get(G.mons[B.act]);ff=ff&&Object.assign({},ff);fm=fm&&Object.assign({},fm)}}catch(e){}
 let h=_b.apply(this,arguments);try{if(!B||!B.sv||h.indexOf("svS")<0)return h;const f=B.foes[B.fi],me=G.mons[B.act],kf="f"+B.fi+(f&&f.u||f.id),km="m"+B.act;const pf=SVX[kf],pm=SVX[km];SVX[kf]=f.hp;SVX[km]=me.hp;let add="";
  const mk=(fx,x,y,dmg,max)=>{const mv=fx&&fx.mv,t=mv?mv[1]:0,col=TC[t]||"#fff",crit=fx&&fx.k=="crit",big=crit||dmg>max*.25;let ps="";for(let i=0;i<16;i++){const a=i/16*6.283+Math.random()*.4,d=40+Math.random()*60;ps+=`<i style="--dx:${(Math.cos(a)*d).toFixed(0)}%;--dy:${(Math.sin(a)*d+(t==1?-40:t==2?30:0)).toFixed(0)}%;animation-delay:${(Math.random()*.08).toFixed(2)}s"></i>`}
   let ry="";for(let i=0;i<(big?12:8);i++)ry+=`<b style="transform:rotate(${i*(360/(big?12:8))+Math.random()*12}deg)"></b>`;
   return`<div class="svX t${t}${big?" big":""}" style="--c:${col};left:${x}%;top:${y}%"><div class=fl></div><div class=rg></div><div class=rg r2></div><div class=ry>${ry}</div>${t==4?'<svg class=bolt viewBox="0 0 40 100"><path d="M22 0 L8 46 L20 46 L12 100 L34 38 L21 38 L30 0Z"/></svg>':""}${(mv&&mv[3]==0)||t==6||t==0?'<div class=sl></div><div class=sl s2></div>':""}<div class=pp>${ps}</div></div>`+(big?`<div class=svFl style="--c:${col}"></div>`:"")};
  if(pf!=null&&f.hp<pf)add+=mk(ff,73,34,pf-f.hp,mh(f));if(pm!=null&&me.hp<pm)add+=mk(fm,28,60,pm-me.hp,mh(me));
  if(add){const i=h.indexOf("<div class=\"svS");const i2=i<0?h.indexOf("<div class=svS"):i;if(i2>=0){const j=h.indexOf(">",i2);h=h.slice(0,j+1)+add+h.slice(j+1)}}}catch(e){}return h}}
(function(){const st=document.createElement("style");st.textContent=`
.svX{position:absolute;width:46%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;z-index:7;mix-blend-mode:screen}
.svX.big{width:64%}
.svX>div,.svX .ry b,.svX .pp i{position:absolute}
.svX .fl{inset:20%;border-radius:50%;background:radial-gradient(circle,#fff 0,var(--c) 30%,transparent 70%);animation:sxF .5s ease-out forwards}
.svX .rg{inset:30%;border-radius:50%;border:3px solid var(--c);box-shadow:0 0 14px var(--c),inset 0 0 10px var(--c);animation:sxR .55s ease-out forwards}
.svX .rg.r2{border-color:#fff;border-width:2px;animation-delay:.08s;opacity:0}
.svX .ry{inset:0}.svX .ry b{left:50%;top:50%;width:48%;height:4px;margin-top:-2px;transform-origin:0 50%;background:linear-gradient(90deg,#fff,var(--c) 40%,transparent);border-radius:4px;animation:sxY .38s ease-out forwards}
.svX .pp{inset:0}.svX .pp i{left:50%;top:50%;width:7%;height:7%;margin:-3.5% 0 0 -3.5%;border-radius:50%;background:var(--c);box-shadow:0 0 8px var(--c);animation:sxP .7s cubic-bezier(.15,.7,.3,1) forwards}
.svX.t1 .pp i{background:radial-gradient(#fff6c0,#ff8a2a 60%,transparent);border-radius:50% 50% 50% 0}
.svX.t2 .pp i{background:radial-gradient(#fff,#6ab8ff 60%);border-radius:50% 0 50% 50%}
.svX.t3 .pp i,.svX.t11 .pp i{border-radius:0 100% 0 100%;background:linear-gradient(#b8ff7a,#3a9a3a);width:10%}
.svX.t5 .pp i,.svX.t12 .pp i,.svX.t16 .pp i{border-radius:0;transform:rotate(45deg);background:linear-gradient(#fff,var(--c))}
.svX.t13 .fl,.svX.t15 .fl{background:radial-gradient(circle,#e0c8ff 0,#5a1a9a 35%,transparent 72%)}
.svX.t13 .pp i,.svX.t15 .pp i{width:16%;height:16%;filter:blur(3px);background:#6a2aaa}
.svX.t17 .pp i{background:none;box-shadow:none;width:auto;height:auto;color:#ffd0f0;font-style:normal;font-size:clamp(10px,3vw,18px);text-shadow:0 0 8px #ff9ad8}.svX.t17 .pp i::before{content:"✦"}
.svX.t10 .rg{border-style:double;border-width:6px}
.svX .bolt{position:absolute;left:38%;top:-40%;width:26%;height:110%;fill:#fff27a;filter:drop-shadow(0 0 8px #fff27a);animation:sxB .35s steps(2) forwards}
.svX .sl{left:5%;right:5%;top:48%;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff 30%,#fff 70%,transparent);box-shadow:0 0 12px var(--c),0 0 24px var(--c);transform:rotate(-35deg) scaleX(0);animation:sxS .28s ease-out forwards}
.svX .sl.s2{transform:rotate(30deg) scaleX(0);animation-delay:.09s}
.svFl{position:absolute;inset:0;z-index:8;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.8),var(--c) 40%,transparent 80%);mix-blend-mode:screen;animation:sxL .35s ease-out forwards}
@keyframes sxF{0%{transform:scale(.2);opacity:1}100%{transform:scale(1.6);opacity:0}}
@keyframes sxR{0%{transform:scale(.2);opacity:1}100%{transform:scale(2.1);opacity:0}}
@keyframes sxY{0%{width:0;opacity:1}60%{opacity:1}100%{width:50%;opacity:0}}
@keyframes sxP{0%{transform:translate(0,0) scale(1.3);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
@keyframes sxB{0%{opacity:1}50%{opacity:.3}100%{opacity:0}}
@keyframes sxS{0%{transform:rotate(-35deg) scaleX(0);opacity:1}60%{transform:rotate(-35deg) scaleX(1.1);opacity:1}100%{transform:rotate(-35deg) scaleX(1.2);opacity:0}}
.svX .sl.s2{animation-name:sxS2}@keyframes sxS2{0%{transform:rotate(30deg) scaleX(0);opacity:1}60%{transform:rotate(30deg) scaleX(1.1);opacity:1}100%{transform:rotate(30deg) scaleX(1.2);opacity:0}}
@keyframes sxL{0%{opacity:.9}100%{opacity:0}}
.fx2Ult{position:absolute;inset:0;z-index:5;pointer-events:none;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,.0) 0deg 4deg,rgba(255,255,255,.18) 4.5deg 5deg),radial-gradient(circle,transparent 30%,var(--c) 120%);mix-blend-mode:screen;animation:fx2U 1.1s ease-out forwards}
@keyframes fx2U{0%{opacity:0;transform:scale(1.4)}15%{opacity:1}100%{opacity:0;transform:scale(1)}}`;document.head.appendChild(st)})();
