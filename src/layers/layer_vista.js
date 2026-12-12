// ===== v181 觀景點＋大世界造景細節 =====
// 觀景點 VP：從地圖自動挑 14 個高處（高度 >2.6、彼此距離 ≥70 格），3D 有石座＋浮空晶石＋遠處可見的光柱（還沒去過才有光柱）。
// 走到 2.5 格內 → 鏡頭環繞全景 6 秒（電影黑邊＋地名大字），首次 +0.1 祈願碎片，存 G.ow.vp[i]=1。
// 造景（只在真 3D）：環境粒子（白天花粉／落葉、夜晚螢火蟲）、遠空鳥群；地面裝飾（樹樁、倒木、蘑菇、廢墟石柱）在 layer_world3d 的立牌裡追加。
const VP_N=["雲頂瞭望台","落霞崖","風語之丘","星辰祭壇","鷹巢峰","銀月高地","晨曦之角","翠嶺望樓","寂靜尖塔","霧海石台","天光斷崖","古王瞭望","極光頂","千風臺"];
let VP=null;
function vpList(){if(VP)return VP;VP=[];if(!O3.hv)return VP;const N=OWN,C=[];for(let y=8;y<N-8;y+=5)for(let x=8;x<N-8;x+=5){const t=OW.T[y*N+x];if(t==3||t==4||t==2)continue;const h=o3H(x+.5,y+.5);if(h>2.6)C.push([x+.5,y+.5,h])}
 C.sort((a,b)=>b[2]-a[2]);for(const c of C){if(VP.length>=VP_N.length)break;if(VP.every(v=>Math.hypot(v.x-c[0],v.y-c[1])>=70))VP.push({x:c[0],y:c[1],h:c[2],i:VP.length,n:VP_N[VP.length]})}return VP}
function vpSeen(i){try{return!!(G.ow.vp&&G.ow.vp[i])}catch(e){return false}}
const VS={cin:null};
// ---- 觸發＋環繞鏡頭 ----
{const _p=o3Pre;o3Pre=function(dt){const r=_p.apply(this,arguments);try{if(S!="world")return r;const s=dt/1000,L=vpList();
 if(VS.cin){const C=VS.cin;C.t+=s;OW.j=null;O3.yaw+=s*1.05;const k=Math.min(1,s*1.6);O3.pit+=(.2-O3.pit)*k;O3.dist+=(16-O3.dist)*k;if(C.t>6){O3.pit=C.p0;O3.dist=C.d0;VS.cin=null;vpBar(0)}return r}
 for(const v of L){if(vpSeen(v.i))continue;if(Math.hypot(OW.px-v.x,OW.py-v.y)<2.5){G.ow.vp=G.ow.vp||{};G.ow.vp[v.i]=1;G.ow.wf=Math.round(((G.ow.wf||0)+.1)*10)/10;try{save()}catch(e){}
  VS.cin={t:0,p0:O3.pit,d0:O3.dist,v};vpBar(1,v);try{if(window.W3)W3.vpK=""}catch(e){}break}}}catch(e){}return r}}
(function(){const st=document.createElement("style");st.textContent=`#vpBar{position:fixed;inset:0;z-index:260;pointer-events:none;display:none}#vpBar.on{display:block}
#vpBar:before,#vpBar:after{content:"";position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .8s}#vpBar:before{top:0;transform:translateY(-100%)}#vpBar:after{bottom:0;transform:translateY(100%)}#vpBar.in:before,#vpBar.in:after{transform:none}
#vpBar .t{position:absolute;left:0;right:0;top:24%;text-align:center;font:700 30px/1.2 "Noto Serif TC",serif;letter-spacing:.35em;color:#fff6dc;text-shadow:0 0 18px rgba(255,210,120,.8),0 2px 6px #000;opacity:0;transition:opacity 1.2s .5s}
#vpBar .s{display:block;font-size:13px;letter-spacing:.2em;margin-top:8px;color:#ffe2a0}#vpBar.in .t{opacity:1}`;document.head.appendChild(st)})();
function vpBar(on,v){let b=document.getElementById("vpBar");if(!b){b=document.createElement("div");b.id="vpBar";b.innerHTML='<div class=t></div>';document.body.appendChild(b)}
 if(on){b.querySelector(".t").innerHTML=`✦ ${v.n} ✦<span class=s>發現觀景點・祈願碎片 +0.1（${Object.keys(G.ow.vp||{}).length}/${vpList().length}）</span>`;b.classList.add("on");requestAnimationFrame(()=>b.classList.add("in"))}else{b.classList.remove("in");setTimeout(()=>b.classList.remove("on"),900)}}
