// ===== v174 魔王對決：招式依「招式名稱＋屬性」分成 12 種原型，每種有不同的打法、手感與 3D 特效（參考 PokéBorne 的 Psycho Cut／Night Slash／冰雪系） =====
// 原型：crescent 迴旋月刃、xslash 瞬影十字斬、orb 蓄力光球、beam 持續光束、storm 雪暴雲團、erupt 地脈噴發、meteor 天降流星、vortex 引力漩渦、petal 追蹤花刃、rush 突進重擊、bubble 毒泡侵蝕、shards 浮游晶刃
const SK_KW=[["xslash",/夜|影|十字|連斬|暗襲|偷襲|聖劍|居合/],["crescent",/切|斬|刃|爪|刀|鐮|割|劈|鋼翼|空氣/],["beam",/光線|光束|破壞|炮|砲|加農|噴射|閃光|極光|熱線/],["meteor",/流星|隕|雷|閃電|落|天降|彗星|打雷/],["storm",/雪|冰|吹|暴風|颶|霜|冷/],["erupt",/地|岩|震|噴火|火山|裂|崩|岩崩|大字/],["vortex",/漩|旋|渦|精神|念|幻|夢|黑洞|引力/],["petal",/花|葉|草|種子|針|飛葉|落英/],["rush",/衝|撞|突|頭錘|膝|拳|踢|撲|猛|捨身|飛身/],["bubble",/毒|泡|酸|污泥|淤泥|霧/],["shards",/晶|鑽|石|星|鋼|鏡|月/],["orb",/球|彈|波|能量|氣|焰/]];
const SK_TY=["rush","erupt","orb","petal","meteor","storm","rush","bubble","erupt","crescent","vortex","petal","shards","vortex","beam","xslash","shards","shards"];
function skArch(n,t){for(const[k,re]of SK_KW)if(re.test(n||""))return k;return SK_TY[t]||"orb"}
const SKL=[];// 進行中的技能邏輯 {t,u(dt)→done}
function skHitB(d,t,big){if(!DU||DU.res)return;duHitB(d,t,big);DU.shake=Math.max(DU.shake||0,big?.35:.15)}
function skNear(x,y,r){const b=DU.b;return Math.hypot(b.x-x,b.y-y)<r+DU.boss.size*.3}
function sk3(){return typeof D3!="undefined"&&D3&&D3.scene&&D3.ok}
// ---------- 3D 小工具 ----------
function skAdd(o){D3.scene.add(o);return o}
function skAddM(geo,col,op){return skAdd(new THREE.Mesh(geo,fx2Mat(col,op)))}
function skLife(o,L,u){FX2.L.push({o,t:0,L,u:f=>{try{return u&&u(f)}catch(e){return 1}}})}
const SK_TX={};
function skMagicTex(col){if(SK_TX["m"+col])return SK_TX["m"+col];const c=document.createElement("canvas");c.width=c.height=512;const x=c.getContext("2d");x.translate(256,256);x.strokeStyle=col;x.fillStyle=col;x.shadowColor=col;x.shadowBlur=14;
 const ring=(r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,6.283);x.stroke()};ring(240,6);ring(222,2);ring(160,4);ring(70,3);
 x.font="bold 26px serif";x.textAlign="center";x.textBaseline="middle";const R="ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";for(let i=0;i<24;i++){x.save();x.rotate(i/24*6.283);x.fillText(R[i],0,-191);x.restore()}
 x.lineWidth=3;for(let k=0;k<2;k++){x.beginPath();for(let i=0;i<=3;i++){const a=i/3*6.283+k*Math.PI/3-Math.PI/2;i?x.lineTo(Math.cos(a)*160,Math.sin(a)*160):x.moveTo(Math.cos(a)*160,Math.sin(a)*160)}x.stroke()}
 for(let i=0;i<6;i++){const a=i/6*6.283;x.beginPath();x.arc(Math.cos(a)*160,Math.sin(a)*160,14,0,6.283);x.stroke()}
 const t=new THREE.CanvasTexture(c);SK_TX["m"+col]=t;return t}
