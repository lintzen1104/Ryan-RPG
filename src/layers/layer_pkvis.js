// ===== v186 寶可夢外觀強化＋方向／大小修正 =====
// 1. 賽璐璐描邊（反向外殼，與主角一致）＋邊緣光＋柔和自發光：大世界野生／坐騎／夥伴、橫向對戰都套用（pkVis）。
// 2. 大小依進化階段（基本型小、最終型大、傳說更大），不再每隻一樣高。
// 3. 野生寶可夢方向：移動時朝移動方向；停下時保持原方向，只有警戒（w.al）或玩家 7 格內才轉頭看玩家。
function pkStage(id){const e=k=>EV[k]!=null&&EV[k]>0;if(LG.includes(id))return 9;const p1=id>1&&e(id-1),p2=p1&&id>2&&e(id-2);const n=e(id);return p2?3:p1?(n?2:3.2):(n?1:0)}
function pkSize(id){const s=pkStage(id);return s==9?2.3:s==3?1.6:s==3.2?1.35:s==2?1.12:s==1?.78:1.2}
function pkVis(root,h){if(!root||root.userData.pv)return;root.userData.pv=1;const ms=[];root.updateMatrixWorld(true);
 root.traverse(n=>{if(!n.isMesh||n.userData.ol)return;ms.push(n)});
 for(const n of ms){const M=Array.isArray(n.material)?n.material:[n.material];
  for(const m of M){if(!m||m.userData.pv)continue;m.userData.pv=1;const ob=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{ob&&ob.call(m,s,r);if(s.fragmentShader.includes("#include <emissivemap_fragment>")&&s.fragmentShader.includes("vViewPosition"))s.fragmentShader=s.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
   {float rimv=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=diffuseColor.rgb*.12+vec3(1.,.96,.9)*rimv*.2;}`)};m.customProgramCacheKey=()=>"pkv"+(m.skinning?1:0)+(m.map?1:0);m.needsUpdate=true}
  // 描邊：與原 mesh 共用幾何／骨架，往法線方向推出（以世界尺度換算）
  const v=new THREE.Vector3();n.getWorldScale(v);const sc=Math.max(1e-4,(v.x+v.y+v.z)/3),w=(h||1)*.014/sc;
  const om=new THREE.MeshBasicMaterial({color:0x17121c,side:THREE.BackSide});om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace("#include <begin_vertex>","vec3 transformed=position+normal*"+w.toFixed(5)+";")};om.customProgramCacheKey=()=>"pko"+w.toFixed(5);
  let o;if(n.isSkinnedMesh){o=new THREE.SkinnedMesh(n.geometry,om);o.bind(n.skeleton,n.bindMatrix)}else o=new THREE.Mesh(n.geometry,om);
  o.userData.ol=1;o.frustumCulled=false;o.castShadow=false;o.renderOrder=-1;o.position.copy(n.position);o.quaternion.copy(n.quaternion);o.scale.copy(n.scale);if(n.parent)n.parent.add(o);
  if(n.morphTargetInfluences)o.morphTargetInfluences=n.morphTargetInfluences}}
// 野生：大小＋方向＋外觀
{const _w=wdStep;wdStep=function(tm){for(const[w,A]of WD.m){if(A.ok){const mv=Math.hypot(w.vx||0,w.vy||0)>.05,near=Math.hypot(w.x-OW.px,w.y-OW.py)<7;
   if(!mv&&!w.al&&!near){A.yawHold=A.yaw}else A.yawHold=null}}
  const r=_w.apply(this,arguments);
  for(const[w,A]of WD.m){if(!A.ok)continue;if(A.yawHold!=null){A.yaw=A.yawHold;A.root.rotation.y=A.yaw}
   const k=pkSize(A.id)*(w.king?4:1)/1.15;A.root.scale.setScalar(k);if(!A.root.userData.pv)pkVis(A.root,A.h)}return r}}
// 坐騎／夥伴
{const _s=w3ObjStep;w3ObjStep=function(tm){const r=_s.apply(this,arguments);try{for(const k of["mount","comp"]){const A=typeof W3A!="undefined"&&W3A[k];const R=A&&(A.root||A.g);if(A&&A.ok&&R&&!R.userData.pv)pkVis(R,A.h||1.5)}}catch(e){}return r}}
// 橫向對戰
{const _l=sv3Loop;sv3Loop=function(){try{for(const k in SV3.A){const A=SV3.A[k];if(A&&A.ok&&A.root&&!A.root.userData.pv)pkVis(A.root,A.H||A.h||1)}}catch(e){}return _l.apply(this,arguments)}}