// ---- 2D（沒有真 3D 時）：遠處光柱 ----
{const _f=o3Fx;o3Fx=function(c,dt,t,night){const r=_f.apply(this,arguments);try{if(window.W3&&W3.on)return r;const o={},o2={};for(const v of vpList()){if(vpSeen(v.i))continue;const d=Math.hypot(v.x-OW.px,v.y-OW.py);if(d>O3R*.95)continue;o3P(v.x,o3G(v.x,v.y),v.y,o);o3P(v.x,o3G(v.x,v.y)+16,v.y,o2);if(o.z<=0||o2.z<=0)continue;const w=Math.max(3,.45*o.k),g=c.createLinearGradient(0,o2.y,0,o.y);g.addColorStop(0,"rgba(140,220,255,0)");g.addColorStop(1,"rgba(170,235,255,.75)");c.fillStyle=g;c.fillRect(o.x-w/2,o2.y,w,o.y-o2.y)}}catch(e){}return r}}
// ---- 真 3D：觀景點模型、環境粒子、鳥群 ----
function vpBuild3(){const W=W3;if(W.vpG)return;const g=new THREE.Group();W.sc.add(g);W.vpG=g;W.vpM=[];
 const stone=new THREE.MeshLambertMaterial({color:0x9a9488}),gold=new THREE.MeshLambertMaterial({color:0xd8b060,emissive:0x3a2a08}),cry=new THREE.MeshBasicMaterial({color:0x9ae8ff}),
  beam=new THREE.MeshBasicMaterial({color:0x9ae0ff,transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
 for(const v of vpList()){const m=new THREE.Group(),gy=o3G(v.x,v.y);m.position.set(v.x,gy,v.y);
  const b1=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.35,.35,8),stone);b1.position.y=.17;b1.castShadow=b1.receiveShadow=true;m.add(b1);
  const b2=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,.3,8),stone);b2.position.y=.5;b2.castShadow=true;m.add(b2);
  for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.BoxGeometry(.18,1.6,.18),gold);const a=k/4*6.283+.4;p.position.set(Math.cos(a)*.95,1,Math.sin(a)*.95);p.castShadow=true;m.add(p)}
  const c=new THREE.Mesh(new THREE.OctahedronGeometry(.32),cry);c.position.y=1.9;m.add(c);m.userData.c=c;
  const bm=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,60,10,1,true),beam);bm.position.y=31;m.add(bm);m.userData.b=bm;
  g.add(m);W.vpM.push([v,m])}
 // 環境粒子
 const N=W3LO?220:420,P=new Float32Array(N*3),S=new Float32Array(N);for(let i=0;i<N;i++){P[i*3]=(Math.random()-.5)*60;P[i*3+1]=Math.random()*8;P[i*3+2]=(Math.random()-.5)*60;S[i]=Math.random()*6.28}
 const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(P,3));pg.setAttribute("aS",new THREE.BufferAttribute(S,1));
 const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:W.U.uT,uC:{value:new THREE.Vector3()},uN:W.U.uNight},
  vertexShader:`attribute float aS;uniform float uT,uN;uniform vec3 uC;varying float vA;void main(){vec3 p=position;p.x+=sin(uT*.3+aS)*2.+uT*.6;p.z+=cos(uT*.25+aS*1.3)*2.;p.y+=sin(uT*.7+aS*2.)*.5-mod(uT*.25+aS,8.)*(1.-uN);
   p.xz=mod(p.xz-uC.xz+30.,60.)-30.+uC.xz;p.y=mod(p.y,8.)+uC.y-1.5;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;gl_PointSize=mix(5.,9.,uN)*(1.+.5*sin(uT*3.+aS*5.))*clamp(30./d,.3,3.);vA=clamp(1.-d/45.,0.,1.)*(mix(.55,1.,uN))*(.5+.5*sin(uT*2.+aS*7.));}`,
  fragmentShader:`uniform float uN;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float a=smoothstep(.5,0.,d);vec3 c=mix(vec3(1.,.92,.7),vec3(.75,1.,.45),uN);gl_FragColor=vec4(c,a*vA);}`});
 const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=5;W.sc.add(pts);W.amb=pts;W.ambU=pm.uniforms.uC;
 // 鳥群（白天）：遠空的 V 字剪影
 const cv=document.createElement("canvas");cv.width=64;cv.height=32;const x=cv.getContext("2d");x.strokeStyle="#2a3040";x.lineWidth=3;x.lineCap="round";x.beginPath();x.moveTo(4,12);x.quadraticCurveTo(18,2,32,16);x.quadraticCurveTo(46,2,60,12);x.stroke();
 const bt=new THREE.CanvasTexture(cv);W.birds=[];for(let i=0;i<9;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:bt,transparent:true,depthWrite:false,fog:false}));s.scale.set(1.6,.8,1);W.sc.add(s);W.birds.push([s,i])}}
{const _w=w3Frame;w3Frame=function(tm){try{if(W3.ok&&W3.on&&S=="world"){vpBuild3();const t=tm/1000;
  const key=JSON.stringify(G.ow.vp||{});for(const[v,m]of W3.vpM){const seen=vpSeen(v.i),d=Math.hypot(v.x-OW.px,v.y-OW.py);m.visible=d<W3Q.dr*1.6;m.userData.b.visible=!seen;m.userData.b.material.opacity=.22+.1*Math.sin(t*2+v.i);m.userData.c.position.y=1.9+Math.sin(t*1.6+v.i)*.15;m.userData.c.rotation.y=t*1.2}
  W3.ambU.value.set(OW.px,o3G(OW.px,OW.py),OW.py);
  const night=W3.U.uNight.value;W3.birds.forEach(([s,i])=>{s.visible=night<.5;const a=t*.12+i*.28,r=24+(i%3)*3;s.position.set(OW.px+Math.cos(a)*r+(i%3)*2,o3G(OW.px,OW.py)+14+Math.sin(t+i)*1.2+(i%4),OW.py+Math.sin(a)*r);s.material.map.offset.y=0;s.scale.y=.8*(.6+.4*Math.abs(Math.sin(t*6+i)))})}}catch(e){}return _w.apply(this,arguments)}}
