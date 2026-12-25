// ===== v325 寶可夢大小改用圖鑑真實身高（壓縮）＋朝向修正 =====
// 1. PKH：圖鑑身高（公寸，#1–1025）。顯示身高 = 1.15×√(真實公尺)，夾在 .5–4.2 m（皮卡丘 ≈.73、噴火龍 ≈1.5、大岩蛇 ≈3.4、吼鯨王頂到 4.2）；傳說至少 2.1；擬王種 ×2.2（上限 8）。
// 2. 野生：戰鬥中（O3.fb）看著正在打的夥伴，不是看主角；警戒時看主角；閒晃時維持原方向。
// 3. 夥伴：走動時朝移動方向；停下來時慢慢轉向主角（3 m 外）或戰鬥對手，不再固定朝世界某一方向。
// 4. 橫向對戰：鏡頭仍以 1.6 m 取景，但模型依真實身高縮放（.55–1.22 倍），小隻看起來小、大隻看起來大。
// 5. 姿勢：舊規則「選比較站著的」常選到綁定姿勢（躺平、背朝上、蛇類立成一根棍子）。全 968 個模型逐一算繪比對後，改成預設用檔案本身的姿勢，
//    只有檔案姿勢是細長直立棍（高/寬>2.6 而綁定姿勢不是）或扁平躺下（<.3）時才換綁定姿勢；PKPOSE 是逐隻目視確認後的例外。
const PKPOSE={13:0,23:0,24:0,25:1,136:1,152:0,384:0,679:0,694:1};
d3Upright=function(o){const sk=[];o.traverse(n=>{if(n.isSkinnedMesh&&!sk.includes(n.skeleton))sk.push(n.skeleton)});if(!sk.length)return;const bones=[...new Set(sk.flatMap(k=>k.bones))],save=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
 const up=()=>{const z=d3BBox(o).getSize(new THREE.Vector3());return z.y/Math.max(.001,Math.max(z.x,z.z))};const id=o.userData.pkId,f=id!=null?PKPOSE[id]:null;const a=up();if(f===0)return;sk.forEach(k=>k.pose());const b=up();
 const useB=f===1||(a>2.6&&b<1.8)||(a<.3&&b>.5);if(!useB)bones.forEach((bn,i)=>{bn.position.copy(save[i][0]);bn.quaternion.copy(save[i][1]);bn.scale.copy(save[i][2])});o.updateMatrixWorld(true)}
