// ===== v179 B2＋B3：大世界真 3D（three.js r147）=====
// 地圖 720×720 格（OWN），高度場 O3.hv（721² 頂點）。2D 畫布（#wc）保留所有角色／建築／HUD；three.js 畫布放在它下面，
// 投影矩陣與 o3P() 完全一致（焦距 O3F、畫面中心 W/2、0.56W），所以 2D 的東西會剛好疊在 3D 地形上。
// B2：地形分塊（24×24 格）、依距離 LOD（1/2/4 格一點＋裙邊避免裂縫）、可視距離 ~100–130 格；樹／岩石／草叢／花用 InstancedMesh 立牌批量繪製（每種貼圖一次 draw call）。
// B3：草隨風（實例化草叢，靠近玩家會被推開）、水面（菲涅耳反射天空、太陽高光、淺灘透明、岸邊白沫）、天空（漸層＋太陽＋程序雲層＋星星）、
//     太陽方向陰影（PCF 軟陰影，樹會投影）、日夜光線（依 OW.dk 循環：太陽／月光／半球光顏色）。
// 設定：G.ow.w3===0 關閉（🎥 鏡頭設定裡切換），WebGL 失敗自動退回 2D。
var W3=window.W3={on:0,st:0,err:0,C:24};
function w3Pref(){try{return!(G.ow&&G.ow.cam&&G.ow.cam.w3===0)}catch(e){return true}}
const W3LO=/iPhone|iPad|Android|Mobile/.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=4;
const W3Q={dr:W3LO?100:130,gr:W3LO?18:24,pr:W3LO?80:110,sh:W3LO?1024:2048,dpr:W3LO?1.5:2};
function w3Init(){if(W3.st||W3.err)return;W3.st=1;d3Lib().then(()=>{try{w3Build()}catch(e){console.error("w3",e);W3.err=1}}).catch(e=>{W3.err=1})}
// 噪聲（GLSL 共用）
const W3N=`float w3h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float w3n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(w3h(i),w3h(i+vec2(1,0)),f.x),mix(w3h(i+vec2(0,1)),w3h(i+vec2(1,1)),f.x),f.y);}
float w3f(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*w3n(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 w3v(vec2 p){vec2 i=floor(p),f=fract(p);float d1=8.,d2=8.;vec2 id=vec2(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 o=vec2(w3h(i+g),w3h(i+g+17.3))*.85+.075;vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=i+g;}else if(d<d2)d2=d;}return vec3(sqrt(d2)-sqrt(d1),w3h(id+3.7),w3h(id+11.9));}
vec2 w3ruv(vec3 P,vec3 N){float ly=P.y+w3n(P.xz*.03)*7.;return (abs(N.x)>abs(N.z)?vec2(P.z,ly):vec2(P.x,ly))*vec2(.15,.24);}`;
function w3TileCol(x,y){const N=OWN,tt=OW.T[y*N+x];let col=(O3OC[tt]||[90,160,80]).slice();const hv=(owv(x,y,3,4)-.5)*1.5+(owh(x,y,3)-.5)*.22,reg=owv(x,y,51,40)-.5;
 if(tt==0||tt==1||tt==2){col[0]+=hv*16-reg*26;col[1]+=hv*20+reg*12;col[2]+=hv*10+reg*16;if(tt==2)col=col.map(v=>v*.86)}
 if(window.o3BioCol&&(tt==0||tt==1||tt==2||tt==5||tt==6||tt==8||tt==17))col=o3BioCol(col,x,y,hv,tt,0);
 else if(tt==3)col=[58,92,104];else if(tt==4)col=[196,184,140];
 else if(tt==7){const hh=o3H(x+.5,y+.5),al=o3Mix([88,118,62],[112,120,82],o3cl(hh/90,0,1));col=hh>110?o3Mix(al,[245,248,255],o3cl((hh-110)/30,0,1)):o3Mix(al,[132,124,110],o3cl((hh-60)/60,0,1)*.6);col=col.map(v=>v+hv*22)}
 else if(tt==17||tt==5||tt==10||tt==20||tt==21||tt==9)col=col.map((v,i)=>v+hv*(i==2?8:16));
 else if(tt==18)col=o3Mix(col,[255,60,160],.35);
 return col}
