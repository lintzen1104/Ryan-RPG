// ===== v328 著色器背景平行編譯：進大世界／新東西出現時不再整個畫面卡住 =====
// three r147 每個新材質第一次畫時「編譯→立刻查詢結果」，200 多個程式一個接一個同步等待（實測單一卡頓 3.6–4.3 秒）。
// 做法：關掉 checkShaderErrors（不在建立時查詢連結狀態）；每 0.4 秒用 renderer.compile(scene,cam) 把場景裡還沒編譯的材質一次全部送出；
// 支援 KHR_parallel_shader_compile 時，有程式還沒編完就先不畫這一幀（只略過 W3.R.render 主場景，畫面停在上一幀、遊戲邏輯照跑），全部完成再畫（最多連續略過 2.5 秒）。
const SHC={done:new WeakSet(),t:0,wait:0,skip:0,n:0,ext:null,R:null,on:1};
function shcPending(R){const ext=SHC.ext;if(!ext)return 0;const gl=R.getContext();let n=0;for(const p of R.info.programs){if(SHC.done.has(p))continue;try{if(gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR))SHC.done.add(p);else n++}catch(e){SHC.done.add(p)}}return n}
{const _w=w3Frame;w3Frame=function(tm){SHC.block=0;if(!SHC.on||typeof W3=="undefined"||!W3.on||!W3.R||!W3.sc||!W3.cam)return _w.apply(this,arguments);
 const R=W3.R;if(SHC.R!==R){SHC.R=R;R.debug.checkShaderErrors=false;try{SHC.ext=R.getContext().getExtension("KHR_parallel_shader_compile")}catch(e){SHC.ext=null}
  const _r=R.render;R.render=function(sc){if(SHC.block&&sc===W3.sc){SHC.skip++;return}return _r.apply(this,arguments)}}
 const now=performance.now();if(now-SHC.t>400){SHC.t=now;const n0=R.info.programs.length;try{R.compile(W3.sc,W3.cam)}catch(e){}SHC.n+=R.info.programs.length-n0}
 const pend=shcPending(R);if(pend){if(!SHC.wait)SHC.wait=now;if(now-SHC.wait<2500){SHC.block=1;SHC.pend=pend}}else SHC.wait=0;
 const r=_w.apply(this,arguments);SHC.block=0;return r}}
// ===== v328 劇情鏡頭依演員實際身高取景 =====
// sxShot0 的近景／過肩／雙人都假設 1.7 m 的人：大型寶可夢（鎮守風速狗等）近景時鏡頭在牠頭裡、過肩時鏡頭卡進背後的鬃毛；小寶可夢則拍到頭頂上方的空氣。
function sxActH(k){if(k=="pc"||!k)return 1.7;const A=SXR.act&&SXR.act[k];if(!A)return 1.7;if(A.pk)return A.h||1.6;if(A.bb&&typeof SXART!="undefined"&&SXART[A.bb])return SXART[A.bb].h||1.9;return 1.7}
function sxActPk(k){const A=k&&SXR.act&&SXR.act[k];return!!(A&&(A.pk||A.bb))}
{const _s=sxShot0;sxShot0=function(c,vr){const r=_s.apply(this,arguments);try{if(!r||!r.p||!r.t)return r;const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 if(c.shot=="close"&&sxActPk(c.who)){const H=sxActH(c.who),a=sxPos(c.who),gx=a.x,gz=a.z,dir=r.p.clone().sub(V(gx,r.p.y,gz));dir.y=0;const L0=dir.length()||1;dir.normalize();
  const d=Math.max(1.2,(c.d||1.75)*Math.max(.75,H/1.7))+H*.45;r.p.set(gx,0,gz).addScaledVector(dir,d);r.p.y=a.y+Math.max(.55,H*.9);r.t.y=a.y+Math.max(.4,H*.72);r.t.x=gx;r.t.z=gz}
 else if(c.shot=="over"){const Ha=sxActH(c.a),Hb=sxActH(c.b);if(sxActPk(c.a)&&Ha>1.1){const a=sxPos(c.a),b=sxPos(c.b),d=V(b.x-a.x,0,b.z-a.z).normalize(),rt=V(d.z,0,-d.x).multiplyScalar(c.side||1);
   r.p=V(a.x,a.y+Ha*1.08+.25,a.z).addScaledVector(d,-(1.05+Ha*.55)).addScaledVector(rt,.5+Ha*.35)}
  if(sxActPk(c.b)){const b=sxPos(c.b);r.t.y=b.y+Math.max(.4,Hb*.75)}}
 else if(c.shot=="two"&&(sxActPk(c.a)||sxActPk(c.b))){const H=Math.max(sxActH(c.a),sxActH(c.b));if(H>1.8){const m=r.t.clone();const v=r.p.clone().sub(m);v.y=0;const L=v.length();v.normalize();
   r.p.x=m.x+v.x*(L+(H-1.7)*.8);r.p.z=m.z+v.z*(L+(H-1.7)*.8);r.p.y+=(H-1.7)*.45;r.t.y+=(H-1.7)*.3}}}catch(e){}return r}}
// 自動過肩：聽者是大型寶可夢／看板角色時不用過肩（鏡頭會在牠背後被擋滿），改用雙人鏡頭
{const _c=sxCam;sxCam=function(c){try{if(c&&c._auto&&c.shot=="over"&&sxActPk(c.a)&&sxActH(c.a)>1.1)arguments[0]=Object.assign({},c,{shot:"two",a:c.a,b:c.b})}catch(e){}return _c.apply(this,arguments)}}