const PKH=[7,10,20,6,11,17,5,10,16,3,7,11,3,6,10,3,11,15,3,7,3,12,20,35,4,8,6,10,4,8,13,5,9,14,6,13,6,11,5,10,8,16,5,8,12,3,10,10,15,2,7,4,10,8,17,5,10,7,19,6,10,13,9,13,15,8,15,16,7,10,17,9,16,4,10,14,10,17,12,16,3,10,8,14,18,11,17,9,12,3,15,13,16,15,88,10,16,4,13,5,12,4,20,4,10,15,14,12,6,12,10,19,11,10,22,4,12,6,13,8,11,13,15,14,11,13,15,14,9,65,25,3,3,10,8,9,8,4,10,5,13,18,21,17,16,20,18,40,22,20,4,9,12,18,5,9,17,6,11,23,8,18,7,16,10,14,5,11,18,5,12,3,3,3,3,6,2,15,6,8,14,4,4,8,12,11,4,6,8,8,3,8,12,4,14,9,10,5,20,7,5,13,15,6,12,15,11,92,6,14,5,18,6,15,9,6,18,7,8,4,11,6,6,9,9,21,17,6,14,18,5,11,6,14,12,7,14,4,6,7,12,15,19,21,20,6,12,20,52,38,6,5,9,17,4,9,19,4,7,15,5,10,4,5,3,6,10,7,12,5,12,15,5,10,13,3,7,6,12,4,8,16,5,8,4,12,8,14,20,5,8,8,6,10,15,10,23,2,10,6,11,5,6,4,9,21,6,13,6,15,4,4,7,6,3,4,17,8,18,20,145,7,19,5,7,9,11,7,11,20,4,13,4,11,13,27,10,12,4,9,6,11,5,15,10,15,7,15,6,62,3,10,6,11,8,16,20,6,12,6,7,15,8,11,14,4,17,18,10,6,6,11,15,6,12,16,17,18,19,14,20,45,35,70,3,17,4,11,22,5,9,12,4,8,17,3,6,12,5,10,3,10,5,9,14,2,9,9,16,5,13,2,5,9,3,12,4,7,11,4,5,3,9,12,4,12,4,12,9,9,5,10,2,4,10,5,13,5,6,6,5,10,7,14,19,6,7,12,8,20,8,13,7,13,14,4,12,10,10,22,11,12,17,24,20,18,16,15,19,10,8,20,25,9,16,14,22,13,3,3,3,3,54,42,17,37,45,15,4,3,15,2,32,4,6,8,33,5,10,16,5,8,15,5,11,4,9,12,4,11,6,11,6,10,6,10,6,11,3,6,12,8,16,4,9,17,4,9,3,7,11,6,12,14,5,8,15,13,14,3,5,12,4,12,25,3,7,5,11,10,7,10,15,6,13,10,3,14,6,11,14,5,17,7,12,5,14,6,19,7,16,4,5,4,7,15,3,6,10,5,13,4,11,13,6,19,4,5,10,2,6,12,22,12,1,8,6,10,3,6,6,2,12,21,5,10,3,6,10,6,10,18,5,26,11,4,8,7,9,14,16,10,28,5,16,16,5,15,5,12,14,3,8,14,18,11,16,21,19,20,15,15,32,29,15,30,14,6,15,4,7,16,4,10,15,3,6,15,4,10,3,7,12,3,3,12,6,15,1,2,11,9,17,6,21,12,3,6,8,8,17,2,8,4,8,4,15,5,13,5,18,5,13,5,10,8,25,13,27,10,8,2,3,3,8,20,2,4,15,4,9,10,20,5,15,30,58,50,7,5,17,3,7,16,4,7,18,4,6,18,3,6,11,4,7,4,5,15,6,17,6,1,2,5,8,2,4,7,10,25,3,18,3,9,2,10,6,12,5,21,3,7,12,1,15,20,5,20,5,13,3,19,23,3,4,20,3,2,9,30,39,6,12,16,18,12,19,13,2,1,34,40,12,24,18,38,92,3,55,24,10,7,6,36,55,18,15,2,25,3,7,21,3,6,14,3,7,19,3,6,2,8,22,4,4,4,6,12,4,5,6,13,3,10,3,10,3,11,28,2,3,4,22,38,8,5,13,4,16,7,30,6,16,1,2,4,6,21,4,8,15,16,8,10,8,15,16,2,3,30,3,3,13,25,14,9,3,12,30,18,23,23,20,18,5,14,30,28,29,200,6,19,18,12,21,22,20,11,18,18,24,30,13,25,16,4,9,15,4,10,16,5,12,18,5,10,3,10,2,10,3,4,9,3,3,3,5,3,6,14,6,4,6,23,6,15,16,3,12,4,14,5,11,2,7,6,12,9,19,13,3,9,2,3,2,19,4,7,7,12,12,15,13,13,10,18,16,25,7,15,6,20,16,12,45,25,120,3,12,18,32,36,20,22,12,12,14,32,23,9,6,18,13,12,16,5,8,21,3,12,15,19,27,4,20,14,25,35,35,15,4,1,2,18,10,14,12,20,18,35,52,15,16,2,3];
function pkRealH(id){const v=PKH[(id|0)-1];return(v||10)/10}
function pkTH(id,king){let T=Math.min(4.2,Math.max(.5,1.15*Math.sqrt(pkRealH(id))));if(LG.includes(id))T=Math.max(2.1,T);if(king)T=Math.min(8,T*2.2);return T}
function pkBF(id){return Math.min(1.22,Math.max(.55,Math.pow(pkTH(id)/1.45,.75)))}
function pkTurn(a,b,k){let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));return a+d*Math.min(1,k)}
// 野生
{const _w=wdStep;wdStep=function(tm){const r=_w.apply(this,arguments);try{const fb=typeof O3!="undefined"&&O3.fb,dt=1/60;
 for(const[w,A]of WD.m){if(!A.ok)continue;if(A.h0==null)A.h0=A.h;const T=pkTH(A.id,w.king);A.root.scale.setScalar(T/A.h0);A.h=T;
  if(fb&&fb.w===w&&O3.cp){const p=O3.cp,mv=Math.hypot(w.vx||0,w.vy||0)>.05;if(!mv||fb.t<.5){A.yaw=pkTurn(A.yaw,Math.atan2(p.x-w.x,p.y-w.y),dt*10);A.root.rotation.y=A.yaw}}}}catch(e){}return r}}
