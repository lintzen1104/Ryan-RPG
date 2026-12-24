// ===== v274 剩下的 2D 立牌道具改 3D（接在 layer_dgin 後）=====
// 岩石 rock0/1 → 雜訊岩塊（岩紋貼圖、依地區染色）；灌木 bush0/1 → 三團葉叢；仙人掌 cactus0/1 → 有稜紋的柱狀仙人掌（側臂）；
// 火山枯木 volc0 → 焦黑枯樹（主幹＋斷枝）；紫晶 crystal0 → 六角晶簇。讀回 W3.PM 立牌的實例矩陣後把立牌清空（擺放規則不變），
// 從上方或斜角看不再是白色紙片。
const P3={m:{},on:1};
function p3Merge(parts){let n=0;const G=parts.map(([g,M,c])=>{const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(M);n+=q.attributes.position.count;return[q,c]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2),C=new Float32Array(n*3);let o=0;
 for(const[q,c]of G){const p=q.attributes.position,nn=q.attributes.normal,uv=q.attributes.uv;for(let i=0;i<p.count;i++){P[(o+i)*3]=p.getX(i);P[(o+i)*3+1]=p.getY(i);P[(o+i)*3+2]=p.getZ(i);if(nn){N[(o+i)*3]=nn.getX(i);N[(o+i)*3+1]=nn.getY(i);N[(o+i)*3+2]=nn.getZ(i)}if(uv){U[(o+i)*2]=uv.getX(i);U[(o+i)*2+1]=uv.getY(i)}C[(o+i)*3]=c[0];C[(o+i)*3+1]=c[1];C[(o+i)*3+2]=c[2]}o+=p.count}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,3));g.setAttribute("uv",new THREE.BufferAttribute(U,2));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return g}
