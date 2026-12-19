// ===== v207 劇情專屬角色（使用者設定圖）：末代王之影／末代王／被強行拼合的神／原初之神 =====
// 美術 sart/<key>_<f|s|b>.webp（src/tools/story_art/cut.py 從設定圖切出、去背）。這幾位沒有 3D 模型，
// 在 3D 場景裡用「依視角切換正／側／背的立繪看板」呈現（圓柱式面向鏡頭、側面依朝向鏡像），加光暈、粒子、浮動、受擊閃光。
// 演出步驟：spawn {k,bb:"king_sh",alt:"king",at,face,shadow} → unshadow 時若有 alt 就淡入成 alt 的樣子；despawn 會化成光散去（b11 → 十一道光）。
// 對戰：battle {art:{477:"king_sh"}, cut:{img,n,sub}} → 敵方改用設定圖（FM 形態，不載 3D 模型）＋登場字卡。
const SXART={king_sh:{h:3.4,glow:0x8a4cff,pt:0xb07cff,n:"末代王・歐瑟洛斯之影"},king:{h:1.95,glow:0xc9a6ff,pt:0xfff0c0,n:"末代王・歐瑟洛斯"},
 colo:{h:9,glow:0xff5a3a,pt:0xffa060,n:"被喚醒的巨像",img:"col/enma_c.webp",one:1},fgod:{h:3.7,glow:0xc040ff,pt:0xff3a6a,n:"被強行拼合的神"},god:{h:3.3,glow:0x7ae0ff,pt:0xfff1c8,float:.18,n:"原初之神"}};
const SXA_TX={};
function saTex(key,v){const D=SXART[key];if(D&&D.img)v="f";const k=key+"_"+v;if(SXA_TX[k])return SXA_TX[k];const t=new THREE.TextureLoader().load(D&&D.img?D.img:"sart/"+k+".webp",tx=>{tx.userData.ok=1});t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return SXA_TX[k]=t}
function saGlowTex(){if(SXA_TX._g)return SXA_TX._g;const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(.35,"rgba(255,255,255,.35)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,128,128);return SXA_TX._g=new THREE.CanvasTexture(c)}
function saLayer(key){const D=SXART[key],m=new THREE.MeshBasicMaterial({map:saTex(key,"f"),transparent:true,alphaTest:.04,depthWrite:false,side:THREE.DoubleSide,fog:true}),
 me=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(0,.5,0),m);me.renderOrder=3;return{key,me,m,D,a:1}}
function saBuild(A){const g=new THREE.Group(),L=saLayer(A.bb);g.add(L.me);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:saGlowTex(),color:L.D.glow,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false}));gl.renderOrder=2;g.add(gl);
 const N=46,pos=new Float32Array(N*3),P=[];for(let i=0;i<N;i++)P.push({a:Math.random()*6.283,r:.3+Math.random()*.9,y:Math.random(),s:.25+Math.random()*.5});
 const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(pos,3));
 const pm=new THREE.PointsMaterial({color:L.D.pt,size:.09,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,map:saGlowTex()});const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;g.add(pts);
 // 腳下陰影
 const sh=new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:saGlowTex(),color:0x000000,transparent:true,opacity:.45,depthWrite:false}));sh.position.y=.03;g.add(sh);
 g.userData.base=1;W3.sc.add(g);A.B={g,L:[L],gl,pts,P,sh,t0:performance.now()/1000};return A}
// 依「鏡頭在角色的哪一邊」選正／側／背，側面圖朝左，角色面向畫面右邊時鏡像
function saView(A,L,cam){const fx=Math.sin(A.yaw),fz=Math.cos(A.yaw),dx=cam.position.x-A.x,dz=cam.position.z-A.y,l=Math.hypot(dx,dz)||1,toC=(fx*dx+fz*dz)/l;
 let v=toC>.55?"f":toC<-.55?"b":"s";const rx=dz/l,rz=-dx/l;const sideDot=fx*rx+fz*rz;let mir=v=="s"?(sideDot<0?1:-1):1;if(L.D.one){v="f";mir=1}
 if(L.v!=v){L.v=v;L.m.map=saTex(L.key,v);L.m.needsUpdate=true}const img=L.m.map.image;const asp=img&&img.width?img.width/img.height:.6;return{asp,mir,ang:Math.atan2(dx,dz)}}
