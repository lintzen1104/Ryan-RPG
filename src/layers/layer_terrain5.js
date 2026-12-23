// ===== v253 草地地表色彩層次（原神式粉彩草原）=====
// 綠色地區平地原本是一整片飽和綠。加上：大尺度（約 35 m）暖黃綠／冷藍綠斑塊交錯、中尺度（9 m）明暗、小尺度（2 m）細碎變化，
// 整體往亮度方向降一點彩度（粉彩感）。只作用在綠色地區（tgB，layer_terrain4 給的）、非岩壁、海平面以上。
function tg5Patch(m){if(!m||m.userData.tg5||!m.userData.tg4)return;m.userData.tg5=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);const A="float wt=1.-smoothstep(";if(sh.fragmentShader.indexOf(A)<0){console.warn("tg5: anchor");return}
  sh.fragmentShader=sh.fragmentShader.replace(A,`{float gF=(1.-smoothstep(.02,.3,rk))*tgB*step(${(O3WL+.6).toFixed(2)},vWP.y);
   if(gF>0.){float L1=w3n(vWP.xz*.028),L2=w3n(vWP.xz*.11+7.),L3=w3n(vWP.xz*.45+3.);vec3 dc=diffuseColor.rgb;
    float pw=smoothstep(.32,.78,L1);dc=mix(dc*vec3(.8,.93,.98),dc*vec3(1.14,1.08,.74),pw);dc*=.88+.24*L2;dc*=.95+.1*L3;
    dc=mix(vec3(dot(dc,vec3(.3,.59,.11))),dc,.84);diffuseColor.rgb=mix(diffuseColor.rgb,dc,gF);}}
  `+A)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|tg5";m.needsUpdate=true}
{const _w=w3Frame;w3Frame=function(){try{if(window.W3&&W3.tm&&!W3.tm.userData.tg5)tg5Patch(W3.tm)}catch(e){}return _w.apply(this,arguments)}}
