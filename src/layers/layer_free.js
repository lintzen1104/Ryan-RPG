// ===== v339 自由探索（layer_free.js）=====
// 使用者決定：劇情保留但不擋路，重心放在大世界探索。
// 1. 模式 G.ow.fr.m：0＝跟著劇情（舊行為）、1＝自由探索。第一次進大世界跳選擇卡（frAsk），之後在探索手冊隨時切換。
//    自由探索時主線步驟不會自己觸發：走到任務點會出現「✦ 開始這段劇情」（#frGo），或在手冊按「繼續主線」；同一章緊接的場景會連著演完。
//    影化寶可夢（精靈球會被彈開）在還沒拿到淨化之力前不出現。左側主線追蹤框改成目前地區的探索度。
// 2. 內容（兩種模式都有）：寶箱（四種品質，精緻以上有守衛）、地標初訪、地區頭目（10 隻，擊敗後 20 小時重生）、稀有足跡（三處線索→稀有寶可夢）。
// 3. 探索手冊 frUi()：10 個地區各自的探索度與 30／60／100% 獎勵、模式切換。
// 存檔 G.ow.fr={m,ask,ch:{寶箱id:1},cs:{看過},lm:{地標:1},bs:{區:下次時間},bf:{區:1 首勝},rr:{"區_id":1 見過},rw:{區:已領階}}（全部新欄位）。
const FR={C:null,B:null,go:"",near:0,g:null,o:new Map(),bw:{},gw:{},tr:null,trT:0,bt:null,hint:0,pc:{},T:{},cal:0,seenF:new WeakSet()};
function frG(){G.ow=G.ow||{};const g=G.ow.fr||(G.ow.fr={m:0,ask:0});for(const k of["ch","cs","lm","bs","bf","rr","rw"])g[k]=g[k]||{};return g}
function frOn(){try{return frG().m==1}catch(e){return false}}
function frReady(){return!!(typeof OW!="undefined"&&OW.T&&O3.hv&&WP.reg&&window.W3&&W3.sc&&RK3.r&&LMK.done&&LMK.L)}
function frReg(x,y){try{const r=WP.reg[(y|0)*OWN+(x|0)];return WPR[r]?r:-1}catch(e){return-1}}
function frSave(){try{save()}catch(e){}}
const FRB=[128,473,217,214,340,549,323,553,526,398];// 地區頭目
const FRBN=["奔原之王","白牙領主","楓林巨爪","翠角鬥士","泥沼之主","花間女王","熔峰駝皇","沙海霸主","晶岩巨靈","東風之翼"];
const FRR=[[133,447,446,174],[471,478,131,996],[37,570,234,359],[123,357,286,742],[371,704,453,147],[196,700,546,548],[136,636,240,607],[246,443,328,551],[302,303,374,703],[333,662,627,417]];
const FRT=[{n:"普通的寶箱",c:"#c9d3e6",g:0xb8c4d8,w:0x7a5a3a,m:2200,s:20},{n:"精緻的寶箱",c:"#7fc4ff",g:0x6aaef0,w:0x5a4a6a,m:5200,s:45},{n:"珍貴的寶箱",c:"#c9a0ff",g:0xe0b04a,w:0x4a3268,m:12000,s:90},{n:"華麗的寶箱",c:"#ffd76a",g:0xffd060,w:0x7a2430,m:32000,s:220}];
// ---------- 位置（由地形決定，每次開遊戲算出來都一樣）----------
function frOk(x,y){if(x<8||y<8||x>OWN-8||y>OWN-8)return false;const t=owT(Math.floor(x),Math.floor(y));if(t==3||t==4||t==2||(t>=10&&t<=19)||OWB(t)&&t!=7)return false;try{if(owTown(x,y))return false}catch(e){}return true}
function frFlat(x,y,r,tol){const h=o3G(x,y);for(let i=0;i<8;i++){const a=i*.785;if(Math.abs(o3G(x+Math.cos(a)*r,y+Math.sin(a)*r)-h)>tol)return false}return true}
function frRing(x,y,r){let s=0;for(let i=0;i<8;i++){const a=i*.785;s+=o3G(x+Math.cos(a)*r,y+Math.sin(a)*r)}return s/8}
function frGen(){if(FR.C)return;const t0=performance.now(),C=[],av=[];
 const far=(x,y,d,L)=>{for(const p of L)if((p.x-x)**2+(p.y-y)**2<d*d)return false;return true};
 try{for(const o of LMK.L)av.push({x:o.x,y:o.y})}catch(e){}try{for(const s of wpCaveSpots())av.push(s)}catch(e){}try{for(const r of ruSpots())av.push(r)}catch(e){}try{for(const v of VIL)av.push(v)}catch(e){}
 const pr=[];try{gmFind()}catch(e){}try{for(const q of GM)pr.push({x:q.x+.5,y:q.y+.5})}catch(e){}try{for(const q of OW.hs||[])pr.push(q)}catch(e){}try{for(const q of WPT||[])pr.push(q)}catch(e){}try{for(const q of vpList())pr.push(q)}catch(e){}try{for(const q of dgSpots())pr.push(q)}catch(e){}try{for(const q of O3.lm||[])pr.push(q)}catch(e){}
 // 地區頭目：平坦開闊
 FR.B=[];WPR.forEach((R,r)=>{let best=null;for(let k=0;k<700&&!best;k++){const a=owh(r,k,811)*6.283,q=Math.sqrt(owh(r,k,813))*R[4]*(k<350?.8:1.25),x=Math.floor(R[2]+Math.cos(a)*q)+.5,y=Math.floor(R[3]+Math.sin(a)*q)+.5;
   if(!frOk(x,y)||frReg(x,y)!=r)continue;const tol=k<250?1.1:k<500?2.2:3.5;if(!frFlat(x,y,6,tol)||!frFlat(x,y,3,tol*.7))continue;if(!far(x,y,k<500?24:14,av)||!far(x,y,9,pr)||o3G(x,y)<O3WL+.35||Math.hypot(x-OWN/2,y-OWN/2)<60)continue;best={x,y,r,id:FRB[r]}}
  if(best){FR.B.push(best);av.push(best)}});
 // 寶箱：每區 9–15 個。山頂、崖腳、水邊優先
 WPR.forEach((R,r)=>{const n=Math.round(9+R[4]/27);let got=0;const L=[];for(let k=0;k<n*8&&got<n;k++){let best=null,bs=-99;const tl=k<n*2?.75:k<n*5?1.05:1.2;for(let j=0;j<16;j++){const a=owh(r*97+k,j,821)*6.283,q=Math.sqrt(owh(r*97+k,j,823))*R[4]*1.2,x=Math.floor(R[2]+Math.cos(a)*q)+.5,y=Math.floor(R[3]+Math.sin(a)*q)+.5;
    if(!frOk(x,y)||frReg(x,y)!=r||!frFlat(x,y,.9,tl))continue;if(!far(x,y,24,C)||!far(x,y,13,av)||!far(x,y,7,pr)||o3G(x,y)<O3WL+.35||Math.hypot(x-OWN/2,y-OWN/2)<34)continue;
    const p=o3G(x,y)-frRing(x,y,11);let wat=0;for(let i=0;i<8;i++){const t=owT(Math.floor(x+Math.cos(i*.785)*5),Math.floor(y+Math.sin(i*.785)*5));if(t==3||t==4)wat=1}
    const s=Math.min(6,Math.abs(p))+wat*2+owh(k,j,827)*2-Math.max(Math.abs(o3G(x+.8,y)-o3G(x-.8,y)),Math.abs(o3G(x,y+.8)-o3G(x,y-.8)))*4;if(s>bs){bs=s;best={x,y,r,p,h:o3G(x,y)}}}
   if(best){C.push(best);L.push(best);best.i=r*100+got;got++}}
  // 品質：依高度＋起伏排名，最難到的是華麗
  L.slice().sort((a,b)=>(b.h*.5+Math.abs(b.p)*4)-(a.h*.5+Math.abs(a.p)*4)).forEach((c,i)=>{c.t=i<1?3:i<1+Math.round(L.length*.2)?2:i<1+Math.round(L.length*.5)?1:0;c.gd=c.t==3||c.t==2||(c.t==1&&owh(c.i,3,829)<.5)})});
 FR.C=C;FR.pr=pr;FR.ms=Math.round(performance.now()-t0)}
