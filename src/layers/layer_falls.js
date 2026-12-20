// ===== v221 瀑布（規範 4.7）=====
// 自動在高崖海岸找 8 處（崖頂高 ≥2.6、緊鄰深水、彼此 ≥55 格）：從崖頂泉口沿崖面流下的 3D 瀑布。
// ・水幕：沿實際地形剖面取樣的彎曲帶狀網格，著色器做往下流動的條紋＋噪聲、邊緣漸透明、頂部較細底部較寬、受光暗面。
// ・底部：白色泡沫圓盤（向外擴散的環紋）、水霧粒子（上飄、漸隱）、水花飛濺；崖頂小水池泉口。
// ・在大地圖標 💧；走近 12 格內有水聲（WebAudio 低通噪音，跟 se 音量）。不新增存檔欄位。
const WF={L:null,grp:null,t:0,au:null};
function wfFind(){if(WF.L)return WF.L;const N=OWN,T=OW.T,L=[];const deep=(x,y)=>{const t=T[y*N+x];return t===3||t===4};
 for(let y=8;y<N-8;y+=2)for(let x=8;x<N-8;x+=2){const t=T[y*N+x];if(t===3||t===4||OWB(t)&&t!==7)continue;const h=o3H(x+.5,y+.5);if(h<2.6)continue;
  // 往四方向找 1–3 格內的深水
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let w=0;for(let k=1;k<=3;k++)if(deep(x+dx*k,y+dy*k)){w=k;break}if(!w)continue;
   if(L.some(q=>Math.hypot(q.x-x,q.y-y)<55))break;L.push({x:x+.5,y:y+.5,dx,dy,h,w});break}}
 L.sort((a,b)=>b.h-a.h);WF.L=L.slice(0,8);return WF.L}
const WF_VS="varying vec2 vU;varying float vY;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}";
const WF_FS=`varying vec2 vU;varying float vY;uniform float uT;uniform float uN;
float h1(float n){return fract(sin(n)*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h1(dot(i,vec2(1.,57.))),b=h1(dot(i+vec2(1.,0.),vec2(1.,57.))),c=h1(dot(i+vec2(0.,1.),vec2(1.,57.))),d=h1(dot(i+vec2(1.,1.),vec2(1.,57.)));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){float x=vU.x,y=vU.y;float s=ns(vec2(x*9.,y*3.-uT*3.2))*.6+ns(vec2(x*23.,y*7.-uT*5.5))*.4;float st=smoothstep(.35,.85,s);
 float edge=smoothstep(0.,.18,x)*smoothstep(1.,.82,x);float top=smoothstep(0.,.06,y);vec3 deepc=vec3(.45,.7,.85),foam=vec3(.93,.97,1.);
 vec3 c=mix(deepc,foam,st*.9+.25);c*=mix(1.,.55,uN);float a=(.72+.28*st)*edge*top;gl_FragColor=vec4(c,a);}`;
function wfBuild(){if(WF.grp||!W3.sc)return;const L=wfFind();if(!L.length)return;const G=WF.grp=new THREE.Group();G.name="falls";W3.sc.add(G);WF.mats=[];
 const glow=typeof evGlow=="function"?evGlow():null;
 for(const f of L){const nx=f.dx,ny=f.dy,px=-ny,py=nx;
  // 剖面：從崖頂往水面方向取樣地形
  const prof=[];const n=24,len=f.w+.9;for(let i=0;i<=n;i++){const u=i/n,d=u*len,x=f.x+nx*d,y=f.y+ny*d;let h=Math.max(o3H(x,y),O3WL);prof.push([x,y,h])}
  // 保證單調往下（瀑布從崖口外推一點，不貼死地面）
  for(let i=1;i<prof.length;i++)prof[i][2]=Math.min(prof[i][2],prof[i-1][2]);const top=prof[0][2]+.15,bot=O3WL;
  const rows=26,W0=1.5,W1=3.2,P=[],U=[],I=[];
  for(let r=0;r<=rows;r++){const v=r/rows,h=top-(top-bot)*v;let k=0;while(k<prof.length-1&&prof[k+1][2]>h)k++;const a=prof[k],b=prof[Math.min(k+1,prof.length-1)],tt=a[2]===b[2]?0:(a[2]-h)/(a[2]-b[2]);
   const out=.12+v*.35,cx=a[0]+(b[0]-a[0])*tt+nx*out,cy=a[1]+(b[1]-a[1])*tt+ny*out,w=W0+(W1-W0)*Math.pow(v,.7);
   for(const s of[-1,1]){P.push(cx+px*w*.5*s,h,cy+py*w*.5*s);U.push(s<0?0:1,v)}if(r<rows){const o=r*2;I.push(o,o+1,o+2,o+1,o+3,o+2)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.ShaderMaterial({vertexShader:WF_VS,fragmentShader:WF_FS,uniforms:{uT:{value:Math.random()*9},uN:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide});WF.mats.push(m);
  const mesh=new THREE.Mesh(g,m);mesh.renderOrder=2;G.add(mesh);
  // 底部泡沫
  const bx=prof[prof.length-1][0]+nx*.5,by=prof[prof.length-1][1]+ny*.5;f.bx=bx;f.by=by;f.top=top;
  const fc=document.createElement("canvas");fc.width=fc.height=128;const fx=fc.getContext("2d");for(let i=0;i<5;i++){fx.strokeStyle=`rgba(255,255,255,${.5-i*.08})`;fx.lineWidth=5-i*.6;fx.beginPath();fx.arc(64,64,14+i*10,0,6.283);fx.stroke()}
  const gr=fx.createRadialGradient(64,64,0,64,64,60);gr.addColorStop(0,"rgba(255,255,255,.85)");gr.addColorStop(.5,"rgba(255,255,255,.35)");gr.addColorStop(1,"rgba(255,255,255,0)");fx.fillStyle=gr;fx.fillRect(0,0,128,128);
  const ft=new THREE.CanvasTexture(fc);const fm=new THREE.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,opacity:.85});
  const fo=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),fm);fo.rotation.x=-Math.PI/2;fo.position.set(bx,O3WL+.06,by);fo.renderOrder=3;G.add(fo);f.fo=fo;
  // 水霧
  const mn=40,mg=new THREE.BufferGeometry(),mp=new Float32Array(mn*3);mg.setAttribute("position",new THREE.BufferAttribute(mp,3));
  const mm=new THREE.PointsMaterial({map:glow,color:0xeaf6ff,size:1.4,transparent:true,opacity:.42,depthWrite:false});const pts=new THREE.Points(mg,mm);pts.frustumCulled=false;G.add(pts);f.mist={pts,s:[...Array(mn)].map(()=>[Math.random()*6.283,Math.random()*1.6,Math.random(),.5+Math.random()])};
  // 水花
  const sn=36,sg=new THREE.BufferGeometry(),sp=new Float32Array(sn*3);sg.setAttribute("position",new THREE.BufferAttribute(sp,3));
  const sm=new THREE.PointsMaterial({map:glow,color:0xffffff,size:.28,transparent:true,opacity:.9,depthWrite:false});const sps=new THREE.Points(sg,sm);sps.frustumCulled=false;G.add(sps);f.spl={pts:sps,s:[...Array(sn)].map(()=>[Math.random()*6.283,1.2+Math.random()*2.2,Math.random(),.6+Math.random()*.6])};
  // 崖頂泉口
  const sp2=new THREE.Mesh(new THREE.CircleGeometry(.75,20),new THREE.MeshBasicMaterial({color:0x6fb6d6,transparent:true,opacity:.85}));sp2.rotation.x=-Math.PI/2;sp2.position.set(f.x-nx*.5,top-.08,f.y-ny*.5);G.add(sp2)}}
