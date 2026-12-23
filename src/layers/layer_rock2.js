// ===== v258 岩壁改成層狀岩（取代 voronoi「碎石拼貼」）=====
// 原本岩壁用 voronoi 石塊（約 5 m 一格、粗黑邊）→ 遠看像整面石板路。改成沉積岩層：2.3 m 一層（高度方向有起伏），
// 每層依隨機長度（3.5–8.5 m）分段，只有部份段落有垂直節理；岩塊明暗差縮小、裂縫變細。法線擾動同樣依岩塊傾斜 → 大塊卡通切面。
const RK2_GL=`
vec3 w3st(vec3 P,vec3 N){float ly=P.y+w3n(P.xz*.03)*7.+w3n(P.xz*.19+3.)*.9;float u=(abs(N.x)>abs(N.z)?P.z:P.x)+w3n(vec2(P.y*.3,P.x*.05))*.8;
 float t=ly/2.9+.22*w3n(vec2(ly*.13,u*.01)),b=floor(t),fy=fract(t),h1=w3h(vec2(b,3.1)),L=5.+9.*w3h(vec2(b,7.7)),us=u/L+h1*7.,s=floor(us),fx=fract(us);
 float jy=min(fy,1.-fy)*2.9*(.6+.8*w3h(vec2(b,1.3)));jy=mix(jy,9.,step(.72,w3h(vec2(b,5.9))));
 float jx=min(fx,1.-fx)*L;float fr=step(.68,w3h(vec2(b,s)+.5))*smoothstep(.15,.4,fy)*(1.-smoothstep(.6,.85,fy));
 float d=min(jy,mix(9.,jx,fr));return vec3(d*.5,w3h(vec2(b,s*.0+b)+3.7)*.6+w3h(vec2(b,s)+3.7)*.4,w3h(vec2(b,s)+11.9));}
`;
function rk2Patch(m){if(!m||m.userData.rk2)return;m.userData.rk2=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);let f=sh.fragmentShader;if(f.indexOf("w3ruv(vWP,vWN)")<0){console.warn("rk2 anchor");return}
  f=f.replace(/w3v\(w3ruv\(vWP,vWN\)\*3\.1\+7\.\)/g,"w3st(vWP*2.4+vec3(7.),vWN)").replace(/w3v\(w3ruv\(vWP,vWN\)\)/g,"w3st(vWP,vWN)");
  f=f.replace("rc=mix(rc,rc*1.25+vec3(.015),","rc=mix(rc,rc*1.07,").replace("lip*1.4-(1.-smoothstep(0.,.025,bd))*.6","lip*.7-(1.-smoothstep(0.,.025,bd))*.35");
  f=f.replace("rc=mix(vec3(.13,.125,.125),vec3(.27,.255,.23),vc.y);","rc=mix(vec3(.155,.148,.14),vec3(.245,.232,.212),vc.y*.75+.12);");
  // w3st 要在 w3h/w3n 之後宣告：插在 w3ruv 定義之後
  const A="vec2 w3ruv(";const i=f.indexOf(A);if(i<0){console.warn("rk2 def");return}const j=f.indexOf("}",i)+1;f=f.slice(0,j)+RK2_GL+f.slice(j);sh.fragmentShader=f};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|rk2";m.needsUpdate=true}
{const _w=w3Frame;let rkF=0;w3Frame=function(){try{if(window.W3&&W3.tm&&W3.tm.userData.twp&&!W3.tm.userData.rk2)rk2Patch(W3.tm);if(!rkF&&W3.tm.userData.rk2&&typeof TRN!='undefined'&&TRN.far){rkF=1;const m=TRN.far.material;m.customProgramCacheKey=()=>'w3far|rk2';m.needsUpdate=true}}catch(e){}return _w.apply(this,arguments)}}

// ---------- 綠色陡坡細節：順坡條紋、草叢暗塊與亮邊、零星裸土（不再是一整片塑膠綠） ----------
function slPatch(m){if(!m||m.userData.slp||!m.userData.rk2)return;m.userData.slp=1;const o=m.onBeforeCompile,ok=m.customProgramCacheKey;
 m.onBeforeCompile=function(sh){o&&o.call(this,sh);const A="float wt=1.-smoothstep(";if(sh.fragmentShader.indexOf(A)<0){console.warn("slp anchor");return}
  sh.fragmentShader=sh.fragmentShader.replace(A,`{float slp=1.-vWN.y;float gS=tgB*(1.-smoothstep(.3,.7,rk))*smoothstep(.06,.28,slp)*step(${(O3WL+.6).toFixed(2)},vWP.y);
   if(gS>0.){vec2 dir=normalize(vWN.xz+vec2(1e-4)),pp=vec2(-dir.y,dir.x);float a1=dot(vWP.xz,pp),a2=dot(vWP.xz,dir);
    float st=w3n(vec2(a1*.9,a2*.14+vWP.y*.12)),st2=w3n(vec2(a1*3.1,vWP.y*.4)),cl=w3n(vWP.xz*.33+vec2(vWP.y*.05));vec3 dc=diffuseColor.rgb;
    dc*=.84+.2*st+.08*st2;float clump=smoothstep(.56,.62,cl);dc=mix(dc,dc*vec3(.74,.84,.78),clump*.55);float rim=smoothstep(.5,.56,cl)*(1.-smoothstep(.56,.6,cl));dc*=1.+rim*.14;
    float bare=smoothstep(.64,.8,w3n(vWP.xz*.19+3.3))*smoothstep(.3,.55,slp);dc=mix(dc,vec3(.15,.12,.085)*(.8+.35*st2),bare*.5);
    diffuseColor.rgb=mix(diffuseColor.rgb,dc,gS);}}
  `+A)};
 m.customProgramCacheKey=()=>(ok?ok.call(m):"")+"|slp";m.needsUpdate=true}
{const _w=w3Frame;let fF=0;w3Frame=function(){try{if(window.W3&&W3.tm&&W3.tm.userData.rk2&&!W3.tm.userData.slp){slPatch(W3.tm);if(typeof TRN!='undefined'&&TRN.far){const m=TRN.far.material;m.customProgramCacheKey=()=>'w3far|rk2|slp';m.needsUpdate=true}}}catch(e){}return _w.apply(this,arguments)}}
