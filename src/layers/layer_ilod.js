// ===== v326 卡頓／當機：大量實例（樹、岩石、灌木）的距離分級＋畫面外剔除 =====
// 實測大世界每幀 250–330 萬面（主畫面＋陰影）、400–800 次繪製；最大宗是樹（每棵 950 面 ×1000–1500 棵）和岩石／灌木（540 面 ×700–1100），
// 而且 frustumCulled=false：背後、遠處、畫面外全部照畫，陰影再畫一次。
// 做法：原本的 InstancedMesh 不動（其他程式照舊寫入），移到圖層 3（主鏡頭和陰影都看不到），另建兩個代理：
//   近（<ILD.near m，或在畫面內）＝原模型＋陰影；遠＝頂點聚類減面版（約 1/4–1/6 面數），不投影；畫面外且超過 22 m 的不畫。
// 每 0.25 秒或鏡頭移動 4 m／轉向時重新分配。含自訂實例屬性（InstancedBufferAttribute）的網格不處理。
const ILD={L:new Map(),t:0,cx:1e9,cz:0,cy:0,yaw:0,near:42,fade:150,F:null,M:null,on:1};
function ildSimplify(geo,N){const P=geo.attributes.position;if(!P)return null;const n=P.count,idx=geo.index?geo.index.array:null,triN=(idx?idx.length:n)/3;
 if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox,sz=new THREE.Vector3();bb.getSize(sz);const cs=Math.max(sz.x,sz.y,sz.z)/N||1;
 const groups=geo.groups&&geo.groups.length?geo.groups:[{start:0,count:idx?idx.length:n,materialIndex:0}];
 const names=Object.keys(geo.attributes),A=names.map(k=>geo.attributes[k]);const cl=new Map(),acc=[],cnt=[],vmap=new Int32Array(n).fill(-1);
 const out=[],og=[];
 for(const g of groups){const gs=out.length;for(let t=g.start;t<g.start+g.count;t+=3){const tri=[];for(let j=0;j<3;j++){const vi=idx?idx[t+j]:t+j;
    const key=g.materialIndex+"|"+Math.floor((P.getX(vi)-bb.min.x)/cs)+","+Math.floor((P.getY(vi)-bb.min.y)/cs)+","+Math.floor((P.getZ(vi)-bb.min.z)/cs);
    let c=cl.get(key);if(c==null){c=acc.length;cl.set(key,c);acc.push(A.map(a=>new Float32Array(a.itemSize)));cnt.push(0)}
    if(vmap[vi]!==c){vmap[vi]=c;const ac=acc[c];A.forEach((a,ai)=>{for(let q=0;q<a.itemSize;q++)ac[ai][q]+=a.array[vi*a.itemSize+q]});cnt[c]++}tri.push(c)}
   if(tri[0]!==tri[1]&&tri[1]!==tri[2]&&tri[0]!==tri[2])out.push(tri[0],tri[1],tri[2])}
  og.push({start:gs,count:out.length-gs,materialIndex:g.materialIndex})}
 if(out.length/3>triN*.7||out.length<3)return null;
 const g2=new THREE.BufferGeometry();names.forEach((k,ai)=>{const a=A[ai],arr=new Float32Array(acc.length*a.itemSize);for(let c=0;c<acc.length;c++)for(let q=0;q<a.itemSize;q++)arr[c*a.itemSize+q]=acc[c][ai][q]/Math.max(1,cnt[c]);
  if(k==="normal")for(let c=0;c<acc.length;c++){const x=arr[c*3],y=arr[c*3+1],z=arr[c*3+2],l=Math.hypot(x,y,z)||1;arr[c*3]=x/l;arr[c*3+1]=y/l;arr[c*3+2]=z/l}
  g2.setAttribute(k,new THREE.BufferAttribute(arr,a.itemSize,a.normalized))});
 g2.setIndex(out);og.forEach(g=>g.count&&g2.addGroup(g.start,g.count,g.materialIndex));g2.computeBoundingSphere();return g2}
function ildMake(src){const g=src.geometry;for(const k in g.attributes)if(g.attributes[k].isInstancedBufferAttribute)return null;
 const tri=(g.index?g.index.count:g.attributes.position.count)/3;let lo=null;try{lo=ildSimplify(g,tri>800?7:6)}catch(e){lo=null}
 const mk=(geo,sh)=>{const m=new THREE.InstancedMesh(geo,src.material,src.instanceMatrix.count);m.count=0;m.frustumCulled=false;m.castShadow=sh&&src.castShadow;m.receiveShadow=src.receiveShadow;
  if(src.customDepthMaterial)m.customDepthMaterial=src.customDepthMaterial;if(src.customDistanceMaterial)m.customDistanceMaterial=src.customDistanceMaterial;m.renderOrder=src.renderOrder;m.userData.ild=1;
  if(src.instanceColor)m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(src.instanceMatrix.count*3),3);m.onBeforeRender=src.onBeforeRender;return m};
 const R={src,near:mk(g,1),far:lo?mk(lo,0):null,cap:src.instanceMatrix.count,ver:-1,cver:-1,rad:(g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere)).radius,cen:g.boundingSphere.center.clone()};
 src.parent.add(R.near);if(R.far)src.parent.add(R.far);src.layers.set(3);return R}
