// ===== v336 演員站位與舞台清場 =====
// 掃描 72 場戲的 326 個站位，185 個有問題（卡在廢墟／房屋道具裡、陡坡、樹冠或岩石裡、兩人重疊）。
// 1) STGG（layer_stage_data.js）：離線烘焙的「道具格圖」，16×16 m 一塊、0.5 m 一格、1 bit＝這格地面以上 0.25–2.2 m 有固定道具網格。
//    重烤：python3 tests/stage_bake.py（世界道具位置有改時）。
// 2) stgFix：演員生成／place／move 的目標先過這裡，原位乾淨就不動，否則在 4.5 m 內挑成本最低的點
//    （道具、不可走、陡坡、高低差、和別人太近、離原位遠）。鏡頭與特效用的地點名稱（sxAt）不變，只有人移動。
// 3) stgClear：演出中把擋到演員身體、以及鏡頭到人之間的自然物實例（樹、岩石、灌木，只處理 W3.sc 直屬 InstancedMesh）縮成 0，演完還原。
const STAGE={on:1,hid:new Map(),sig:"",t:0,geo:new WeakMap(),n:0};
function stgBlk(x,y){if(typeof STGG=="undefined")return 0;const tx=Math.floor(x/16),ty=Math.floor(y/16),k=tx+","+ty;let g=STAGE["g"+k];if(g===undefined){const s=STGG[k];g=null;if(s){const b=atob(s);g=new Uint8Array(128);for(let i=0;i<128;i++)g[i]=b.charCodeAt(i)}STAGE["g"+k]=g}
 if(!g)return 0;const i=Math.floor((y-ty*16)*2)*32+Math.floor((x-tx*16)*2);return g[i>>3]>>(i&7)&1}
function stgRad(k){const A=k!="pc"&&SXR.act[k];if(A&&(A.pk||A.bb))return Math.min(1.6,Math.max(.35,(A.h||1.6)*.32));return .3}
// 成本：0＝完全乾淨
function stgCost(x,y,R,oth,g0){let c=0;const N=R>.6?12:8;if(stgBlk(x,y))c+=6;for(let i=0;i<N;i++){const a=i/N*6.283;if(stgBlk(x+Math.cos(a)*(R+.15),y+Math.sin(a)*(R+.15)))c+=6/N}
 try{if(!owFree(x,y))c+=9}catch(e){}
 const g=o3G(x,y);let sl=0;for(let i=0;i<8;i++){const a=i*.785;sl=Math.max(sl,Math.abs(o3G(x+Math.cos(a)*.6,y+Math.sin(a)*.6)-g))}if(sl>.32)c+=(sl-.32)*6;
 if(g0!=null){const dh=Math.abs(g-g0);if(dh>.8)c+=Math.min(2.4,(dh-.8)*1.5)}
 for(const o of oth){const d=Math.hypot(o.x-x,o.y-y),m=o.r+R+.35;if(d<m)c+=(m-d)*9}return c}
function stgOthers(key){const L=[];if(key!="pc")L.push({x:OW.px,y:OW.py,r:.3});for(const k in SXR.act){if(k==key)continue;const A=SXR.act[k],m=A.mv;if(A.g&&A.g.visible===false)continue;L.push({x:m?m.x:A.x,y:m?m.y:A.y,r:stgRad(k)})}return L}
function stgFix(p,key,o){try{if(!STAGE.on||!p||!isFinite(p.x)||typeof OW=="undefined"||!OW.T)return p;const R=o&&o.R||stgRad(key),oth=stgOthers(key);let g0=null;try{g0=o3G(p.x,p.y)}catch(e){}
  // 高低差以「其他人的高度」為準（一起說話的人要站在差不多的高度）
  if(oth.length){let s=0,n=0;for(const q of oth)if(Math.hypot(q.x-p.x,q.y-p.y)<9){s+=o3G(q.x,q.y);n++}if(n)g0=s/n}
  const c0=stgCost(p.x,p.y,R,oth,g0);if(c0<.35)return p;let b=null,bc=c0-.3;const mx=o&&o.max||4.5;
  for(let r=.5;r<=mx;r+=.5){if(r*.45>=bc)break;const n=Math.max(8,Math.round(r*9));for(let i=0;i<n;i++){const a=i/n*6.283+r,x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r,c=stgCost(x,y,R,oth,g0)+r*.45;if(c<bc){bc=c;b={x,y}}}}
  if(b)STAGE.n++;return b||p}catch(e){return p}}
{const _s=sxSpawn;sxSpawn=function(o){try{if(o&&STAGE.on){const key=o.k||(o.bb?o.bb:o.pk?"pk"+o.pk:o.who),p=sxAt(o.at);const R=o.pk?Math.min(1.6,Math.max(.35,(o.h||1.6)*.32)):0;
   o=Object.assign({},o,{at:stgFix(p,key,{R,max:SXR.on?4.5:1.8})})}}catch(e){}return _s.call(this,o)}}
