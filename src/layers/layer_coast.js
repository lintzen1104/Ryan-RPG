// ===== v254 海岸潮池（沙灘與岩岸的小水窪：石圈＋淺水面＋海星貝殼）=====
// 一次掃描（全圖）：陸地格、2–4 m 內有海（tile 3／4）、高度 .15–2.2 m、坡度小、不在道路／村落／城鎮 → 約 2% 機率放一個潮池。
// 每個潮池：水面圓盤（略低於地面，帶波光與邊緣淺色）、8–14 顆小圓石圍一圈、1–3 隻海星、2–4 個貝殼。玩家 90 m 內才建，移動 20 m 重建。
const CP={L:null,on:1,cx:-1e9,cy:-1e9,mesh:{},uT:{value:0}};
function cpGen(){if(CP.L||!O3.hv||!OW.T)return;const N=OWN,T=OW.T,L=[];const H=(x,y)=>o3H(x,y);
 const ban=new Uint8Array(N*N);const disk=(cx,cy,r)=>{for(let y=Math.max(0,(cy-r)|0);y<=Math.min(N-1,(cy+r)|0);y++)for(let x=Math.max(0,(cx-r)|0);x<=Math.min(N-1,(cx+r)|0);x++)if((x-cx)**2+(y-cy)**2<=r*r)ban[y*N+x]=1};
 try{for(const r of TRN.roads)for(const p of r.p)disk(p[0],p[1],3)}catch(e){}disk(N/2,N/2,30);try{for(const v of VIL)disk(v.x,v.y,12)}catch(e){}try{for(const w of(typeof WPT!="undefined"?WPT:[]))disk(w.x,w.y,5)}catch(e){}
 const isW=(x,y)=>{const t=T[(y|0)*N+(x|0)];return t==3||t==4};
 for(let y=4;y<N-4;y+=2)for(let x=4;x<N-4;x+=2){const i=y*N+x,t=T[i];if(isW(x,y)||ban[i]||(t!=5&&t!=6))continue;
  const h=H(x+.5,y+.5);if(h<.15||h>2.2)continue;let near=0;for(let k=0;k<8&&!near;k++){const a=k*.785;for(const r of[2,3,4])if(isW(x+.5+Math.cos(a)*r,y+.5+Math.sin(a)*r)){near=1;break}}if(!near)continue;
  const sl=Math.abs(H(x+1.5,y+.5)-H(x-.5,y+.5))+Math.abs(H(x+.5,y+1.5)-H(x+.5,y-.5));if(sl>.6)continue;
  const r=owh(x,y,141);if(r>.16)continue;const R=.55+owh(x,y,142)*.75;L.push({x:x+.5+owh(x,y,143)-.5,y:y+.5+owh(x,y,144)-.5,R,s:(x*31+y*17)|0})}
 CP.L=L}