const p3M=(x,y,z,rx,ry,rz,sx,sy,sz)=>{const M=new THREE.Matrix4();M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,"YXZ")),new THREE.Vector3(sx||1,sy||1,sz||1));return M};
const p3L=c=>c.map(v=>Math.pow(v,2.2));
function p3Geo(k){if(P3.g&&P3.g[k])return P3.g[k];P3.g=P3.g||{};let g;
 if(k=="rock"){const b=dgwBlob();g=p3Merge([[b,p3M(0,.35,0,0,0,0,.62,.55,.55),p3L([.9,.87,.8])],[b,p3M(.38,.18,.15,1,2,0,.32,.28,.3),p3L([.84,.8,.74])]])}
 else if(k=="bush"){const b=dgwBlob();g=p3Merge([[b,p3M(0,.42,0,0,0,0,.55,.46,.55),p3L([.25,.38,.16])],[b,p3M(.34,.3,.1,1,0,0,.36,.32,.36),p3L([.21,.33,.13])],[b,p3M(-.26,.28,-.18,2,0,0,.34,.3,.34),p3L([.29,.42,.18])]])}
 else if(k=="cactus"){const rib=r=>{const c=new THREE.CylinderGeometry(r,r*1.05,1,12,4);const P=c.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(z,x),s=1+.12*Math.cos(a*6);P.setX(i,x*s);P.setZ(i,z*s)}c.computeVertexNormals();return c},dome=new THREE.SphereGeometry(1,12,6,0,6.283,0,Math.PI/2);
  const gc=p3L([.24,.34,.2]),ar=rib(.12);g=p3Merge([[rib(.2),p3M(0,.5,0,0,0,0,1,1,1),gc],[dome,p3M(0,1,0,0,0,0,.2,.16,.2),gc],
   [ar,p3M(.3,.48,0,0,0,Math.PI/2,1,.26,1),gc],[ar,p3M(.42,.7,0,0,0,0,1,.44,1),gc],[dome,p3M(.42,.92,0,0,0,0,.12,.1,.12),gc],
   [ar,p3M(-.27,.36,0,0,0,Math.PI/2,1,.2,1),gc],[ar,p3M(-.36,.52,0,0,0,0,1,.34,1),gc],[dome,p3M(-.36,.69,0,0,0,0,.12,.1,.12),gc]])}
 else if(k=="volc"){const c=new THREE.CylinderGeometry(.5,1,1,6),bk=p3L([.16,.13,.12]),bk2=p3L([.24,.18,.15]);g=p3Merge([[c,p3M(0,.45,0,0,0,.05,.09,.9,.09),bk],[c,p3M(.12,.72,0,0,0,-.9,.04,.36,.04),bk2],[c,p3M(-.1,.62,.04,.3,0,.8,.035,.3,.035),bk2],[c,p3M(.02,.86,-.08,-.7,0,.2,.03,.24,.03),bk],[c,p3M(0,.04,0,0,0,0,.2,.08,.2),bk]])}
 else if(k=="stump"){const c=new THREE.CylinderGeometry(1,1.15,1,10),bk=p3L([.36,.27,.19]),tp=p3L([.62,.5,.34]),cn=new THREE.ConeGeometry(1,1,5);g=p3Merge([[c,p3M(0,.18,0,0,0,0,.26,.36,.26),bk],[new THREE.CircleGeometry(1,10),p3M(0,.362,0,-Math.PI/2,0,0,.25,.25,1),tp],[cn,p3M(.25,.05,.05,0,0,1.2,.07,.22,.07),bk],[cn,p3M(-.2,.05,-.15,0,0,-1.1,.06,.2,.06),bk]])}
 else if(k=="log"){const c=new THREE.CylinderGeometry(1,1,1,10),bk=p3L([.34,.25,.17]),tp=p3L([.6,.48,.32]);g=p3Merge([[c,p3M(0,.17,0,0,0,Math.PI/2,.17,1,.17),bk],[new THREE.CircleGeometry(1,10),p3M(.501,.17,0,0,Math.PI/2,0,.16,.16,1),tp],[new THREE.CircleGeometry(1,10),p3M(-.501,.17,0,0,-Math.PI/2,0,.16,.16,1),tp],[c,p3M(.15,.3,.05,.4,0,Math.PI/2-.3,.04,.25,.04),bk]])}
 else if(k=="mush"){const st=new THREE.CylinderGeometry(.7,1,1,8),cap=new THREE.SphereGeometry(1,12,6,0,6.283,0,Math.PI/2),sc=p3L([.92,.88,.8]),cc=p3L([.78,.28,.2]),c2=p3L([.72,.52,.32]);
  g=p3Merge([[st,p3M(0,.12,0,0,0,0,.05,.24,.05),sc],[cap,p3M(0,.22,0,0,0,0,.16,.12,.16),cc],[st,p3M(.17,.07,.08,0,0,.15,.035,.14,.035),sc],[cap,p3M(.18,.13,.08,0,0,.15,.1,.07,.1),c2],[st,p3M(-.12,.05,-.1,0,0,-.2,.03,.1,.03),sc],[cap,p3M(-.13,.1,-.1,0,0,-.2,.07,.05,.07),cc]])}
 else if(k=="pillar"){const c=new THREE.CylinderGeometry(1,1,1,12,3),st=p3L([.66,.63,.57]),dk=p3L([.48,.46,.42]),ms=p3L([.3,.42,.2]),b=dgwBlob();
  const P=c.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),a=Math.atan2(z,x),f=1-.07*Math.max(0,Math.cos(a*12));P.setX(i,x*f);P.setZ(i,z*f);if(P.getY(i)>.4)P.setY(i,.5+.25*Math.sin(a*3)+.12*Math.cos(a*7))}c.computeVertexNormals();
  g=p3Merge([[new THREE.BoxGeometry(1,1,1),p3M(0,.06,0,0,.3,0,.5,.12,.5),dk],[c,p3M(0,.42,0,0,0,0,.19,.6,.19),st],[b,p3M(0,.74,0,0,0,0,.15,.05,.15),ms],[b,p3M(.28,.07,.18,.3,.8,.2,.16,.1,.13),dk],[b,p3M(-.24,.06,-.2,.2,.3,.4,.12,.08,.1),st],[b,p3M(.05,.02,.3,0,0,0,.22,.03,.16),ms]])}
 else if(k=="lantern"){const st=p3L([.62,.6,.56]),dk=p3L([.46,.44,.4]),gl=[1.6,1.1,.5];g=p3Merge([[new THREE.CylinderGeometry(1,1.1,1,6),p3M(0,.04,0,0,0,0,.18,.08,.18),dk],[new THREE.CylinderGeometry(1,1,1,6),p3M(0,.3,0,0,0,0,.06,.48,.06),st],[new THREE.BoxGeometry(1,1,1),p3M(0,.6,0,0,0,0,.2,.04,.2),dk],[new THREE.BoxGeometry(1,1,1),p3M(0,.7,0,0,0,0,.14,.16,.14),gl],[new THREE.ConeGeometry(1,1,4),p3M(0,.86,0,0,Math.PI/4,0,.2,.18,.2),dk],[new THREE.SphereGeometry(1,6,4),p3M(0,.97,0,0,0,0,.035,.035,.035),st]])}
 else if(k=="crystal"){const h=new THREE.CylinderGeometry(1,1,1,6),cone=new THREE.ConeGeometry(1,1,6),pc=p3L([.78,.6,1]),pd=p3L([.6,.42,.86]),parts=[];
  for(const[x,z,ht,r,tx,tz]of[[0,0,.8,.13,0,0],[.16,.06,.5,.09,.25,.1],[-.14,.1,.45,.08,-.2,.25],[.05,-.16,.35,.07,.1,-.3],[-.1,-.1,.3,.06,-.25,-.2]]){const M=p3M(x,0,z,tx,0,tz);parts.push([h,M.clone().multiply(p3M(0,ht/2,0,0,0,0,r,ht,r)),pd]);parts.push([cone,M.clone().multiply(p3M(0,ht+r*.8,0,0,0,0,r,r*1.6,r)),pc])}
  g=p3Merge(parts)}
 return P3.g[k]=g}