// 地勢加高（更壯麗的山）：陸地高度 0.3 以上 ×1.45；所有用 O3.hv 的地方（角色站位、鏡頭、2D 疊圖）一起變，彼此一致
{const _i=o3Init;o3Init=function(){const had=O3.hv;const r=_i.apply(this,arguments);try{if(!had&&O3.hv&&!O3.hv._x){const H=O3.hv;for(let k=0;k<H.length;k++){const h=H[k];if(h>.3)H[k]=.3+(h-.3)*1.45}H._x=1}}catch(e){}return r}}
function w3Build(){const N=OWN,V=O3.V,C=W3.C;if(!O3.hv)o3Init();
 const R=new THREE.WebGLRenderer({antialias:!W3LO,powerPreference:"high-performance"});R.setPixelRatio(Math.min(devicePixelRatio||1,W3Q.dpr));R.outputEncoding=THREE.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
 const cv=R.domElement;cv.id="w3cv";cv.style.cssText="position:absolute;pointer-events:none;z-index:0;display:none";
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.3,2400);sc.fog=new THREE.Fog(0xbcd6ec,40,W3Q.dr);
 // ---- 地表顏色／高度貼圖 ----
 const cd=new Uint8Array(N*N*4),hd=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,c=w3TileCol(x,y);cd[i]=o3cl(c[0],0,255);cd[i+1]=o3cl(c[1],0,255);cd[i+2]=o3cl(c[2],0,255);cd[i+3]=255;const h=w3VHt(x+.5,y+.5);hd[i]=o3cl((h+3)/12*255,0,255);hd[i+3]=255}
 const ct=new THREE.DataTexture(cd,N,N);ct.encoding=THREE.sRGBEncoding;ct.magFilter=THREE.LinearFilter;ct.minFilter=THREE.LinearMipmapLinearFilter;ct.generateMipmaps=true;ct.needsUpdate=true;
 const ht=new THREE.DataTexture(hd,N,N);ht.magFilter=ht.minFilter=THREE.LinearFilter;ht.needsUpdate=true;
 const U={uT:{value:0},uPl:{value:new THREE.Vector2()},uCm:{value:new THREE.Vector2()},uNight:{value:0},uSun:{value:new THREE.Vector3(0,1,0)}};
 // ---- 地形材質：顏色貼圖＋細節噪聲＋坡度岩石＋高處積雪＋岸邊濕沙 ----
 const tm=typeof flGrad=="function"?new THREE.MeshToonMaterial({map:ct,side:THREE.DoubleSide,gradientMap:flGrad()}):new THREE.MeshLambertMaterial({map:ct,side:THREE.DoubleSide});
 tm.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;varying vec3 vWN;").replace("#include <worldpos_vertex>","#include <worldpos_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=normalize(objectNormal);");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;varying vec3 vWN;float wLava=0.;\n"+W3N).replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+(typeof FL_NRM!="undefined"?FL_NRM:"")).replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(.95,.26,.04)*wLava*.75;").replace("#include <map_fragment>",`#include <map_fragment>
  {vec3 base0=diffuseColor.rgb;float n=w3f(vWP.xz*1.7),n2=w3n(vWP.xz*9.),n3=w3n(vWP.xz*.21);float sl=1.-vWN.y;
   diffuseColor.rgb*=.84+.2*n+.1*n2+.08*(n3-.5);
   float rk=smoothstep(.38,.62,sl+(n-.5)*.15)*step(${(O3WL+.05).toFixed(2)},vWP.y);
   if(rk>.005){vec3 vc=w3v(w3ruv(vWP,vWN));float ly=vWP.y+w3n(vWP.xz*.03)*7.;float bd=fract(ly/8.5);vec3 vc2=w3v(w3ruv(vWP,vWN)*3.1+7.);
   float fine=w3n(vWP.xy*2.3+vWP.zy*2.1);
   vec3 rc=mix(vec3(.13,.125,.125),vec3(.27,.255,.23),vc.y);rc=mix(rc,vec3(.21,.17,.13),smoothstep(.5,.85,w3n(vWP.xz*.04+vWP.y*.015))*.7);
   rc*=.9+.18*fine;rc*=.78+.44*vc.z;rc*=mix(.62,1.,smoothstep(.01,.06,vc.x));rc*=mix(.84,1.,smoothstep(.0,.05,vc2.x))*(.94+.12*vc2.y);
   rc*=mix(.55,1.,smoothstep(.0,.025,bd));rc=mix(rc,rc*1.25+vec3(.015),smoothstep(.025,.04,bd)*(1.-smoothstep(.04,.09,bd)));
   float ms=smoothstep(.03,.05,bd)*(1.-smoothstep(.05,.11,bd))*(1.-smoothstep(60.,110.,vWP.y))*smoothstep(.45,.6,w3n(vWP.xz*.2+vWP.y*.1));rc=mix(rc,vec3(.1,.17,.06),ms*.6);
   rc=mix(rc,vec3(.07,.13,.04),smoothstep(.55,.8,w3n(vWP.xz*.13))*(1.-smoothstep(.55,.9,sl))*.45);
   rc*=mix(1.,.72,smoothstep(.45,.7,dot(base0,vec3(.3,.59,.11))));{float bl=max(dot(base0,vec3(.3,.59,.11)),.02);vec3 hu=base0/bl;float sat=clamp((max(base0.r,max(base0.g,base0.b))-min(base0.r,min(base0.g,base0.b)))/max(.04,max(base0.r,max(base0.g,base0.b))),0.,1.);rc=mix(rc,rc*clamp(hu,vec3(.55),vec3(1.7)),.38*sat*(1.-smoothstep(.45,.7,bl)));float sand=smoothstep(.15,.35,base0.r-base0.b)*smoothstep(.0,.1,base0.g-base0.b);rc=mix(rc,rc*mix(vec3(1.25,.92,.7),vec3(.95,.62,.42),step(.5,fract(vWP.y*.12+w3n(vWP.xz*.03)*.6))),sand*.8);}diffuseColor.rgb=mix(diffuseColor.rgb,rc,rk*.95);}
   float edge=smoothstep(.25,.38,sl)*(1.-rk);diffuseColor.rgb*=1.-edge*.12;
   float snk=smoothstep(125.,190.,vWP.y);float sn=smoothstep(105.,135.,vWP.y+(n-.5)*14.)*(1.-smoothstep(.5+.3*snk,.78+.3*snk,sl+(n2-.5)*(.25+.2*snk)))*smoothstep(.04,.08,dot(base0,vec3(.3,.59,.11)))${typeof WPVOL!='undefined'?`*smoothstep(${(WPVOL.R*.85).toFixed(1)},${(WPVOL.R*1.15).toFixed(1)},distance(vWP.xz,vec2(${WPVOL.x.toFixed(1)},${WPVOL.y.toFixed(1)})))`:''};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.66,.74)*(.9+.12*n2),sn*.92);