function skPuffTex(){if(SK_TX.p)return SK_TX.p;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");for(let i=0;i<9;i++){const px=64+(Math.random()-.5)*50,py=64+(Math.random()-.5)*40,r=22+Math.random()*22,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128)}return SK_TX.p=new THREE.CanvasTexture(c)}
// 地面魔法陣：淡入、旋轉、淡出
function skMagic(x,y,R,col,L){if(!sk3())return;const m=new THREE.Mesh(new THREE.PlaneGeometry(R*2,R*2),new THREE.MeshBasicMaterial({map:skMagicTex(col),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.06,-y);skAdd(m);
 skLife(m,L,f=>{const k=f.t/L;m.material.opacity=k<.15?k/.15:k>.75?(1-k)/.25:1;m.rotation.z=f.t*1.4;m.scale.setScalar(.85+.15*Math.min(1,f.t*5))})}
// 迴旋月刃（像 Psycho Cut）：平躺的弧形光刃，沿著投射物移動並自轉
function skCrescentMesh(col,R){const g=new THREE.Group(),a=skAddM(new THREE.TorusGeometry(R,.13*R,6,32,Math.PI*1.25),col,.9),b=skAddM(new THREE.TorusGeometry(R*.96,.05*R,4,32,Math.PI*1.1),"#ffffff",1);g.add(a);g.add(b);a.rotation.x=b.rotation.x=-Math.PI/2;skAdd(g);return g}
// 雲團（冰雪）：柔和白色團塊擴散
function skClouds(x,y,R,n,col){if(!sk3())return;for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:skPuffTex(),color:new THREE.Color(col||"#ffffff"),transparent:true,depthWrite:false,opacity:.9}));const a=Math.random()*6.283,r=Math.random()*R,sx=x+Math.cos(a)*r,sy=y+Math.sin(a)*r,h=.3+Math.random()*1.6,sc=.8+Math.random()*1.2;s.position.set(sx,h,-sy);s.scale.setScalar(.2);skAdd(s);const vx=Math.cos(a)*1.4,vy=Math.sin(a)*1.4;
  skLife(s,1.1+Math.random()*.5,f=>{const k=f.t/1.4;s.scale.setScalar(sc*(.3+k*1.4));s.material.opacity=.9*(1-k);s.position.x+=vx*.016;s.position.z-=vy*.016;s.position.y+=.01})}}
// 放射速度線（重擊／格擋）
function skSpeed(x,y,col){if(!sk3())return;const g=new THREE.Group();for(let i=0;i<22;i++){const L=1.5+Math.random()*2.5,m=skAddM(new THREE.PlaneGeometry(L,.05+Math.random()*.06),i%3?"#ffffff":col,1);const a=i/22*6.283+Math.random()*.2;m.position.set(Math.cos(a)*(L/2+.5),Math.sin(a)*(L/2+.5),0);m.rotation.z=a;g.add(m)}g.position.set(x,1.2,-y);skAdd(g);
 skLife(g,.32,f=>{g.lookAt(D3.cam.position);const k=f.t/.32;g.scale.setScalar(.6+k*1.6);g.children.forEach(m=>m.material.opacity=1-k)})}
