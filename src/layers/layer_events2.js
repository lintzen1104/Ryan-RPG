// ===== v217 動態世界事件 第二批（規範 13.3：隱藏寶藏、天氣異常、區域事件）=====
// 接在 layer_events.js（WEV／EV_T／EV_INIT／EV_SUB／EV_ACT）後面。
// ・🧭 隱藏寶藏：地圖與光柱只標「大致範圍」（寶箱在範圍中心 4–8 格內），靠近後 HUD 以冷／溫／熱提示，
//   很近時地面冒出金色光點；站在正上方按 ✋ 挖掘 → 3D 寶箱從土裡升起、開蓋、光爆＋金幣粒子 → 獎勵。
// ・⛈️ 雷暴異常：中心 26 格內強制轉成雷雨（離開後恢復原本天氣），電屬性寶可夢大量出沒；
//   靠近中心（9 格）出現「雷暴核心」寶可夢（高等級＋強化）。擊倒或捕捉後異常散去，給大獎。天空有旋轉的暗雲漩渦。
// ・🌌 極光（只在夜晚）：中心上空掛著會流動的極光帷幕（自訂 shader），30 格內冰／妖精／超能力寶可夢更常出現、色違機率提高；
//   在中心的極光結晶旁靜待 10 秒 → 極光的祝福。
// 存檔沿用 G.ow.wev（d 加新 key：treasure／storm／aurora；新增 wev.au 靜待秒數）——只新增，不改舊欄位。
const EV_STORM_ID=[135,466,462,604,310,405,523,738,777,939,181,26,642];
const EV_AUR_ID=[471,700,282,478,196,615,712,872,875,577,517,36,358,584,478,124,131];
Object.assign(EV_T,{treasure:["🧭","隱藏寶藏","#ffc94a"],storm:["⛈️","雷暴異常","#7fb6ff"],aurora:["🌌","極光","#7dffd0"]});
// ---------- 生成 ----------
EV_INIT.treasure=(e,s,p)=>{for(let k=0;k<20;k++){const a=owh(s,40+k,31)*6.283,r=4+owh(s,60+k,37)*4,mx=p.x+Math.cos(a)*r,my=p.y+Math.sin(a)*r;try{if(owFree(mx,my)){e.mx=mx;e.my=my;break}}catch(_){}}if(e.mx==null){e.mx=p.x+3;e.my=p.y}};
EV_INIT.storm=(e,s)=>{e.id=EV_STORM_ID[Math.floor(owh(s,8,41)*EV_STORM_ID.length)];e.sh=owh(s,9,43)<.0625};
EV_INIT.aurora=()=>{};
// ---------- HUD 副標 ----------
EV_SUB.treasure=(e)=>{const r=Math.hypot(OW.px-e.x,OW.py-e.y),inA=Math.hypot(OW.px-e.mx,OW.py-e.my)<11;
 if(!inA)return"寶藏在光柱附近的範圍內";return r>8?"❄️ 感應很弱…再找找":r>4?"🌡️ 有點溫度了":r>1.6?"🔥 很近了！":"✋ 就在腳下！按 ✋ 挖掘"};