function p3Mat(k){if(P3.mt&&P3.mt[k])return P3.mt[k];P3.mt=P3.mt||{};let m;const gm=typeof flGrad=="function"?flGrad():null;
 if(k=="rock"||k=="pillar"){lm3RockMat();const t=TW.mats.rock.map.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;m=new THREE.MeshToonMaterial({map:t,vertexColors:true,gradientMap:gm})}
 else if(k=="crystal")m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,emissive:0x4a2a7a,emissiveIntensity:.5,transparent:true,opacity:.92});
 else{let mp=null;try{if(k=="bush"&&TW.mats&&TW.mats.leaf&&TW.mats.leaf.map){mp=TW.mats.leaf.map.clone();mp.wrapS=mp.wrapT=THREE.RepeatWrapping;mp.repeat.set(2,2);mp.needsUpdate=true}}catch(e){}m=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:gm,map:mp})}
 return P3.mt[k]=m}
const P3K={rock0:"rock",rock1:"rock",bush0:"bush",bush1:"bush",cactus0:"cactus",cactus1:"cactus",stump0:"stump",log0:"log",mush0:"mush",pillar0:"pillar",lantern0:"lantern",volc0:"volc",crystal0:"crystal"};
const P3TINT={rock:[[.98,.96,.92],[.86,.8,.72],[.7,.66,.62]],bush:[[1,1,1],[.9,.96,.84],[1.06,1.02,.9]],cactus:[[1,1,1],[.9,.95,.85]],volc:[[1,1,1]],stump:[[1,1,1],[.9,.85,.8]],mush:[[1,1,1],[1,1.1,.6]],pillar:[[1,1,1],[.9,.92,.85]],lantern:[[1,1,1]],log:[[1,1,1],[.9,.85,.8]],crystal:[[1,1,1],[.85,.9,1.1]]};
function p3Sync(){if(!P3.on||!W3.PM||!W3.sc)return;const acc={};const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),S=new THREE.Vector3();
 for(const n in P3K){const e=W3.PM[n];if(!e||!e.m)continue;const k=P3K[n],m=e.m;(acc[k]||(acc[k]=[]));for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);const el=M.elements,w=Math.hypot(el[0],el[1],el[2]),h=Math.hypot(el[4],el[5],el[6]);P.setFromMatrixPosition(M);acc[k].push([P.x,P.z,w,h,n])}m.count=0;m.instanceMatrix.needsUpdate=true}
 for(const n of['flower0','flower1']){const e=W3.PM[n];if(e&&e.m&&typeof FW2!='undefined'&&FW2.mesh){e.m.count=0;e.m.instanceMatrix.needsUpdate=true}}
 for(const k in acc){const L=acc[k];let I=P3.m[k];if(!I||I.instanceMatrix.count<L.length){if(I){W3.sc.remove(I);I.dispose()}I=new THREE.InstancedMesh(p3Geo(k),p3Mat(k),Math.ceil((L.length+16)*1.3));I.castShadow=k!="crystal";I.receiveShadow=true;I.frustumCulled=false;W3.sc.add(I);P3.m[k]=I}
  const C=new THREE.Color(),T=P3TINT[k];let j=0;L.forEach(([x,z,w,h,n])=>{const r=(Math.sin(x*12.9898+z*78.233)*43758.5453)%1,rr=Math.abs(r),gy=o3G(x,z);
   const bio=(typeof WP!="undefined"&&WP.bio)?WP.bio[(z|0)*OWN+(x|0)]:0;if(k=="rock"&&rr*7%1>(bio==2?.3:bio==4?.6:.7))return;const i=j++;
   let s;if(k=="rock")s=[w*.78,h*.85,w*.78];else if(k=="bush")s=[w*.8,h*1.15,w*.8];else if(k=="cactus")s=[h*.55,h*.9,h*.55];else if(k=="volc")s=[h*.9,h*.95,h*.9];else if(k=="stump")s=[h*.9,h*.9,h*.9];else if(k=="mush")s=[h*1.6,h*1.6,h*1.6];else if(k=="pillar")s=[h*.95,h*.95,h*.95];else if(k=="lantern")s=[h*.9,h*.9,h*.9];else if(k=="log")s=[w*.8,h*.9,h*.9];else s=[h*.75,h*.8,h*.75];
   Q.setFromAxisAngle(new THREE.Vector3(0,1,0),rr*6.283);M.compose(P.set(x,gy-.04,z),Q,S.set(s[0],s[1],s[2]));I.setMatrixAt(i,M);const t=T[Math.floor(rr*T.length)%T.length];C.setRGB(t[0],t[1],t[2]);if(k=="rock"){if(bio==2)C.multiply(new THREE.Color(1.15,.98,.78));else if(bio==4)C.multiplyScalar(.45);else if(bio==3)C.multiply(new THREE.Color(.95,1,1.08))}if(k=="bush"){if(bio==7)C.multiply(new THREE.Color(1.35,.85,1.7));else if(bio==1)C.multiply(new THREE.Color(1.5,1.05,.5));else if(bio==5)C.multiplyScalar(.8);else if(bio==3)C.multiply(new THREE.Color(.9,1,1.1))}I.setColorAt(i,C)});
  I.count=j;I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true}
 for(const k in P3.m)if(!acc[k]){P3.m[k].count=0}}
{const _p=w3Props;w3Props=function(px,py){const k0=W3.lastP;const r=_p.apply(this,arguments);if(W3.lastP!==k0){try{p3Sync()}catch(e){if(!P3.err){P3.err=String(e);console.error("p3",e)}}}return r}}
// 夜晚：草、野花、蕨類、落葉、3D 道具、崖壁垂藤跟著降亮偏藍（原本 Lambert 草葉法線朝上，夜晚仍是鮮綠）
{const _l=w3Light;w3Light=function(t){const r=_l.apply(this,arguments);try{const nt=Math.max(0,Math.min(1,(OW.dk||0)/.55)),L=[];
  if(W3.gi)L.push([W3.gi.material,1]);if(typeof FW2!="undefined"&&FW2.mesh)L.push([FW2.mesh.material,1]);if(typeof FN!="undefined"){if(FN.f)L.push([FN.f.material,1]);if(FN.l)L.push([FN.l.material,1])}
  if(P3.mt)for(const k in P3.mt)L.push([P3.mt[k],1]);
  for(const[m]of L){if(!m||!m.color)continue;const p3=P3.mt&&Object.values(P3.mt).includes(m),k=p3?.45:1;m.color.setRGB(1-nt*.52*k,1-nt*.46*k,1-nt*.22*k)}}catch(e){}return r}}
