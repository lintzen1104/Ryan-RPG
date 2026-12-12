// ===== v185 主角動作（紙偶骨架）＋只保留使用者提供的 8 位角色＋原神鏡頭＋畫質 =====
// 立繪只有正／側／背三張圖，所以用「紙偶」做動作：同一張貼圖切成上半身＋兩條腿（髖線 HIPY），各自在 shader 裡變形：
//   走／跑：側面兩腿繞髖關節交叉擺動（遠側腿較暗），正／背面左右腿交替抬起；上半身前後微擺、上下彈跳。
//   攀爬：背面、雙腿交替大幅上抬、身體上下攀升；滑翔：背面、雙腿緩慢擺盪；騎乘：坐姿（側面雙腿前伸、正背面雙腿收短外張）；待機：呼吸、輕微重心移動。
// 原本的 Q 版／造型系統角色不再能選：玩家永遠是 HERO 其中一位；☰ 造型 → 角色頁。
// 鏡頭：原神式近距低角度（dist 4.6、pit .17）；畫質：手機像素比 1.75、ACES 色調映射、雪地降亮。
const HIPY=.47,HA={ph:0,lt:0,fx:0};
function hpMat(part){return new THREE.ShaderMaterial({transparent:false,side:THREE.DoubleSide,uniforms:{map:{value:null},uPart:{value:part},uPh:{value:0},uAmp:{value:0},uView:{value:0},uMode:{value:0},uTint:{value:new THREE.Color(1,1,1)},uHip:{value:HIPY}},
 vertexShader:`uniform float uPart,uPh,uAmp,uView,uMode,uHip;varying vec2 vU;void main(){vec3 p=position;vU=uv;float hip=uHip;
  if(uPart>.5){float sg=uPart<1.5?1.:-1.;float s=sin(uPh)*sg;
   if(uView<.5){float a=s*uAmp*.5;if(uMode>.5&&uMode<1.5)a=-1.15+sg*.08;if(uMode>2.5)a=s*.18;vec2 q=p.xy-vec2(0.,hip);float c=cos(a),n=sin(a);p.xy=vec2(q.x*c-q.y*n,q.x*n+q.y*c)+vec2(0.,hip);}
   else{float k=1.-clamp(p.y/hip,0.,1.);float lift=max(0.,s)*uAmp*.085*k;if(uMode>1.5&&uMode<2.5)lift=max(0.,s)*.16*k;p.y+=lift;p.x-=sg*lift*.12;
    if(uMode>.5&&uMode<1.5){p.y=hip-(hip-p.y)*.45;p.x+=sg*.07*k;}if(uMode>2.5)p.x+=sin(uPh*.7+sg)*.02*k;}}
  else{float t=clamp((p.y-hip)/(1.-hip),0.,1.);p.x+=sin(uPh)*uAmp*.018*t;if(uMode>1.5&&uMode<2.5)p.y+=abs(sin(uPh))*.025*t;}
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D map;uniform float uPart,uView,uHip;uniform vec3 uTint;varying vec2 vU;void main(){
  if(uPart<.5){if(vU.y<uHip-.012)discard;}else{if(vU.y>uHip+.03)discard;if(uView>.5){if(uPart<1.5&&vU.x>.52)discard;if(uPart>1.5&&vU.x<.48)discard;}}
  vec4 c=texture2D(map,vU);if(c.a<.38)discard;vec3 col=c.rgb*uTint;if(uPart>1.5&&uView<.5)col*=.78;gl_FragColor=vec4(col,1.);}`})}
