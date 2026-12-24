// ===== v222 坐騎競速（規範 7.3-E）=====
// 三條賽道（執行期依地圖生成）：
// ・疾風街道（陸行）：沿城鎮出發的石板幹道，約 110 格、12 個關卡環。
// ・長途驛道（陸行）：沿最長的幹道，約 230 格、20 個關卡環。
// ・雲海穿梭（飛行）：繞城鎮上空的環線，關卡環高度忽高忽低，要用 ⬆⬇ 調整飛行高度。
// 每條賽道起點有 3D 起跑門（雙柱、方格旗、彩旗、地名牌），走近按 ✋ 開始：自動騎上對應坐騎 → 3 秒倒數 → 依序穿過發光關卡環。
// 當前環金色旋轉＋光柱指引，下一環半透明預告；穿過時音效＋爆散光點。HUD 顯示時間、進度、最佳紀錄與方向箭頭。
// 25 秒沒穿過下一環、下坐騎、離開大世界 → 失敗。完成依時間給金／銀／銅牌（各賽道每種獎牌首次有獎勵，金牌全拿稱號）。
// 存檔新欄位 G.ow.race={b:{賽道:最佳毫秒},m:{賽道:最高獎牌 1銅 2銀 3金}}。
const RC={T:null,run:null,gates:null,rings:null,last:0};
const RC_DEF=[{id:"r1",n:"疾風街道",ty:0,len:110,gap:9},{id:"r2",n:"長途驛道",ty:0,len:230,gap:11.5},{id:"r3",n:"雲海穿梭",ty:2,len:0,gap:0}];
function rcG(){const o=G.ow.race=G.ow.race||{};o.b=o.b||{};o.m=o.m||{};return o}
function rcAlong(s,from,len,gap){const out=[];let acc=0,next=gap;for(let i=from+1;i<s.length;i++){const d=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);acc+=d;if(acc>=next){out.push([s[i][0],s[i][1]]);next+=gap}if(acc>=len)break}return{pts:out,L:acc}}
function rcTracks(){if(RC.T)return RC.T;if(typeof RD=="undefined"||RD.st!==2)return null;const c=OWN/2,T=[];
 const mains=RD.paths.filter(r=>r.k==="m").map(r=>{let k=0,bd=1e9;r.s.forEach((p,i)=>{const d=Math.hypot(p[0]-c,p[1]-c);if(d<bd){bd=d;k=i}});return{r,k,bd}}).filter(o=>o.bd<20);
 // 只取從城鎮往外的方向
 const cand=mains.map(o=>{const s=o.r.s.slice(o.k);let L=0;for(let i=1;i<s.length;i++)L+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);return{s,L}}).sort((a,b)=>b.L-a.L);
 const onBr=(x,y)=>{try{if(typeof twDeck=='function'){for(const[dx,dy]of[[0,0],[6,0],[-6,0],[0,6],[0,-6]])if(twDeck(x+dx,y+dy)>-1e8&&twDeck(x+dx,y+dy)>0)return 1}}catch(e){}try{const t=owT(x|0,y|0);if(t==3||t==4)return 1;for(const[dx,dy]of[[5,0],[-5,0],[0,5],[0,-5]]){const u=owT((x+dx)|0,(y+dy)|0);if(u==3||u==4)return 1}}catch(e){}return 0};const st=(s)=>{let i=0;while(i<s.length-1&&(Math.hypot(s[i][0]-c,s[i][1]-c)<54||onBr(s[i][0],s[i][1])))i++;return i};
 const d1=RC_DEF[0],d2=RC_DEF[1];
 const pick2=cand[0],pick1=cand.find(o=>o!==pick2&&o.L>115)||pick2;
 if(pick1){const i=st(pick1.s),a=rcAlong(pick1.s,i,d1.len,d1.gap);if(a.pts.length>5)T.push({...d1,start:pick1.s[i],dir:pick1.s[Math.min(i+3,pick1.s.length-1)],pts:a.pts,L:a.L})}
 if(pick2){let i=st(pick2.s);if(pick1===pick2){const s0=pick2.s[i];while(i<pick2.s.length-4&&Math.hypot(pick2.s[i][0]-s0[0],pick2.s[i][1]-s0[1])<16)i++}const a=rcAlong(pick2.s,i,d2.len,d2.gap);if(a.pts.length>8)T.push({...d2,start:pick2.s[i],dir:pick2.s[Math.min(i+3,pick2.s.length-1)],pts:a.pts,L:a.L})}
 // 空中環線
 {const d=RC_DEF[2],R=46,n=16,pts=[];for(let k=0;k<n;k++){const a=k/n*6.283+.3,x=c+Math.cos(a)*R*(1+.18*Math.sin(a*3)),y=c+Math.sin(a)*R*(1+.18*Math.sin(a*3));pts.push([x,y,[1.5,3,5,6.5,4,2][k%6]])}
  let L=0;for(let k=1;k<n;k++)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);const s0=[c+Math.cos(.3-.25)*R*.86,c+Math.sin(.3-.25)*R*.86];
  let sp=null;for(let r=0;r<8&&!sp;r++)for(let a=0;a<12;a++){const x=s0[0]+Math.cos(a)*r,y=s0[1]+Math.sin(a)*r;if(typeof flFree=="function"?flFree(x,y):owFree(x,y)){sp=[x,y];break}}
  if(sp)T.push({...d,start:sp,dir:pts[0],pts,L})}
 // 標準時間（格/秒）：基礎速度陸行 5.5、飛行 5.6 格/秒（衝刺 ×1.35）→ 陸行金 6.2／銀 5.2／銅 4；空中 6.3／5.3／4
 for(const t of T){const v=t.ty==2?[6.3,5.3,4]:[6.2,5.2,4];t.par=v.map(x=>Math.round(t.L/x*1000))}
 RC.T=T;return T}