// 場景一開始，主角自己也先站到平地上（玩家可能停在斜坡或廢墟邊），由定場鏡頭蓋過
{const _sc=sxScene;sxScene=function(){STAGE.nw=1;return _sc.apply(this,arguments)}}
{const _s=sxStep;sxStep=async function(st,opt){try{if(STAGE.on&&STAGE.nw&&SXR.on&&st&&!st.if&&(st.spawn||st.cam||st.say||st.place)){STAGE.nw=0;if(!(st.place&&st.place.pc)){const p=stgFix({x:OW.px,y:OW.py},"pc",{max:3.5});if(p.x!==OW.px||p.y!==OW.py){OW.px=p.x;OW.py=p.y;try{N12.lp=null}catch(e){}}}}
  if(STAGE.on&&st&&!st.if){
   if(st.place){const pl={};for(const k in st.place){let p=sxAt(st.place[k]);if(k=="pc"||SXR.act[k])p=stgFix(p,k);pl[k]={x:p.x,y:p.y};if(k=="pc"){OW.px=p.x;OW.py=p.y}else if(SXR.act[k]){SXR.act[k].x=p.x;SXR.act[k].y=p.y}}st=Object.assign({},st,{place:pl})}
   else if(st.move){const got=[];const L=[].concat(st.move).map(m=>{let p=sxAt(m.to);if(m.who=="pc"||SXR.act[m.who]){p=stgFix(p,m.who);for(const q of got){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<.95){const a=d>.05?Math.atan2(p.y-q.y,p.x-q.x):got.length*2.1;p={x:q.x+Math.cos(a)*1,y:q.y+Math.sin(a)*1}}}got.push(p)}return Object.assign({},m,{to:{x:p.x,y:p.y}})});st=Object.assign({},st,{move:L})}
  }}catch(e){}return _s.call(this,st,opt)}}
// 主線「談話」目標跟著人（人可能被挪開 1–2 m）
{const _g=sxGoal;sxGoal=function(){const g=_g.apply(this,arguments);try{if(g&&g.who&&STAGE.on){const st=sxStepNow(),A=st&&SXR.act[st.k2||st.who];if(A&&st.k=="talk")g.at={x:A.x,y:A.y}}}catch(e){}return g}}

