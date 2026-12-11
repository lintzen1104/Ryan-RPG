// ===== v106：河流・湖泊・各地形氣候粒子 =====
{const _g=owGen;owGen=function(){const T=_g.apply(this,arguments),N=OWN,c=N/2;const LAND={0:1,1:1,2:1,5:1,6:1,8:1,9:1,17:1};
  for(let y=2;y<N-2;y++)for(let x=2;x<N-2;x++){const t=T[y*N+x];if(!LAND[t])continue;const d=Math.hypot(x-c,y-c);if(d<42)continue;
    let w=0;for(let k=0;k<3;k++){const v=Math.abs(owv(x,y,201+k,64)-.5),wd=.011+.006*owv(x,y,210+k,22);if(v<wd){w=v<wd*.45&&owv(x,y,215,9)>.62?2:1;break}}
    if(!w){const l=owv(x,y,220,38);if(l>.76&&d>55)w=l>.82?2:1}
    if(w)T[y*N+x]=w==2?3:4}
  return T}}
// 氣候粒子：雪、灰燼、沙塵、落葉、花瓣、沼澤霧、水晶光點
{const _f=o3Fx;o3Fx=function(c,dt,t,night){_f(c,dt,t,night);try{const b=o3BioId(OW.px,OW.py);if(!b)return;const W=O3W,n=b==5?0:46;
  c.save();for(let i=0;i<n;i++){const h1=owh(i,1,91),h2=owh(i,2,91),h3=owh(i,3,91);let x,y,r=1.4+h3*1.4,col="#fff",al=.75;
    if(b==3){x=((h1*W+Math.sin(t*.7+i)*14-O3.yaw*30)%W+W)%W;y=((h2*W+t*(34+h3*30))%W);col="#fff"}
    else if(b==4){x=((h1*W+Math.sin(t+i)*10)%W+W)%W;y=W-((h2*W+t*(30+h3*40))%W);col=h3>.5?"#ff8a2a":"#ffcf5a";al=.85;r=1.2+h3*1.2}
    else if(b==2){x=((h1*W+t*(90+h3*80))%W);y=((h2*W+Math.sin(t*2+i)*6)%W+W)%W;col="#e8d29a";al=.45;r=1+h3}
    else if(b==1){x=((h1*W+Math.sin(t+i)*20+t*14)%W+W)%W;y=((h2*W+t*(26+h3*20))%W);col=h3>.5?"#e0702a":"#c8452a";r=2+h3*1.6}
    else if(b==6){x=((h1*W+Math.sin(t*.8+i)*24+t*10)%W+W)%W;y=((h2*W+t*(22+h3*16))%W);col=h3>.5?"#ffb0cc":"#fff0f6";r=2+h3*1.4}
    else{x=((h1*W+Math.sin(t*.6+i)*16)%W+W)%W;y=((h2*W-t*(12+h3*14))%W+W)%W;col=h3>.5?"#9ff4ff":"#c8b4ff";al=.5+.4*Math.sin(t*3+i);r=1.2+h3*1.6}
    c.globalAlpha=Math.max(0,al);c.fillStyle=col;if(b==1||b==6){c.save();c.translate(x,y);c.rotate(t*2+i);c.beginPath();c.ellipse(0,0,r,r*.5,0,0,6.283);c.fill();c.restore()}else{c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}}
  if(b==5){const g=c.createLinearGradient(0,O3W*.4,0,O3W*.85);g.addColorStop(0,"rgba(120,150,110,0)");g.addColorStop(1,"rgba(120,150,110,.28)");c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,O3W*.4,O3W,O3W*.5);for(let i=0;i<16;i++){const x=((owh(i,1,92)*W+Math.sin(t*.5+i)*20)%W+W)%W,y=owh(i,2,92)*W*.6+W*.35;c.globalAlpha=.45+.4*Math.sin(t*2.5+i*3);c.fillStyle="#d6f58a";c.beginPath();c.arc(x,y,1.6,0,6.283);c.fill()}}
  if(b==4){c.globalAlpha=1;const g=c.createLinearGradient(0,O3W*.55,0,O3W);g.addColorStop(0,"rgba(255,90,30,0)");g.addColorStop(1,"rgba(255,90,30,.12)");c.fillStyle=g;c.fillRect(0,O3W*.55,O3W,O3W*.45)}
  c.restore()}catch(e){console.error("clim",e)}}}