function wfStep(dt){if(!WF.grp)return;WF.t+=dt;const t=WF.t,nt=Math.min(1,Math.max(0,((OW.dk||0)-.2)/.4));for(const m of WF.mats){m.uniforms.uT.value+=dt;m.uniforms.uN.value=nt}
 let near=1e9;for(const f of WF.L){if(!f.mist)continue;const d=Math.hypot(OW.px-f.bx,OW.py-f.by);near=Math.min(near,d);if(d>70){f.mist.pts.visible=f.spl.pts.visible=false;continue}f.mist.pts.visible=f.spl.pts.visible=true;
  f.fo.rotation.z=t*.25;f.fo.scale.setScalar(1+.06*Math.sin(t*3));
  const P=f.mist.pts.geometry.attributes.position;f.mist.s.forEach((s,i)=>{const u=(t*.18*s[3]+s[2])%1,r=.6+u*2.2+s[1]*.3;P.setXYZ(i,f.bx+Math.cos(s[0]+t*.1)*r,O3WL+.2+u*2.4,f.by+Math.sin(s[0]+t*.1)*r)});P.needsUpdate=true;f.mist.pts.material.opacity=.38*(1-nt*.4);
  const Q=f.spl.pts.geometry.attributes.position;f.spl.s.forEach((s,i)=>{const u=(t*1.3*s[3]+s[2])%1,v=s[1];Q.setXYZ(i,f.bx+Math.cos(s[0])*u*1.3,O3WL+.1+v*u-4.9*u*u*.5,f.by+Math.sin(s[0])*u*1.3)});Q.needsUpdate=true}
 wfSound(near)}
function wfSound(d){const vol=(G.ow.snd&&G.ow.snd.se!=null?G.ow.snd.se:1)*Math.max(0,1-d/12)*.35;if(vol<=0&&!WF.au)return;try{if(!WF.au){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC();if(ac.state!=="running"){ac.close();return}
  const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),dd=b.getChannelData(0);for(let i=0;i<dd.length;i++)dd[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const f=ac.createBiquadFilter();f.type="lowpass";f.frequency.value=900;const g=ac.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(ac.destination);s.start();WF.au={ac,g}}
  WF.au.g.gain.setTargetAtTime(S=="world"?vol:0,WF.au.ac.currentTime,.3)}catch(e){}}
{const _mb=mapBase;mapBase=function(){const cv=_mb.apply(this,arguments);try{if(WF.L&&!MAPV.wf&&cv){MAPV.wf=1;const x=cv.getContext("2d"),k=cv.width/OWN;x.font=`${Math.round(6*k)}px sans-serif`;x.textAlign="center";for(const f of WF.L)x.fillText("💧",f.x*k,f.y*k)}}catch(e){}return cv}}
{let lt=0;const _w=w3Frame;w3Frame=function(tm){try{if(W3.ok&&W3.on){const now=performance.now(),dt=Math.min(.05,(now-(lt||now))/1000);lt=now;if(!WF.grp&&OW.T)wfBuild();wfStep(dt)}else if(WF.au)WF.au.g.gain.value=0}catch(e){console.error("falls",e)}return _w.apply(this,arguments)}}