// 地形夜晚降亮：所有地形著色（含草色、道路、城鎮鋪面）之後，依夜晚程度往冷暗調整。原本夜晚草地與道路仍很亮很綠。
const NTU={uNtM:{value:0}};
function ntPatch(m){if(!m||m.userData.nt||!m.userData.slp)return;m.userData.nt=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);sh.uniforms.uNtM=NTU.uNtM;const A="#include <color_fragment>";if(sh.fragmentShader.indexOf(A)<0)return;
  sh.fragmentShader=sh.fragmentShader.replace("void main() {","uniform float uNtM;\nvoid main() {").replace(A,A+`
  {float lu=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 c=mix(diffuseColor.rgb,vec3(lu),.35)*vec3(.6,.66,.92);diffuseColor.rgb=mix(diffuseColor.rgb,c,uNtM);}`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|nt";m.needsUpdate=true;
 try{if(typeof TRN!='undefined'&&TRN.far){const f=TRN.far.material;f.customProgramCacheKey=()=>'w3far|rk2|slp|nt';f.needsUpdate=true}}catch(e){}}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.tm&&W3.tm.userData.slp&&!W3.tm.userData.nt)ntPatch(W3.tm);NTU.uNtM.value=Math.max(0,Math.min(1,(OW.dk||0)/.55))}catch(e){}return _w.apply(this,arguments)}}
