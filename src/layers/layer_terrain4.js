// ===== v241 地形精緻化：山腰平台長草（原神式「岩壁＋草頂」層次） =====
// 問題：山地格（tile 7／6）底色是灰岩，連較平的岩棚、山肩也整片灰，看起來像碎石堆。
// 作法：地形 shader 在「接近水平的面」（法線 y > .8）、低彩度灰色底、海拔 105 m 以下、依地區（生態區貼圖 uBio）
// 換成該地區的草色（平原／森林綠、紅葉台地帶橘、櫻花帶粉、沼澤深綠、紫晶谷苔紫；雪原／沙漠／火山不長），
// 草與岩壁交界有一圈暗色草緣（像原神岩層頂的草皮翻邊）。陡壁仍是 layer_world3d 的岩層著色。
const TG4={U:{uBio:{value:null}}};
function tg4Tex(){if(TG4.U.uBio.value)return TG4.U.uBio.value;if(typeof WP=="undefined"||!WP.bio)return null;const N=OWN,d=new Uint8Array(N*N*4);
 for(let i=0;i<N*N;i++){d[i*4]=WP.bio[i]*28;d[i*4+3]=255}
 const T=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);T.magFilter=THREE.NearestFilter;T.minFilter=THREE.NearestFilter;T.generateMipmaps=false;T.needsUpdate=true;TG4.U.uBio.value=T;return T}
function tg4Patch(m){if(!m||m.userData.tg4)return;if(!tg4Tex())return;m.userData.tg4=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);Object.assign(sh.uniforms,TG4.U);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D uBio;float tgB=0.;");
  // 綠色地區：岩壁門檻提高（約 60° 以上才露岩），45–60° 的山坡是長草的陡坡（原神蒙德式山坡）
  const rkA="float rk=smoothstep(.38,.62,";if(sh.fragmentShader.indexOf(rkA)<0)console.warn("tg4: rk anchor not found");
  sh.fragmentShader=sh.fragmentShader.replace(rkA,`{vec2 P0=vWP.xz-.5;vec2 bb=floor(P0);vec2 ff=clamp(fract(P0)+(vec2(w3n(vWP.xz*.6),w3n(vWP.xz*.6+9.))-.5)*.7,0.,1.);float fl[4];
  for(int i=0;i<4;i++){vec2 o=vec2(float(i-(i/2)*2),float(i/2));float b0=floor(texture2D(uBio,(bb+o+.5)/${OWN.toFixed(1)}).r*255./28.+.5);fl[i]=(b0==0.||b0==1.||b0==5.||b0==6.)?1.:0.;}
  tgB=mix(mix(fl[0],fl[1],ff.x),mix(fl[2],fl[3],ff.x),ff.y);}
   float rk=smoothstep(.38+.16*tgB,.62+.12*tgB,`).replace("float rkm=smoothstep(.36,.6,sl2)","float rkm=smoothstep(.36+.16*tgB,.6+.12*tgB,sl2)")
   // 岩面：降低 voronoi 石塊的明暗差與裂縫深度、切面法線傾斜減半 → 從「一塊塊磁磚」變成較整體的岩層
   .replace("rc*=.78+.44*vc.z;","rc*=.9+.2*vc.z;").replace("rc*=mix(.62,1.,smoothstep(.01,.06,vc.x));","rc*=mix(.8,1.,smoothstep(.01,.06,vc.x));")
   .replace("vWN+t*1.0+vec3(","vWN+t*.5+vec3(");
  const vol=typeof WPVOL!="undefined"?`*smoothstep(${(WPVOL.R*.9).toFixed(1)},${(WPVOL.R*1.2).toFixed(1)},distance(vWP.xz,vec2(${WPVOL.x.toFixed(1)},${WPVOL.y.toFixed(1)})))`:"";
  const code=`{float bio=floor(texture2D(uBio,(vWP.xz+.5)/${OWN.toFixed(1)}).r*255./28.+.5);
   vec3 dc=diffuseColor.rgb;float mx=max(dc.r,max(dc.g,dc.b)),mn=min(dc.r,min(dc.g,dc.b)),sat=(mx-mn)/max(.02,mx),lum=dot(dc,vec3(.3,.59,.11));
   float ok=(bio==2.||bio==3.||bio==4.)?0.:1.;
   float fl=smoothstep(.66-.2*tgB,.8-.18*tgB,vWN.y+(n-.5)*.12);float gry=(1.-smoothstep(.16,.32,sat))*(1.-smoothstep(.8,.95,lum));
   float alt=1.-smoothstep(80.,108.,vWP.y+(n-.5)*18.);float gm=fl*gry*alt*ok*(1.-sn)*step(${(O3WL+.5).toFixed(2)},vWP.y)${vol};
   vec3 g0=vec3(.075,.15,.035),g1=vec3(.15,.25,.055);
   if(bio==1.){g0=vec3(.2,.11,.03);g1=vec3(.36,.2,.05);}else if(bio==6.){g0=vec3(.13,.17,.07);g1=vec3(.3,.25,.17);}else if(bio==5.){g0=vec3(.05,.1,.035);g1=vec3(.11,.16,.05);}else if(bio==7.){g0=vec3(.11,.1,.14);g1=vec3(.2,.18,.24);}
   vec3 gc=mix(g0,g1,n2)*(.85+.3*n);
   float lip=fl*(1.-smoothstep(.7-.2*tgB,.76-.18*tgB,vWN.y+(n-.5)*.12))*gry*alt*ok;
   diffuseColor.rgb=mix(diffuseColor.rgb,gc,gm*.94);diffuseColor.rgb*=1.-lip*.35;
   // 岩壁：整體壓暗一點、加垂直風化水痕；綠色地區岩壁上長苔蘚斑塊與垂掛的綠帶（原神山壁的苔與藤）
   if(rk>.01){float hp=dot(vWN.xz,vec2(.7071));vec2 sp=vec2(vWP.x+vWP.z,vWP.y*.08);
    float drip=smoothstep(.55,.8,w3n(vec2(sp.x*.45,sp.y)))*(.6+.4*w3n(vec2(sp.x*2.1,vWP.y*.3)));
    diffuseColor.rgb*=1.-rk*(.14+.16*drip);
    float mz=smoothstep(.52,.72,w3n(vWP.xz*.07+vec2(vWP.y*.03))+.25*vWN.y+(n2-.5)*.25)*tgB*alt;
    float hang=smoothstep(.62,.8,w3n(vec2(sp.x*.8,0.)))*smoothstep(.3,.9,fract(vWP.y/8.5+.35))*tgB*alt;
    vec3 mc=mix(vec3(.06,.11,.03),vec3(.13,.2,.05),n2);
    diffuseColor.rgb=mix(diffuseColor.rgb,mc,rk*clamp(mz*.75+hang*.6,0.,.85));}
  }
`;
  if(sh.fragmentShader.indexOf("float wt=1.-smoothstep(")<0)console.warn("tg4: anchor not found");
  sh.fragmentShader=sh.fragmentShader.replace("float wt=1.-smoothstep(",code+"float wt=1.-smoothstep(")};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|tg4";m.needsUpdate=true}
setInterval(()=>{try{if(!window.W3||!W3.tm)return;if(typeof RD!="undefined"&&RD.tex!==undefined&&!RD.patched)return;tg4Patch(W3.tm)}catch(e){console.error("tg4",e)}},800);