// 浮游晶刃
function skShardMesh(col){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.28,0),new THREE.MeshStandardMaterial({color:new THREE.Color(col),emissive:new THREE.Color(col).multiplyScalar(.6),roughness:.2,metalness:.3,flatShading:true}));m.scale.set(.6,1.6,.6);return skAdd(m)}
function skOrbMesh(col,r){const g=new THREE.Group(),a=skAddM(new THREE.SphereGeometry(r,16,12),col,.75),b=skAddM(new THREE.SphereGeometry(r*.55,12,10),"#ffffff",1);g.add(a);g.add(b);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:d3GlowTex(),color:new THREE.Color(col),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(r*5);g.add(s);skAdd(g);return g}
function skFree(o){try{o.parent&&o.parent.remove(o);o.traverse(n=>{n.geometry&&n.geometry.dispose();n.material&&n.material.dispose&&n.material.dispose()})}catch(e){}}
// ---------- 技能原型 ----------
const SKA={
 crescent(s,t,pw,col){const p=DU.p,[ax,ay]=duAim(),o={x:p.x+ax,y:p.y+ay,vx:ax*14,vy:ay*14,l:0,hc:0,back:0},m=sk3()?skCrescentMesh(col,1.1):null;
  SKL.push({u:dt=>{o.l+=dt;if(o.l>.42&&!o.back){o.back=1}if(o.back){const dx=p.x-o.x,dy=p.y-o.y,L=Math.hypot(dx,dy)||1;o.vx+=(dx/L*30-o.vx)*Math.min(1,dt*6);o.vy+=(dy/L*30-o.vy)*Math.min(1,dt*6);if(L<.8&&o.l>.6)return skEnd()}
   o.x+=o.vx*dt;o.y+=o.vy*dt;o.hc-=dt;if(o.hc<=0&&skNear(o.x,o.y,1.1)){o.hc=.22;skHitB(16*pw,t,0);DU.fx.push({k:"ring",x:o.x,y:o.y,r0:.3,r1:1.4,l:0,L:.2,c:col})}
   if(m){m.position.set(o.x,1.05,-o.y);m.rotation.y-=dt*16;if(Math.random()<.8)d3Emit(o.x,o.y,1.05,Math.random()<.5?col:"#fff",{sp:1,up:.5,g:0,k:1,s:.18,L:.35})}if(o.l>1.6)return skEnd();function skEnd(){if(m)skFree(m);return 1}}})},
 xslash(s,t,pw,col){const p=DU.p,b=DU.b,dx=b.x-p.x,dy=b.y-p.y,L=Math.hypot(dx,dy)||1;if(sk3())skSpeed(p.x,p.y,col);p.inv=Math.max(p.inv,.5);p.x=b.x+dx/L*1.6;p.y=b.y+dy/L*1.6;const a=Math.atan2(dy,dx);
  [0,.13,.26].forEach((d,i)=>setTimeout(()=>{if(!DU||DU.res)return;const aa=a+(i==1?.9:i==2?0:-.9);DU.fx.push({k:"slash",x:b.x,y:b.y,a:aa,r:2.6,l:0,L:.25,c:i==2?"#ffffff":col,f:i%2});skHitB(i==2?26*pw:16*pw,t,i==2);if(i==2&&sk3()){skSpeed(b.x,b.y,col);d3Glow(b.x,b.y,1.2,4,col,.25)}},d*1000))},
 orb(s,t,pw,col){const p=DU.p;let g=sk3()?skOrbMesh(col,.2):null,ch=0;SKL.push({u:dt=>{ch+=dt;const[ax,ay]=duAim();if(g){g.position.set(p.x+ax*.9,1.3,-(p.y+ay*.9));g.scale.setScalar(1+ch*5);d3Emit(p.x+ax*.9+(Math.random()-.5)*2,p.y+ay*.9+(Math.random()-.5)*2,1.3,col,{sp:.2,up:0,g:0,k:2,s:.25,L:.3})}
   if(ch<.38)return 0;const o={x:p.x+ax,y:p.y+ay,vx:ax*10,vy:ay*10,l:0};SKL.push({u:dt=>{o.l+=dt;o.x+=o.vx*dt;o.y+=o.vy*dt;if(g){g.position.set(o.x,1.3,-o.y);g.rotation.y+=dt*4;if(Math.random()<.9)d3Emit(o.x,o.y,1.3,Math.random()<.5?col:"#fff",{sp:.8,up:.3,g:0,k:1,s:.2,L:.4})}
    if(skNear(o.x,o.y,.9)||o.l>1.4){if(g)skFree(g);DU.fx.push({k:"burst",x:o.x,y:o.y,r:2.8,l:0,L:.5,c:col,t});if(skNear(o.x,o.y,2.6))skHitB(58*pw,t,1);if(sk3())skSpeed(o.x,o.y,col);return 1}}});return 1}})},
 beam(s,t,pw,col){let k=0,n=0;const p=DU.p;SKL.push({u:dt=>{k+=dt;p.vx*=.5;p.vy*=.5;if(k>=n*.14){n++;const[ax,ay]=duAim(),a=Math.atan2(ay,ax);DU.fx.push({k:"beam",x:p.x+ax*.8,y:p.y+ay*.8,a,len:14,w:.9+Math.sin(n)*.15,l:0,L:.16,c:col});skHitB(9.5*pw,t,n==7);DU.shake=Math.max(DU.shake,.12)}return n>=7}})},
 storm(s,t,pw,col){const b=DU.b;skMagic(b.x,b.y,3.2,col,1.9);let n=0,k=0;SKL.push({u:dt=>{k+=dt;if(k>=n*.2){n++;skClouds(b.x,b.y,2.2,4,"#ffffff");for(let i=0;i<14;i++)d3Emit&&sk3()&&d3Emit(b.x+(Math.random()-.5)*5,b.y+(Math.random()-.5)*5,3+Math.random()*2,i%2?"#ffffff":col,{sp:.3,up:-3,g:2,k:1,s:.14,L:1});if(skNear(b.x,b.y,2.6)){skHitB(7.5*pw,t,n==9);DU.b.stag=Math.max(DU.b.stag||0,.08)}}return n>=9}})},
 erupt(s,t,pw,col){const p=DU.p,b=DU.b,dx=b.x-p.x,dy=b.y-p.y,L=Math.hypot(dx,dy)||1,N=6;for(let i=1;i<=N;i++)setTimeout(()=>{if(!DU||DU.res)return;const x=p.x+dx/L*Math.min(L+1,i*L/N*1.15),y=p.y+dy/L*Math.min(L+1,i*L/N*1.15);skMagic(x,y,1.1,col,.5);setTimeout(()=>{if(!DU||DU.res)return;if(sk3()){d3Pillar(x,y,.55,col,.45);fx2Spikes(x,y,col,4,.6,1.3,1)}DU.fx.push({k:"ring",x,y,r0:.2,r1:1.4,l:0,L:.25,c:col});if(skNear(x,y,1.3))skHitB(8.5*pw,t,i==N)},160)},i*90)},
 meteor(s,t,pw,col){const b=DU.b;skMagic(b.x,b.y,3,col,1.6);for(let i=0;i<5;i++)setTimeout(()=>{if(!DU||DU.res)return;const x=b.x+(Math.random()-.5)*2.6,y=b.y+(Math.random()-.5)*2.6;let o=sk3()?skOrbMesh(col,.35):null,h=12;
  SKL.push({u:dt=>{h-=dt*34;if(o){o.position.set(x+h*.25,h,-y);d3Emit(x+h*.25,y,h,Math.random()<.5?col:"#fff",{sp:.3,up:3,g:0,k:2,s:.3,L:.3})}if(h>0)return 0;if(o)skFree(o);DU.fx.push({k:"burst",x,y,r:1.8,l:0,L:.4,c:col,t});if(t==4&&sk3())d3Bolt(x,y,"#fff27a",11);if(skNear(x,y,1.6))skHitB(12*pw,t,i==4);return 1}})},i*170)},
 vortex(s,t,pw,col){const b=DU.b;skMagic(b.x,b.y,3.4,col,2.2);if(sk3())fx2Vortex(b.x,b.y,col,"#ffffff",2.4,4,2);const sh=[];if(sk3())for(let i=0;i<7;i++)sh.push(skShardMesh(col));let k=0,n=0;
  SKL.push({u:dt=>{k+=dt;sh.forEach((m,i)=>{const a=k*3+i/sh.length*6.283,r=2.2-k*.6;m.position.set(DU.b.x+Math.cos(a)*r,1+Math.sin(k*4+i)*.4,-(DU.b.y+Math.sin(a)*r));m.rotation.y+=dt*5});if(k>=n*.2){n++;if(skNear(b.x,b.y,3))skHitB(6*pw,t,0)}
   if(k>=2){sh.forEach(skFree);DU.fx.push({k:"burst",x:DU.b.x,y:DU.b.y,r:3,l:0,L:.5,c:col,t});skHitB(14*pw,t,1);return 1}}})},
 petal(s,t,pw,col){const p=DU.p;for(let i=0;i<10;i++)setTimeout(()=>{if(!DU||DU.res)return;const a=Math.random()*6.283,o={x:p.x+Math.cos(a)*.6,y:p.y+Math.sin(a)*.6,vx:Math.cos(a)*9,vy:Math.sin(a)*9,l:0};const m=sk3()?skAddM(new THREE.PlaneGeometry(.45,.18),i%2?col:"#d8ff8a",1):null;
  SKL.push({u:dt=>{o.l+=dt;const dx=DU.b.x-o.x,dy=DU.b.y-o.y,L=Math.hypot(dx,dy)||1;o.vx+=(dx/L*18-o.vx)*Math.min(1,dt*4);o.vy+=(dy/L*18-o.vy)*Math.min(1,dt*4);o.x+=o.vx*dt;o.y+=o.vy*dt;if(m){m.position.set(o.x,1.1+Math.sin(o.l*10)*.2,-o.y);m.rotation.set(o.l*9,o.l*7,o.l*5)}
   if(skNear(o.x,o.y,.4)||o.l>2){if(m)skFree(m);if(o.l<=2){skHitB(6.2*pw,t,0);DU.fx.push({k:"ring",x:o.x,y:o.y,r0:.1,r1:.7,l:0,L:.18,c:col})}return 1}}})},i*55)},
 rush(s,t,pw,col){const p=DU.p,b=DU.b,dx=b.x-p.x,dy=b.y-p.y,L=Math.hypot(dx,dy)||1;p.inv=Math.max(p.inv,.45);if(sk3())skSpeed(p.x,p.y,col);let k=0;const sx=p.x,sy=p.y,tx=b.x-dx/L*1.4,ty2=b.y-dy/L*1.4;
  SKL.push({u:dt=>{k+=dt;const e=Math.min(1,k/.16);p.x=sx+(tx-sx)*e;p.y=sy+(ty2-sy)*e;if(Math.random()<.9)d3Emit&&sk3()&&d3Emit(p.x,p.y,.8,Math.random()<.5?col:"#fff",{sp:.5,up:.5,g:0,k:1,s:.25,L:.3});if(e<1)return 0;skHitB(52*pw,t,1);DU.b.stag=Math.max(DU.b.stag||0,.5);DU.fx.push({k:"burst",x:b.x,y:b.y,r:2.2,l:0,L:.4,c:col,t});if(sk3()){skSpeed(b.x,b.y,col);fx2Shock(b.x,b.y,1.6,col)}DU.hs=Math.max(DU.hs,.12);return 1}})},
 bubble(s,t,pw,col){const p=DU.p;for(let i=0;i<3;i++)setTimeout(()=>{if(!DU||DU.res)return;const[ax,ay]=duAim(),a=Math.atan2(ay,ax)+(i-1)*.35,o={x:p.x,y:p.y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,l:0};const m=sk3()?skOrbMesh(col,.35):null;
  SKL.push({u:dt=>{o.l+=dt;const dx=DU.b.x-o.x,dy=DU.b.y-o.y,L=Math.hypot(dx,dy)||1;o.vx+=(dx/L*8-o.vx)*dt*2;o.vy+=(dy/L*8-o.vy)*dt*2;o.x+=o.vx*dt;o.y+=o.vy*dt;if(m){m.position.set(o.x,1+Math.sin(o.l*6)*.3,-o.y);m.scale.setScalar(1+Math.sin(o.l*9)*.1)}
   if(skNear(o.x,o.y,.6)||o.l>2.2){if(m)skFree(m);DU.fx.push({k:"burst",x:o.x,y:o.y,r:1.6,l:0,L:.4,c:col,t});let n=0;SKL.push({u:()=>{n++;if(n%12==0&&skNear(o.x,o.y,1.8))skHitB(4.5*pw,t,0);if(n%4==0&&sk3())d3Emit(o.x+(Math.random()-.5)*2,o.y+(Math.random()-.5)*2,.3,col,{sp:.2,up:1.5,g:-.5,k:2,s:.35,L:.6});return n>48}});skHitB(8*pw,t,0);return 1}}})},i*120)},
 shards(s,t,pw,col){const p=DU.p,M=[];if(sk3())for(let i=0;i<6;i++)M.push(skShardMesh(col));let k=0;SKL.push({u:dt=>{k+=dt;M.forEach((m,i)=>{const a=k*5+i/6*6.283;m.position.set(p.x+Math.cos(a)*1.3,1.5+Math.sin(k*6+i)*.2,-(p.y+Math.sin(a)*1.3));m.rotation.y+=dt*6});if(k<.5)return 0;
   for(let i=0;i<6;i++){const m=M[i],a=k*5+i/6*6.283,o={x:p.x+Math.cos(a)*1.3,y:p.y+Math.sin(a)*1.3,l:-i*.06};SKL.push({u:dt=>{o.l+=dt;if(o.l<0){if(m)m.position.set(o.x,1.5,-o.y);return 0}const dx=DU.b.x-o.x,dy=DU.b.y-o.y,L=Math.hypot(dx,dy)||1;o.x+=dx/L*22*dt;o.y+=dy/L*22*dt;if(m){m.position.set(o.x,1.3,-o.y);m.lookAt(DU.b.x,1.3,-DU.b.y);m.rotateX(Math.PI/2);d3Emit(o.x,o.y,1.3,col,{sp:.3,up:0,g:0,k:1,s:.15,L:.25})}
    if(L<.9||o.l>1){if(m)skFree(m);skHitB(9.5*pw,t,i==5);DU.fx.push({k:"ring",x:o.x,y:o.y,r0:.1,r1:.9,l:0,L:.2,c:col});return 1}}})}return 1}})}};
