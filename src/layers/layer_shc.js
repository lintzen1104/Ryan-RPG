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
