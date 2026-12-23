// ===== v236 G3 大氣第一批：地面移動雲影、低處高度霧（清晨山谷霧）、逆光暖霧／順光藍霧（大氣透視） =====
const ATM={U:{uCS:{value:new Float32Array([0,0])},uCSa:{value:.3},uHF:{value:.25},uHF0:{value:12},uSunD:{value:[0,1,0]}},on:1};
const ATM_FS=`
float atmN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float atmCloud(vec2 p){p=p*.0065+uCS;float v=atmN(p)*.55+atmN(p*2.1+3.7)*.3+atmN(p*4.3+9.1)*.15;return smoothstep(.5,.72,v);}
`;
function atmPatch(m,key){if(!m||m.userData.atm)return;m.userData.atm=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);Object.assign(sh.uniforms,ATM.U);
  if(!/varying vec3 vWP/.test(sh.vertexShader))sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;").replace("#include <worldpos_vertex>","#include <worldpos_vertex>\n#ifdef USE_INSTANCING\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#else\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;\n#endif");
  if(!/varying vec3 vWP/.test(sh.fragmentShader))sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform vec2 uCS;uniform float uCSa;uniform float uHF;uniform float uHF0;uniform vec3 uSunD;"+ATM_FS)
   .replace("#include <fog_fragment>",`{float cs=atmCloud(vWP.xz);gl_FragColor.rgb*=1.-uCSa*cs;}
#include <fog_fragment>
#ifdef USE_FOG
{vec3 vd=vWP-cameraPosition;float dd=length(vd);float hf=exp(-max(vWP.y-uHF0,0.)*.045)*smoothstep(25.,180.,dd)*uHF;float sa=max(dot(normalize(vd),normalize(uSunD)),0.);vec3 fc=mix(fogColor*vec3(.86,.93,1.08),fogColor*vec3(1.12,1.0,.86),pow(sa,4.));
 float ap=smoothstep(60.,700.,dd)*.35;gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,clamp(hf+ap*(1.-hf),0.,.85));}
#endif`)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|atm"+key;m.needsUpdate=true}
function atmStep(){if(!window.W3||!W3.tm)return;if(typeof RD!="undefined"&&RD.tex!==undefined&&!RD.patched)return;// 等道路 shader 先接上
 atmPatch(W3.tm,"t");try{if(RK3.mat)atmPatch(RK3.mat,"r")}catch(e){}try{if(typeof TRN!="undefined"&&TRN.farM)atmPatch(TRN.farM,"f")}catch(e){}
 const t=performance.now()/1000,wx=(typeof WX!="undefined"&&WX.c)?WX.c:{cov:0,fog:0};ATM.U.uCS.value[0]=t*.012;ATM.U.uCS.value[1]=t*.005;
 // 雲越多影子越明顯；陰天整片都暗就不需要雲影；夜晚關閉
 const night=typeof OW!="undefined"?Math.min(1,(OW.dk||0)/.55):0,cov=wx.cov||0;ATM.U.uCSa.value=(.18+.22*Math.min(1,cov*2))*(1-Math.min(1,Math.max(0,cov-.6)*2.5))*(1-night);
 // 清晨（日出前後）山谷霧最濃，白天淡，霧天加倍
 const ph=(Date.now()/1000/300)%1,el=-Math.sin(ph*6.2832)+.25,dawn=Math.max(0,1-Math.abs(el-.05)/.3);ATM.U.uHF.value=Math.min(.75,.16+dawn*.32+(wx.fog||0)*.4);
 try{ATM.U.uHF0.value=Math.max(6,(typeof O3!="undefined"&&O3WL!=null?O3WL:0)+10)}catch(e){}try{const s=W3.U.uSun.value;ATM.U.uSunD.value=[s.x,s.y,s.z]}catch(e){}}
{const _w=w3Frame;w3Frame=function(){try{if(ATM.on&&window.W3&&W3.ok&&W3.on)atmStep()}catch(e){if(!ATM.err){ATM.err=String(e);console.error("atm",e)}}return _w.apply(this,arguments)}}
// v240：流星雨事件延續到白天時，天空流星不再顯示（白天會變成一條條白線）
{if(typeof evStep3=="function"){const _e=evStep3;evStep3=function(t,dt){const r=_e.apply(this,arguments);try{const o=WEV.o;if(o&&o.met){const day=!(OW.dk>.25);const cy=W3.cam.position.y;for(const M of o.met){if(day)M.m.material.opacity=0;else if(M.l<dt*1.5)M.y0=Math.max(M.y0,cy+45+Math.random()*25)}}}catch(e){}return r}}}
// v240：觀景點／傳送錨點的天空光柱改成「下亮上淡」的柔和漸層（原本整條等亮，仰視時像天空裡一條條白線），
// 並依距離調整：近處 25 m 內變淡（不會擋視線），遠處保持可見但收細亮度
function atmBeam(mesh,H){if(!mesh||mesh.userData._ab)return;mesh.userData._ab=1;const m=mesh.material;m.onBeforeCompile=s=>{
 s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying float vBy;varying vec3 vBw;").replace("#include <begin_vertex>","#include <begin_vertex>\nvBy=clamp(position.y/"+H.toFixed(1)+"+.5,0.,1.);vBw=(modelMatrix*vec4(position,1.)).xyz;");
 s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying float vBy;varying vec3 vBw;").replace("#include <dithering_fragment>","#include <dithering_fragment>\n{float d=distance(cameraPosition,vBw);float f=pow(1.-vBy,1.6)*smoothstep(0.,.04,vBy)*smoothstep(8.,25.,d)*mix(1.,.55,smoothstep(150.,600.,d));gl_FragColor.a*=f;gl_FragColor.rgb*=f;}")};
 m.customProgramCacheKey=()=>"atmBeam"+H;m.needsUpdate=true}
setInterval(()=>{try{if(!window.W3||!W3.sc)return;W3.sc.traverse(o=>{if(o.isMesh&&!o.userData._ab&&o.geometry&&o.geometry.type=="CylinderGeometry"&&o.material&&o.material.blending==THREE.AdditiveBlending){const h=o.geometry.parameters&&o.geometry.parameters.height;if(h>=30)atmBeam(o,h)}})}catch(e){}},3000);