${typeof WPVOL!='undefined'?`{float vd=distance(vWP.xz,vec2(${WPVOL.x.toFixed(1)},${WPVOL.y.toFixed(1)}));float vk=1.-smoothstep(${(WPVOL.R*.7).toFixed(1)},${(WPVOL.R*1.05).toFixed(1)},vd);
    vec3 bas=vec3(.05,.042,.045)*(.75+.5*n)+vec3(.02,.01,0.)*n2;diffuseColor.rgb=mix(diffuseColor.rgb,bas,vk*.88);
    float ang=atan(vWP.z-${WPVOL.y.toFixed(1)},vWP.x-${WPVOL.x.toFixed(1)});float vein=abs(w3n(vec2(ang*9.+w3n(vWP.xz*.05)*1.5,vd*.06))-.5);float lv=(1.-smoothstep(.006,.016,vein))*smoothstep(.4,.72,vWN.y)*smoothstep(.4,.62,w3n(vec2(ang*9.+3.,vd*.035)))*smoothstep(${(WPVOL.cr+4).toFixed(1)},${(WPVOL.cr+14).toFixed(1)},vd)*(1.-smoothstep(${(WPVOL.R*.55).toFixed(1)},${(WPVOL.R*.8).toFixed(1)},vd));
    float pool=1.-smoothstep(${(WPVOL.cr*.55).toFixed(1)},${(WPVOL.cr*.8).toFixed(1)},vd);wLava=max(lv*.9,pool)*vk;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.07,.01),wLava*.9);}`:''}
   float wt=1.-smoothstep(${O3WL.toFixed(2)},${(O3WL+.3).toFixed(2)},vWP.y);diffuseColor.rgb*=1.-.28*wt;}`)};
 // ---- 分塊幾何 ----
 const CN=Math.ceil(N/C),cache=new Map();
 function chunkGeo(cx,cy,s){const x0=cx*C,y0=cy*C,n=C/s+1,nv=n*n+4*n,P=new Float32Array(nv*3),NO=new Float32Array(nv*3),UV=new Float32Array(nv*2),I=[];
  const put=(k,i,j,dy)=>{const h=w3VH(i,j);P[k*3]=i;P[k*3+1]=h+dy;P[k*3+2]=j;const nx=w3VH(i-1,j)-w3VH(i+1,j),nz=w3VH(i,j-1)-w3VH(i,j+1),l=Math.hypot(nx,2,nz);NO[k*3]=nx/l;NO[k*3+1]=2/l;NO[k*3+2]=nz/l;UV[k*2]=i/N;UV[k*2+1]=j/N};
  for(let b=0;b<n;b++)for(let a=0;a<n;a++)put(b*n+a,x0+a*s,y0+b*s,0);
  for(let a=0;a<n-1;a++)for(let b=0;b<n-1;b++){const q=b*n+a;I.push(q,q+n,q+1,q+1,q+n,q+n+1)}
  const ed=[[0,0,1,0],[0,n-1,1,0],[0,0,0,1],[n-1,0,0,1]];ed.forEach((E,e)=>{const base=n*n+e*n;for(let k=0;k<n;k++){const a=E[0]+E[2]*k,b=E[1]+E[3]*k;put(base+k,x0+a*s,y0+b*s,-2.2);if(k<n-1){const g0=b*n+a,g1=(E[1]+E[3]*(k+1))*n+E[0]+E[2]*(k+1);I.push(g0,base+k,g1,g1,base+k,base+k+1)}}});
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(NO,3));g.setAttribute("uv",new THREE.BufferAttribute(UV,2));g.setIndex(I);g.computeBoundingSphere();return g}
 const deep=new Uint8Array(CN*CN);for(let cy=0;cy<CN;cy++)for(let cx=0;cx<CN;cx++){let all=1;for(let y=cy*C;y<Math.min(N,cy*C+C)&&all;y++)for(let x=cx*C;x<Math.min(N,cx*C+C);x++)if(OW.T[y*N+x]!=3){all=0;break}deep[cy*CN+cx]=all}
 const tg=new THREE.Group();sc.add(tg);
 // ---- 水面 ----
 const wsz=W3Q.dr*2+60,wm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({uH:{value:ht},uSkyT:{value:new THREE.Color()},uSkyH:{value:new THREE.Color()},uFog:{value:new THREE.Color()},uFN:{value:40},uFF:{value:120}},U),
  vertexShader:`varying vec3 vWP;void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform sampler2D uH;uniform vec3 uSkyT,uSkyH,uFog,uSun;uniform float uT,uNight,uFN,uFF;uniform vec2 uPl;varying vec3 vWP;${W3N}
  void main(){vec2 p=vWP.xz;float th=texture2D(uH,p/${N}.).r*12.-3.;bool out_=p.x<0.||p.y<0.||p.x>${N}.||p.y>${N}.;if(out_)th=-3.;float d=max(0.,${O3WL.toFixed(3)}-th);
   vec2 q=p*.55;float e=.12;float a=w3f(q+vec2(uT*.13,uT*.07)),b=w3f(q*1.7-vec2(uT*.09,-uT*.11));
   vec3 nrm=normalize(vec3((w3f(q+vec2(e,0)+uT*.1)-a)*2.2+(w3f(q*1.7+vec2(e,0)-uT*.1)-b)*1.4,1.,(w3f(q+vec2(0,e)+uT*.1)-a)*2.2+(w3f(q*1.7+vec2(0,e)-uT*.1)-b)*1.4));
   vec3 V=normalize(cameraPosition-vWP);float fr=.04+.96*pow(1.-max(dot(nrm,V),0.),4.);vec3 Rf=reflect(-V,nrm);
   vec3 sky=mix(uSkyH,uSkyT,smoothstep(0.,.5,Rf.y));
   vec3 sh=vec3(.3,.86,.82),dp=vec3(.06,.34,.62);vec3 wc=mix(sh,dp,smoothstep(.05,.9,d));wc*=mix(1.,.28,uNight);
   vec3 c=mix(wc,sky,fr*.75);float sp=pow(max(dot(Rf,uSun),0.),220.)*2.2*(1.-uNight*.7)+pow(max(dot(Rf,uSun),0.),24.)*.18*(1.-uNight);c+=vec3(1.,.95,.85)*sp;
   float fm=1.-smoothstep(.02,.22,d);float rip=smoothstep(.55,1.,sin(d*38.-uT*2.6+w3n(p*3.)*3.)*.5+.5)*(1.-smoothstep(.04,.34,d));
   float foam=clamp(fm*(.55+.45*w3n(p*6.+uT*.5))+rip*.6,0.,1.);c=mix(c,vec3(.95,.98,1.)*mix(1.,.45,uNight),foam*.85);
   float al=mix(.55,.94,smoothstep(.02,.5,d));al=max(al,foam);
   float fd=smoothstep(uFN,uFF,length(vWP-cameraPosition));c=mix(c,uFog,fd);gl_FragColor=vec4(c,max(al,fd));
   #include <encodings_fragment>
  }`});
 const wp=new THREE.Mesh(new THREE.PlaneGeometry(wsz,wsz,1,1).rotateX(-Math.PI/2),wm);wp.position.y=O3WL;wp.renderOrder=2;sc.add(wp);
 // ---- 天空（漸層＋太陽＋雲＋星）----
 const skm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:Object.assign({uSkyT:wm.uniforms.uSkyT,uSkyH:wm.uniforms.uSkyH,uMoon:{value:new THREE.Vector3(0,1,0)}},U),
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 uSkyT,uSkyH,uSun,uMoon;uniform float uT,uNight;varying vec3 vD;${W3N}
  void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(uSkyH,uSkyT,smoothstep(-.02,.55,y));
   float s=max(dot(d,uSun),0.);c+=vec3(1.,.85,.55)*(pow(s,8.)*.35+pow(s,64.)*.5)*(1.-uNight);c=mix(c,vec3(1.,.98,.9),smoothstep(.9975,.999,s)*(1.-uNight));
   float m=max(dot(d,uMoon),0.);c=mix(c,vec3(.92,.95,1.),smoothstep(.9985,.9992,m)*uNight);c+=vec3(.4,.5,.8)*pow(m,30.)*.25*uNight;
   if(y>0.){vec2 uv=d.xz/(y+.18);float cl=w3f(uv*1.6+vec2(uT*.012,uT*.006));cl=smoothstep(.48,.78,cl+w3n(uv*5.+uT*.02)*.12)*smoothstep(0.,.25,y);
    vec3 cc=mix(vec3(1.,.99,.97),vec3(.32,.36,.5),uNight);float lit=.85+.25*pow(max(dot(d,uSun),0.),3.);c=mix(c,cc*lit,cl*.85);
    float st=step(.9965,w3h(floor(d.xz/(y+.4)*260.)))*uNight*(1.-cl);c+=vec3(st)*(.6+.4*sin(uT*3.+d.x*90.));}
   gl_FragColor=vec4(c,1.);
   #include <encodings_fragment>
  }`});
 const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,32,16),skm);sky.renderOrder=-10;sky.frustumCulled=false;sc.add(sky);
 // ---- 光 ----
 const sun=new THREE.DirectionalLight(0xfff2dc,1.05);sun.castShadow=true;sun.shadow.mapSize.set(W3Q.sh,W3Q.sh);const S=sun.shadow.camera;S.left=S.bottom=-32;S.right=S.top=32;S.near=1;S.far=160;sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;sc.add(sun);sc.add(sun.target);
 const hemi=new THREE.HemisphereLight(0xcfe4ff,0x5a6a3a,.62);sc.add(hemi);const amb=new THREE.AmbientLight(0xffffff,.12);sc.add(amb);
 // ---- 立牌（樹、岩石、草叢、花）：每種貼圖一個 InstancedMesh，圓柱式面向鏡頭，影子用同形狀的深度材質 ----
 const tl=new THREE.TextureLoader(),PM={},bbVS=`vec4 ip=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);vec2 sc2=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
  vec2 fd=cameraPosition.xz-ip.xz;fd=length(fd)<.001?vec2(0.,1.):normalize(fd);vec3 rt=vec3(fd.y,0.,-fd.x);
  vec3 wpp=ip.xyz+rt*position.x*sc2.x+vec3(0.,position.y*sc2.y,0.);wpp.x+=sin(uT*1.3+ip.x*.7+ip.z*.3)*.06*position.y*sc2.y*uSw;wpp.z+=cos(uT*1.1+ip.x*.4)*.03*position.y*sc2.y*uSw;
  vIP=ip.xyz;vec4 mvPosition=viewMatrix*vec4(wpp,1.);gl_Position=projectionMatrix*mvPosition;`;
 function bbMat(n,sway){const t=tl.load(WP_B+n+".webp");t.encoding=THREE.sRGBEncoding;t.anisotropy=4;
  const inj=(sh,depth)=>{sh.uniforms.uT=U.uT;sh.uniforms.uSw={value:sway?1:0};sh.uniforms.uPl=U.uPl;sh.uniforms.uCm=U.uCm;sh.uniforms.uDw=U.uDw||(U.uDw={value:1.3});sh.uniforms.uDk=U.uDk||(U.uDk={value:.02});sh.uniforms.uDf=U.uDf||(U.uDf={value:0});
   sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform float uT,uSw;varying vec3 vIP;").replace("#include <project_vertex>",bbVS);
   if(!depth)sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform vec2 uPl,uCm;uniform float uDw,uDk,uDf;varying vec3 vIP;").replace("#include <alphatest_fragment>",`#include <alphatest_fragment>
    {vec2 ab=uPl-uCm;float L=dot(ab,ab);float k=L>0.?dot(vIP.xz-uCm,ab)/L:0.;vec2 cp=uCm+ab*clamp(k,0.,1.);if(k>uDk&&k<.97&&length(vIP.xz-cp)<uDw&&(uDf>.5||mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)<1.))discard;}`)};
  const m=new THREE.MeshBasicMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide});m.onBeforeCompile=sh=>inj(sh,0);
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.5});dm.onBeforeCompile=sh=>inj(sh,1);return[m,dm]}
 const bbG=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
 function propMesh(n,cap){let P=PM[n];if(P&&P.cap>=cap)return P;if(P){sc.remove(P.m);P.m.dispose()}const sway=/tree|pine|autumn|sakura|swamp|snow|bush|flower/.test(n),[m,dm]=P?[P.mt,P.dm]:bbMat(n,sway),
  me=new THREE.InstancedMesh(bbG,m,cap);me.customDepthMaterial=dm;me.castShadow=!/flower/.test(n);me.frustumCulled=false;me.count=0;sc.add(me);P=PM[n]={m:me,mt:m,dm,cap};return P}
 // ---- 草叢（三片草葉交叉）----
 const gg=(()=>{const P=[],Cc=[],I=[];for(let b=0;b<3;b++){const a=b*Math.PI/3+.3,ca=Math.cos(a),sa=Math.sin(a),o=P.length/3,pt=[[-.09,0],[.09,0],[-.05,.5],[.05,.5],[.012,1]];
   pt.forEach(([u,v])=>{const lean=v*v*.18*(b-1);P.push(u*ca+lean*sa,v,u*sa-lean*ca);const k=.42+.7*v;Cc.push(k,k,k)});I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(Cc,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));g.setIndex(I);return g})();
 const gm=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 gm.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.uniforms.uPl=U.uPl;sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform float uT;uniform vec2 uPl;").replace("#include <begin_vertex>",`#include <begin_vertex>
  {vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float h=position.y;float w=sin(uT*1.9+ip.x*.31+ip.z*.23)*.65+sin(uT*3.3+ip.x*1.7+ip.z*.9)*.22+sin(uT*.7+ip.z*.11)*.3;
   transformed.x+=w*.22*h*h;transformed.z+=w*.09*h*h;vec2 dp=ip.xz-uPl;float dl=length(dp);float pw=(1.-smoothstep(.15,1.25,dl))*h*h*.9;transformed.xz+=normalize(dp+vec2(1e-4))*pw/max(.2,length(instanceMatrix[0].xyz));transformed.y-=pw*.35;}`)};
 const GCAP=W3LO?9000:16000,gi=new THREE.InstancedMesh(gg,gm,GCAP);gi.count=0;gi.receiveShadow=true;gi.frustumCulled=false;gi.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(GCAP*3),3);sc.add(gi);
 Object.assign(W3,{R,cv,sc,cam,tm,cache,tg,deep,CN,wp,wm,sky,skm,sun,hemi,amb,U,PM,propMesh,gi,GCAP,cd,ok:1,chunkGeo,lastC:"",lastG:"",lastP:""});
 W3.on=w3Pref()?1:0}
// 頂點高度：水下的頂點壓到水面下，淺灘才看得到水
function w3VH(i,j){const V=O3.V;i=o3cl(i,0,V-1);j=o3cl(j,0,V-1);const h=O3.hv[j*V+i];return O3.wat[j*V+i]?Math.min(h,O3WL-.26):h}
function w3VHt(x,y){const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;return w3VH(i,j)*(1-a)*(1-b)+w3VH(i+1,j)*a*(1-b)+w3VH(i,j+1)*(1-a)*b+w3VH(i+1,j+1)*a*b}
// ---- 每幀：可見分塊／立牌／草叢重建（玩家移動才做）----
function w3Chunks(px,py){const C=W3.C,CN=W3.CN,pcx=Math.floor(px/C),pcy=Math.floor(py/C),key=pcx+","+pcy+","+Math.round(O3.yaw*2);if(W3.lastC==key)return;W3.lastC=key;
 const want=new Set(),DR=W3Q.dr+C,r=Math.ceil(DR/C);
 for(let cy=pcy-r;cy<=pcy+r;cy++)for(let cx=pcx-r;cx<=pcx+r;cx++){if(cx<0||cy<0||cx>=CN||cy>=CN||W3.deep[cy*CN+cx])continue;const dx=(cx+.5)*C-px,dy=(cy+.5)*C-py,d=Math.hypot(dx,dy);if(d>DR)continue;
  const s=d<44?1:d<84?2:4,k=cx+","+cy+","+s;want.add(k);let m=W3.cache.get(k);if(!m){m=new THREE.Mesh(W3.chunkGeo(cx,cy,s),W3.tm);m.receiveShadow=true;m.castShadow=s==1;m.userData.k=k;W3.cache.set(k,m)}m.userData.t=performance.now();if(m.parent!==W3.tg)W3.tg.add(m)}
 for(const m of W3.tg.children.slice())if(!want.has(m.userData.k))W3.tg.remove(m);
 if(W3.cache.size>700){const L=[...W3.cache.entries()].filter(e=>!e[1].parent).sort((a,b)=>a[1].userData.t-b[1].userData.t);for(let i=0;i<L.length-500;i++){L[i][1].geometry.dispose();W3.cache.delete(L[i][0])}}}
function w3Props(px,py){const key=(px/8|0)+","+(py/8|0);if(W3.lastP==key)return;W3.lastP=key;const N=OWN,PR=W3Q.pr,ix=px|0,iy=py|0,L={},M=new THREE.Matrix4();
 const add=(n,x,z,s)=>{const m=WP_M[n];if(!m)return;if(Math.abs(o3G(x+.4,z)-o3G(x-.4,z))+Math.abs(o3G(x,z+.4)-o3G(x,z-.4))>1.5)return;(L[n]||(L[n]=[])).push(x,o3G(x,z)-m[2]*s,z,m[0]*s,m[1]*s)};
 for(let ty=Math.max(0,iy-PR);ty<Math.min(N,iy+PR);ty++)for(let tx=Math.max(0,ix-PR);tx<Math.min(N,ix+PR);tx++){const dx=tx-ix,dy=ty-iy;if(dx*dx+dy*dy>PR*PR)continue;const tt=OW.T[ty*N+tx];if(tt==3||tt==4)continue;const h1=owh(tx,ty,41);
  if(tt==2||tt==17&&h1<.12||(tt==0||tt==1||tt==7)&&typeof TRN!='undefined'&&TRN.mm&&TRN.mm[ty*N+tx]>.25&&h1<.11&&o3G(tx+.5,ty+.5)<105){const h4=owh(tx,ty,44),kind=tt==17?"snow":(window.o3BioKind?o3BioKind(tx,ty):""),n=wpName(kind,h4);add(n,tx+.5+(owh(tx,ty,42)-.5)*.3,ty+.5+(owh(tx,ty,43)-.5)*.3,(.85+h4*.5)*(kind=="cactus"?.9:.82)*1.3)}
  else if((tt==0||tt==1)&&owh(tx,ty,77)<.014){const h7=owh(tx,ty,78),x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6;add(h7<.35?"stump0":h7<.6?"log0":h7<.85?"mush0":"pillar0",x,z,h7<.85?.7:.9)}
  else if((tt==0||tt==1)&&(h1>.955||h1<.06&&tt==0)){const x=tx+.5+(owh(tx,ty,42)-.5)*.6,z=ty+.5+(owh(tx,ty,43)-.5)*.6;if(h1>.955)add("flower"+(owh(tx,ty,45)>.5?1:0),x,z,.5);else add("bush"+(owh(tx,ty,45)>.5?1:0),x,z,.62)}
  else if(window.EX&&EX.rk[tx+","+ty]>Date.now())continue;else if((tt==6||tt==8)&&h1<.16||tt==5&&h1<.05||tt==7&&h1<.025){const h4=owh(tx,ty,44);add("rock"+(h4>.5?1:0),tx+.5+(owh(tx,ty,42)-.5)*.6,ty+.5+(owh(tx,ty,43)-.5)*.6,.45+h4*.7)}}
 for(const n in W3.PM)W3.PM[n].m.count=0;
 for(const n in L){const a=L[n],c=a.length/5,P=W3.propMesh(n,Math.ceil(c*1.3/64)*64);for(let i=0;i<c;i++){M.makeScale(a[i*5+3],a[i*5+4],1);M.setPosition(a[i*5],a[i*5+1],a[i*5+2]);P.m.setMatrixAt(i,M)}P.m.count=c;P.m.instanceMatrix.needsUpdate=true}}
function w3Grass(px,py){const key=(px/3|0)+","+(py/3|0);if(W3.lastG==key)return;W3.lastG=key;const N=OWN,GR=W3Q.gr,ix=px|0,iy=py|0,M=new THREE.Matrix4(),gi=W3.gi,col=gi.instanceColor.array;let n=0;
 for(let ty=Math.max(0,iy-GR);ty<Math.min(N,iy+GR)&&n<W3.GCAP;ty++)for(let tx=Math.max(0,ix-GR);tx<Math.min(N,ix+GR)&&n<W3.GCAP;tx++){const dx=tx-ix,dy=ty-iy;if(dx*dx+dy*dy>GR*GR)continue;const tt=OW.T[ty*N+tx];if(tt!=0&&tt!=1&&tt!=10)continue;if(window.EX&&EX.burn[tx+","+ty]>Date.now())continue;
  const b=window.o3BioId?o3BioId(tx,ty):0;if(b==3||b==7||tt==10&&owTown&&owTown(tx,ty))continue;const cnt=tt==1?6:b==2?1:3,ci=(ty*N+tx)*4;
  for(let k=0;k<cnt&&n<W3.GCAP;k++){const x=tx+owh(tx*7+k,ty,71),z=ty+owh(tx,ty*7+k,72),_sl=Math.abs(o3G(x+.4,z)-o3G(x-.4,z))+Math.abs(o3G(x,z+.4)-o3G(x,z-.4)),hh=(tt==1?.62:.36)*(.75+owh(tx+k,ty+k,73)*.6)*(b==2?.7:1),ww=.9+owh(tx,ty+k,74)*.5;
   if(_sl>1.3)continue;M.makeScale(ww,hh,ww);M.setPosition(x,o3G(x,z)-.02,z);gi.setMatrixAt(n,M);const v=.85+owh(tx+k,ty,75)*.3;col[n*3]=W3.cd[ci]/255*v*1.05;col[n*3+1]=W3.cd[ci+1]/255*v*1.08;col[n*3+2]=W3.cd[ci+2]/255*v;n++}}
 for(let i=0;i<n*3;i++)col[i]=Math.pow(col[i],2.2);gi.count=n;gi.instanceMatrix.needsUpdate=true;gi.instanceColor.needsUpdate=true}
// ---- 日夜 ----
function w3Light(t){const U=W3.U,dk=OW.dk||0,night=o3cl(dk/.55,0,1),sky=o3Sky(),ph=Date.now()/1000/300*6.2832;let el=O3.fixdk!=null?(night>0?-.4:.75):-Math.sin(ph)+.25;const az=ph*.5+.6;
 const se=Math.max(.22,el),sd=new THREE.Vector3(Math.cos(az)*Math.cos(se),Math.sin(se),Math.sin(az)*Math.cos(se)).normalize();
 U.uNight.value=night;U.uT.value=t;const sv=el>0?sd:new THREE.Vector3(-sd.x,Math.max(.25,-el+.2),-sd.z).normalize();U.uSun.value.copy(el>0?sd:new THREE.Vector3(sd.x,el,sd.z).normalize());
 W3.skm.uniforms.uMoon.value.set(-sd.x,Math.max(.3,-el),-sd.z).normalize();
 const toC=a=>new THREE.Color(a[0]/255,a[1]/255,a[2]/255).convertSRGBToLinear();W3.wm.uniforms.uSkyT.value.copy(toC(sky.top));W3.wm.uniforms.uSkyH.value.copy(toC(sky.hor));W3.wm.uniforms.uFog.value.copy(toC(sky.fog));
 W3.sc.fog.color.setRGB(sky.fog[0]/255,sky.fog[1]/255,sky.fog[2]/255);W3.sc.fog.near=W3Q.dr*.3;W3.sc.fog.far=W3Q.dr*.97;W3.wm.uniforms.uFN.value=W3.sc.fog.near;W3.wm.uniforms.uFF.value=W3.sc.fog.far;
 const dusk=o3cl(1-Math.abs(el-.12)/.35,0,1)*(1-night);
 W3.sun.color.setRGB(1,.95-dusk*.25,.86-dusk*.45).lerp(new THREE.Color(.55,.65,1),night);W3.sun.intensity=(1.1-night*.72)*(el>0||night>.5?1:.6);
 W3.hemi.color.setRGB(.8,.88,1).lerp(new THREE.Color(.3,.36,.6),night);W3.hemi.groundColor.setRGB(.38,.42,.26).lerp(new THREE.Color(.1,.1,.18),night);W3.hemi.intensity=.62-night*.25;
 const tint=1-night*.45;for(const n in W3.PM)W3.PM[n].mt.color.setRGB(tint*.98,tint,tint*(1+night*.25));
 const px=OW.px,py=OW.py,gy=o3G(px,py);W3.sun.position.set(px+sv.x*70,gy+sv.y*70,py+sv.z*70);W3.sun.target.position.set(px,gy,py);W3.sun.target.updateMatrixWorld()}
function w3Frame(tm){const cv=OW.cv;if(!W3.ok||!cv)return;const show=W3.on&&S=="world";const c3=W3.cv;if(!show){if(c3.style.display!="none")c3.style.display="none";return}
 if(c3.parentNode!==cv.parentNode){cv.parentNode.insertBefore(c3,cv)}if(getComputedStyle(cv).position=="static")cv.style.position="relative";cv.style.zIndex=1;cv.style.background="transparent";
 const w=cv.offsetWidth,h=cv.offsetHeight;if(!w||!h)return;c3.style.display="block";c3.style.left=cv.offsetLeft+"px";c3.style.top=cv.offsetTop+"px";c3.style.borderRadius=getComputedStyle(cv).borderRadius;
 if(W3.w!=w||W3.h!=h){W3.w=w;W3.h=h;W3.R.setSize(w,h)}
 // 相機：與 o3P 相同的投影
 const c=O3.cam,F=O3F,Wd=O3W,Lw=Wd+2*O3X,Lh=Wd+2*O3Y,cx=O3X+Wd/2,cy=O3Y+Wd*.56,n=.3,cam=W3.cam;
 cam.position.set(c.x,c.y,c.z);cam.up.set(0,1,0);cam.lookAt(c.x+c.fx,c.y+c.fy,c.z+c.fz);cam.updateMatrixWorld();
 cam.projectionMatrix.makePerspective(-cx/F*n,(Lw-cx)/F*n,cy/F*n,-(Lh-cy)/F*n,n,2400);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 const px=OW.px,py=OW.py;W3.U.uPl.value.set(px,py);W3.U.uCm.value.set(c.x,c.z);
 w3Chunks(px,py);w3Props(px,py);w3Grass(px,py);w3Light(tm/1000);
 W3.wp.position.set(Math.round(px),O3WL+Math.sin(tm/1000*1.2)*.02,Math.round(py));W3.sky.position.copy(cam.position);
 W3.R.render(W3.sc,cam)}
{const _d=o3Draw;o3Draw=function(tm){if(S=="world"&&!W3.st&&w3Pref())w3Init();if(W3.ok)W3.on=w3Pref()?1:0;const r=_d.apply(this,arguments);try{w3Frame(tm)}catch(e){console.error("w3f",e);W3.err=1;W3.on=0;W3.ok=0;try{W3.cv.style.display="none"}catch(x){}}return r}}
// 離開大世界時藏起來
setInterval(()=>{try{if(W3.cv&&S!="world")W3.cv.style.display="none"}catch(e){}},300);