// ---------- 探索度 ----------
function frCount(r){const g=frG(),o={};const C=FR.C.filter(c=>c.r==r);o.ch=[C.filter(c=>g.ch[c.i]).length,C.length];const L=LMK.L.filter(l=>frReg(l.x,l.y)==r);o.lm=[L.filter(l=>g.lm[l.d.k]).length,L.length];
 o.bs=[g.bf[r]?1:0,FR.B.some(b=>b.r==r)?1:0];let cv=[];try{cv=wpCaveSpots().filter(s=>frReg(s.x,s.y)==r)}catch(e){}o.cv=[cv.filter(s=>(G.ow.cav||{})[s.id]).length,cv.length];
 let vp=[];try{vp=vpList().filter(v=>frReg(v.x,v.y)==r)}catch(e){}o.vp=[vp.filter(v=>vpSeen(v.i)).length,vp.length];o.rr=[FRR[r].filter(id=>g.rr[r+"_"+id]).length,FRR[r].length];
 const W={ch:50,lm:10,bs:15,cv:7,vp:6,rr:12};let a=0,b=0;for(const k in W)if(o[k][1]){b+=W[k];a+=W[k]*o[k][0]/o[k][1]}o.pct=b?Math.floor(a/b*100+1e-6):0;return o}
const FRW=[[30,"💰 $60,000・🌟 碎片 +0.5",()=>{G.money+=60000;frWf(.5)}],[60,"💰 $150,000・🌟 碎片 +1・5★ 遺珍",()=>{G.money+=150000;frWf(1);try{bdRelic(null,5)}catch(e){}}],[100,"💰 $500,000・🎟️ 祈願卷 ×2・稱號",r=>{G.money+=500000;G.ow.wt=(G.ow.wt||0)+2;try{if(G.ss){G.ss.ti=G.ss.ti||[];const t=WPR[r][0]+"踏破者";if(!G.ss.ti.includes(t))G.ss.ti.push(t)}}catch(e){}}]];
function frWf(v){G.ow.wf=Math.round(((G.ow.wf||0)+v)*10)/10}
function frProg(r){if(r<0||!FR.C)return;const g=frG(),o=frCount(r);FR.pc[r]=o.pct;for(;;){const k=g.rw[r]||0,w=FRW[k];if(!w||o.pct<w[0])break;g.rw[r]=k+1;w[2](r);const s=w;setTimeout(()=>{try{gnQuest(`${WPR[r][0]}　探索度 ${s[0]}%`,"獲得 "+s[1])}catch(e){}},1800)}frSave()}
function frLv(){try{return topL()}catch(e){return 10}}
// ---------- 3D：寶箱 ----------
FR.mt=function(t){if(FR.T[t])return FR.T[t];const T=FRT[t],wd=new THREE.MeshStandardMaterial({map:FR.wt||(FR.wt=evWood()),color:new THREE.Color(T.w).lerp(new THREE.Color(0xffffff),.35),roughness:.8}),au=new THREE.MeshStandardMaterial({color:T.g,metalness:.75,roughness:.34,emissive:new THREE.Color(T.g).multiplyScalar(.12)}),gm=new THREE.MeshStandardMaterial({color:new THREE.Color(T.c),emissive:new THREE.Color(T.c),emissiveIntensity:.3,roughness:.15});return FR.T[t]={wd,au,gm}};
FR.geo=function(){if(FR.G)return FR.G;const lid=new THREE.CylinderGeometry(.36,.36,1.02,22,1,false,0,Math.PI);lid.rotateZ(Math.PI/2);const band=new THREE.CylinderGeometry(.385,.385,.1,22,1,false,0,Math.PI);band.rotateZ(Math.PI/2);
 return FR.G={body:new THREE.BoxGeometry(1.02,.52,.72),foot:new THREE.BoxGeometry(.16,.12,.16),post:new THREE.BoxGeometry(.1,.56,.76),rim:new THREE.BoxGeometry(1.1,.07,.76),lid,band,edge:new THREE.BoxGeometry(1.12,.07,.07),lock:new THREE.CylinderGeometry(.13,.13,.08,20),gem:new THREE.OctahedronGeometry(.085,0),in:new THREE.PlaneGeometry(.94,.6),wing:new THREE.ConeGeometry(.1,.34,4),seal:new THREE.TorusGeometry(1.05,.022,8,56)}};