// 沒有貼圖的 THREE.Points 會畫成方塊（近看很明顯）：每 2 秒掃描大世界／地城／室內場景，補上共用圓形柔邊貼圖
function p3Dot(){if(P3.dot)return P3.dot;const c=document.createElement("canvas");c.width=c.height=32;const x=c.getContext("2d"),g=x.createRadialGradient(16,16,0,16,16,15);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.45,"rgba(255,255,255,.65)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,32,32);return P3.dot=new THREE.CanvasTexture(c)}
setInterval(()=>{try{if(typeof THREE=="undefined")return;const sc=[window.W3&&W3.sc,typeof DG!="undefined"&&DG.sc,typeof INR!="undefined"&&INR.sc];for(const s of sc){if(!s)continue;s.traverse(o=>{if(o.isPoints&&o.material&&o.material.isPointsMaterial&&!o.material.map){o.material.map=p3Dot();o.material.transparent=true;o.material.needsUpdate=true}})}}catch(e){}},2000);
// 山體散石（RK3）加三向投影岩紋（自然岩紋貼圖），大型尖岩不再像一塊塊白色塑膠
const RKT={uRkT:{value:null}};
function rkTriPatch(m){if(!m||m.userData.tri)return;m.userData.tri=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);sh.uniforms.uRkT=RKT.uRkT;if(sh.fragmentShader.indexOf("vRkW")<0)return;
  sh.fragmentShader=sh.fragmentShader.replace("void main() {","uniform sampler2D uRkT;\nvoid main() {").replace("#include <color_fragment>",`#include <color_fragment>
  {vec3 bw=pow(abs(normalize(vRkN)),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 P=vRkW*.18;float t=texture2D(uRkT,P.yz).r*bw.x+texture2D(uRkT,P.xz).r*bw.y+texture2D(uRkT,P.xy).r*bw.z;
   float t2=texture2D(uRkT,P.zy*.31+.4).r*bw.x+texture2D(uRkT,P.zx*.31+.2).r*bw.y+texture2D(uRkT,P.yx*.31+.7).r*bw.z;diffuseColor.rgb*=.5+.75*mix(t,t2,.4);}`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|tri";m.needsUpdate=true}
{const _w=w3Frame;w3Frame=function(){try{if(typeof RK3!="undefined"&&RK3.mat&&!RK3.mat.userData.tri&&typeof TW!="undefined"&&TW.mats&&typeof lm3RockMat=="function"){lm3RockMat();const t=TW.mats.rock.map.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;RKT.uRkT.value=t;rkTriPatch(RK3.mat)}}catch(e){}return _w.apply(this,arguments)}}
