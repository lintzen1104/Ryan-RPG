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
// ===== v293 霜冠古墓／沉星水道氛圍 =====
// 古墓：壓暗偏冷、牆腳發光冰晶簇、地面霜光、飄落冰屑、冷色點光、深藍霧。水道：壓暗偏綠、水氣浮塵、綠色霧。
{const _b=dgBuild;dgBuild=function(sc){const r=_b.apply(this,arguments);try{const th=DGD[DG.i].th;if(th=="ice"||th=="sewer"){const L=DG.L,GW=L.GW,R=twRnd((dgRun().seed|0)^5151),ice=th=="ice";
 sc.traverse(o=>{if(!o.isMesh||!o.material||o.material.blending===THREE.AdditiveBlending||o.material.transparent)return;const m=o.material;if(m.userData.lv||!m.color||m.emissiveMap)return;m.userData.lv=1;
  if(ice){m.color.multiplyScalar(.66);m.color.r*=.9;m.color.b*=1.06}else{m.color.multiplyScalar(.74);m.color.g*=1.04}});
 const M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
 const walls=[];for(let y=0;y<GW;y++)for(let x=0;x<GW;x++){if(!dgW(L,x,y))continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(dgW(L,x+dx,y+dy))continue;walls.push([x*2+1+dx*.7,y*2+1+dy*.7,Math.atan2(-dx,-dy)])}}
 if(ice){// 牆腳冰晶簇（半透明自發光六角柱）
  const pick=walls.filter(()=>R()<.3),n=pick.length*4,cg=new THREE.CylinderGeometry(.06,.16,1,6);cg.translate(0,.5,0);
  const cm=new THREE.MeshStandardMaterial({color:0x9fdcff,emissive:0x2a8cd0,emissiveIntensity:.9,roughness:.15,metalness:.1,transparent:true,opacity:.82}),ci=new THREE.InstancedMesh(cg,cm,n);let j=0;
  for(const [x,z,a] of pick)for(let k=0;k<4;k++){const ox=(R()-.5)*1.6,h=.4+R()*1.3;E.set((R()-.5)*.7,a+R(),(R()-.5)*.7);q.setFromEuler(E);M.compose(V.set(x+Math.cos(a)*ox,0,z-Math.sin(a)*ox),q,S.set(1+R(),h,1+R()));ci.setMatrixAt(j++,M)}
  sc.add(ci);DG.anim.push(t=>{cm.emissiveIntensity=.75+.25*Math.sin(t*.9)});
  // 地板（冰面）壓暗、帶一點反光
  sc.traverse(o=>{const g=o.geometry,pr=g&&g.parameters;if(o.isInstancedMesh&&g.type=="BoxGeometry"&&pr&&Math.abs(pr.height-.2)<.01&&pr.width==2){const m=o.material;if(m.userData.icf)return;m.userData.icf=1;m.color.setRGB(.42,.5,.6);if(m.roughness!=null){m.roughness=.35;m.metalness=.15}}});
  let nl=0;for(const rm of L.rooms){if(nl>3)break;if(rm.role=="start")continue;const pl=new THREE.PointLight(0x6cc4ff,1.1,8,2);pl.position.set(rm.x0*2+1.2,.6,rm.y0*2+1.2);sc.add(pl);nl++}}
 // 浮塵／冰屑
 const NP=420,pg=new THREE.BufferGeometry(),pp=new Float32Array(NP*3),sd=new Float32Array(NP);
 for(let i=0;i<NP;i++){const rm=L.rooms[i%L.rooms.length];pp[i*3]=(rm.x0+R()*(rm.x1-rm.x0+1))*2;pp[i*3+1]=R()*4.2;pp[i*3+2]=(rm.y0+R()*(rm.y1-rm.y0+1))*2;sd[i]=.15+R()*.35}
 pg.setAttribute("position",new THREE.BufferAttribute(pp,3));const pm=new THREE.PointsMaterial({color:ice?0xdff4ff:0xb8e8c8,size:ice?.07:.05,transparent:true,opacity:ice?.9:.55,depthWrite:false,blending:THREE.AdditiveBlending,map:typeof p3Dot=="function"?p3Dot():null});sc.add(new THREE.Points(pg,pm));
 let lt=0;DG.anim.push(t=>{const dt=Math.min(.05,Math.max(0,t-lt));lt=t;for(let i=0;i<NP;i++){pp[i*3+1]-=dt*sd[i]*(ice?1:.3);pp[i*3]+=Math.sin(t*.8+i)*dt*.12;if(pp[i*3+1]<0)pp[i*3+1]=4.2}pg.attributes.position.needsUpdate=true});
 sc.traverse(o=>{if(o.isHemisphereLight||o.isAmbientLight)o.intensity*=ice?.55:.8;if(o.isDirectionalLight)o.intensity*=ice?.6:.85});
 if(sc.fog&&sc.fog.color)sc.fog.color.setHex(ice?0x0a1626:0x0b1612)}}catch(e){console.warn("dgis",e)}return r}}