// 夥伴
{const _s=w3ObjStep;w3ObjStep=function(tm){const r=_s.apply(this,arguments);try{const A=W3A.comp,p=O3.cp;if(A&&A.ok&&A.root.visible&&p){const m=G.mons[O3.cu]||o3CM();
  if(A.h0==null)A.h0=A.h;const T=Math.min(2.8,pkTH(A.id))*((typeof o3Dm=="function"&&m&&o3Dm(m))?2:1);A.root.scale.setScalar(T/A.h0);
  const t=tm/1000,dt=Math.min(.05,t-(A.pdT||t));A.pdT=t;const mv=Math.hypot(p.vx||0,p.vy||0)>.15;
  if(A.cy==null)A.cy=A.yaw||0;
  if(mv)A.cy=pkTurn(A.cy,Math.atan2(p.vx,p.vy),dt*9);
  else{const fb=O3.fb;let tx=null,tz=null;if(fb&&fb.w){tx=fb.w.x;tz=fb.w.y}else if(Math.hypot(OW.px-p.x,OW.py-p.y)>3){tx=OW.px;tz=OW.py}
   if(tx!=null)A.cy=pkTurn(A.cy,Math.atan2(tx-p.x,tz-p.y),dt*(fb?10:2.5))}
  A.yaw=A.cy;A.root.rotation.y=A.cy}}catch(e){}return r}}
// 橫向對戰
{const _l=sv3Loop;sv3Loop=function(){try{for(const k in SV3.A){const A=SV3.A[k];if(A&&A.ok&&!A.bsz&&A.body&&A.body.children[0]){A.bsz=1;const q=A.body.children[0],f=pkBF(A.id);q.scale.multiplyScalar(f);q.position.multiplyScalar(f)}}}catch(e){}return _l.apply(this,arguments)}}
// 6. 朝向：PKYF 是目視確認「正面朝 -Z（背對）」的模型，載入時先轉 180°，讓所有模型的臉都朝 +Z（移動方向）。
const PKYF={25:Math.PI};
// 蛇／蟲類檔案姿勢是直立的一根：往前放倒成趴在地上（頭朝 +Z）
const PKROT={13:[1.5708,0],23:[1.5708,0],24:[1.5708,0],336:[1.5708,0],350:[1.5708,0],603:[1.5708,0],25:[0,Math.PI]};
{const _m=d3Model;d3Model=function(id){return _m.apply(this,arguments).then(g=>{try{g.scene.userData.pkId=id}catch(e){}return g})}}
{const _f=d3Fit;d3Fit=function(A,q){try{const id=q.userData.pkId!=null?q.userData.pkId:A&&A.id;if(id!=null&&q.userData.pkId==null)q.userData.pkId=id;if(!q.userData.pkF&&(PKYF[id]||PKROT[id])){q.userData.pkF=1;if(PKROT[id]){q.rotation.x+=PKROT[id][0];q.rotation.z+=PKROT[id][1]}if(PKYF[id])q.rotation.y+=PKYF[id]}}catch(e){}return _f.apply(this,arguments)}}