// ---------- 舞台清場 ----------
function stgGeo(m){let q=STAGE.geo.get(m.geometry);if(q)return q;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;q={h:b.max.y,w:Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z)};STAGE.geo.set(g,q);return q}
function stgShow(m,H,keep){const e=m.instanceMatrix.array;let ch=0;for(const[i,a]of H){if(keep&&keep.has(i))continue;const o=i*16;if(e[o]===0&&e[o+5]===0&&e[o+10]===0&&e[o+12]===a[12]&&e[o+14]===a[14]){for(let j=0;j<12;j++)e[o+j]=a[j];ch=1}H.delete(i)}return ch}
function stgClear(){const now=performance.now();if(now-STAGE.t<380)return;if(!window.W3||!W3.sc)return;
 if(!SXR.on||!STAGE.on||SXR.skip){if(STAGE.hid.size&&!SXR.on){STAGE.t=now;for(const[m,R]of STAGE.hid)if(stgShow(m,R.H))m.instanceMatrix.needsUpdate=true;STAGE.hid.clear();STAGE.sig=""}return}
 STAGE.t=now;const P=[[OW.px,OW.py,.3]];for(const k in SXR.act){const A=SXR.act[k];P.push([A.x,A.y,stgRad(k)]);if(A.mv)P.push([A.mv.x,A.mv.y,stgRad(k)])}
 let C=null;const ct=SXR.ct,cc=SXR.cc;if(ct&&cc&&(ct.shot=="close"||ct.shot=="over"||ct.shot=="two")&&cc.p.distanceTo(cc.t)<8)C=[cc.p.x,cc.p.y,cc.p.z,cc.t.x,cc.t.y-.55,cc.t.z];
 let ver=0;for(const c of W3.sc.children)if(c.isInstancedMesh&&!c.userData.ild)ver+=c.instanceMatrix.version+c.count;
 const sig=P.map(p=>Math.round(p[0]*2)+","+Math.round(p[1]*2)).join(";")+"|"+(C?C.map(v=>Math.round(v*1.5)).join(","):"")+"|";if(sig+ver===STAGE.sig)return;
 const cx=cc?cc.t.x:OW.px,cz=cc?cc.t.z:OW.py;
 for(const m of W3.sc.children){if(!m.isInstancedMesh||m.userData.ild||!m.count||!m.geometry||!m.geometry.attributes.position)continue;const G=stgGeo(m);const e=m.instanceMatrix.array,R=STAGE.hid.get(m),H=R?R.H:new Map(),keep=new Set();let ch=0;
  for(let i=0;i<m.count;i++){const o=i*16,x=e[o+12],z=e[o+14];const dx0=x-cx,dz0=z-cz;if(dx0*dx0+dz0*dz0>1600)continue;let a=null;if(e[o]===0&&e[o+5]===0&&e[o+10]===0){a=H.get(i);if(!a||a[12]!==x||a[14]!==z)continue}
   const M=a||e,q=a?0:o,sx=Math.hypot(M[q],M[q+1],M[q+2]),sy=Math.hypot(M[q+4],M[q+5],M[q+6]),h=G.h*sy;if(h<.5)continue;const r=G.w*sx,tall=h>2.4;let hit=0;
   for(const p of P){if(Math.hypot(p[0]-x,p[1]-z)<(tall?r*.8+1.1:r*.85+.35)+p[2]){hit=1;break}}
   if(!hit&&C){const ax=C[3]-C[0],az=C[5]-C[2],L=ax*ax+az*az||1;let u=((x-C[0])*ax+(z-C[2])*az)/L;u=Math.max(-.05,Math.min(1,u));const d=Math.hypot(C[0]+ax*u-x,C[2]+az*u-z);if(d<r*.9+.3&&e[o+13]+h>C[1]+(C[4]-C[1])*u-.25)hit=1}
   if(hit){keep.add(i);if(!a){H.set(i,Array.from(e.subarray(o,o+16)));for(let j=0;j<12;j++)e[o+j]=0;ch=1}}}
  if(H.size>keep.size&&stgShow(m,H,keep))ch=1;if(ch)m.instanceMatrix.needsUpdate=true;if(H.size)STAGE.hid.set(m,{H});else STAGE.hid.delete(m)}
 for(const m of STAGE.hid.keys())if(m.parent!==W3.sc)STAGE.hid.delete(m);
 ver=0;for(const c of W3.sc.children)if(c.isInstancedMesh&&!c.userData.ild)ver+=c.instanceMatrix.version+c.count;STAGE.sig=sig+ver}
{const _f=w3Frame;w3Frame=function(){try{stgClear()}catch(e){if(!STAGE.er){STAGE.er=1;console.error("stage",e)}}return _f.apply(this,arguments)}}
// 演出中不會被路邊訓練家／野生寶可夢闖入開戰（只有劇本自己的戰鬥 sxBattle 可以）
{const _b=sxBattle;sxBattle=async function(){STAGE.bt=(STAGE.bt||0)+1;try{return await _b.apply(this,arguments)}finally{STAGE.bt--}}}
{const _s=start;start=function(k){try{if(S=="world"&&SXR.on&&!STAGE.bt&&(k=="wild"||k=="trainer")){STX=null;OW.cd=5;return}}catch(e){}return _s.apply(this,arguments)}}