// ===== 極巨化：野外對戰中的巨大化、極巨招式、遠處可見的極巨洞窟光柱 =====
function o3Dm(m){return m&&m.dx>Date.now()?1:0}
{const _i=o3Init;o3Init=function(){const had=!!O3.hv;_i();if(had)return;const N=OWN,L=[];for(let i=0;i<N*N;i++)if(OW.T[i]==18)L.push({x:i%N+.5,y:Math.floor(i/N)+.5});O3.dens=L}}
{const _p=o3SitePush;o3SitePush=function(push,o,px,py){_p(push,o,px,py);const L=O3.dens;if(!L)return;for(const d of L){const r=Math.hypot(d.x-px,d.y-py);if(r<=O3R*.9||r>48)continue;o3P(d.x,o3G(d.x,d.y),d.y,o);if(o.z>0)push(o.z,16,d)}}}
function o3DenFar(c,d,t,night,fog){const o={},o2={},gy=o3G(d.x,d.y);o3P(d.x,gy,d.y,o);o3P(d.x,gy+26,d.y,o2);if(o.z<0||o2.z<0)return;const dd=o3Fd(o.z),w=.6*o.k,p=.7+.3*Math.sin(t*2.4+d.x),g=c.createLinearGradient(0,o2.y,0,o.y);g.addColorStop(0,"rgba(255,70,190,0)");g.addColorStop(1,"rgba(255,90,200,"+(.55*p)+")");c.fillStyle=g;c.fillRect(o.x-w,o2.y,w*2,o.y-o2.y);c.fillStyle="rgba(255,210,245,"+(.35*p)+")";c.fillRect(o.x-w*.3,o2.y,w*.6,o.y-o2.y)}
{const _h=owHud;owHud=function(c,tm){_h.apply(this,arguments);if(S!="world"||!O3.dens)return;try{c.save();c.fillStyle="#ff5ac8";c.strokeStyle="#000";c.lineWidth=.6;for(const d of O3.dens){c.beginPath();c.arc(248+d.x*96/OWN,8+d.y*96/OWN,1.6,0,6.283);c.fill()}c.restore()}catch(e){}}}
// 戰鬥中一鍵極巨化（需有極巨能量與具極巨資格的寶可夢）
{const _t=o3FbTap;o3FbTap=function(x,y){const b=O3.fb;if(b){const m=G.mons[b.u];if(m&&m.da&&!o3Dm(m)&&(G.items.mx||0)>0&&x>=138&&x<=162&&y>=120&&y<=146){G.items.mx--;m.dx=Date.now()+36e5;m.hp=mh(m);const mv=o3Mv({m,dm:1});b.mv=mv;b.cd=mv.map(_=>0);b.mx=mv.map(q=>1.3+q[2]/75);for(let k=0;k<40;k++)o3Pt(O3.cp.x,o3G(O3.cp.x,O3.cp.y)+1,O3.cp.y,"#ff5a8a",4);owMsg(`⚡ <b>${nm(m)}</b> 極巨化了！（1 小時）`);return 1}}return _t(x,y)}}
{const _h=o3Hud;o3Hud=function(c,t){_h(c,t);try{const b=O3.fb;if(!b)return;const m=G.mons[b.u];if(m&&m.da&&!o3Dm(m)&&(G.items.mx||0)>0){c.fillStyle="rgba(255,60,110,.85)";c.fillRect(138,120,24,26);c.strokeStyle="#fff";c.lineWidth=1;c.strokeRect(138,120,24,26);c.font="14px sans-serif";c.textAlign="center";c.fillStyle="#fff";c.fillText("⚡",150,138);c.font="7px sans-serif";c.fillText("極巨化",150,145)}}catch(e){}}}