EV_SUB.storm=(e,d)=>d<26?(WEV.sp?"⚡ 雷暴核心就在中心！":"你在雷暴範圍內・電屬性大量出沒"):"中心 26 格內會轉成雷雨";
EV_SUB.aurora=(e,d)=>{const g=evG();if(d<4)return`✨ 在極光下靜待…${Math.min(10,Math.floor(g.au||0))}/10 秒`;return d<30?"範圍內冰／妖精／超能力更常出現・色違機率提高":"夜空出現了極光"};
const _evNm=evNameOf;evNameOf=function(e){if(e.k=="storm")return EV_T.storm[1]+"・"+N[e.id-1]+(e.sh?"✨":"");return _evNm(e)};
// ---------- ✋ ----------
EV_ACT.treasure=(e)=>Math.hypot(OW.px-e.x,OW.py-e.y)<1.6&&!WEV.dig?{isConnected:true,textContent:"⛏️ 挖出寶藏",style:{opacity:1},onclick:evDig}:null;
function evDig(){const e=WEV.e;if(!e||e.k!="treasure"||WEV.dig||evDone("treasure"))return;WEV.dig={t:0,e};try{SQ&&SQ.push("item")}catch(_){}try{if(navigator.vibrate)navigator.vibrate(30)}catch(_){}}
function evDigDone(){const g=evG();if(g.d.treasure)return;g.d.treasure=1;const L=typeof topL=="function"?topL():20,m=Math.round(6000*(1+L/30)),sd=60+Math.floor(Math.random()*60),wf=Math.random()<.3?.2:0;
 G.money+=m;if(G.ss)G.ss.sd+=sd;if(wf)G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;let bon="";try{if(Math.random()<.35){const c=addCandy(3);bon="・🍬 糖果 ×3"}}catch(_){}
 try{owXp(120)}catch(_){}try{save()}catch(_){}try{gnItem(`🧭 挖到寶藏！💰 $${m.toLocaleString()}・✨ 星之砂 ${sd}${wf?"・🌟 碎片 +0.2":""}${bon}`)}catch(_){}}
// ---------- 邏輯 ----------
let EV_WXON=0;
{const _l=evLogic;evLogic=function(){_l.apply(this,arguments);try{const e=WEV.e;
 // 雷暴：區域天氣
 const inSt=!!(e&&e.k=="storm"&&S=="world"&&!evDone("storm")&&Math.hypot(OW.px-e.x,OW.py-e.y)<26);
 if(typeof WX!="undefined"){if(inSt){WX.k=3;const P=WX_P[3];for(const n in WX.tg)WX.tg[n]=P[n]||0;EV_WXON=1}else if(EV_WXON){EV_WXON=0;WX.slot=-1}}
 if(!e||S!="world")return;const g=evG(),d=Math.hypot(OW.px-e.x,OW.py-e.y);
 if(e.k=="storm"&&!g.d.storm){
  if(WEV.bB){const b=WEV.bB,f=b.foes&&b.foes.find(f=>f.evb);const won=f&&f.hp<=0,cap=(b.log||[]).some(t=>/捕捉成功/.test(t));WEV.bB=null;WEV.sp=null;
   if(won||cap){g.d.storm=1;const L=typeof topL=="function"?topL():20,m=Math.round(30000*(1+L/40));G.money+=m;if(G.ss)G.ss.sd+=120;G.ow.wf=Math.round(((G.ow.wf||0)+.3)*10)/10;try{owXp(600)}catch(_){}try{save()}catch(_){}
    try{gnItem(`⛈️ 雷暴散去了！💰 $${m.toLocaleString()}・✨ 120・🌟 碎片 +0.3`)}catch(_){}EV_WXON=1}}
  if(!WEV.sp&&d<9&&!OW.W.some(w=>w.evb)){const L=(typeof topL=="function"?topL():20)+6,f=mk(e.id,L);try{bst(f,1)}catch(_){}f.s=e.sh?1:0;f.evb=1;f.hp=mh(f);const w={f,x:e.x,y:e.y,a:0,vx:0,vy:0,t:0,evb:1};OW.W.push(w);try{ecoInit(w).tp="agg"}catch(_){}WEV.sp=w}}
 if(e.k=="aurora"&&!g.d.aurora){const lp=WEV.lp||[OW.px,OW.py],mv=Math.hypot(OW.px-lp[0],OW.py-lp[1]);WEV.lp=[OW.px,OW.py];if(d<4&&mv<.05){g.au=(g.au||0)+.4;if(g.au>=10){g.d.aurora=1;const sd=150;if(G.ss)G.ss.sd+=sd;G.ow.wf=Math.round(((G.ow.wf||0)+.3)*10)/10;try{owXp(200)}catch(_){}try{save()}catch(_){}try{gnItem(`🌌 得到極光的祝福：✨ 星之砂 ${sd}・🌟 碎片 +0.3`)}catch(_){}}}}
 }catch(err){console.error("ev2",err)}}}