// ---------- 3D ----------
function rcGate(t){const g=new THREE.Group(),x=t.start[0],y=t.start[1],h=o3G(x,y),yaw=Math.atan2(t.dir[0]-x,t.dir[1]-y);g.position.set(x,h,y);g.rotation.y=yaw;
 const st=new THREE.MeshLambertMaterial({color:0xd8d2c4}),wd=new THREE.MeshLambertMaterial({color:0x7a5232});
 for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,3.4,10),st);p.position.set(s*2.1,1.7,0);p.castShadow=true;g.add(p);const cap=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshLambertMaterial({color:0xf2c14e}));cap.position.set(s*2.1,3.5,0);g.add(cap)}
 const cv=document.createElement("canvas");cv.width=512;cv.height=96;const c=cv.getContext("2d");for(let i=0;i<32;i++)for(let j=0;j<2;j++){c.fillStyle=(i+j)%2?"#111":"#f4f4f4";c.fillRect(i*16,j*16,16,16);c.fillRect(i*16,80-j*16+16-16,16,16)}
 c.fillStyle="#1a2a4a";c.fillRect(0,32,512,32);c.fillStyle="#ffe08a";c.font="bold 26px serif";c.textAlign="center";c.textBaseline="middle";c.fillText("🏁 "+t.n,256,48);
 const ban=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.8),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),side:THREE.DoubleSide}));ban.position.set(0,3.05,0);g.add(ban);
 const cols=[0xff5a5a,0xffd34a,0x5ad1ff,0x7aff8a];for(let i=0;i<6;i++){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,.3,3),new THREE.MeshLambertMaterial({color:cols[i%4]}));f.rotation.z=Math.PI;f.position.set(-1.9+i*.76,2.5,0);g.add(f)}
 const ln=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.35),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));ln.rotation.x=-Math.PI/2;ln.position.y=.06;g.add(ln);
 return g}
function rcRingMesh(r){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.9,depthWrite:false}),t=new THREE.Mesh(new THREE.TorusGeometry(r,.13,10,40),m);g.add(t);
 const m2=new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),d=new THREE.Mesh(new THREE.CircleGeometry(r*.95,32),m2);g.add(d);
 if(typeof evGlow=="function"){const sp=[];for(let i=0;i<8;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:evGlow(),color:0xffe8a0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(.45,.45,1);g.add(s);sp.push(s)}g.userData.sp=sp}
 g.userData.t=t;g.userData.d=d;g.userData.r=r;return g}
