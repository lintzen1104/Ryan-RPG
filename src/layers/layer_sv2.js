// ===== 橫向對戰精緻化（v157）：像素字型、Showdown 風名牌／HP 條／文字框、海灘場景與棕櫚葉框景、漂浮粒子 =====
{const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=DotGothic16&display=swap";document.head.appendChild(l);
 const st=document.createElement("style");st.textContent=`
.svS{font-family:"DotGothic16",ui-monospace,"Courier New",monospace!important;image-rendering:pixelated}
.svS .plate{background:none!important;border:none!important;box-shadow:none!important;padding:0!important;min-width:44%!important;z-index:7}
.svS .balls,.svS>button{z-index:7}
.svS .plate .nm{font-size:min(5vw,24px)!important;font-weight:400!important;color:#fff;text-shadow:2px 0 #303030,-2px 0 #303030,0 2px #303030,0 -2px #303030,2px 2px #303030,-2px -2px #303030,2px -2px #303030,-2px 2px #303030!important;padding:0 6px;letter-spacing:0}
.svS .plate .nm small{color:#ffd23c!important;font-size:.85em!important}
.svS .plate .hr{margin-top:2px!important;background:linear-gradient(#4a4a4a,#2a2a2a);border:2px solid #181818;border-radius:6px 22px 22px 6px;padding:3px 10px 3px 6px;box-shadow:inset 0 1px 0 #fff3,0 2px 0 #0006}
.svS .plate .hr b{background:none!important;color:#f8c838!important;font-size:12px!important;font-weight:400;text-shadow:1px 1px 0 #000;padding:0 4px!important}
.svS .plate .hb{height:8px!important;border:1px solid #101010!important;background:#505050!important;border-radius:2px!important;box-shadow:inset 0 2px 0 #0004}
.svS .plate .hb i{box-shadow:inset 0 -3px 0 #0003,inset 0 2px 0 #fff5}
.svS .plate .hn{font-size:min(3.8vw,17px)!important;color:#fff;text-shadow:1px 1px 0 #000,2px 2px 0 #303030;padding-right:10px;margin-top:0!important}
.svS .plate .xb{height:5px!important;margin:2px 10px 0 30px!important;background:#202838!important;border:1px solid #101010}
.svS .plate .xb i{background:linear-gradient(#58b8f8,#2878d8)!important}
.svS .lg{font-family:inherit;font-size:min(4vw,17px)!important;line-height:1.5!important;background-color:#202020!important;background-image:repeating-conic-gradient(#262626 0 25%,#1c1c1c 0 50%)!important;background-size:6px 6px!important;border-top:3px solid #b83030!important;box-shadow:inset 0 3px 0 #000;text-shadow:2px 2px 0 #000;padding:6px 12px 8px!important;letter-spacing:.5px}
.svS .balls i{width:13px!important;height:13px!important;border:2px solid #222!important;box-shadow:0 1px 0 #0006}
.svS .tag{font-family:inherit}
.svS .pt{position:absolute;width:4px;height:4px;pointer-events:none;z-index:6;animation:svPt linear infinite}
@keyframes svPt{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-120px) translateX(20px);opacity:0}}
.svS .spr .im img.gif{object-fit:contain;object-position:50% 100%;transform-origin:50% 100%}
@media (orientation:portrait){.svS{aspect-ratio:3/3.25!important}}
.svS .spr .im img.px{filter:drop-shadow(0 3px 0 rgba(0,0,0,.25))}
.svS .sh{background:radial-gradient(ellipse,rgba(40,30,20,.45),rgba(0,0,0,0) 68%)!important}
`;document.head.appendChild(st)}
// 海灘：靠近水邊時的生態區 8
{const _s=start;start=function(k,f,meta){const r=_s.apply(this,arguments);try{if(B&&B.sv&&B.svb!=4&&B.svb!=3&&B.svb!=7){let w=0;const x0=OW.px|0,y0=OW.py|0;for(let j=-6;j<=6;j+=2)for(let i=-6;i<=6;i+=2){const t=owT(x0+i,y0+j);if(t==3||t==2)w++}if(w>=4){B.svb=8;draw()}}}catch(e){}return r}}
{const _bg=svBgUrl;svBgUrl=function(bio,night){if(bio!=8)return _bg(bio,night);const key="8_"+(night?1:0);if(SVBG[key])return SVBG[key];
 const W=240,H=172,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");let sd=4242;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const band=(y0,y1,cols)=>{const n=cols.length;for(let i=0;i<n;i++){x.fillStyle=cols[i];x.fillRect(0,Math.floor(y0+(y1-y0)*i/n),W,Math.ceil((y1-y0)/n)+1)}};
 band(0,62,["#58b8f0","#68c0f0","#78c8f0","#88d0f0","#98d8f8","#a8e0f8","#b8e8f8","#c8f0f8"]);
 for(let k=0;k<6;k++){const cx=R()*W,cy=6+R()*40,w=20+R()*30;x.fillStyle="#fff";x.fillRect(cx|0,cy|0,w|0,5);x.fillRect((cx+4)|0,(cy-3)|0,(w*.5)|0,3);x.fillStyle="#d8eef8";x.fillRect(cx|0,(cy+5)|0,w|0,2)}
 band(62,92,["#1888c8","#2090d0","#28a0d8","#38b0e0","#48c0e0","#60d0e8"]);
 for(let i=0;i<70;i++){x.fillStyle=R()<.5?"#e8f8ff":"#a8e0f0";x.fillRect((R()*W)|0,(64+R()*26)|0,2+((R()*6)|0),1)}
 x.fillStyle="#f0f8f8";for(let i=0;i<W;i+=2){const y=92+Math.round(Math.sin(i*.12)*1.5);x.fillRect(i,y,2,2)}x.fillStyle="#b8e8e8";for(let i=0;i<W;i+=2)x.fillRect(i,95+Math.round(Math.sin(i*.12+1)*1.5),2,1);
 band(96,H,["#f0e0b0","#f0d8a8","#e8d0a0","#f0dcb0","#f8e8c0","#f8e4b8"]);for(let i=0;i<700;i++){x.fillStyle=["#e0c890","#f8f0d0","#d8c088"][i%3];x.fillRect((R()*W)|0,(98+R()*(H-98))|0,1,1)}
 const pad=(cx,cy,rx,ry)=>{x.fillStyle="rgba(120,90,50,.28)";x.beginPath();x.ellipse(cx,cy+2,rx,ry,0,0,6.283);x.fill();x.fillStyle="#e8d098";x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.fill();x.fillStyle="#f4e0b0";x.beginPath();x.ellipse(cx,cy-1,rx-4,ry-2,0,0,6.283);x.fill()};
 pad(W*.75,H*.47,40,9);pad(W*.27,H*.8,62,13);
 for(let i=0;i<14;i++){const gx=(R()*W)|0,gy=100+((R()*60)|0);if(Math.abs(gx-W*.27)<50&&gy>125)continue;x.fillStyle="#58a838";x.fillRect(gx,gy-5,1,5);x.fillRect(gx+2,gy-7,1,7);x.fillRect(gx+4,gy-4,1,4);x.fillStyle="#88c858";x.fillRect(gx+2,gy-7,1,2)}
 // 棕櫚樹幹（左）
 x.fillStyle="#8a5a30";for(let y=0;y<92;y+=3){const xx=14+Math.round(Math.sin(y*.05)*4);x.fillRect(xx,y,6,3);x.fillStyle=y%6?"#8a5a30":"#6a4020"}x.fillStyle="#8a5a30";for(let y=0;y<92;y+=3){const xx=28+Math.round(Math.sin(y*.05+1)*3);x.fillRect(xx,y,5,3)}
 if(night){x.fillStyle="rgba(10,20,60,.4)";x.fillRect(0,0,W,H)}
 return SVBG[key]=c.toDataURL()}}