function frChest3(c){const M=FR.mt(c.t),Q=FR.geo(),g=new THREE.Group(),add=(p,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 add(g,Q.body,M.wd,0,.34,0);for(const x of[-.45,.45])for(const z of[-.28,.28])add(g,Q.foot,M.au,x,.06,z);for(const x of c.t?[-.49,0,.49]:[-.49,.49])add(g,Q.post,M.au,x,.35,0);add(g,Q.rim,M.au,0,.61,0);
 const L=new THREE.Group();L.position.set(0,.63,-.36);g.add(L);add(L,Q.lid,M.wd,0,0,.36);for(const x of c.t?[-.49,0,.49]:[-.49,.49])add(L,Q.band,M.au,x,0,.36);add(L,Q.edge,M.au,0,.03,.71);
 const lk=add(L,Q.lock,M.au,0,-.02,.75);lk.rotation.x=Math.PI/2;if(c.t)add(L,Q.gem,M.gm,0,-.02,.81);if(c.t==3)for(const s of[-1,1]){const w=add(L,Q.wing,M.au,s*.6,.2,.36);w.rotation.z=-s*.7}
 const inn=new THREE.Mesh(Q.in,FR.inM||(FR.inM=new THREE.MeshBasicMaterial({color:0xffe6a0})));inn.rotation.x=-Math.PI/2;inn.position.y=.6;inn.visible=false;g.add(inn);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:evGlow(),color:FRT[c.t].c,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));gl.scale.set(2.6,2.6,1);gl.position.y=.7;g.add(gl);
 let seal=null;if(c.gd){seal=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xb01408,transparent:true,opacity:.82,depthWrite:false});for(let i=0;i<3;i++){const r=new THREE.Mesh(Q.seal,m);r.rotation.set(i*1.05,i*2.1,0);seal.add(r)}seal.position.y=.55;g.add(seal)}
 // 貼合坡面
 const e=.6,h=o3G(c.x,c.y),nx=o3G(c.x-e,c.y)-o3G(c.x+e,c.y),nz=o3G(c.x,c.y-e)-o3G(c.x,c.y+e),n=new THREE.Vector3(nx*.7,2*e,nz*.7).normalize();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),n),yw=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),owh(c.i,7,831)*6.283);
 g.quaternion.copy(q).multiply(yw);g.position.set(c.x,h-.02,c.y);g.scale.setScalar(c.t==3?1.25:c.t==2?1.12:1);W3.sc.add(g);return{g,L,inn,gl,seal,op:0,c}}
function frDrop(o){W3.sc.remove(o.g);o.gl.material.dispose();if(o.seal)o.seal.children[0].material.dispose()}
function frSealed(c){return c.gd&&!FR.gw[c.i+"d"]}
function frOpen(c){const g=frG();if(g.ch[c.i]||frSealed(c))return;const o=FR.o.get(c.i);if(!o||o.t0)return;o.t0=performance.now();try{SQ&&SQ.push("item")}catch(e){}try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}try{n12One("PickUp",1)}catch(e){}
 g.ch[c.i]=1;delete g.cs[c.i];const T=FRT[c.t],L=frLv(),m=Math.round(T.m*(1+L/40)/100)*100,wf=c.t==3?.5:c.t==2?.2:Math.random()<(c.t?.25:.08)?.1:0;let x="";G.money+=m;if(G.ss)G.ss.sd+=T.s;if(wf)frWf(wf);
 try{if(c.t>=2&&typeof bdRelic=="function"){bdRelic(null,c.t+2);x+=`・${c.t+2}★ 遺珍`}}catch(e){}try{if(c.t==1){G.balls.u=(G.balls.u||0)+2;x+="・高級球 ×2"}}catch(e){}try{owXp([60,140,300,700][c.t])}catch(e){}frSave();
 setTimeout(()=>{try{gnItem(`${T.n}：💰 $${m.toLocaleString()}・✨ ${T.s}${wf?`・🌟 碎片 +${wf}`:""}${x}`,"◆",T.c)}catch(e){}frProg(c.r)},700)}
// ---------- 守衛與頭目 ----------
function frMon(id,L,hb,tag){const f=mk(id,Math.max(3,Math.min(LM,L+(L>50?8:0))));f.s=0;f.hb=hb;f.hp=mh(f);f.frx=tag;return f}
function frPool(r,s){const P=FRR[r],T=[[0,1],[5],[3,1],[3,11],[2,7],[17,3],[1,8],[8,6],[12,10],[9,0]][r];if(!FR.gp)FR.gp={};if(!FR.gp[r])FR.gp[r]=ALL.filter(id=>!LG.includes(id)&&!P.includes(id)&&pkRealH(id)>=1&&pkRealH(id)<=2.4&&ty(id).some(t=>T.includes(t))&&(typeof d3HasM!="function"||d3HasM(id)));const L=FR.gp[r];return L.length?L[Math.floor(owh(s,5,833)*L.length)]:FRB[r]}
function frWild(f,x,y,o){const w=Object.assign({f,x,y,a:0,vx:0,vy:0,t:1e9,gm:1,frx:1,hx:x,hy:y},o);OW.W.push(w);return w}
function frFight(w){if(SXR.on||SXR.busy||O3.fb||S!="world")return;if(!G.team.some(u=>G.mons[u]&&G.mons[u].hp>0)){if(!FR.nt||performance.now()-FR.nt>6000){FR.nt=performance.now();try{gnWarn("隊伍都倒下了，先去寶可夢中心")}catch(e){}}w.cool=8;return}
 const i=OW.W.indexOf(w);if(i>=0)OW.W.splice(i,1);for(const o of FR.o.values())if(o.seal)o.seal.visible=false;const sta=G.sta;STX={ow:1};start("wild",[w.f],"");if(sta!=null)G.sta=sta;if(B){B.svw={f:w.f};B.log.push(w.xb!=null?`${FRBN[w.xb]}・${N[w.f.id-1]} 發出震耳欲聾的咆哮！`:"寶箱的守衛撲了過來！");try{draw()}catch(e){}}}
{const _f=fbStart;fbStart=function(w){if(w&&w.frx&&S=="world"&&!O3.fb){frFight(w);return}return _f.apply(this,arguments)}}
{const _s=start;start=function(k,f){const x=_s.apply(this,arguments);try{const q=f&&f.find&&f.find(z=>z&&z.frx);if(q&&B)FR.bt={B,f:q}}catch(e){}return x}}
{const _w=win;win=function(){try{if(FR.bt&&B===FR.bt.B)FR.bt.won=1}catch(e){}return _w.apply(this,arguments)}}
function frBeaten(f){const[k,v]=f.frx;if(k=="g"){FR.gw[v+"d"]=1;const c=FR.C.find(c=>c.i==v);try{gnItem("守衛被擊退，寶箱的封印解除了","◇",c?FRT[c.t].c:"")}catch(e){}}
 else if(k=="b"){const g=frG(),r=v,first=!g.bf[r],L=frLv(),m=Math.round((first?90000:25000)*(1+L/60)/100)*100;g.bf[r]=1;g.bs[r]=Date.now()+72e6;G.money+=m;frWf(first?1:.3);if(G.ss)G.ss.sd+=first?300:80;let x="";try{if(first||Math.random()<.35){bdRelic(null,5);x="・5★ 遺珍"}}catch(e){}try{owXp(first?1500:500)}catch(e){}
  try{gnQuest(`討伐成功　${FRBN[r]}`,`💰 $${m.toLocaleString()}・🌟 碎片 +${first?1:.3}${x}`)}catch(e){}frProg(r)}
 frSave()}
