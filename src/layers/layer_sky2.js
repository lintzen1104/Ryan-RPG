// ===== v246 G3：立體雲層（原神式大朵積雲＋高空卷雲） =====
// 天空球本身已有程序化雲紋；這裡在天空中加兩層「看得出體積」的雲：
// 1) 積雲：canvas 畫的蓬鬆雲團（上亮下暗、邊緣柔和，3 種外形），約 34 朵，高度 210–380 m、離鏡頭 380–900 m，
//    會隨風慢慢飄、繞著山頂，近的大遠的小（遠近層次）；鏡頭移動 300 m 以上才重新排列（不會跟著人走）
// 2) 卷雲：更高（520–620 m）的細長淡雲 10 片
// 顏色依時段：白天白、清晨／黃昏染金橘與粉、夜晚暗藍灰半透明；陰天變多變灰、雨天更暗；不受地面霧影響。
const SK2={on:1,L:[],tex:[],cx:null,cz:null,wind:[2.2,.7]};
function sk2Tex(kind,seed){const W=512,H=kind==2?128:256,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 if(kind==2){// 卷雲：細長羽狀
  for(let i=0;i<60;i++){const px=40+r()*(W-80),py=H*.5+(r()-.5)*H*.35,rx=30+r()*70,ry=4+r()*9;const g=x.createRadialGradient(px,py,0,px,py,rx);g.addColorStop(0,"rgba(255,255,255,.22)");g.addColorStop(1,"rgba(255,255,255,0)");x.save();x.translate(px,py);x.scale(1,ry/rx);x.translate(-px,-py);x.fillStyle=g;x.beginPath();x.arc(px,py,rx,0,6.283);x.fill();x.restore()}
 }else{// 積雲：底部平、上方隆起的雲團；先畫陰影層再畫亮層
  const base=H*.78,n=kind==1?16:22,P=[];for(let i=0;i<n;i++){const u=i/(n-1),px=W*(.12+.76*u)+(r()-.5)*30,top=Math.sin(u*Math.PI);const rad=(kind==1?38:46)+top*(kind==1?60:78)*(.6+.5*r());P.push([px,base-rad*.55-top*30*r(),rad])}
  for(let k=0;k<6;k++){const i=(r()*n)|0;P.push([P[i][0]+(r()-.5)*60,P[i][1]-P[i][2]*.5,P[i][2]*.6])}
  for(const[px,py,rad]of P){const g=x.createRadialGradient(px,py+rad*.25,0,px,py+rad*.25,rad);g.addColorStop(0,"rgba(132,146,175,.95)");g.addColorStop(.75,"rgba(140,154,182,.7)");g.addColorStop(1,"rgba(150,165,190,0)");x.fillStyle=g;x.beginPath();x.arc(px,py+rad*.25,rad,0,6.283);x.fill()}
  for(const[px,py,rad]of P){const g=x.createRadialGradient(px-rad*.18,py-rad*.42,0,px-rad*.05,py-rad*.18,rad*.78);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.55,"rgba(250,252,255,.85)");g.addColorStop(1,"rgba(240,245,255,0)");x.fillStyle=g;x.beginPath();x.arc(px-rad*.05,py-rad*.18,rad*.78,0,6.283);x.fill()}
  // 底部收平
  const gb=x.createLinearGradient(0,base-10,0,H);gb.addColorStop(0,"rgba(0,0,0,0)");gb.addColorStop(.35,"rgba(0,0,0,1)");x.globalCompositeOperation="destination-out";x.fillStyle=gb;x.fillRect(0,base-10,W,H);x.globalCompositeOperation="source-over"}
 const T=new THREE.CanvasTexture(c);T.encoding=THREE.sRGBEncoding;T.anisotropy=4;return T}
function sk2Build(){if(!window.W3||!W3.sc||SK2.built)return;SK2.built=1;SK2.tex=[sk2Tex(0,11),sk2Tex(1,29),sk2Tex(0,47),sk2Tex(2,61)];
 const g=new THREE.Group();g.name="sky2";W3.sc.add(g);SK2.g=g;
 for(let i=0;i<44;i++){const ci=i>=34,mat=new THREE.SpriteMaterial({map:SK2.tex[ci?3:i%3],transparent:true,depthWrite:false,fog:false,opacity:0});const sp=new THREE.Sprite(mat);sp.renderOrder=-5;g.add(sp);
  const a=Math.random()*6.283,d=ci?380+Math.random()*320:380+Math.random()*480,w=ci?380+Math.random()*320:150+Math.random()*170;SK2.L.push({sp,ci,a,d,ox:Math.cos(a)*d,oz:Math.sin(a)*d,y:ci?520+Math.random()*100:210+Math.random()*170,w,h:ci?w*.22:w*.5,ph:Math.random()*6.283,o:.55+Math.random()*.45})}}
function sk2Step(dt){if(!SK2.on||!window.W3||!W3.sc||!W3.on||!W3.cam)return;sk2Build();if(!SK2.g)return;const C=W3.cam.position;
 if(SK2.cx==null||Math.hypot(C.x-SK2.cx,C.z-SK2.cz)>300){SK2.cx=C.x;SK2.cz=C.z}
 const dk=typeof OW!="undefined"?(OW.dk||0):0,night=Math.min(1,dk/.55),wx=(typeof WX!="undefined"&&WX.c)?WX.c:{cov:0,rain:0,fog:0},cov=wx.cov||0,rain=Math.max(wx.rain||0,wx.storm||0);
 // 時段顏色：白天白、日出日落（dk .08–.3）金橘、夜晚暗藍
 const dusk=Math.max(0,1-Math.abs(dk-.18)/.14);let r=1,gC=1,b=1;r=r*(1-night)+.32*night;gC=gC*(1-night)+.38*night;b=b*(1-night)+.55*night;r=r*(1-dusk)+1*dusk;gC=gC*(1-dusk)+.72*dusk;b=b*(1-dusk)+.6*dusk;
 const grey=.35*cov+.35*rain;r=r*(1-grey)+.62*grey;gC=gC*(1-grey)+.65*grey;b=b*(1-grey)+.7*grey;
 const vis=(.85+.15*cov)*(1-.45*night)*(1-.2*(wx.fog||0));const ncum=Math.round(18+16*Math.min(1,cov+.2));
 SK2.wind[0]=2.2+4*cov;for(let i=0;i<SK2.L.length;i++){const o=SK2.L[i];o.ox+=SK2.wind[0]*dt*(o.ci?2:1);o.oz+=SK2.wind[1]*dt;const dd=Math.hypot(o.ox,o.oz);if(dd>1000){o.ox*=-.92;o.oz*=-.92}
  const sp=o.sp;sp.position.set(SK2.cx+o.ox,o.y+Math.sin(performance.now()/9000+o.ph)*3,SK2.cz+o.oz);sp.scale.set(o.w,o.h,1);
  const show=o.ci?1-cov*.5:(i<ncum?1:0);const tgt=o.o*vis*show*(o.ci?.7:1);sp.material.opacity+=(tgt-sp.material.opacity)*Math.min(1,dt*.8);sp.visible=sp.material.opacity>.01;sp.material.color.setRGB(r,gC,b)}}
{let lt=0;const loop=()=>{const t=performance.now()/1000,dt=Math.min(.1,t-(lt||t));lt=t;try{sk2Step(dt)}catch(e){}requestAnimationFrame(loop)};requestAnimationFrame(loop)}