function saStep(A,dt){const B=A.B;if(!B)return;const tt=performance.now()/1000,gy=o3G(A.x,A.y),cam=W3.cam;
 if(A.face&&!A.mv){const t=sxAt(A.face);if(Math.hypot(t.x-A.x,t.y-A.y)>.2)A.yaw=sxTurn(A.yaw,Math.atan2(t.x-A.x,t.y-A.y),dt*2)}
 if(A.mv){const dx=A.mv.x-A.x,dy=A.mv.y-A.y,l=Math.hypot(dx,dy);if(l<.08)A.mv=null;else{const s=Math.min(l,(A.mv.sp||1.2)*dt);A.x+=dx/l*s;A.y+=dy/l*s;A.yaw=sxTurn(A.yaw,Math.atan2(dx,dy),dt*4)}}
 let lx=0,lz=0;if(A.atk>0){const k=Math.sin(Math.min(1,(.8-A.atk)/.8)*Math.PI),t=sxAt("pc"),dx=t.x-A.x,dz=t.y-A.y,l=Math.hypot(dx,dz)||1;lx=dx/l*k*.6;lz=dz/l*k*.6;A.atk-=dt}
 const D=SXART[A.bb],fl=(D.float||0)*(1+Math.sin(tt*1.3))*.5+(D.float?.25:0),br=1+Math.sin(tt*1.7)*.012;B.g.position.set(A.x+lx,gy,A.y+lz);
 for(const L of B.L){const V=saView(A,L,cam),h=L.D.h;L.me.scale.set(h*V.asp*V.mir,h*br,1);L.me.position.y=fl;L.me.rotation.y=V.ang;
  let c=1;if(A.sh)c=.82+Math.sin(tt*5)*.1;if(A.hf>0)c=1.8;if(A.sh&&L.D.img)L.m.color.setRGB(.42*c,.3*c,.62*c);else L.m.color.setScalar(c);L.m.opacity=L.a*(A.fade!=null?A.fade:1)}
 if(A.hf>0)A.hf-=dt;
 const top=B.L[B.L.length-1].D;B.gl.position.y=fl+top.h*.55;B.gl.scale.setScalar(top.h*1.5*(1+Math.sin(tt*2)*.06));B.gl.material.color.setHex(top.glow);B.gl.material.opacity=(A.sh?.5:.38)*(A.fade!=null?A.fade:1);
 B.sh.scale.setScalar(top.h*.32);B.sh.material.opacity=.42*(A.fade!=null?A.fade:1);
 const pa=B.pts.geometry.attributes.position.array;B.pts.material.color.setHex(top.pt);B.pts.material.opacity=.85*(A.fade!=null?A.fade:1);
 B.P.forEach((p,i)=>{p.y+=dt*p.s*(A.burst?3:1)/top.h;if(p.y>1){p.y=0;p.a=Math.random()*6.283}const r=p.r*top.h*.32*(A.burst?1+p.y*3:1);pa[i*3]=Math.cos(p.a+tt*.3)*r;pa[i*3+1]=fl+p.y*top.h*1.1;pa[i*3+2]=Math.sin(p.a+tt*.3)*r});B.pts.geometry.attributes.position.needsUpdate=true;
 // 變身：新的一層淡入、舊的淡出
 if(A.tr){A.tr.t+=dt/A.tr.d;const u=Math.min(1,A.tr.t);B.L[0].a=1-u;B.L[1].a=u;if(u>=1){B.g.remove(B.L[0].me);B.L.shift();A.tr=null;A.bb=B.L[0].key}}}
{const _s=sxSpawn;sxSpawn=function(o){if(!o.bb||!window.W3||!W3.sc)return _s.apply(this,arguments);const key=o.k||o.bb,p=sxAt(o.at);let A=SXR.act[key];
 if(A&&A.B){A.x=p.x;A.y=p.y;if(o.face)A.face=o.face;return Promise.resolve(A)}
 A=SXR.act[key]={key,bb:o.bb,alt:o.alt,x:p.x,y:p.y,yaw:o.yaw||0,face:o.face||null,sh:!!o.shadow,h:SXART[o.bb].h};saBuild(A);
 if(A.face){const t=sxAt(A.face);A.yaw=Math.atan2(t.x-A.x,t.y-A.y)}
 // 等三張圖載好（最多 2.5 秒）
 ["f","s","b"].forEach(v=>saTex(o.bb,v));if(o.alt)["f","s","b"].forEach(v=>saTex(o.alt,v));
 return new Promise(r=>{const t0=performance.now(),w=()=>{const t=saTex(o.bb,"f");if(t.userData.ok||performance.now()-t0>2500)r(A);else setTimeout(w,80)};w()})}}
{const _d=sxDespawn;sxDespawn=function(key){const A=SXR.act[key];if(!A||!A.B)return _d.apply(this,arguments);delete SXR.act[key];
 // 化成光散去
 const B=A.B,t0=performance.now();A.burst=1;if(A.b11)saBeams(A);try{if(window.VXE&&VXE.ow&&typeof vxImpact=="function")vxImpact(VXE.ow,{x:A.x,y:A.y,h:A.h*.5},A.b11?"fairy":"ghost",1.8)}catch(e){}
 const f=()=>{const u=(performance.now()-t0)/1400;A.fade=Math.max(0,1-u);try{saStep(A,1/60)}catch(e){}if(u<1)requestAnimationFrame(f);else W3.sc.remove(B.g)};f()}}