function frBattleEnd(){const q=FR.bt;if(!q||S!="world")return;FR.bt=null;const f=q.f,k=f.frx[0],cap=(q.B.log||[]).some(t=>/捕捉成功/.test(t));
 if(k=="r"){return}if(q.won||cap)frBeaten(f);else{FR.bw={};delete FR.gw[f.frx[1]];FR.cd=performance.now()+9000}}
// 自己的行為：頭目在領地巡邏，守衛守在寶箱旁；玩家靠近先轉頭警戒，再衝過來
function frAI(dt){const now=performance.now();for(const w of OW.W.slice()){if(!w.frx)continue;w.t=1e9;const e=w.fe||(w.fe={tm:0,st:"idle"});const dx=OW.px-w.x,dy=OW.py-w.y,d=Math.hypot(dx,dy),hd=Math.hypot(w.x-w.hx,w.y-w.hy),big=w.xb!=null,fly=G.ow.m==2;e.tm-=dt;w.cool=Math.max(0,(w.cool||0)-dt);w.vx=w.vy=0;w.al=0;
  const see=big?15:7,run=big?8:5,leash=big?16:8,touch=big?2.9:1.4;if(SXR.on||O3.fb||fly||w.cool>0||(FR.cd||0)>now){e.st="idle";continue}
  if(d<see&&hd<leash){w.al=1;if(!e.sp){e.sp=1;e.tm=big?1.6:.7;if(big){try{gnWarn(`${FRBN[w.xb]}・${N[w.f.id-1]} Lv${w.f.L}　盯上你了`)}catch(x){}}}
   if(e.tm<=0&&d<run+(e.ch?4:0)){e.ch=1;const s=big?3.1:2.3;w.vx=dx/d*s;w.vy=dy/d*s;w.x+=w.vx*dt;w.y+=w.vy*dt}if(d<touch){frFight(w);return}continue}
  e.sp=0;e.ch=0;if(hd>(big?7:2.5)){const s=1.3;w.vx=(w.hx-w.x)/hd*s;w.vy=(w.hy-w.y)/hd*s}else if(e.tm<=0){e.tm=2+Math.random()*4;const a=Math.random()*6.283;e.v=Math.random()<.55?null:[Math.cos(a),Math.sin(a)]}else if(e.v){w.vx=e.v[0]*.8;w.vy=e.v[1]*.8}
  const nx=w.x+w.vx*dt,ny=w.y+w.vy*dt;let ok=false;try{ok=frOk(nx,ny)&&Math.abs(o3G(nx,ny)-o3G(w.x,w.y))<.5}catch(x){}if(ok){w.x=nx;w.y=ny}else{w.vx=w.vy=0;e.v=null}}}
// 生態與舊移動都不要動到這些個體；owSpawn 的 30 格清除與數量上限也不算牠們
{const _e=ecoStep;ecoStep=function(dt){const A=OW.W,H=A.filter(w=>w.frx);if(!H.length)return _e.apply(this,arguments);for(let i=A.length-1;i>=0;i--)if(A[i].frx)A.splice(i,1);try{return _e.apply(this,arguments)}finally{A.push(...H)}}}
{const _s=owSpawn;owSpawn=function(){const A=OW.W,H=A.filter(w=>w.frx);if(!H.length)return _s.apply(this,arguments);for(let i=A.length-1;i>=0;i--)if(A[i].frx)A.splice(i,1);try{return _s.apply(this,arguments)}finally{A.push(...H)}}}
{const _p=o3Pre;o3Pre=function(dt){const H=[];try{if(S=="world")for(const w of OW.W)if(w.frx)H.push([w,w.x,w.y])}catch(e){}const r=_p.apply(this,arguments);try{for(const[w,x,y]of H){w.x=x;w.y=y}if(S=="world")frAI(Math.min(.1,dt/1000))}catch(e){console.error("frai",e)}return r}}
// 體型：頭目約 2.4 倍（3.4–6.2 m）、守衛 1.25 倍
{const _w=wdStep;wdStep=function(tm){const r=_w.apply(this,arguments);try{for(const[w,A]of WD.m){if(!A.ok||!w.frx)continue;const T=A.h,k=w.xb!=null?Math.min(6.2,Math.max(3.4,T*2.4))/T:1.25;A.root.scale.multiplyScalar(k);A.h=T*k}}catch(e){}return r}}
// ---------- 稀有足跡 ----------
function frTrNew(){const g=frG(),r=frReg(OW.px,OW.py);if(r<0||G.ow.m==2)return;try{if(owTown(OW.px,OW.py)||!frOk(OW.px,OW.py)&&owT(OW.px|0,OW.py|0)!=2)return}catch(e){return}
 const P=FRR[r].filter(id=>typeof d3HasM!="function"||d3HasM(id));if(!P.length)return;const nw=P.filter(id=>!g.rr[r+"_"+id]),Q=nw.length&&Math.random()<.8?nw:P,id=Q[Math.floor(Math.random()*Q.length)];
 const pts=[];let x=OW.px,y=OW.py,a=Math.atan2(-Math.cos(O3.yaw||0),-Math.sin(O3.yaw||0));for(let s=0;s<4;s++){let ok=null;for(let k=0;k<60&&!ok;k++){const b=a+(Math.random()-.5)*(s?1.6+k*.05:1.2+k*.12),d=s?20+Math.random()*12:24+Math.random()*16,X=x+Math.cos(b)*d,Y=y+Math.sin(b)*d;if(!frOk(X,Y)||!frFlat(X,Y,1.2,1.2)||FR.pr.some(p=>Math.abs(p.x-X)<6&&Math.abs(p.y-Y)<6)||Math.abs(o3G(X,Y)-o3G(x,y))>14)continue;let w=0;for(let u=.2;u<1;u+=.2){const t=owT(Math.floor(x+(X-x)*u),Math.floor(y+(Y-y)*u));if(t==3)w=1}if(w)continue;ok=[X,Y,b]}if(!ok)return;pts.push([ok[0],ok[1]]);x=ok[0];y=ok[1];a=ok[2]}
 FR.tr={r,id,sh:Math.random()<.1?1:0,pts,i:0};frPaw();try{gnItem("地上有不尋常的足跡……附近有稀有寶可夢","❋","#ffd98a")}catch(e){}}