// 戰鬥開始時記住雷暴核心那場戰鬥（結束後回大世界時判定）
{const _s=start;start=function(k,f){const x=_s.apply(this,arguments);try{if(f&&f.some&&f.some(q=>q&&q.evb))WEV.bB=B}catch(_){}return x}}
// 野生：雷暴區電屬性、極光區冰／妖精／超能力＋色違
{const _w=wildFoe;wildFoe=function(i){let f=_w.apply(this,arguments);try{const e=WEV.e;if(e&&S=="world"&&!evDone(e.k)){const d=Math.hypot(OW.px-e.x,OW.py-e.y);
 if(e.k=="storm"&&d<26&&Math.random()<.55){const id=EV_STORM_ID[Math.floor(Math.random()*(EV_STORM_ID.length-1))];if(id<=ALL.length){f=mk(id,Math.max(2,f.L+1));try{bst(f,1)}catch(_){}}}
 if(e.k=="aurora"&&d<30){if(Math.random()<.5){const id=EV_AUR_ID[Math.floor(Math.random()*EV_AUR_ID.length)];if(id<=ALL.length){f=mk(id,Math.max(2,f.L+1));try{bst(f,1)}catch(_){}}}if(Math.random()<1/48)f.s=1}}}catch(_){}return f}}
// ---------- 3D ----------
function evWood(){const c=document.createElement("canvas");c.width=128;c.height=64;const x=c.getContext("2d");x.fillStyle="#7a4b26";x.fillRect(0,0,128,64);
 for(let i=0;i<40;i++){x.strokeStyle=`rgba(${40+Math.random()*30|0},${20+Math.random()*15|0},8,${.25+Math.random()*.35})`;x.lineWidth=.6+Math.random()*1.4;x.beginPath();const y=Math.random()*64;x.moveTo(0,y);for(let k=0;k<=8;k++)x.lineTo(k*16,y+Math.sin(k*.9+i)*1.6);x.stroke()}
 x.fillStyle="rgba(0,0,0,.35)";for(let k=1;k<4;k++)x.fillRect(0,k*16-1,128,2);const T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;return T}
function evChest(){const g=new THREE.Group(),wd=new THREE.MeshStandardMaterial({map:evWood(),roughness:.85}),au=new THREE.MeshStandardMaterial({color:0xd9a93a,metalness:.85,roughness:.32,emissive:0x2a1800});
 const body=new THREE.Mesh(new THREE.BoxGeometry(1,.55,.68),wd);body.position.y=.275;body.castShadow=true;g.add(body);
 for(const x of[-.38,.38]){const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.57,.7),au);b.position.set(x,.275,0);g.add(b)}
 const rim=new THREE.Mesh(new THREE.BoxGeometry(1.03,.06,.71),au);rim.position.y=.55;g.add(rim);
 const lid=new THREE.Group();lid.position.set(0,.55,-.34);g.add(lid);
 const lg=new THREE.CylinderGeometry(.34,.34,1,20,1,false,0,Math.PI);lg.rotateZ(Math.PI/2);const lm=new THREE.Mesh(lg,wd);lm.position.z=.34;lm.castShadow=true;lid.add(lm);
 for(const x of[-.38,.38]){const bg=new THREE.CylinderGeometry(.36,.36,.08,20,1,true,0,Math.PI);bg.rotateZ(Math.PI/2);const b=new THREE.Mesh(bg,au);b.position.set(x,0,.34);lid.add(b)}
 const lk=new THREE.Mesh(new THREE.BoxGeometry(.16,.2,.06),au);lk.position.set(0,.47,.36);g.add(lk);g.userData.lid=lid;
 const inner=new THREE.Mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));inner.rotation.x=-Math.PI/2;inner.position.y=.52;g.add(inner);g.userData.inner=inner;
 return g}