// ===== v328 靜態 T 字模型放下手臂 =====
// 968 個模型裡 376 個是沒有骨架的靜態網格，其中一批是 T 字姿勢（木守宮、小火焰猴、雙斧戰龍、闖拳兔、引夢貘人、迷唇姐…）。
// 載入時（每種只做一次、在快取的原始場景上，之後所有 clone 共用）找肩膀高度帶：各高度帶 97 百分位寬度最大處＝手臂、往下 30% 內最窄＝軀幹半寬，
// 手臂帶上下最多 2 格（1/24 身高）；軀幹外側的手臂頂點繞肩點往下轉 1.2 rad（肩部 10% 身高內平滑過渡），法線同轉。
// 只套用目視確認過的 PKARM；耳朵／袖子跟手臂同高的（花椰猴一族、戰舞郎、猛火猴、投摔鬼…）會變形，不放進來。
const PKARM={96:1,97:1,106:1,124:1,125:1,126:1,186:1,202:1,217:1,240:1,252:1,294:1,326:1,352:1,354:1,360:1,390:1,453:1,504:1,505:1,552:1,555:1,611:1,612:1,765:1,815:1};
var pkArmInfo;pkArmInfo=function(o){o.updateMatrixWorld(true);const P=[];const meshes=[];o.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&m.geometry&&m.geometry.attributes.position){meshes.push(m);const a=m.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<a.count;i+=1){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z)}}});
 const n=P.length/3;if(n<50)return null;let mnY=1e9,mxY=-1e9,sx=0;for(let i=0;i<n;i++){mnY=Math.min(mnY,P[i*3+1]);mxY=Math.max(mxY,P[i*3+1]);sx+=P[i*3]}const H=mxY-mnY,x0=sx/n;const B=24,W=new Array(B).fill(0).map(()=>[]);
 for(let i=0;i<n;i++){const b=Math.min(B-1,Math.floor((P[i*3+1]-mnY)/H*B));W[b].push(Math.abs(P[i*3]-x0))}
 const pw=a=>{if(!a.length)return 0;a.sort((p,q)=>p-q);return a[Math.floor(a.length*.97)]};const w=W.map(pw);
 let bs=-1,bw=0;for(let b=Math.floor(B*.35);b<Math.floor(B*.9);b++)if(w[b]>bw){bw=w[b];bs=b}
 let wt=1e9;for(let b=Math.max(0,bs-Math.round(B*.3));b<=bs-2;b++)if(W[b].length>20)wt=Math.min(wt,w[b]);
 const thr=wt+.55*(bw-wt);let b0=bs,b1=bs;while(b0>0&&w[b0-1]>thr)b0--;while(b1<B-1&&w[b1+1]>thr)b1++;b0=Math.max(b0,bs-2);b1=Math.min(b1,bs+2);const ys=mnY+(bs+.5)/B*H,y0=mnY+b0/B*H-.02*H,y1=mnY+(b1+1)/B*H+.02*H;return{H,x0,ys,wt,y0,y1,b0,b1,wa:bw,ratio:bw/Math.max(1e-3,wt),meshes:meshes.length,n,w:w.map(v=>+v.toFixed(3))}};var pkArmDrop;pkArmDrop=function(o,ang){const I=pkArmInfo(o);if(!I||I.ratio<1.5)return I;const{H,x0,ys,wt,y0,y1}=I;const th=ang||1.2;
 const inv=new THREE.Matrix4(),v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3(),nmi=new THREE.Matrix3();
 o.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh)return;const g=m.geometry,a=g.attributes.position,N=g.attributes.normal;inv.copy(m.matrixWorld).invert();nm.getNormalMatrix(m.matrixWorld);nmi.getNormalMatrix(inv);
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);const dx=v.x-x0,ax=Math.abs(dx);if(ax<=wt*.9||v.y<y0||v.y>y1)continue;
   const s=Math.min(1,(ax-wt*.9)/(.1*H)),w=s*s*(3-2*s),sg=Math.sign(dx),px=x0+sg*wt*.9,py=ys,an=-sg*th*w,c=Math.cos(an),sn=Math.sin(an),rx=v.x-px,ry=v.y-py;
   v.x=px+rx*c-ry*sn;v.y=py+rx*sn+ry*c;v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z);
   if(N){nv.fromBufferAttribute(N,i).applyMatrix3(nm);const nx=nv.x*c-nv.y*sn,ny=nv.x*sn+nv.y*c;nv.set(nx,ny,nv.z).applyMatrix3(nmi).normalize();N.setXYZ(i,nv.x,nv.y,nv.z)}}
  a.needsUpdate=true;if(N)N.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()});I.done=1;return I};
{const _m=d3Model;d3Model=function(id){return _m.apply(this,arguments).then(g=>{try{if(PKARM[id]&&g&&g.scene&&!g.scene.userData.armd){g.scene.userData.armd=1;pkArmDrop(g.scene,1.2)}}catch(e){}return g})}}