function ildDrop(R){for(const m of[R.near,R.far])if(m){m.parent&&m.parent.remove(m);m.dispose()}if(R.far)R.far.geometry.dispose();try{R.src.layers.set(0)}catch(e){}}
function ildScan(){for(const c of W3.sc.children){if(!c.isInstancedMesh||c.userData.ild||ILD.L.has(c)||c.userData.ildNo)continue;const g=c.geometry;if(!g||!g.attributes.position)continue;
  const tri=(g.index?g.index.count:g.attributes.position.count)/3;if(tri<200||c.instanceMatrix.count<32){c.userData.ildNo=1;continue}const R=ildMake(c);if(R)ILD.L.set(c,R);else c.userData.ildNo=1}
 for(const[c,R]of ILD.L)if(c.parent!==W3.sc){ildDrop(R);ILD.L.delete(c)}}
function ildPart(R,cam,F){const s=R.src,near=R.near,far=R.far;if(R.cap<s.instanceMatrix.count){ildDrop(R);ILD.L.delete(s);return}
 near.visible=s.visible;if(far)far.visible=s.visible;const n=s.count,M=s.instanceMatrix.array,C=s.instanceColor&&s.instanceColor.array,NM=near.instanceMatrix.array,FM=far&&far.instanceMatrix.array,NC=near.instanceColor&&near.instanceColor.array,FC=far&&far.instanceColor&&far.instanceColor.array;
 const cx=cam.position.x,cz=cam.position.z,nr=ILD.near,nr2=nr*nr,sp=ILD.sp||(ILD.sp=new THREE.Sphere());let a=0,b=0;
 for(let i=0;i<n;i++){const o=i*16,x=M[o+12],y=M[o+13],z=M[o+14],dx=x-cx,dz=z-cz,d2=dx*dx+dz*dz;const sc=Math.hypot(M[o],M[o+1],M[o+2]);
  sp.center.set(x+R.cen.x*sc,y+R.cen.y*sc,z+R.cen.z*sc);sp.radius=R.rad*sc*1.15;const inV=F.intersectsSphere(sp);
  if(d2<nr2&&(inV||d2<484)||!far&&inV){NM.set(M.subarray(o,o+16),a*16);if(NC&&C)NC.set(C.subarray(i*3,i*3+3),a*3);a++}
  else if(far&&inV){FM.set(M.subarray(o,o+16),b*16);if(FC&&C)FC.set(C.subarray(i*3,i*3+3),b*3);b++}}
 near.count=a;near.instanceMatrix.needsUpdate=true;if(near.instanceColor)near.instanceColor.needsUpdate=true;if(far){far.count=b;far.instanceMatrix.needsUpdate=true;if(far.instanceColor)far.instanceColor.needsUpdate=true}}
function ildStep(){if(!ILD.on||typeof W3=="undefined"||!W3.on||!W3.sc||!W3.cam)return;const now=performance.now(),cam=W3.cam;
 if(now-(ILD.ts||0)>2000){ILD.ts=now;try{ildScan()}catch(e){console.error("ild",e)}}
 if(!ILD.L.size)return;const p=cam.position,dir=ILD.dv||(ILD.dv=new THREE.Vector3());cam.getWorldDirection(dir);
 const moved=Math.hypot(p.x-ILD.cx,p.z-ILD.cz)>4||Math.abs(p.y-ILD.cy)>4||dir.dot(ILD.pd||dir)<.985;let dirty=moved;
 for(const[c,R]of ILD.L){if(R.ver!==c.instanceMatrix.version||R.cnt!==c.count){dirty=true}}
 if(!dirty||now-ILD.t<250)return;ILD.t=now;ILD.cx=p.x;ILD.cz=p.z;ILD.cy=p.y;ILD.pd=(ILD.pd||new THREE.Vector3()).copy(dir);
 cam.updateMatrixWorld();const F=ILD.F||(ILD.F=new THREE.Frustum()),PM=ILD.M||(ILD.M=new THREE.Matrix4());
 // 視錐稍微放寬（轉頭時不會看到樹「長出來」）
 // v338：直接用畫面真正的投影矩陣，左右各多 13°、上下各多 8°（原本用 fov×1.45，直拿 102° 會變 148°；更早用固定 50°／1:1，橫螢幕邊緣會缺樹）
 const pj=ILD.pj||(ILD.pj=new THREE.Matrix4());pj.copy(cam.projectionMatrix);const pe=pj.elements;pe[0]=1/Math.tan(Math.min(1.45,Math.atan(1/pe[0])+.227));pe[5]=1/Math.tan(Math.min(1.45,Math.atan(1/pe[5])+.14));PM.multiplyMatrices(pj,cam.matrixWorldInverse);F.setFromProjectionMatrix(PM);
 for(const[c,R]of ILD.L){try{ildPart(R,cam,F);R.ver=c.instanceMatrix.version;R.cnt=c.count}catch(e){console.error("ild",e)}}}
{const _w=w3Frame;w3Frame=function(tm){try{ildStep()}catch(e){}return _w.apply(this,arguments)}}