// 棕櫚葉／樹冠框景（疊在上緣兩角）
const SVFR={};
function svFrame(bio,night){const key=bio+"_"+(night?1:0);if(SVFR[key]!==undefined)return SVFR[key];
 const W=240,H=172,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");
 const kind=bio==8||bio==2?"palm":bio==0?"leaf":bio==1?"maple":bio==6?"sakura":bio==5?"vine":bio==3?"snow":null;if(!kind)return SVFR[key]=null;
 let sd=bio*91+7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
 const C={palm:["#2f7a2a","#48a038","#78c858"],leaf:["#2a6a2a","#3e8a34","#6ab048"],maple:["#a8401a","#d8602a","#f0a040"],sakura:["#d86898","#f098b8","#ffd0e0"],vine:["#2a4a22","#3e6a30","#5a8a40"],snow:["#2a5a48","#3a7058","#f4faff"]}[kind];
 const frond=(ox,oy,ang,len)=>{for(let i=0;i<len;i++){const t=i/len,px=ox+Math.cos(ang)*i*1.6,py=oy+Math.sin(ang)*i*1.6+t*t*18;const w=Math.max(1,(1-t)*9);for(let s2=-1;s2<=1;s2+=2){x.fillStyle=C[(i+s2+3)%2];for(let k=0;k<w;k+=2)x.fillRect((px+s2*k*Math.sin(ang)*.6)|0,(py+k*.9)|0,2,2)}x.fillStyle=C[2];x.fillRect(px|0,py|0,2,1)}};
 if(kind=="palm"){for(const [ox,oy,a] of[[18,6,.2],[18,6,.7],[18,6,-.3],[18,6,1.2],[30,4,.4]])frond(ox,oy,a,26+R()*10);for(const [ox,oy,a] of[[W-8,4,Math.PI-.2],[W-8,4,Math.PI-.7],[W-8,4,Math.PI+.25],[W-20,2,Math.PI-1.1]])frond(ox,oy,a,24+R()*10)}
 else{for(let i=0;i<110;i++){const side=i%2,px=side?W-R()*R()*60:R()*R()*60,py=R()*R()*34;x.fillStyle=C[(R()*3)|0];x.fillRect(px|0,py|0,4+((R()*6)|0),3+((R()*3)|0))}}
 if(night){x.globalCompositeOperation="source-atop";x.fillStyle="rgba(10,20,60,.4)";x.fillRect(0,0,W,H)}
 return SVFR[key]=c.toDataURL()}
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.sv||h.indexOf("svS")<0)return h;try{const u=svFrame(B.svb||0,(OW.dk||0)>.08);if(!u)return h;const i=h.indexOf("<div class=sh ");if(i<0)return h;return h.slice(0,i)+`<div style="position:absolute;inset:0;background:url(${u}) center/100% 100% no-repeat;image-rendering:pixelated;z-index:5;pointer-events:none"></div>`+h.slice(i)}catch(e){return h}}}
// 漂浮粒子
{const _b=battle;battle=function(){const h=_b.apply(this,arguments);if(!B||!B.sv||h.indexOf("svS")<0)return h;try{const i=h.indexOf("<div class=lg>");if(i<0)return h;const col=[["#fff","#cfe"],["#ffb060","#fff0c0"],["#fff4c0","#fff"],["#fff","#dff"],["#ff8a3a","#ffd040"],["#c8e8a0","#fff"],["#ffc0d8","#fff"],["#a8f0ff","#e0d0ff"],["#58c8f8","#fff"]][B.svb||0]||["#fff","#fff"];let p="";for(let k=0;k<10;k++)p+=`<i class=pt style="left:${(k*37)%100}%;top:${40+(k*23)%50}%;background:${col[k%2]};animation-duration:${4+(k%5)}s;animation-delay:-${k*.7}s"></i>`;return h.slice(0,i)+p+h.slice(i)}catch(e){return h}}}