// 十一道光：從中心往四周、沿地面射出再升空
function saBeams(A){const g=new THREE.Group(),gy=o3G(A.x,A.y);g.position.set(A.x,gy+A.h*.5,A.y);W3.sc.add(g);const L=[];
 for(let i=0;i<11;i++){const m=new THREE.Mesh(new THREE.CylinderGeometry(.06,.14,1,10,1,true).translate(0,.5,0),new THREE.MeshBasicMaterial({color:[0xfff1c8,0x7ae0ff,0xc9a6ff][i%3],transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));
  const a=i/11*6.283;m.rotation.z=-Math.PI/2+.5;m.rotation.y=a;g.add(m);L.push(m)}
 const t0=performance.now();const f=()=>{const u=(performance.now()-t0)/3200;L.forEach((m,i)=>{m.scale.set(1+u*2,4+u*60,1+u*2);m.material.opacity=Math.max(0,.9-u*.9)});if(u<1)requestAnimationFrame(f);else W3.sc.remove(g)};f()}
// 每幀
{const _a=sxActStep;sxActStep=function(dt){_a.apply(this,arguments);for(const k in SXR.act){const A=SXR.act[k];if(A&&A.B)try{saStep(A,dt)}catch(e){}}}}
// unshadow：有 alt 就變身；pkatk／pkhit 也支援看板
{const _st=sxStep;sxStep=async function(st,opt){
  if(st.unshadow&&SXR.act[st.unshadow]&&SXR.act[st.unshadow].B){const A=SXR.act[st.unshadow];A.sh=false;if(A.alt&&!A.tr){const L=saLayer(A.alt);L.a=0;A.B.g.add(L.me);A.B.L.push(L);A.tr={t:0,d:SXR.skip?.01:2.2};A.h=SXART[A.alt].h;A.alt=null;try{sxLight({x:A.x,y:A.y})}catch(e){}}return}
  if(st.pkatk&&SXR.act[st.pkatk]&&SXR.act[st.pkatk].B){SXR.act[st.pkatk].atk=.8;return}
  if(st.art)return saArt(st.art,st.cap,st.ms);
  if(st.battle&&st.battle.cut&&!opt.replay)await saCut(st.battle.cut);
  return _st.apply(this,arguments)}}
// 插圖（回憶／關鍵畫面）：畫面中央淡入的畫框，泛黃回憶濾鏡可選
function saArt(img,cap,ms){return new Promise(res=>{if(SXR.skip)return res();sxCss();let o=document.getElementById("saArt");if(!o){o=document.createElement("div");o.id="saArt";o.style.cssText="position:fixed;inset:0;z-index:425;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .9s";document.body.appendChild(o)}
 const mem=/^mem:/.test(img);img=img.replace(/^mem:/,"");o.innerHTML=`<div style="position:relative;max-width:88vw;border:1px solid rgba(232,200,122,.7);box-shadow:0 0 0 6px rgba(10,10,20,.55),0 18px 60px rgba(0,0,0,.7);border-radius:6px;overflow:hidden">
  <img src="sart/${img}.webp" style="display:block;height:min(54vh,80vw);max-width:88vw;width:auto;object-fit:contain;${mem?"filter:sepia(.35) saturate(.8) brightness(.95)":""}"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.45))"></div></div>
  ${cap?`<div style="margin-top:14px;color:#f3e6c4;font:600 15px 'Noto Serif TC',serif;letter-spacing:3px;text-shadow:0 2px 6px #000">${cap}</div>`:""}`;
 requestAnimationFrame(()=>o.style.opacity=1);const done=()=>{SXR.tap=null;o.style.opacity=0;setTimeout(res,700)};SXR.tap=done;setTimeout(()=>{if(SXR.tap===done)done()},ms||3600)})}
// Boss 登場字卡
function saCut(c){return new Promise(res=>{if(SXR.skip)return res();let o=document.getElementById("saCut");if(!o){o=document.createElement("div");o.id="saCut";document.body.appendChild(o)}
 o.style.cssText="position:fixed;inset:0;z-index:440;pointer-events:none;background:rgba(6,4,14,.0);transition:background .4s;overflow:hidden";
 o.innerHTML=`<div class="b" style="position:absolute;left:-10%;right:-10%;top:30%;height:40%;background:linear-gradient(90deg,rgba(20,8,40,.95),rgba(60,20,110,.92) 50%,rgba(20,8,40,.95));transform:skewY(-6deg) translateX(-110%);transition:transform .45s cubic-bezier(.2,.8,.2,1);border-top:2px solid ${c.col||"#c9a6ff"};border-bottom:2px solid ${c.col||"#c9a6ff"}"></div>
  <img src="sart/${c.img}.webp" style="position:absolute;right:6%;top:24%;height:52%;border-radius:8px;box-shadow:0 0 40px ${c.col||"#8a4cff"};transform:translateX(140%);transition:transform .55s .15s cubic-bezier(.2,.8,.2,1)">
  <div style="position:absolute;left:7%;top:42%;color:#fff;font:700 clamp(22px,5vw,40px) 'Noto Serif TC',serif;letter-spacing:6px;text-shadow:0 0 18px ${c.col||"#8a4cff"};opacity:0;transition:opacity .5s .35s">${c.n}</div>
  <div style="position:absolute;left:7.5%;top:53%;color:${c.col||"#c9a6ff"};font:600 14px 'Noto Serif TC',serif;letter-spacing:4px;opacity:0;transition:opacity .5s .5s">${c.sub||""}</div>`;
 requestAnimationFrame(()=>{o.style.background="rgba(6,4,14,.55)";o.querySelector(".b").style.transform="skewY(-6deg)";o.querySelector("img").style.transform="none";o.querySelectorAll("div").forEach((d,i)=>{if(i)d.style.opacity=1})});
 try{navigator.vibrate&&navigator.vibrate([40,60,120])}catch(e){}
 setTimeout(()=>{o.style.transition="opacity .5s";o.style.opacity=0;setTimeout(()=>{o.remove();res()},520)},2300)})}
// 對戰：敵方換成設定圖（FM 形態，名字跟著換），不載 3D 模型
const SA_FM={};function saFm(key){if(SA_FM[key])return SA_FM[key];FM.push({id:0,k:"sa_"+key,n:SXART[key].n,img:SXART[key].img||"sart/"+key+"_f.webp"});return SA_FM[key]=FM.length}
{const _f=sxFoe;sxFoe=function(id,L,hb){const f=_f.apply(this,arguments);try{if(SXR.art&&SXR.art[id]){f.fm=saFm(SXR.art[id])}}catch(e){}return f}}
{const _b=sxBattle;sxBattle=async function(b){SXR.art=b.art||null;try{return await _b.apply(this,arguments)}finally{SXR.art=null}}}
{const _a=sv3Act;sv3Act=function(side,m){if(m&&m.fm&&FM[m.fm-1]&&/^sa_/.test(FM[m.fm-1].k||"")){const A=SV3.A[side];if(A&&A.sc)A.sc.remove(A.root);SV3.A[side]=null;return null}return _a.apply(this,arguments)}}