function rcRingPos(t,i){const p=t.pts[i];const x=p[0],y=p[1];const g=o3G(x,y);return{x,y,h:t.ty==2?Math.max(g,O3WL)+1.4+p[2]:g+1.5}}
function rcBuildGates(){if(RC.gates||!W3.sc)return;const T=rcTracks();if(!T||!T.length)return;RC.gates=new THREE.Group();RC.gates.name="raceGates";for(const t of T)RC.gates.add(rcGate(t));W3.sc.add(RC.gates)}
// ---------- 流程 ----------
function rcPlayerY(){try{if(typeof N12!="undefined"&&N12.R&&N12.R.g)return N12.R.g.position.y+.9}catch(e){}return o3G(OW.px,OW.py)+(O3.alt||0)+1}
function rcMountFor(ty){const o=owMo();o.pk=o.pk||{};let id=o.pk[ty];if(!(id&&o.mt.includes(id)&&MT.find(x=>x[0]==id&&x[1]==ty))){const m=MT.find(x=>x[1]==ty&&o.mt.includes(x[0]));id=m?m[0]:0}return id}
function rcStart(t){if(RC.run)return;const id=rcMountFor(t.ty);if(!id){try{gnWarn(t.ty==2?"需要飛行坐騎才能參加":"需要陸行坐騎才能參加")}catch(e){}return}
 OW.px=G.ow.x=t.start[0];OW.py=G.ow.y=t.start[1];O3.yaw=Math.atan2(-(t.dir[0]-t.start[0]),-(t.dir[1]-t.start[1]));if(G.ow.ma!==id||!G.ow.m)owMount(id);if(t.ty==2)O3.alt=2;
 RC.run={t,i:0,t0:0,cd:performance.now()+3000,lp:performance.now(),fx:[]};rcRings();rcHud(true)}
function rcRings(){const R=RC.run;if(RC.rings){W3.sc.remove(RC.rings)}RC.rings=new THREE.Group();W3.sc.add(RC.rings);R.mesh=R.t.pts.map((p,i)=>{const q=rcRingPos(R.t,i),m=rcRingMesh(R.t.ty==2?2.4:1.9);m.position.set(q.x,q.h,q.y);
  const n=R.t.pts[Math.min(i+1,R.t.pts.length-1)],pv=R.t.pts[Math.max(i-1,0)];m.rotation.y=Math.atan2(n[0]-pv[0],n[1]-pv[1]);m.visible=false;RC.rings.add(m);return m});
 // 指引光柱
 const pm=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,40,10,1,true),new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.28,blending:THREE.AdditiveBlending,depthWrite:false}));RC.rings.add(pm);R.pil=pm}
function rcEnd(ok){const R=RC.run;if(!R)return;RC.run=null;if(RC.rings){W3.sc.remove(RC.rings);RC.rings.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map!==window.EV_GLOW)/*共用*/;o.material.dispose()}});RC.rings=null}
 const q=document.getElementById("rcQ");if(q)q.remove();if(!ok){try{gnWarn("競速失敗："+(R.why||"中斷"))}catch(e){}return}
 const ms=Math.round(performance.now()-R.t0),g=rcG(),t=R.t,tier=ms<=t.par[0]?3:ms<=t.par[1]?2:ms<=t.par[2]?1:0,best=g.b[t.id],nb=!best||ms<best;if(nb)g.b[t.id]=ms;
 const prev=g.m[t.id]||0;let rw="";if(tier>prev){g.m[t.id]=tier;let m=0,sd=0,wf=0;for(let k=prev+1;k<=tier;k++){m+=[0,20000,50000,120000][k];sd+=[0,0,40,100][k];wf+=k==3?.3:0}
  G.money+=m;if(G.ss)G.ss.sd+=sd;if(wf)G.ow.wf=Math.round(((G.ow.wf||0)+wf)*10)/10;rw=`💰 $${m.toLocaleString()}`+(sd?`・✨ ${sd}`:"")+(wf?"・🌟 碎片 +0.3":"");
  if(RC.T.every(x=>g.m[x.id]==3)&&G.ss){G.ss.ti=G.ss.ti||[];if(!G.ss.ti.includes("疾風騎士"))G.ss.ti.push("疾風騎士")}}
 try{save()}catch(e){}const med=["完賽","🥉 銅牌","🥈 銀牌","🥇 金牌"][tier];
 try{gnQuest(`${med}　${rcFmt(ms)}${nb?"　★ 新紀錄":""}`)}catch(e){}if(rw)try{gnItem(`🏁 ${t.n}　${med}獎勵：${rw}`)}catch(e){}rcBeep([523,659,784,1046],.12)}