const EV_AUR_VS="varying vec2 vU;uniform float uT;void main(){vU=uv;vec3 p=position;p.z+=sin(p.x*.035+uT*.25)*14.+sin(p.x*.11-uT*.4)*4.;p.y+=sin(p.x*.05+uT*.3)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}";
const EV_AUR_FS="varying vec2 vU;uniform float uT;uniform float uA;void main(){float b=pow(1.-vU.y,1.6)*smoothstep(0.,.12,vU.y);float r=.55+.45*sin(vU.x*60.+uT*.9+sin(vU.x*13.-uT*.5)*3.);r*=.6+.4*sin(vU.x*170.-uT*1.7);vec3 c=mix(vec3(.15,1.,.6),vec3(.55,.3,1.),smoothstep(.35,1.,vU.y));c=mix(c,vec3(1.,.35,.6),smoothstep(.85,1.,vU.y)*.4);float e=smoothstep(0.,.08,vU.x)*smoothstep(1.,.92,vU.x);gl_FragColor=vec4(c*b*r*e*uA,1.);}";
{const _b=evBuild3;evBuild3=function(){const had=!!WEV.o;_b.apply(this,arguments);const e=WEV.e,o=WEV.o;if(had||!e||!o)return;try{
 if(e.k=="treasure"){const ch=evChest();ch.position.set(e.x,o3G(e.x,e.y)-1.1,e.y);ch.rotation.y=owh(e.s,3,47)*6.283;ch.visible=false;W3.sc.add(ch);o.all.push(ch);o.ch=ch;
  // 地面金光點
  const n=26,gp=new THREE.BufferGeometry(),pos=new Float32Array(n*3);gp.setAttribute("position",new THREE.BufferAttribute(pos,3));const pm=new THREE.PointsMaterial({map:evGlow(),color:0xffd36a,size:.32,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const pts=new THREE.Points(gp,pm);pts.frustumCulled=false;W3.sc.add(pts);o.all.push(pts);o.spk={pts,seed:[...Array(n)].map(()=>[Math.random()*6.283,Math.random()*.9,Math.random()*2+1,Math.random()])};
  const lt=new THREE.PointLight(0xffd48a,0,7);lt.position.set(e.x,o3G(e.x,e.y)+1,e.y);W3.sc.add(lt);o.all.push(lt);o.lt=lt;
  // 金幣爆發
  const cn=40,cg=new THREE.BufferGeometry(),cp=new Float32Array(cn*3);cg.setAttribute("position",new THREE.BufferAttribute(cp,3));const cm=new THREE.PointsMaterial({map:evGlow(),color:0xffe07a,size:.42,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const cpts=new THREE.Points(cg,cm);cpts.frustumCulled=false;W3.sc.add(cpts);o.all.push(cpts);o.coin={pts:cpts,v:[...Array(cn)].map(()=>{const a=Math.random()*6.283,s=1.5+Math.random()*2.5;return[Math.cos(a)*s*.5,4+Math.random()*4,Math.sin(a)*s*.5]})}}
 if(e.k=="storm"){const tg=new THREE.TorusGeometry(16,5,10,48);const vm=new THREE.MeshBasicMaterial({color:0x2a3040,transparent:true,opacity:.55,depthWrite:false,fog:false});
  const vx=new THREE.Mesh(tg,vm);vx.rotation.x=Math.PI/2;vx.position.set(e.x,o3G(e.x,e.y)+32,e.y);W3.sc.add(vx);o.all.push(vx);o.vx=vx;
  const eye=new THREE.Mesh(new THREE.CircleGeometry(11,40),new THREE.MeshBasicMaterial({color:0x8fb8ff,transparent:true,opacity:.18,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));eye.rotation.x=Math.PI/2;eye.position.copy(vx.position);W3.sc.add(eye);o.all.push(eye);o.eye=eye}
 if(e.k=="aurora"){o.aur=[];for(let i=0;i<3;i++){const m=new THREE.ShaderMaterial({vertexShader:EV_AUR_VS,fragmentShader:EV_AUR_FS,uniforms:{uT:{value:i*7},uA:{value:0}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(260,46,96,1),m);pl.position.set(e.x+(i-1)*22,o3G(e.x,e.y)+34+i*7,e.y-36+i*30);pl.rotation.y=(i-1)*.35;pl.frustumCulled=false;pl.renderOrder=-1;W3.sc.add(pl);o.all.push(pl);o.aur.push(pl)}
  const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.45,0),new THREE.MeshStandardMaterial({color:0xaaffe6,emissive:0x2affb0,emissiveIntensity:.8,metalness:.1,roughness:.15,transparent:true,opacity:.9}));cr.scale.y=1.6;cr.position.set(e.x,o3G(e.x,e.y)+1.3,e.y);W3.sc.add(cr);o.all.push(cr);o.cr=cr;
  const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:evGlow(),color:0x7dffd0,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));hl.scale.set(3,3,1);hl.position.copy(cr.position);W3.sc.add(hl);o.all.push(hl);o.hl=hl}
 }catch(err){console.error("ev2b",err)}}}
{const _st=evStep3;evStep3=function(t,dt){_st.apply(this,arguments);const e=WEV.e,o=WEV.o;if(!e||!o)return;try{const done=evDone(e.k);
 if(e.k=="treasure"&&o.ch){const r=Math.hypot(OW.px-e.x,OW.py-e.y),gy=o3G(e.x,e.y),D=WEV.dig;
  // 光點：越近越亮
  const a=done&&!D?0:Math.max(0,Math.min(1,(10-r)/8));o.spk.pts.material.opacity=a*.9;const P=o.spk.pts.geometry.attributes.position;
  o.spk.seed.forEach((s,i)=>{const u=(t*.35*s[2]+s[3])%1,ang=s[0]+t*.6;P.setXYZ(i,e.x+Math.cos(ang)*s[1],gy+.05+u*1.4,e.y+Math.sin(ang)*s[1])});P.needsUpdate=true;
  if(D){D.t+=dt;const k=D.t,rise=Math.min(1,k/1.1),ez=1-Math.pow(1-rise,3);o.ch.visible=true;o.ch.position.y=gy-1.1+ez*1.1;o.ch.rotation.z=k<1.1?Math.sin(k*40)*.04*(1-rise):0;
   const op=Math.max(0,Math.min(1,(k-1.3)/.5));o.ch.userData.lid.rotation.x=-op*1.9;o.ch.userData.inner.material.opacity=op*.9;o.lt.intensity=op*3*(1+.2*Math.sin(t*8));
   if(k>1.5){if(!D.c0){D.c0=1;evDigDone()}const C=o.coin,Pc=C.pts.geometry.attributes.position,u=k-1.5;C.pts.material.opacity=Math.max(0,1-u/1.6);C.v.forEach((v,i)=>Pc.setXYZ(i,e.x+v[0]*u,gy+.6+v[1]*u-9.8*u*u*.5,e.y+v[2]*u));Pc.needsUpdate=true}
   if(k>6){WEV.dig=null}}
  else if(done){o.ch.visible=true;o.ch.position.y=gy;o.ch.userData.lid.rotation.x=-1.9;o.lt.intensity=0;o.ch.userData.inner.material.opacity=.4}}
 if(e.k=="storm"&&o.vx){o.vx.rotation.z=t*.12;o.eye.rotation.z=-t*.2;o.vx.material.opacity=done?Math.max(0,o.vx.material.opacity-dt*.2):.55;o.eye.visible=!done}
 if(e.k=="aurora"&&o.aur){const nt=Math.min(1,Math.max(0,((OW.dk||0)-.25)/.3)),fade=done?.6:1;for(const p of o.aur){p.material.uniforms.uT.value+=dt;p.material.uniforms.uA.value=nt*.85*fade}
  o.cr.rotation.y=t*.8;o.cr.position.y=o3G(e.x,e.y)+1.3+Math.sin(t*1.4)*.15;const g=evG(),q=Math.min(1,(g.au||0)/10);o.hl.scale.setScalar(3+q*3+Math.sin(t*2)*.3);o.hl.material.opacity=.5+q*.5;o.cr.visible=o.hl.visible=!done||Math.sin(t)>-2}
 }catch(err){console.error("ev2s",err)}}}