function hpBuild(){if(W3O.pup)return W3O.pup;const g=new THREE.Group(),geo=new THREE.PlaneGeometry(1,1,12,40).translate(0,.5,0),P=[2,1,0].map(k=>{const m=new THREE.Mesh(geo,hpMat(k));m.renderOrder=4+(k==0?2:k==1?1:0);m.frustumCulled=false;g.add(m);return m});W3.sc.add(g);W3O.pup={g,P,T:{}};return W3O.pup}
function hpTex(im){const P=W3O.pup,k=im.src||im;let t=P.T[k];if(!t){t=P.T[k]=new THREE.Texture(im);t.anisotropy=8;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true}return t}
// 每幀：沿用 w3ObjStep 算好的主角立牌（位置、朝向、縮放、貼圖），立牌本身只用來投影子
{const _s=w3ObjStep;w3ObjStep=function(tm){const r=_s.apply(this,arguments);try{const me=W3O.hero,P=hpBuild();P.g.visible=false;if(!me||!me.visible||W3O.q)return r;me.material.colorWrite=false;me.material.depthWrite=false;
 const t=tm/1000,dt=Math.min(.05,t-(HA.lt||t));HA.lt=t;const mv=OW.moving,run=typeof CAM!="undefined"&&CAM.run,rd=G.ow.m||0,tt=owT(Math.floor(OW.px),Math.floor(OW.py)),climb=tt==7&&!rd&&!(window.EX&&EX.gl),glide=window.EX&&EX.gl;
 let mode=rd?1:glide?3:climb?2:0,amp=0,rate=0;if(rd){amp=0;rate=0}else if(glide){amp=.4;rate=3}else if(climb){amp=mv?1:0;rate=mv?6:0}else if(mv){amp=run?1.1:.75;rate=run?12.5:9}else{amp=.12;rate=1.6}
 HA.ph+=dt*rate;HA.amp=(HA.amp||0)+(amp-(HA.amp||0))*Math.min(1,dt*10);
 const im=me.material.map&&me.material.map.image;if(!im)return r;const tex=hpTex(im),view=HV.v=="s"?0:1,n=W3.U.uNight.value,ti=1-n*.45;
 P.g.position.copy(me.position);P.g.quaternion.copy(me.quaternion);P.g.scale.copy(me.scale);
 if(climb&&mv)P.g.position.y+=Math.abs(Math.sin(HA.ph))*.06;if(!mv&&!rd&&!climb&&!glide)P.g.rotation.z+=Math.sin(t*.9)*.012;
 for(const m of P.P){const u=m.material.uniforms;u.map.value=tex;u.uPh.value=HA.ph;u.uAmp.value=HA.amp;u.uView.value=view;u.uMode.value=mode;u.uTint.value.setRGB(ti,ti,ti*(1+n*.2))}
 P.g.visible=true;
 // 小巧思：腳步塵土／淺水水花
 HA.fx+=dt;if(mv&&!rd&&!glide&&HA.fx>(run?.2:.32)){HA.fx=0;const E=typeof exE=="function"?exE():null;if(E){if(tt==4)vxS(E,{p:"shock",c:"#cfeaff",g:[OW.px,OW.py,0],sz:.9,L:.45,gnd:1,a:.7}),vxS(E,{p:"splash",c:"#bfe4ff",g:[OW.px,OW.py,0],sz:.6,L:.35,b:1,a:.7});else if(tt!=17)vxS(E,{p:"smoke",c:"#d8ccb4",n:1,g:[OW.px-(O3.fx||0)*.3,OW.py-(O3.fy||0)*.3,.1],sz:.45,L:.5,a:.35,gr:[.4,1.2]});else vxS(E,{p:"smoke",c:"#ffffff",n:1,g:[OW.px,OW.py,.1],sz:.5,L:.6,a:.5,gr:[.4,1.3]})}}}catch(e){console.error("hp",e)}return r}}
// ---- 只保留 8 位角色：沒有角色時一律補一位、選 Q 版的按鈕拿掉、hr 無效時自動選已擁有的第一位 ----
setInterval(()=>{try{if(!G.ow)return;const o=G.ow;if(o.hrs&&o.hrs.length&&!(o.hr>=0&&o.hrs.includes(o.hr)))o.hr=o.hrs[0];const b=document.querySelector('#heroOv [data-a=off]');if(b)b.remove()}catch(e){}},300);
if(typeof go=="function"){const _g=go;go=function(s){if(s=="owcos"){try{heroUi()}catch(e){}return}return _g.apply(this,arguments)}}
// ---- 原神鏡頭（每個存檔套用一次）＋縮放下限 ----
setInterval(()=>{try{if(S=="world"&&G.ow&&G.ow.hrs&&G.ow.hrs.length&&!G.ow.cam185){G.ow.cam=G.ow.cam||{};G.ow.cam185=1;O3.pit=.17;O3.dist=4.6}}catch(e){}},800);
{const _h=heroCam;heroCam=function(first){if(first){O3.pit=.17;O3.dist=4.6}}}
// ---- 畫質：像素比、色調映射、雪地降亮 ----
W3Q.dpr=W3LO?1.75:2;
{const _w=w3Frame;w3Frame=function(tm){try{const R=W3.R;if(R&&!R._hq){R._hq=1;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15}}catch(e){}return _w.apply(this,arguments)}}
// 雪地／高亮地表降亮：亮度超過 190 的地表顏色壓回來並偏冷灰
{const _c=w3TileCol;w3TileCol=function(x,y){const c=_c.apply(this,arguments),L=(c[0]+c[1]+c[2])/3;if(L>185){const k=(185+(L-185)*.35)/L;return [c[0]*k*.97,c[1]*k*.99,c[2]*k*1.03]}return c}}
// NPC 也改用使用者的 8 位角色（不再出現舊造型系統人物）；避開玩家目前的角色
npcArt=function(e){const L=HERO.map((h,i)=>i).filter(i=>i!==G.ow.hr);if(!L.length)return null;const h=Math.abs((e.id|0)*2654435761>>>0),i=L[h%L.length],v=HERO[i][3]&&(h>>3)%3==0?"wf":"f";try{const im=heroImg(i,v);return im&&im.complete&&im.naturalWidth?im:null}catch(x){return null}};