function rcFmt(ms){const s=ms/1000;return`${Math.floor(s/60)}:${(s%60).toFixed(2).padStart(5,"0")}`}
function rcBeep(fs,d){try{const AC=window.AudioContext||window.webkitAudioContext;RC.ac=RC.ac||new AC();const ac=RC.ac;if(ac.state!=="running")return;const v=(G.ow.snd&&G.ow.snd.se!=null?G.ow.snd.se:1)*.18;
 fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(0,ac.currentTime+i*d);g.gain.linearRampToValueAtTime(v,ac.currentTime+i*d+.01);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+i*d+d*1.6);o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+i*d);o.stop(ac.currentTime+i*d+d*2)})}catch(e){}}
function rcHud(first){const R=RC.run;if(!R)return;let q=document.getElementById("rcQ");if(!q){q=document.createElement("div");q.id="rcQ";q.style.cssText="position:fixed;left:50%;top:calc(13vh + 46px);transform:translateX(-50%);z-index:40;min-width:210px;padding:7px 16px 8px;border-radius:12px;background:linear-gradient(180deg,rgba(12,16,34,.82),rgba(12,16,34,.55));border:1px solid rgba(255,210,90,.55);color:#fff;font:600 13px/1.4 'Noto Serif TC',serif;text-align:center;pointer-events:auto;box-shadow:0 6px 22px rgba(0,0,0,.35)";document.body.appendChild(q)}
 const now=performance.now(),t=R.t,g=rcG();let main;if(now<R.cd){const n=Math.ceil((R.cd-now)/1000);main=`<div style="font-size:42px;color:#ffd24a;text-shadow:0 0 14px #ffb400">${n}</div>`}
 else{const ms=now-R.t0,P=rcRingPos(t,Math.min(R.i,t.pts.length-1)),a=Math.atan2(P.x-OW.px,P.y-OW.py)-(O3.yaw||0)+Math.PI,ar=["↑","↗","→","↘","↓","↙","←","↖"][((Math.round(a/(Math.PI/4))%8)+8)%8],dy=P.h-rcPlayerY();
  const med=ms<=t.par[0]?"#ffd24a":ms<=t.par[1]?"#dfe6ee":ms<=t.par[2]?"#e0a46a":"#9aa";main=`<div style="font-size:24px;letter-spacing:1px;color:${med}">${rcFmt(ms)}</div><div>關卡 ${R.i}/${t.pts.length}　<b style="font-size:16px">${ar}</b>${t.ty==2?(dy>1.3?"　⬆ 拉高":dy<-1.3?"　⬇ 降低":""):""}</div>`}
 q.innerHTML=`<div style="font-size:11px;opacity:.8">🏁 ${t.n}${g.b[t.id]?`　最佳 ${rcFmt(g.b[t.id])}`:""}</div>${main}<div style="font-size:10px;opacity:.65">金 ${rcFmt(t.par[0])}・銀 ${rcFmt(t.par[1])}・銅 ${rcFmt(t.par[2])}</div><button id="rcX" style="margin-top:3px;font-size:11px;padding:2px 10px;border-radius:8px;border:1px solid #fff4;background:#0004;color:#fff">✖ 放棄</button>`;
 const x=document.getElementById("rcX");if(x)x.onclick=()=>{if(RC.run){RC.run.why="放棄";rcEnd(false)}}}