// 地城擺設碰撞（火盆等）
const DGX={col:[]};
{const _b=dgBuild;dgBuild=function(){DGX.col=[];return _b.apply(this,arguments)}}
{const _k=dgBlocked;dgBlocked=function(x,z){for(const q of DGX.col){const dx=x-q[0],dz=z-q[1];if(dx*dx+dz*dz<q[2]*q[2])return true}return _k.apply(this,arguments)}}
// ===== v294 守護者王座間：主題色旋轉符文法陣、四座火盆、從法陣往上的光 =====
{const DGB_C={sewer:"#5fe0d0",lava:"#ff7a2a",ice:"#8fd4ff"};
 const _b=dgBuild;dgBuild=function(sc){const r=_b.apply(this,arguments);try{const th=DGD[DG.i].th,col=DGB_C[th]||"#c8a0ff",rm=DG.L.rooms.find(q=>q.role=="boss");if(rm&&typeof skMagicTex=="function"){
 const cx=rm.x0+rm.x1+1,cz=rm.y0+rm.y1+1,W=(rm.x1-rm.x0+1)*2,D=(rm.y1-rm.y0+1)*2,Rr=Math.min(W,D)*.36;
 const mm=new THREE.MeshBasicMaterial({map:skMagicTex(col),color:new THREE.Color(col),transparent:true,opacity:.34,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}),mg=new THREE.Mesh(new THREE.PlaneGeometry(Rr*2,Rr*2),mm);mg.rotation.x=-Math.PI/2;mg.position.set(cx,.035,cz);sc.add(mg);
 const m2=mm.clone();m2.opacity=.3;const mg2=new THREE.Mesh(new THREE.PlaneGeometry(Rr*1.3,Rr*1.3),m2);mg2.rotation.x=-Math.PI/2;mg2.position.set(cx,.04,cz);sc.add(mg2);
 const pl=new THREE.PointLight(new THREE.Color(col),1.6,Rr*2.4,1.6);pl.position.set(cx,.4,cz);sc.add(pl);
 const stone=new THREE.MeshStandardMaterial({color:0x4a4440,roughness:.9}),fireT=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d"),g=x.createRadialGradient(32,40,2,32,36,30);g.addColorStop(0,"rgba(255,250,220,1)");g.addColorStop(.3,col);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
 const fires=[];for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const g=new THREE.Group();g.position.set(cx+sx*(W/2-1.6),0,cz+sz*(D/2-1.6));
  const b1=new THREE.Mesh(new THREE.CylinderGeometry(.28,.38,1.1,8),stone);b1.position.y=.55;const b2=new THREE.Mesh(new THREE.CylinderGeometry(.55,.3,.35,10),stone);b2.position.y=1.25;g.add(b1,b2);
  const f=new THREE.Sprite(new THREE.SpriteMaterial({map:fireT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));f.position.y=1.75;f.scale.set(1.1,1.5,1);g.add(f);fires.push(f);sc.add(g);
  DGX.col.push([g.position.x,g.position.z,.62])}
 DG.anim.push(t=>{mg.rotation.z=t*.12;mg2.rotation.z=-t*.2;mm.opacity=.28+.08*Math.sin(t*1.3);pl.intensity=1.4+.3*Math.sin(t*1.3);fires.forEach((f,i)=>{const k=1+.12*Math.sin(t*9+i*2)+.06*Math.sin(t*23+i);f.scale.set(1.1*k,1.5*k*k,1)})})}}catch(e){console.warn("dgboss",e)}return r}}