function frPawTex(){const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.fillStyle="#fff";const e=(a,b,r,s,q)=>{x.beginPath();x.ellipse(a,b,r,s,q||0,0,6.283);x.fill()};e(32,42,13,10);e(14,27,5.5,7.5,-.4);e(25,15,5.5,8,-.12);e(39,15,5.5,8,.12);e(50,27,5.5,7.5,.4);return new THREE.CanvasTexture(c)}
function frPaw(){const t=FR.tr;if(!FR.pw){FR.pw=new THREE.InstancedMesh(new THREE.PlaneGeometry(.55,.55).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:frPawTex(),color:0xffc860,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}),40);FR.pw.frustumCulled=false;W3.sc.add(FR.pw);
  FR.cl=new THREE.Group();const m=new THREE.Mesh(new THREE.RingGeometry(.55,.72,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));m.position.y=.12;const s=new THREE.Sprite(new THREE.SpriteMaterial({map:evGlow(),color:0xffcf70,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.set(1.6,1.6,1);s.position.y=.8;const bm=new THREE.Mesh(new THREE.CylinderGeometry(.05,.16,9,10,1,true),new THREE.MeshBasicMaterial({color:0xffd98a,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));bm.position.y=4.5;FR.cl.add(m,s,bm);W3.sc.add(FR.cl);
  const pg=new THREE.BufferGeometry();pg.setAttribute("position",new THREE.BufferAttribute(new Float32Array(120),3));FR.mo=new THREE.Points(pg,new THREE.PointsMaterial({map:evGlow(),color:0xffcf70,size:.42,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));FR.mo.frustumCulled=false;W3.sc.add(FR.mo)}
 FR.pw.visible=FR.cl.visible=FR.mo.visible=!!t;if(!t)return;const q=t.pts[t.i],p=t.i?t.pts[t.i-1]:null;FR.cl.position.set(q[0],o3G(q[0],q[1]),q[1]);FR.cl.visible=t.i<3;let n=0;if(p){const M=new THREE.Matrix4(),dx=q[0]-p[0],dy=q[1]-p[1],D=Math.hypot(dx,dy),ux=dx/D,uy=dy/D,Q=new THREE.Quaternion(),Y=new THREE.Quaternion(),V=new THREE.Vector3(0,1,0),nm=new THREE.Vector3();
  for(let s=1;s<D-1&&n<40;s+=.95){const k=n%2?.24:-.24,wv=Math.sin(s*.35)*.7,X=p[0]+ux*s-uy*(k+wv),Z=p[1]+uy*s+ux*(k+wv),h=o3G(X,Z);nm.set(o3G(X-.3,Z)-o3G(X+.3,Z),.6,o3G(X,Z-.3)-o3G(X,Z+.3)).normalize();Q.setFromUnitVectors(V,nm).multiply(Y.setFromAxisAngle(V,Math.atan2(-ux,-uy)));M.compose(new THREE.Vector3(X,h+.05,Z),Q,new THREE.Vector3(1,1,1));FR.pw.setMatrixAt(n,M);FR.mo.geometry.attributes.position.setXYZ(n,X,h+1.05+.18*Math.sin(n*1.7),Z);n++}}FR.mo.geometry.setDrawRange(0,n);FR.mo.geometry.attributes.position.needsUpdate=true;FR.pw.count=n;FR.pw.instanceMatrix.needsUpdate=true}
const FRCL=[["泥土還是濕的，剛離開不久。","草葉被壓彎了一片，朝著同一個方向。","足跡很淺，走得很小心。"],["樹皮上有新的磨痕。","地上散落著幾片發光的碎屑。","這裡有啃到一半的樹果。"],["空氣裡還留著牠的氣息，就在前面。","附近安靜得出奇……放慢腳步。","聽見輕輕的叫聲了。"]];
function frClue(){const t=FR.tr;if(!t||t.i>2)return;const L=FRCL[t.i];try{gnItem(`線索 ${t.i+1}／3　${L[Math.floor(Math.random()*L.length)]}`,"❋","#ffd98a")}catch(e){}try{n12One("PickUp",1)}catch(e){}t.i++;frPaw()}
function frTrEnd(ok){FR.tr=null;FR.trT=performance.now()+(ok?200000:60000);if(FR.pw)frPaw()}
function frTrStep(d2){const t=FR.tr;if(!t){if(performance.now()>FR.trT&&!WEV.sp){FR.trT=performance.now()+20000;frTrNew()}return}
 const q=t.pts[t.i],d=Math.hypot(q[0]-OW.px,q[1]-OW.py);if(d>120||frReg(OW.px,OW.py)<0){frTrEnd(0);return}
 if(t.i==3&&!t.w&&d<17){const f=mk(t.id,Math.max(4,Math.min(LM,frLv()+Math.floor(Math.random()*4))));f.s=t.sh;f.hp=mh(f);f.frr=1;t.w={f,x:q[0],y:q[1],a:0,vx:0,vy:0,t:0,gm:1};OW.W.push(t.w);try{ecoInit(t.w).tp="cur"}catch(e){}const g=frG(),k=t.r+"_"+t.id,nw=!g.rr[k];g.rr[k]=1;if(G.ss)G.ss.sd+=nw?80:30;try{owXp(150)}catch(e){}try{gnQuest(`發現　${N[t.id-1]}${t.sh?" ✨":""}`,nw?`${WPR[t.r][0]}的稀有寶可夢・✨ 星之砂 80`:"✨ 星之砂 30")}catch(e){}frProg(t.r);frTrEnd(1)}}
// ---------- 每 400 ms ----------
function frPart(){try{const m=G.mons[G.team[0]];return m?nm(m):"夥伴"}catch(e){return"夥伴"}}
function frTick(){if(S!="world"||!frReady())return;frGen();const g=frG(),px=OW.px,py=OW.py,now=performance.now();frBattleEnd();
 // 寶箱
 let nr=null,nd=1e9;for(const c of FR.C){const d=Math.hypot(c.x-px,c.y-py),o=FR.o.get(c.i),op=!!g.ch[c.i];if(!op&&d<nd){nd=d;nr=c}
  if(o){if(d>78||(op&&!o.t0)||(o.t0&&now-o.t0>7000&&d>6)){frDrop(o);FR.o.delete(c.i)}}else if(!op&&d<64)FR.o.set(c.i,frChest3(c));
  if(op)continue;if(d<16&&!g.cs[c.i]){g.cs[c.i]=1}
  if(frSealed(c)&&!SXR.on){let w=FR.gw[c.i];if(w&&!OW.W.includes(w)&&!FR.bt)w=null;if(!w&&d<30&&(FR.cd||0)<now&&!FR.bt){const id=frPool(c.r,c.i),a=owh(c.i,9,835)*6.283;let x=c.x+Math.cos(a)*1.9,y=c.y+Math.sin(a)*1.9;if(!frOk(x,y)){x=c.x;y=c.y}FR.gw[c.i]=frWild(frMon(id,frLv()+1+c.t,1.1+c.t*.2,["g",c.i]),x,y,{cool:1.6})}else if(w&&d>44){const i=OW.W.indexOf(w);if(i>=0)OW.W.splice(i,1);FR.gw[c.i]=null}}}
 FR.nr=nr;FR.nd=nd;
 // 夥伴聞到寶箱
 if(nr&&nd<42&&nd>9&&now>FR.hint&&!SXR.on&&G.ow.m!=2){FR.hint=now+75000;FR.sm={c:nr,u:now+30000};try{gnItem(`${frPart()} 好像聞到了什麼（${actArrow(nr.x-px,nr.y-py)}）`,"♪","#a8e6c0")}catch(e){}}
 if(FR.sm&&(now>FR.sm.u||g.ch[FR.sm.c.i]))FR.sm=null;
 // 頭目
 for(const b of FR.B){const d=Math.hypot(b.x-px,b.y-py);let w=FR.bw[b.r];if(w&&!OW.W.includes(w)&&!FR.bt){w=FR.bw[b.r]=null}if(!w&&d<44&&d>7&&(g.bs[b.r]||0)<Date.now()&&(FR.cd||0)<now&&!FR.bt&&!SXR.on)FR.bw[b.r]=frWild(frMon(b.id,frLv()+6,2.8,["b",b.r]),b.x,b.y,{xb:b.r});else if(w&&d>58){const i=OW.W.indexOf(w);if(i>=0)OW.W.splice(i,1);FR.bw[b.r]=null}}
 // 地標初訪
 for(const l of LMK.L)if(!g.lm[l.d.k]&&Math.hypot(l.x-px,l.y-py)<17){g.lm[l.d.k]=1;const m=20000;G.money+=m;frWf(.3);try{owXp(300)}catch(e){}try{gnQuest(`發現地標　${l.d.n}`,`💰 $${m.toLocaleString()}・🌟 碎片 +0.3`)}catch(e){}frProg(frReg(l.x,l.y))}
 if(!SXR.on)frTrStep();
 const r=frReg(px,py);if(r>=0&&(r!=FR.cr||now-FR.cal>4000)){FR.cr=r;FR.cal=now;const p=frCount(r).pct;if(FR.pc[r]!=null&&p>FR.pc[r])frProg(r);FR.pc[r]=p}}
setInterval(()=>{try{if(typeof G!="undefined"&&G.ow&&typeof OW!="undefined"&&OW.T)frTick()}catch(e){console.error("fr",e)}},400);
{const _w=w3Frame;let lt=0;w3Frame=function(tm){try{if(FR.o.size&&S=="world"){const t=tm/1000,now=performance.now();for(const o of FR.o.values()){const d=Math.hypot(o.c.x-OW.px,o.c.y-OW.py),se=frSealed(o.c);if(o.seal){o.seal.visible=se;if(se){o.seal.rotation.y=t*.9;o.seal.rotation.x=Math.sin(t*.7)*.3}}
  o.gl.material.opacity=o.t0?Math.max(0,.9-(now-o.t0)/2500):(.2+.1*Math.sin(t*2.2+o.c.i))*(se?.5:1);o.gl.scale.setScalar(2.2+Math.min(3.5,d/14));
  if(o.t0){const k=(now-o.t0)/1000,u=Math.min(1,k/.55),e=1-Math.pow(1-u,3);o.L.rotation.x=-1.85*e;o.inn.visible=u>.15;if(k>.25&&!o.fx){o.fx=1;try{const E=exE(),P=[o.c.x,o.c.y,.9];if(E){vxRays(E,P,{n:14+o.c.t*4,c:FRT[o.c.t].c,r1:2.4+o.c.t*.6});vxPuff(E,17,[o.c.x,o.c.y,.7],1.1,{n:8+o.c.t*3})}}catch(e){}}if(k>4){const s=Math.max(.001,1-(k-4)/1.2);o.g.scale.setScalar(s*(o.c.t==3?1.25:1));if(k>5.3)o.g.visible=false}}}}
 if(FR.tr&&FR.cl&&FR.cl.visible){const s=1+.12*Math.sin(tm/260);FR.cl.children[0].scale.set(s,1,s)}if(FR.tr&&FR.mo)FR.mo.material.opacity=.7+.25*Math.sin(tm/420)}catch(e){}return _w.apply(this,arguments)}}
// ---------- ✋ ----------
{const _a=actCur;actCur=function(){try{if(S=="world"&&FR.C&&G.ow.m==2&&FR.nr&&FR.nd<3)return{isConnected:true,textContent:"寶箱在下方，先下坐騎",style:{opacity:1},onclick:()=>{try{owDismount()}catch(e){}}};if(S=="world"&&FR.C&&G.ow.m!=2){const c=FR.nr;if(c&&FR.nd<2.3){if(frSealed(c))return{isConnected:true,textContent:"寶箱被封住了，先擊退守衛",style:{opacity:.6},onclick:()=>{}};return{isConnected:true,textContent:"打開"+FRT[c.t].n,style:{opacity:1},onclick:()=>frOpen(c)}}
  const t=FR.tr;if(t&&t.i<3&&Math.hypot(t.pts[t.i][0]-OW.px,t.pts[t.i][1]-OW.py)<2.6)return{isConnected:true,textContent:"調查足跡",style:{opacity:1},onclick:frClue}}}catch(e){}return _a.apply(this,arguments)}}
// 地圖：看過沒開的寶箱、頭目、足跡
{const _m=mapPOI;mapPOI=function(){const P=_m.apply(this,arguments);try{if(FR.C){const g=frG();for(const c of FR.C)if(g.cs[c.i]&&!g.ch[c.i])P.push({x:c.x,y:c.y,ic:"▣",n:FRT[c.t].n,c:FRT[c.t].c,k:"fr"});for(const b of FR.B)if(fogHas(b.x,b.y)){const w=(g.bs[b.r]||0)-Date.now();P.push({x:b.x,y:b.y,ic:"♛",n:FRBN[b.r]+"・"+N[b.id-1]+(w>0?`（${Math.ceil(w/36e5)} 小時後重生）`:""),c:w>0?"#8a8f9c":"#ff8a6a",k:"fr"})}
  if(FR.tr){const q=FR.tr.pts[FR.tr.i];P.push({x:q[0],y:q[1],ic:"❋",n:"稀有足跡",c:"#ffd98a",k:"fr"})}}}catch(e){}return P}}
{const _t=sxTarget;sxTarget=function(){if(!frOn())return _t.apply(this,arguments);const t=FR.tr;if(t)return{x:t.pts[t.i][0],y:t.pts[t.i][1]};if(FR.sm)return{x:FR.sm.c.x,y:FR.sm.c.y};return null}}
// ---------- 劇情不擋路 ----------
function frKey(){const s=sxG();return s.c+":"+s.s}
{const _t=sxTick0;sxTick0=async function(){if(!G.ow||!G.team||!G.team.length)return;const g=frG();if(!g.ask){frAsk();return}FR.near=0;if(g.m==1){const st=sxStepNow();if(st&&st.k!="talk"&&FR.go!==frKey()){if(st.k=="go"||st.k=="fight"){const q=sxGoal();if(q&&q.at){const p=sxAt(q.at);if(Math.hypot(p.x-OW.px,p.y-OW.py)<(q.r||3)+3)FR.near=1}}return}}return _t.apply(this,arguments)}}
{const _a=sxAdvance;sxAdvance=function(){const c=sxG().c,r=_a.apply(this,arguments);try{const st=sxStepNow();FR.go=st&&st.k=="scene"&&sxG().c==c?frKey():""}catch(e){}return r}}
function frStory(){FR.go=frKey();FR.near=0;SXR.cool=0}
if(typeof shdOn=="function"){const _s=shdOn;shdOn=function(){return frOn()&&!shdPur()?false:_s.apply(this,arguments)}}
{const _m=sxMark;sxMark=function(){const r=_m.apply(this,arguments);try{if(frOn()&&SXR.mk&&SXR.mk.visible){const p=SXR.mk.position;if(Math.hypot(p.x-OW.px,p.z-OW.py)>45)SXR.mk.visible=false}}catch(e){}return r}}
// 左側追蹤框：自由探索時顯示地區探索度與眼前的目標
{const _h=sxHud;sxHud=function(){if(!frOn()){const q=document.getElementById("sxQ");if(q&&q._fr){q._fr=0;q.onclick=sxReview}return _h.apply(this,arguments)}
 let q=document.getElementById("sxQ");if(!q){_h.apply(this,arguments);q=document.getElementById("sxQ")}if(!q)return;q._fr=1;q.onclick=frUi;const show=S=="world"&&!SXR.on&&!document.querySelector(".mnp,#mapOv,#gimOv,#heroOv,#migOv,#frOv,#frAs");q.style.display=show?"block":"none";frGoBtn(show);if(!show)return;
 const r=FR.cr;let g="",d="";const T=(x,y)=>{const D=Math.hypot(x-OW.px,y-OW.py),a=Math.atan2(x-OW.px,y-OW.py)-(O3.yaw||0)+Math.PI;return["↑","↗","→","↘","↓","↙","←","↖"][((Math.round(-a/(Math.PI/4))%8)+8)%8]+" "+Math.round(D)+" m"};
 const t=FR.tr;if(t){g=t.i<3?`追蹤稀有足跡（線索 ${t.i}／3）`:"牠就在足跡的盡頭";d=T(t.pts[t.i][0],t.pts[t.i][1])}else if(FR.sm){g=frPart()+" 聞到了東西";d=T(FR.sm.c.x,FR.sm.c.y)}else if(r!=null&&FR.C){const o=frCount(r);g=`寶箱 ${o.ch[0]}／${o.ch[1]}`}
 const h=`<div class="c">❖ ${r!=null&&WPR[r]?WPR[r][0]:"自由探索"}${r!=null&&FR.pc[r]!=null?"　"+FR.pc[r]+"%":""}</div><div class="g">${g||"到處走走看看"}</div>${d?`<div class="d">${d}</div>`:""}`;if(q._h!==h){q._h=h;q.innerHTML=h}}}
{const _q=sxHud;sxHud=function(){const r=_q.apply(this,arguments);if(!frOn()){const b=document.getElementById("frGo");if(b)b.style.display="none";const q=document.getElementById("sxQ");if(q)q._h=null}return r}}
function frGoBtn(show){frCss();let b=document.getElementById("frGo");if(!b){b=document.createElement("button");b.id="frGo";document.body.appendChild(b);b.onclick=()=>{b.style.display="none";frStory()}}b.style.display=show&&FR.near&&!SXR.busy?"block":"none";b.textContent="✦ 開始這段劇情"}
// ---------- 介面 ----------
function frCss(){if(document.getElementById("frCss"))return;const s=document.createElement("style");s.id="frCss";s.textContent=`
#frGo{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:31;margin:0;padding:10px 24px;border-radius:22px;border:1.5px solid #e8c87a;background:rgba(18,16,30,.92);color:#fff3d6;font:700 15px 'Noto Serif TC',serif;display:none;box-shadow:0 4px 14px rgba(0,0,0,.4)}
body:has(.gnQ) #sxQ,body:has(.gnQ) #sqQ,body:has(.gnQ) #evQ{opacity:0}#sxQ,#sqQ,#evQ{transition:opacity .25s}
#frAs,#frOv{position:fixed;inset:0;z-index:440;font-family:'Noto Serif TC',serif;color:#f3ecda;overflow:auto;-webkit-overflow-scrolling:touch}
#frAs{background:radial-gradient(ellipse at 50% 20%,rgba(38,58,84,.94),rgba(8,12,22,.97));display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}
#frAs .bx{width:min(680px,100%);margin:auto;text-align:center}#frAs h2{margin:0 0 6px;font-size:24px;letter-spacing:.14em;font-weight:900;color:#ffe9b8}#frAs p.s{margin:0 0 20px;font-size:14px;color:#b8c4d8}
#frAs .rw{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
#frAs button{margin:0;text-align:left;padding:20px 20px 18px;border-radius:14px;border:1px solid rgba(232,200,122,.4);background:rgba(16,24,40,.8);color:#f3ecda;font-family:inherit;cursor:pointer;transition:border-color .2s,background .2s}
#frAs button:hover,#frAs button:focus-visible{border-color:#ffd98a;background:rgba(34,46,70,.9)}#frAs button b{display:block;font-size:19px;letter-spacing:.08em;margin-bottom:8px;color:#ffe2a0}#frAs button span{font-size:14px;line-height:1.7;color:#d3dae6;font-weight:400;white-space:normal}
#frOv{background:rgba(9,13,24,.97)}#frOv .in{max-width:760px;margin:0 auto;padding:calc(14px + env(safe-area-inset-top)) 16px calc(28px + env(safe-area-inset-bottom))}
#frOv .hd{display:flex;align-items:center;justify-content:space-between;gap:10px}#frOv h2{margin:0;font-size:21px;letter-spacing:.12em;color:#ffe9b8}
#frOv .hd button{margin:0;width:44px;height:44px;border-radius:50%;border:1px solid rgba(232,200,122,.5);background:none;color:#ffe9b8;font-size:18px;padding:0}
#frOv .md{display:flex;margin:14px 0 8px;border:1px solid rgba(232,200,122,.45);border-radius:12px;overflow:hidden}#frOv .md button{flex:1;margin:0;border:0;border-radius:0;padding:12px 8px;min-height:46px;background:none;color:#aeb8ca;font:700 15px 'Noto Serif TC',serif}#frOv .md button.on{background:#e8c87a;color:#2a1e08}
#frOv .st{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13.5px;color:#c4cddc;line-height:1.6;margin-bottom:16px}#frOv .st button{flex:none;margin:0;padding:10px 16px;border-radius:20px;border:1px solid #e8c87a;background:none;color:#ffe2a0;font:700 14px 'Noto Serif TC',serif}
#frOv .rg{padding:14px 0;border-top:1px solid rgba(255,255,255,.1)}#frOv .rg.cur .nm:after{content:"目前位置";margin-left:10px;font-size:11px;color:#8fe0b4;font-weight:400}
#frOv .ln{display:flex;align-items:baseline;justify-content:space-between}#frOv .nm{font-size:17px;font-weight:700}#frOv .pc{font-size:17px;color:#ffd98a;font-weight:700;font-variant-numeric:tabular-nums}
#frOv .br{position:relative;height:5px;border-radius:3px;background:rgba(255,255,255,.12);margin:9px 0 10px}#frOv .br i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#e8c87a}#frOv .br u{position:absolute;top:-3px;width:11px;height:11px;margin-left:-6px;border-radius:50%;background:#3a4256;box-shadow:0 0 0 2px #0a0f1c}#frOv .br u.ok{background:#ffd98a}
#frOv .ct{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:#b4bfd1}#frOv .ct b{color:#f3ecda;font-weight:700;font-variant-numeric:tabular-nums}#frOv .ra{display:flex;gap:8px;margin-top:10px;align-items:center}#frOv .ra span{width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.07);display:flex;align-items:center;justify-content:center;overflow:hidden;color:#6f7a90;font-size:16px}#frOv .ra img{width:38px;height:38px;object-fit:contain}#frOv .ra em{font-style:normal;font-size:12.5px;color:#9aa6ba;margin-left:4px}`;document.head.appendChild(s)}
function frAsk(){if(document.getElementById("frAs")||S!="world"||SXR.busy||document.querySelector("#migOv,#gimOv,#mapOv,.mnp"))return;frCss();const nw=sxG().c==0,o=document.createElement("div");o.id="frAs";
 o.innerHTML=`<div class="bx"><h2>想怎麼玩？</h2><p class="s">隨時可以在左上角的探索手冊切換，進度都會保留。</p><div class="rw"><button data-m="1"><b>自由探索</b><span>直接在大陸上到處走。找寶箱、追稀有足跡、挑戰地區頭目。劇情只有你想看的時候才會開始。</span></button><button data-m="0"><b>跟著劇情</b><span>${nw?"從序章開始":"從目前的章節繼續"}，走到任務點就會演出。寶箱和頭目一樣都在。</span></button></div></div>`;
 document.body.appendChild(o);o.querySelectorAll("button").forEach(b=>b.onclick=()=>{o.remove();frMode(+b.dataset.m)})}
function frMode(m){const g=frG();g.m=m;g.ask=1;FR.go="";FR.near=0;SXR.talkOk=null;frSave();if(m){try{gnItem("自由探索：點左上角的地區名稱打開探索手冊","❖","#ffd98a")}catch(e){}}}
function frUi(){frCss();let o=document.getElementById("frOv");if(o)o.remove();if(!frReady()){try{gnWarn("世界還在載入，稍等一下")}catch(e){}return}frGen();const g=frG(),y0=FR.sy||0;o=document.createElement("div");o.id="frOv";const cur=frReg(OW.px,OW.py),C=sxCh();
 const L=WPR.map((R,r)=>({r,n:R[0],o:frCount(r)})).sort((a,b)=>(b.r==cur)-(a.r==cur)||b.o.pct-a.o.pct),av=Math.round(L.reduce((s,q)=>s+q.o.pct,0)/L.length);
 const ct=(n,a)=>a[1]?`<span>${n} <b>${a[0]}/${a[1]}</b></span>`:"";
 o.innerHTML=`<div class="in"><div class="hd"><h2>探索手冊　${av}%</h2><button aria-label="關閉">✕</button></div><div class="md"><button data-m="1" class="${g.m?"on":""}">自由探索</button><button data-m="0" class="${g.m?"":"on"}">跟著劇情</button></div>
 <div class="st"><span>${C?`主線：${C.t}${g.m?"。走到任務點或按右邊才會開始。":""}`:"主線已全部完成。"}</span>${C&&g.m?`<button data-go>${sxStepNow()&&sxStepNow().k=="scene"?"開始劇情":"在地圖上看"}</button>`:""}</div>`+
 L.map(({r,n,o:q})=>{const bw=(g.bs[r]||0)-Date.now(),k=g.rw[r]||0,nx=FRW[k];return`<div class="rg${r==cur?" cur":""}"><div class="ln"><span class="nm">${n}</span><span class="pc">${q.pct}%</span></div><div class="br"><i style="width:${q.pct}%"></i>${FRW.map((w,i)=>`<u class="${k>i?"ok":""}" style="left:${w[0]}%"></u>`).join("")}</div>
  <div class="ct">${ct("寶箱",q.ch)}${ct("地標",q.lm)}${ct("觀景點",q.vp)}${ct("洞穴",q.cv)}<span>頭目 <b>${N[FRB[r]-1]}</b>${g.bf[r]?bw>0?`（${Math.ceil(bw/36e5)} 小時後重生）`:"（可再挑戰）":"（未擊敗）"}</span></div>
  <div class="ra">${FRR[r].map(id=>g.rr[r+"_"+id]?`<span><img src="${typeof m3u=="function"?m3u(id,0,0):""}" alt="${N[id-1]}"></span>`:"<span>？</span>").join("")}<em>${nx?`${nx[0]}%：${nx[1]}`:"獎勵已全部領取"}</em></div></div>`}).join("")+"</div>";
 document.body.appendChild(o);o.scrollTop=y0;const cl=()=>{FR.sy=0;o.remove()};o.querySelector(".hd button").onclick=cl;o.querySelectorAll(".md button").forEach(b=>b.onclick=()=>{frMode(+b.dataset.m);FR.sy=o.scrollTop;frUi()});
 const go=o.querySelector("[data-go]");if(go)go.onclick=()=>{cl();const st=sxStepNow();if(st&&st.k=="scene")frStory();else{const q=sxGoal(),p=q&&q.at?sxAt(q.at):null;mapOpen();if(p){MAPV.cx=p.x;MAPV.cy=p.y;MAPV.draw&&MAPV.draw()}}}}
addEventListener("keydown",e=>{if(e.key=="Escape"){const o=document.getElementById("frOv");if(o)o.remove()}});
window.frUi=frUi;
