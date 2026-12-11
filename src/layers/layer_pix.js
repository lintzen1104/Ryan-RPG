// ===== 像素精靈圖（打包在 spr/*.webp，32 欄 × 96px）：官方圖連不上時的備援、橫向對戰的像素風角色 =====
const PX={sh:{},url:{},base:location.pathname.replace(/[^/]*$/,"")+"spr/"};
function pxSheet(k){if(PX.sh[k])return PX.sh[k];const im=new Image();im.src=PX.base+k+".webp";im.onload=()=>{im.ok=1;if(S=="battle"&&B&&B.sv)try{draw()}catch(e){}};im.onerror=()=>{im.bad=1};PX.sh[k]=im;return im}
setTimeout(()=>{pxSheet("front");pxSheet("back")},3000);
// 取得像素圖 dataURL（裁到內容邊界）；圖表還沒載入就回傳 null
function pxURL(id,back,s){id=+id;if(!(id>=1&&id<=1025))return null;const k=(s?"s":"")+(back?"back":"front"),key=k+id;if(PX.url[key])return PX.url[key];const im=pxSheet(k);if(!im.ok)return null;
  try{const c=document.createElement("canvas");c.width=c.height=96;const x=c.getContext("2d");x.drawImage(im,((id-1)%32)*96,Math.floor((id-1)/32)*96,96,96,0,0,96,96);const d=x.getImageData(0,0,96,96).data;let x0=96,y0=96,x1=-1,y1=-1;
    for(let y=0;y<96;y++)for(let i=0;i<96;i++)if(d[(y*96+i)*4+3]>10){if(i<x0)x0=i;if(i>x1)x1=i;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return null;const w=x1-x0+1,h=y1-y0+1,S2=Math.max(w,h),o=document.createElement("canvas");o.width=S2;o.height=S2;o.getContext("2d").drawImage(c,x0,y0,w,h,Math.floor((S2-w)/2),S2-h,w,h);
    return PX.url[key]=o.toDataURL()}catch(e){return null}}
// 官方圖全部失敗時：改用像素精靈圖（再失敗才用程式生成）
{const _ie=ie;ie=function(e,id,fm,s){const n=(+e.dataset.n||0)+1;const last=n>=3||(n==2&&fm);if(last&&!fm&&!e.dataset.px){e.dataset.px=1;const go2=()=>{const u=pxURL(id,0,s);if(u){e.onerror=()=>{e.onerror=null;e.src=spx(id,fm)};e.style.imageRendering="pixelated";e.src=u}else{e.onerror=null;e.style.imageRendering="pixelated";e.src=spx(id,fm)}};const im=pxSheet(s?"sfront":"front");if(im.ok)go2();else if(im.bad)go2();else{im.addEventListener("load",go2,{once:true});im.addEventListener("error",go2,{once:true})}return}return _ie.apply(this,arguments)}}