function cpStar(){// 五角海星（扁平，帶厚度）
 const P=[],I=[];P.push(0,.03,0);for(let k=0;k<10;k++){const a=k/10*6.283,r=k%2?.045:.13;P.push(Math.cos(a)*r,.012,Math.sin(a)*r)}for(let k=0;k<10;k++)I.push(0,1+k,1+(k+1)%10);
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function cpShell(){const g=new THREE.SphereGeometry(.06,8,5,0,6.283,0,Math.PI/2);g.scale(1,.55,1.25);return g}
function cpWaterMat(){const m=new THREE.MeshLambertMaterial({color:0x5fb7c2,transparent:true,opacity:.78,depthWrite:false});
 m.onBeforeCompile=s=>{s.uniforms.uCT=CP.uT;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec2 vCU;varying vec3 vCW;").replace("#include <begin_vertex>","#include <begin_vertex>\nvCU=uv;vCW=(instanceMatrix*vec4(position,1.)).xyz;");
  s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform float uCT;varying vec2 vCU;varying vec3 vCW;").replace("#include <dithering_fragment>",`#include <dithering_fragment>
  {float d=length(vCU-.5)*2.;float edge=smoothstep(.62,1.,d);float rip=sin(d*22.-uCT*2.2+vCW.x)*.5+.5;float sp=pow(max(0.,sin(vCW.x*7.+uCT*1.7)*sin(vCW.z*6.3-uCT*1.3)),12.);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.7,.82,.78),edge*.4)+vec3(.9,.95,1.)*sp*.25+rip*.02;gl_FragColor.a*=1.-smoothstep(.9,1.,d);}`)};
 m.customProgramCacheKey=()=>"cpWater";return m}
function cpBuild(){if(!window.W3||!W3.sc||!CP.L)return;const M=CP.mesh;
 if(!M.w){const mk=(g,m,n)=>{const I=new THREE.InstancedMesh(g,m,n);I.count=0;I.frustumCulled=false;I.receiveShadow=true;W3.sc.add(I);return I};
  const wg=new THREE.CircleGeometry(1,28);wg.rotateX(-Math.PI/2);M.w=mk(wg,cpWaterMat(),260);M.w.receiveShadow=false;
  const rg=new THREE.DodecahedronGeometry(.16,0);M.r=mk(rg,new THREE.MeshToonMaterial({color:0xffffff,gradientMap:typeof flGrad=="function"?flGrad():null}),3000);M.r.castShadow=true;M.r.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3000*3),3);
  M.s=mk(cpStar(),new THREE.MeshLambertMaterial({color:0xffffff}),600);M.s.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(600*3),3);
  M.c=mk(cpShell(),new THREE.MeshLambertMaterial({color:0xffffff}),900);M.c.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(900*3),3)}
 const px=OW.px,py=OW.py,R2=90*90,m4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),P=new THREE.Vector3(),C=new THREE.Color();const n={w:0,r:0,s:0,c:0};
 const SC=[[1,.45,.25],[.95,.32,.4],[.98,.62,.2],[.6,.4,.85]],SH=[[1,.95,.88],[.98,.82,.78],[.9,.88,.95],[1,.9,.7]];
 for(const o of CP.L){const dx=o.x-px,dy=o.y-py;if(dx*dx+dy*dy>R2||n.w>=260)continue;const g=o3G(o.x,o.y);let s=o.s;const rn=()=>{s=(s*16807+11)%2147483647;return s/2147483647};
  S.set(o.R,1,o.R*(.75+rn()*.4));Q.setFromAxisAngle(new THREE.Vector3(0,1,0),rn()*6.28);P.set(o.x,g+.035,o.y);m4.compose(P,Q,S);M.w.setMatrixAt(n.w++,m4);
  const nr=8+(rn()*7|0);for(let k=0;k<nr&&n.r<3000;k++){const a=k/nr*6.283+rn()*.4,rr=o.R*(1.02+rn()*.18),sz=.6+rn()*1.1;E.set(rn()*3,rn()*3,rn()*3);Q.setFromEuler(E);S.set(sz,sz*(.55+rn()*.35),sz);
   const x=o.x+Math.cos(a)*rr,z=o.y+Math.sin(a)*rr;P.set(x,o3G(x,z)+.03*sz,z);m4.compose(P,Q,S);M.r.setMatrixAt(n.r,m4);const v=.42+rn()*.25;C.setRGB(v,v*.97,v*.92);M.r.setColorAt(n.r++,C)}
  const ns=1+(rn()*3|0);for(let k=0;k<ns&&n.s<600;k++){const a=rn()*6.283,rr=o.R*rn()*.75,x=o.x+Math.cos(a)*rr,z=o.y+Math.sin(a)*rr,sz=.7+rn()*.7;Q.setFromAxisAngle(new THREE.Vector3(0,1,0),rn()*6.28);S.set(sz,sz,sz);
   P.set(x,g+.005,z);m4.compose(P,Q,S);M.s.setMatrixAt(n.s,m4);const c=SC[(rn()*SC.length)|0];C.setRGB(c[0],c[1],c[2]).convertSRGBToLinear();M.s.setColorAt(n.s++,C)}
  const nc=2+(rn()*3|0);for(let k=0;k<nc&&n.c<900;k++){const a=rn()*6.283,rr=o.R*(1.15+rn()*.9),x=o.x+Math.cos(a)*rr,z=o.y+Math.sin(a)*rr,sz=.7+rn()*.8;E.set(0,rn()*6.28,(rn()-.5)*.4);Q.setFromEuler(E);S.set(sz,sz,sz);
   P.set(x,o3G(x,z)-.005,z);m4.compose(P,Q,S);M.c.setMatrixAt(n.c,m4);const c=SH[(rn()*SH.length)|0];C.setRGB(c[0],c[1],c[2]).convertSRGBToLinear();M.c.setColorAt(n.c++,C)}}
 for(const k of["w","r","s","c"]){const I=M[k];I.count=n[k];I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}CP.cx=px;CP.cy=py;CP.n=n}
{let lt=0;const _w=w3Frame;w3Frame=function(tm){try{if(CP.on&&window.W3&&W3.ok&&W3.on&&typeof OW!="undefined"&&WP.on){if(!CP.L){if(TRN.roads)cpGen()}else{const dt=lt?Math.min(.1,(tm-lt)/1000):.016;lt=tm;CP.uT.value+=dt;if(Math.hypot(OW.px-CP.cx,OW.py-CP.cy)>20)cpBuild()}}}catch(e){if(!CP.err){CP.err=String(e);console.error("coast",e)}}return _w.apply(this,arguments)}}