function rcStep(dt){const R=RC.run;if(!R)return;const now=performance.now(),t=R.t;
 if(S!="world"){R.why="離開了大世界";rcEnd(false);return}if(!G.ow.m&&now>R.cd+500){R.why="下了坐騎";rcEnd(false);return}
 if(now>=R.cd&&!R.t0){R.t0=now;R.lp=now;rcBeep([880],.2)}else if(now<R.cd){const n=Math.ceil((R.cd-now)/1000);if(n!==R.lc){R.lc=n;rcBeep([440],.12)}}
 const tt=now/1000;R.mesh.forEach((m,i)=>{if(m.userData.pop){const u=(now-m.userData.pop)/450;if(u<1){m.visible=true;m.scale.setScalar(1+u*1.2);m.userData.t.material.opacity=.9*(1-u);m.userData.d.material.opacity=.5*(1-u);m.userData.t.material.color.setHex(0xffffff);if(m.userData.sp)m.userData.sp.forEach(s=>s.visible=false);return}m.visible=false;return}const cur=i===R.i,nx=i===R.i+1;m.visible=cur||nx;if(!m.visible)return;m.userData.t.material.color.setHex(cur?0xffd24a:0x9fd8ff);m.userData.t.material.opacity=cur?.95:.45;m.userData.d.material.opacity=cur?.22+.1*Math.sin(tt*6):.06;
  m.userData.t.rotation.z=tt*(cur?1.4:.4);const sc=cur?1+.05*Math.sin(tt*5):.9;m.scale.setScalar(sc);if(m.userData.sp)m.userData.sp.forEach((s,k)=>{s.visible=cur;const a=k/8*6.283+tt*2,r=m.userData.r;s.position.set(Math.cos(a)*r,Math.sin(a)*r,0)})});
 if(R.i<t.pts.length){const P=rcRingPos(t,R.i);R.pil.position.set(P.x,P.h+20,P.y);R.pil.visible=true;
  if(R.t0){const d=Math.hypot(OW.px-P.x,OW.py-P.y),dy=Math.abs(rcPlayerY()-P.h),rr=t.ty==2?2.6:2.2;if(d<rr&&(t.ty!=2||dy<2.4)){const m=R.mesh[R.i];m.userData.pop=now;R.i++;R.lp=now;rcBeep([R.i==t.pts.length?988:740,R.i==t.pts.length?1318:988],.07);
    if(R.i>=t.pts.length){rcEnd(true);return}}
   if(now-R.lp>25000){R.why="太久沒有通過關卡";rcEnd(false);return}}}
 if(now-RC.last>120){RC.last=now;rcHud()}}
// ✋ 起跑門
{const _a=actCur;actCur=function(){const r=_a.apply(this,arguments);if(r||RC.run||S!="world"||!RC.T)return r;for(const t of RC.T){if(Math.hypot(OW.px-t.start[0],OW.py-t.start[1])<3){const g=rcG(),m=g.m[t.id]||0;
  return{isConnected:true,textContent:`🏁 ${t.n}${m?" "+["","🥉","🥈","🥇"][m]:""}`,style:{opacity:1},onclick:()=>rcStart(t)}}}return r}}
// 大地圖
{const _p=mapPOI;mapPOI=function(){const P=_p.apply(this,arguments);try{if(RC.T)for(const t of RC.T)P.push({x:t.start[0],y:t.start[1],ic:"🏁",n:"坐騎競速・"+t.n,c:"#ffd24a"})}catch(e){}return P}}
{let lt=0;const _w=w3Frame;w3Frame=function(){try{if(W3.ok&&W3.on){const now=performance.now(),dt=Math.min(.05,(now-(lt||now))/1000);lt=now;if(!RC.gates){rcTracks();rcBuildGates()}if(RC.gates){const tt=now/1000;RC.gates.children.forEach(g=>{g.children.forEach(c=>{if(c.geometry&&c.geometry.type==="ConeGeometry")c.rotation.y=tt*2})})}rcStep(dt)}}catch(e){console.error("race",e)}return _w.apply(this,arguments)}}
