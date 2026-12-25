// ===== v326 當機防護：特效貼圖快取上限、手機預設畫質 =====
// 1. VX.C（特效零件依屬性上色後的畫布）原本永不釋放：18 屬性全打過一輪約 330 MB（彩色素材包載入後更多），
//    iPhone Safari 的畫布記憶體上限一到，畫布全變空白或分頁直接重新載入。現在超過上限（手機 80 MB／電腦 200 MB）時，
//    把 15 秒以上沒用到的最舊項目從快取移除（不清空畫布：還在畫面上的特效照樣可用，沒人引用後由瀏覽器回收）。
// 2. 手機（W3LO）第一次開遊戲預設畫質第 1 級（不開泛光／光束後製、解析度 ×0.8），順暢的話自動畫質會再升回來。
// 3. 特效貼圖：layer_vfx.js 每個特效實例 clone 貼圖時不再讓共用來源 version+1（原本每次出招都把整張零件圖重新上傳 GPU）。
const VXM={cap:(typeof W3LO!="undefined"&&W3LO)?80e6:200e6,t:0,ev:0};
{const _t=vxTint;vxTint=function(){const o=_t.apply(this,arguments);if(o)o._u=performance.now();return o}}
function vxmStep(){const now=performance.now();if(now-VXM.t<5000)return;VXM.t=now;if(typeof VX=="undefined"||!VX.C)return;
 const L=[];let tot=0;for(const k in VX.C){const o=VX.C[k];if(!o||!o.cv||!o.cv.width)continue;const b=o.cv.width*o.cv.height*4;tot+=b;L.push([k,o,b])}
 VXM.MB=Math.round(tot/1e6);if(tot<=VXM.cap)return;L.sort((a,b)=>(a[1]._u||0)-(b[1]._u||0));
 for(const[k,o,b]of L){if(tot<=VXM.cap*.7)break;if(now-(o._u||0)<15000)continue;try{const T=VX.T&&VX.T[k];if(T){T.dispose();delete VX.T[k]}}catch(e){}
  delete VX.C[k];tot-=b;VXM.ev++}}
setInterval(()=>{try{vxmStep()}catch(e){}},2500);
// v327：改成手機保持原解析度（第 1 級會把解析度降到 ×0.8，人物變糊），只把泛光／光束後製留到實測順暢（連續兩次 ≥50 fps）才開。
try{if(typeof W3LO!="undefined"&&W3LO&&!localStorage.getItem("pfq3")){localStorage.setItem("pfq3","1");if(localStorage.getItem("pfq2")&&typeof PF!="undefined"&&PF.q.lv==1){PF.q.lv=0;localStorage.setItem("pfq","0");try{pfApply()}catch(e){}}}}catch(e){}
const MBL={g:0,ok:!(typeof W3LO!="undefined"&&W3LO)};
setInterval(()=>{try{if(MBL.ok||typeof PF=="undefined")return;if((PF.fps||0)>=50){if(++MBL.g>=2)MBL.ok=true}else MBL.g=0}catch(e){}},2600);
{const _b=dirBloomOk;dirBloomOk=function(){return MBL.ok&&_b.apply(this,arguments)}}
try{if(typeof W3LO!="undefined"&&W3LO&&typeof ILD!="undefined")ILD.near=32}catch(e){}
// 4. 寶可夢模型快取 D3MC 原本永不釋放：遊玩越久遇到的種類越多，每種的貼圖／網格一直留在 GPU（長時間遊玩後手機 GPU 記憶體不足＝畫面變黑或閃退）。
//    超過上限（手機 30／電腦 80 種）時，3 分鐘以上沒被要求過的最舊模型：釋放網格與貼圖並移出快取。
//    就算還有角色在用也安全：three 會在下次算繪時重新上傳（圖片本身還在）。
const D3MM={T:{},cap:(typeof W3LO!="undefined"&&W3LO)?30:80,ev:0,t:0};
{const _m=d3Model;d3Model=function(id){const n=performance.now();D3MM.T[id]=n;D3MM.T[id+"s"]=n;return _m.apply(this,arguments)}}
function d3mmStep(){if(typeof D3MC=="undefined")return;const K=Object.keys(D3MC);if(K.length<=D3MM.cap)return;const now=performance.now();
 K.sort((a,b)=>(D3MM.T[a]||0)-(D3MM.T[b]||0));let n=K.length;
 for(const k of K){if(n<=D3MM.cap*.8)break;if(now-(D3MM.T[k]||0)<180000)continue;const P=D3MC[k];delete D3MC[k];n--;D3MM.ev++;
  Promise.resolve(P).then(g=>{try{const seen=new Set();g.scene.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);o.geometry.dispose()}const M=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
   for(const m of M){for(const p in m){const t=m[p];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);t.dispose()}}}})}catch(e){}},()=>{})}}
setInterval(()=>{try{d3mmStep()}catch(e){}},20000);
