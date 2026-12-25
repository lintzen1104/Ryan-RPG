// ===== v292 熔岩迴廊氛圍：地面熔岩裂隙（發光、脈動）、牆腳熱光、上升火星、牆面壓暗成玄武岩 =====
// 原本暖色燈光下的褐色磚牆＋細黃線，看起來像普通磚屋。
function dgLavaTex(){if(window.DGI_T&&DGI_T.lavaF2)return DGI_T.lavaF2;window.DGI_T=window.DGI_T||{};const N=256,cv=document.createElement("canvas");cv.width=cv.height=N;const x=cv.getContext("2d"),R=twRnd(77),im=x.createImageData(N,N),d=im.data;
 const P=[];for(let i=0;i<16;i++)P.push([R()*N,R()*N]);
 for(let y=0;y<N;y++)for(let X=0;X<N;X++){let f1=1e9,f2=1e9;for(const[px,py]of P){const dd=(X-px)**2+(y-py)**2;if(dd<f1){f2=f1;f1=dd}else if(dd<f2)f2=dd}
  const e=Math.sqrt(f2)-Math.sqrt(f1),rr=Math.hypot(X-N/2,y-N/2)/(N/2),mask=Math.max(0,1-rr*rr)**1.4,wob=.6+.4*Math.sin(X*.07+y*.05)*Math.sin(y*.09-X*.03);
  const core=Math.exp(-e/(1.6+2.2*mask))*mask*wob,halo=Math.exp(-e/9)*mask*.45,k=(y*N+X)*4;
  d[k]=Math.min(255,255*(core*1.1+halo));d[k+1]=Math.min(255,255*(core*core*.95+halo*.32));d[k+2]=Math.min(255,255*core*core*core*.55);d[k+3]=255}
 x.putImageData(im,0,0);const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;return DGI_T.lavaF2=t}
{const _b=dgBuild;dgBuild=function(sc){const r=_b.apply(this,arguments);try{if(DGD[DG.i].th=="lava"){const L=DG.L,GW=L.GW,R=twRnd((dgRun().seed|0)^9191);
 // 牆面、柱、地板壓暗偏冷（玄武岩），讓熔岩光成為主光
 sc.traverse(o=>{if(!o.isMesh||!o.material||o.material.blending===THREE.AdditiveBlending||o.material.transparent)return;const m=o.material;if(m.userData.lv)return;if(m.color&&!m.emissiveMap){m.userData.lv=1;m.color.multiplyScalar(.58);m.color.b*=1.08}});
 // 舊的細黃線熔岩縫（像膠帶）隱藏；牆與柱改用自然岩紋（原本的磚紋在暖光下像木板）
 const rkMap=(typeof TW!="undefined"&&TW.mats&&TW.mats.rock&&TW.mats.rock.map)||null;
 sc.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,pr=g&&g.parameters;if(g&&g.type=="PlaneGeometry"&&pr&&Math.abs(pr.width-.12)<1e-3&&o.material.color&&o.material.color.getHex()==0xff6a1a)o.visible=false;
  if(rkMap&&o.isInstancedMesh&&g.type=="BoxGeometry"&&pr&&pr.height>4.3&&o.material.map&&!o.material.userData.rkw){const m=o.material;m.userData.rkw=1;const t=rkMap.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(pr.width>1?.7:.25,1.5);m.map=t;m.color.setRGB(.36,.3,.29);m.needsUpdate=true}});
 // 地面熔岩裂隙
 const tex=dgLavaTex(),fm=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
 const fl=[];for(const rm of L.rooms){const n=rm.role=="boss"?4:rm.role=="start"?1:2;for(let i=0;i<n;i++){const x=(rm.x0+.5+R()*(rm.x1-rm.x0))*2,z=(rm.y0+.5+R()*(rm.y1-rm.y0))*2;fl.push([x,z,R()*6.28,4+R()*4])}}
 const fi=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),fm,fl.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
 fl.forEach(([x,z,a,s],i)=>{E.set(-Math.PI/2,a,0,"YXZ");q.setFromEuler(E);M.compose(V.set(x,.02,z),q,S.set(s,s,1));fi.setMatrixAt(i,M)});sc.add(fi);
 // 裂隙附近的低矮橘光（每房最多 2 盞，避免太多點光）
 let nl=0;for(const rm of L.rooms){if(nl>4)break;if(rm.role=="start"||rm.role=="hidden")continue;const pl=new THREE.PointLight(0xff5a18,1.4,7,2);pl.position.set((rm.x0+rm.x1+1),.35,(rm.y0+rm.y1+1));sc.add(pl);nl++;DG.anim.push(t=>{pl.intensity=1.2+.35*Math.sin(t*2.1+nl)+.15*Math.sin(t*7.3+nl*3)})}
 // 牆腳熱光（往上淡出的加法漸層）
 const gc=document.createElement("canvas");gc.width=8;gc.height=64;const gx=gc.getContext("2d"),gg=gx.createLinearGradient(0,64,0,0);gg.addColorStop(0,"rgba(255,90,20,.55)");gg.addColorStop(.35,"rgba(255,60,10,.18)");gg.addColorStop(1,"rgba(255,40,0,0)");gx.fillStyle=gg;gx.fillRect(0,0,8,64);
 const gt=new THREE.CanvasTexture(gc),walls=[];for(let y=0;y<GW;y++)for(let x=0;x<GW;x++){if(!dgW(L,x,y))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(dgW(L,x+dx,y+dy))continue;if(R()<.55)walls.push([x*2+1+dx*.78,y*2+1+dy*.78,Math.atan2(-dx,-dy)])}}
 const gi=new THREE.InstancedMesh(new THREE.PlaneGeometry(2.05,1.6),new THREE.MeshBasicMaterial({map:gt,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),walls.length);
 walls.forEach(([x,z,a],i)=>{E.set(0,a,0);q.setFromEuler(E);M.compose(V.set(x,.8,z),q,S.set(1,1,1));gi.setMatrixAt(i,M)});sc.add(gi);
 // 上升火星
 const NP=500,pg=new THREE.BufferGeometry(),pp=new Float32Array(NP*3),sd=new Float32Array(NP);const rms=L.rooms;
 for(let i=0;i<NP;i++){const rm=rms[i%rms.length];pp[i*3]=(rm.x0+R()*(rm.x1-rm.x0+1))*2;pp[i*3+1]=R()*4;pp[i*3+2]=(rm.y0+R()*(rm.y1-rm.y0+1))*2;sd[i]=.4+R()*.8}
 pg.setAttribute("position",new THREE.BufferAttribute(pp,3));const pm=new THREE.PointsMaterial({color:0xff9a40,size:.09,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,map:typeof p3Dot=="function"?p3Dot():null});const pts=new THREE.Points(pg,pm);sc.add(pts);
 let lt=0;DG.anim.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;for(let i=0;i<NP;i++){pp[i*3+1]+=dt*sd[i];pp[i*3]+=Math.sin(t*1.7+i)*dt*.15;if(pp[i*3+1]>4.2)pp[i*3+1]=0}pg.attributes.position.needsUpdate=true;fm.opacity=.82+.18*Math.sin(t*1.1)});
 if(sc.fog&&sc.fog.color)sc.fog.color.setHex(0x1e0804)}}catch(e){console.warn("dglava",e)}return r}}