// 取代原本的技能：冷卻時間不變（HUD 的冷卻圈依 5／9 秒計算）
duSkill=function(i){const p=DU.p,k="s"+i;if(p[k]>0||p.dash>0)return;const s=DU.sk[i-1],t=s[1],col=TC[t],cd=(i==1?5:9)*(duHas("cd")?.75:1);p[k]=cd;p.atkT=.35;duSplash(s[0],col);const pw=Math.max(.7,Math.min(1.6,(s[2]||80)/100))*(i==2?1.15:1);
 const A=skArch(s[0],t);try{(SKA[A]||SKA.orb)(s,t,pw,col)}catch(e){console.error(e);SKA.orb(s,t,pw,col)}try{navigator.vibrate&&navigator.vibrate(18)}catch(e){}};
// 每幀推進技能邏輯
{const _s=duStep;duStep=function(dt){const r=_s.apply(this,arguments);try{for(let i=SKL.length-1;i>=0;i--){let d=1;try{d=SKL[i].u(dt)}catch(e){d=1}if(d)SKL.splice(i,1)}if(!DU||DU.res)SKL.length=0}catch(e){}return r}}
// 新的一場對決：清掉殘留
{const _d=duelStart;duelStart=function(){SKL.length=0;return _d.apply(this,arguments)}}
// 終極技：依屬性的大型演出（魔法陣＋招牌特效＋速度線）
{const _u=duUlt;duUlt=function(){const ok=DU&&DU.p.ult>=100;const r=_u.apply(this,arguments);try{if(ok&&sk3()){const b=DU.b,t=DU.sk[0][1],col=TC[t];skMagic(b.x,b.y,4.5,col,2.2);skSpeed(DU.p.x,DU.p.y,col);setTimeout(()=>{try{fx2Sig(t,b.x,b.y,3,col)}catch(e){}},300);setTimeout(()=>{try{skSpeed(b.x,b.y,col);fx2Sig(t,b.x,b.y,3.5,col)}catch(e){}},900)}}catch(e){}return r}}
// 格擋成功：白色速度線＋閃光（像影片的 PARRY!）
{const _h=duTgHit;duTgHit=function(g){const p=DU&&DU.p,par=p&&p.par>0;const r=_h.apply(this,arguments);try{if(par&&!g.mine&&sk3()){skSpeed(p.x,p.y,"#ffffff");skClouds(p.x,p.y,1,5,"#ffffff");d3Glow(p.x,p.y,1.2,4,"#ffffff",.2)}}catch(e){}return r}}
// 技能按鈕：招式原型小字＋READY
const SK_NM={crescent:"迴旋月刃",xslash:"瞬影十字",orb:"蓄力光球",beam:"持續光束",storm:"雪暴雲團",erupt:"地脈噴發",meteor:"天降流星",vortex:"引力漩渦",petal:"追蹤花刃",rush:"突進重擊",bubble:"毒泡侵蝕",shards:"浮游晶刃"};
setInterval(()=>{try{if(!DU||!DU.root)return;for(const i of[1,2]){const b=DU.root.querySelector(".b"+i);if(!b)continue;const s=DU.sk[i-1],a=SK_NM[skArch(s[0],s[1])];let e=b.querySelector(".skA");if(!e){e=document.createElement("span");e.className="skA";b.appendChild(e)}const rd=!(DU.p["s"+i]>0);e.textContent=rd?"READY":a;e.classList.toggle("rd",rd)}}catch(e){}},250);
(function(){const st=document.createElement("style");st.textContent=`#duRoot .skA{position:absolute;left:50%;bottom:-15px;transform:translateX(-50%);font:700 8.5px/1 "Cinzel",serif;letter-spacing:1px;color:#c8bfa8;white-space:nowrap;text-shadow:0 1px 2px #000;pointer-events:none}#duRoot .skA.rd{color:#ffe27a}`;document.head.appendChild(st)})();
// ===== 操作舒適度：換頁淡入（只在頁面切換時，不影響戰鬥內重繪）、觸控回饋、按鈕最小觸控面積 =====
{let lastS=null;const _d=draw;draw=function(){const r=_d.apply(this,arguments);try{if(S!==lastS){const a=document.getElementById("app");if(a&&S!="world"&&lastS!=null){a.classList.remove("pgIn");void a.offsetWidth;a.classList.add("pgIn")}lastS=S}}catch(e){}return r}}
document.addEventListener("pointerdown",e=>{try{const b=e.target.closest&&e.target.closest("button");if(b&&e.pointerType=="touch"&&navigator.vibrate)navigator.vibrate(6)}catch(_){}},{passive:true});
(function(){const st=document.createElement("style");st.textContent=`#app.pgIn{animation:pgIn .26s cubic-bezier(.2,.8,.3,1)}@keyframes pgIn{from{opacity:0;transform:translateY(8px) scale(.99)}to{opacity:1;transform:none}}
html{-webkit-tap-highlight-color:transparent}*{scrollbar-width:thin}
.card{border-radius:12px}`;document.head.appendChild(st)})();
