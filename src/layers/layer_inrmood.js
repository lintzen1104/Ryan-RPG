// ===== v290 室內氛圍：依房間主題的牆面色調、天花板角落陰影、光線層次、暗角與調色 =====
// 原本所有室內都是近白色灰泥牆＋均勻半球光，畫面平、像樣品屋。
const INRM_T={pc:{w:0xf1e4d2,c:0xe9dccb,hemi:.34,ex:.98,vg:.32},shop:{w:0xe8e2d4,c:0xe2dccd,hemi:.36,ex:1,vg:.28},
 house:{w:0xe6cfae,c:0xd8bf9c,hemi:.26,ex:.95,vg:.42},lib:{w:0xd9bf95,c:0xcbb087,hemi:.22,ex:.92,vg:.48},
 lab:{w:0xc9d5de,c:0xbfcad3,hemi:.3,ex:.96,vg:.36},temple:{w:0xc9ae84,c:0xa88f6a,hemi:.18,ex:.9,vg:.55},gym:{w:0xb8c2cf,c:0xaab3bf,hemi:.3,ex:.98,vg:.36}};
function inrmMood(){const k=INR.k,T=INRM_T[k];if(!T||!INR.sc)return;const sc=INR.sc,W=INR.W,D=INR.D,H=INR.H||4.2;
 // 1) 大面積白色（牆、天花板）依主題染色：只動低彩度、高亮度、尺寸大的網格
 sc.traverse(o=>{if(!o.isMesh||!o.material||!o.material.color||o.isInstancedMesh)return;const m=o.material;if(m.userData&&m.userData.inrm)return;
  const c=m.color,mx=Math.max(c.r,c.g,c.b),mn=Math.min(c.r,c.g,c.b);if(mx<.72||mx-mn>.12)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,s=new THREE.Vector3();b.getSize(s);s.multiply(o.scale);const big=Math.max(s.x,s.y,s.z);if(big<2.6)return;
  const wp=new THREE.Vector3();o.getWorldPosition(wp);const ceil=wp.y>H-.6;const nm=m.clone();nm.userData.inrm=1;nm.color.multiply(new THREE.Color(ceil?T.c:T.w));o.material=nm});
 // 2) 天花板與牆交界、牆角的柔和陰影（貼在牆面上緣）
 try{const tex=dgiDecalTex("ao"),am=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,color:0x000000,opacity:.42,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide});
  const top=(x,z,ry,len)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(len,1.3),am);p.rotation.set(Math.PI,ry,0,"YXZ");p.position.set(x,H-.65,z);sc.add(p)};
  top(0,-D/2+.02,0,W);top(0,D/2-.02,Math.PI,W);top(-W/2+.02,0,Math.PI/2,D);top(W/2-.02,0,-Math.PI/2,D);
  const cm=am.clone();cm.opacity=.3;const corner=(x,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(H*1.0,.9),cm);p.rotation.set(0,ry,Math.PI/2,"YXZ");p.position.set(x,H/2,z);sc.add(p)};
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){corner(sx*(W/2-.02),sz*(D/2-.45),sx<0?Math.PI/2:-Math.PI/2);corner(sx*(W/2-.45),sz*(D/2-.02),sz<0?0:Math.PI)}}catch(e){}
 // 3) 光：半球光降低（讓燈具與窗光有層次）、曝光依主題
 sc.traverse(o=>{if(o.isHemisphereLight)o.intensity=T.hemi;if(o.isAmbientLight)o.intensity=Math.min(o.intensity,.06);if(o.isPointLight)o.intensity*=1.25});
 if(INR.R)INR.R.toneMappingExposure=(INR.R.toneMappingExposure||1)*T.ex;
 // 4) 暗角＋調色（CSS，不額外算繪）
 try{const cv=INR.R.domElement;cv.style.filter="contrast(1.07) saturate(1.08)";let v=document.getElementById("inrVg");const root=cv.parentElement;
  if(!v){v=document.createElement("div");v.id="inrVg";v.style.cssText="position:absolute;inset:0;pointer-events:none;z-index:1"}
  v.style.background=`radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 52%,rgba(20,12,4,${T.vg}) 100%)`;if(root&&v.parentElement!==root)root.insertBefore(v,cv.nextSibling)}catch(e){}}
{const _e=inrEnter;inrEnter=async function(){const r=await _e.apply(this,arguments);try{inrmMood()}catch(e){console.warn("inrm",e)}return r}}
