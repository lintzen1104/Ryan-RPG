
/* v125 全面視覺精修：以包裝既有渲染器的方式增強畫面，不改動戰鬥數值、地圖生成、存檔結構 */
(function(){
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
  const hash=(n)=>{let x=(n|0)+0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967295};
  const safe=(fn)=>{try{fn()}catch(e){/* 視覺附加層失敗時保留原始遊戲渲染 */}};

  // --- 兩種 3D 場景共用的柔和體積雲：多層雲核、底部陰影與邊緣漫反射 ---
  if(typeof a3SkyCloud==='function'){
    const old=a3SkyCloud;
    a3SkyCloud=function(c,x,y,w,h,alpha,night,t,seed){
      old.apply(this,arguments);
      c.save();c.globalAlpha=alpha*(night?.32:.42);
      const shade=c.createLinearGradient(x,y-h*.15,x,y+h*.72);
      shade.addColorStop(0,night?'rgba(185,198,240,.05)':'rgba(255,255,255,.12)');
      shade.addColorStop(.55,night?'rgba(93,112,164,.17)':'rgba(130,157,190,.14)');
      shade.addColorStop(1,'rgba(65,83,120,0)');
      c.fillStyle=shade;c.beginPath();c.ellipse(x,y+h*.34,w*.64,h*.48,0,0,Math.PI*2);c.fill();
      // subtle upper highlights, deliberately irregular rather than repeated bubble outlines
      c.globalAlpha=alpha*(night?.12:.2);c.strokeStyle=night?'#dbe2ff':'#fff';c.lineWidth=1;
      c.beginPath();c.moveTo(x-w*.48,y+h*.04);c.bezierCurveTo(x-w*.34,y-h*.35,x-w*.12,y-h*.42,x+w*.06,y-h*.27);c.bezierCurveTo(x+w*.23,y-h*.42,x+w*.43,y-h*.19,x+w*.49,y+h*.02);c.stroke();
      c.restore();
    };
  }
  if(typeof o3CloudLayer==='function'){
    const old=o3CloudLayer;
    o3CloudLayer=function(c,x,y,w,h,t,night,seed){
      old.apply(this,arguments);
      c.save();
      const pulse=.96+.04*Math.sin(t*.18+seed*2.1);
      const g=c.createRadialGradient(x-w*.08,y-h*.22,1,x,y+h*.1,w*.66);
      g.addColorStop(0,night?'rgba(219,226,255,.13)':'rgba(255,255,255,.19)');
      g.addColorStop(.58,night?'rgba(123,145,194,.08)':'rgba(214,231,249,.13)');
      g.addColorStop(1,'rgba(150,180,220,0)');
      c.globalAlpha=pulse;c.fillStyle=g;c.beginPath();c.ellipse(x,y,w*.62,h*.58,0,0,Math.PI*2);c.fill();
      c.restore();
    };
  }

  // --- 極巨雲招式：不只一團發光雲，補上環流雲帶、核心壓縮與能量閃絡 ---
  if(typeof MO!=='undefined'&&MO.cloud){
    const old=MO.cloud;
    MO.cloud=function(r,args){
      const base=old(r,args),H=(args&&args[0])||200,mode=(args&&args[1])||0;
      const bands=Array.from({length:3},(_,i)=>({a:r()*Math.PI*2,rad:25+i*12,sp:(i%2?1:-1)*(.7+i*.28),w:1.4+i*.55,off:r()*6.28}));
      const sparks=Array.from({length:12},()=>({a:r()*6.28,d:24+r()*45,s:1.2+r()*2.2,ph:r()*6.28}));
      return(c,p)=>{
        base(c,p);const rise=clamp(p/.42,0,1),fade=1-clamp((p-.72)/.28,0,1),pulse=.9+.1*Math.sin(p*30);
        c.save();c.globalCompositeOperation='lighter';
        // condensed energy core and broad atmospheric halo
        const halo=c.createRadialGradient(96,100,5,96,100,76+rise*18);
        halo.addColorStop(0,`rgba(255,255,255,${.23*fade})`);halo.addColorStop(.22,`hsla(${H},90%,72%,${.24*fade})`);halo.addColorStop(1,`hsla(${H},85%,55%,0)`);
        c.fillStyle=halo;c.beginPath();c.ellipse(96,100,72+rise*15,34+rise*10,0,0,6.283);c.fill();
        for(const b of bands){const a=b.a+p*b.sp*2.7,rr=b.rad*(.65+rise*.5),y0=mode===0?92:mode===2?116:102;
          c.strokeStyle=`hsla(${H},85%,${b.w>2?82:92}%,${.5*fade})`;c.lineWidth=b.w*pulse;c.beginPath();
          for(let j=0;j<=36;j++){const q=j/36*6.283,xx=96+Math.cos(q+a)*rr,yy=y0+Math.sin(q+a)*rr*.34+Math.sin(q*3+b.off+p*8)*3;if(j)c.lineTo(xx,yy);else c.moveTo(xx,yy)}c.stroke();
        }
        for(const s of sparks){const d=s.d*(.3+rise*.9),a=s.a+p*2.2,xx=96+Math.cos(a)*d,yy=98+Math.sin(a)*d*.42;
          c.globalAlpha=fade*(.35+.55*Math.sin(p*16+s.ph));c.fillStyle='#fff';c.beginPath();c.arc(xx,yy,s.s,0,6.283);c.fill();}
        c.globalAlpha=1;
        if(p>.2&&p<.78&&mode!==1){const q=(p-.2)/.58;c.strokeStyle=`rgba(255,255,255,${.65*(1-q)})`;c.lineWidth=1.6;c.beginPath();c.moveTo(96-7,62);c.lineTo(96+3,76);c.lineTo(96-2,87);c.lineTo(96+10,103);c.stroke()}
        c.restore();
      };
    };
  }

  // --- 開放世界 3D：大氣光、遠景霧、近地草葉／水面反光與極巨巢穴能量柱 ---
  function worldPolish(){
    if(typeof OW==='undefined'||!OW.cx||typeof O3==='undefined'||!O3.hv)return;
    const c=OW.cx,W=O3W||352,t=(O3.t||0),night=clamp((OW.dk||0)/.55,0,1),hor=W*.56-O3F*Math.tan(O3.pit)*.98;
    c.save();c.globalCompositeOperation='screen';
    // broad atmospheric shafts from the sun, restrained at night
    if(night<.82){const a=c.createLinearGradient(W*.68,0,W*.38,hor+100);a.addColorStop(0,`rgba(255,238,190,${.055*(1-night)})`);a.addColorStop(1,'rgba(255,238,190,0)');c.fillStyle=a;c.beginPath();c.moveTo(W*.62,0);c.lineTo(W*.8,0);c.lineTo(W*.53,hor+80);c.lineTo(W*.36,hor+80);c.closePath();c.fill()}
    // soft horizon bloom, never covers the playfield with a hard overlay
    const bloom=c.createRadialGradient(W*.52,hor,2,W*.52,hor,W*.55);bloom.addColorStop(0,`rgba(235,245,255,${.12*(1-night*.7)})`);bloom.addColorStop(1,'rgba(235,245,255,0)');c.fillStyle=bloom;c.fillRect(0,Math.max(0,hor-45),W,Math.min(W,W-hor+90));
    c.restore();
    // project deterministic micro-details onto visible terrain; low count for mobile performance
    c.save();c.globalCompositeOperation='screen';
    const px=OW.px,py=OW.py;
    for(let i=0;i<42;i++){
      const gx=Math.floor(px-8+hash(i*17+3)*16),gy=Math.floor(py-8+hash(i*29+9)*16);if(gx<1||gy<1||gx>=OWN-1||gy>=OWN-1)continue;
      const tile=OW.T[gy*OWN+gx];if(tile===3||tile===4||tile===7||tile===8||tile===9)continue;
      const wx=gx+.2+hash(i*43)*.6,wz=gy+.2+hash(i*53)*.6,o={};o3P(wx,o3G(wx,wz)+.025,wz,o);if(o.z<2||o.x<0||o.x>W||o.y<hor||o.y>W)continue;
      const k=clamp(o.k*.012,.35,1.8),s=Math.sin(t*2+i*3)*.5+.5;
      if(tile===0||tile===1||tile===2||tile===5||tile===6||tile===17){c.strokeStyle=`rgba(${tile===17?'225,240,255':'210,246,170'},${.12+.18*s})`;c.lineWidth=Math.max(.45,k*.7);c.beginPath();c.moveTo(o.x,o.y);c.quadraticCurveTo(o.x-k*.7,o.y-k*2,o.x+(s-.5)*k*2,o.y-k*(3+s*2));c.stroke()}
      else if(tile===3||tile===4){c.strokeStyle=`rgba(205,240,255,${.12+.16*s})`;c.lineWidth=.8;c.beginPath();c.ellipse(o.x,o.y,k*2,k*.45,0,0,6.283);c.stroke()}
    }
    c.restore();
  }
  if(typeof o3Draw==='function'){
    const old=o3Draw;o3Draw=function(tm){old.apply(this,arguments);safe(worldPolish)};
  }

  // --- 3D 開放世界與競技場：天候、地面與遠景光影統一，避免每幀隨機閃爍 ---
  if(typeof a3Render==='function'){
    const old=a3Render;
    a3Render=function(){old.apply(this,arguments);safe(()=>{
      const r=A3.run,c=A3.cx;if(!r||!c)return;const W=A3.W,H=A3.H,u=A3.u,Z=a3Zone(r),t=r.t;
      c.save();c.globalCompositeOperation='screen';
      // biome-tinted ambient bloom at the horizon
      const col=Z.lava?[255,125,62]:Z.ice?[170,220,255]:Z.rift?a3Hex(TC[Z.t]):Z.dark?[145,125,220]:[210,235,255];
      const rg=c.createRadialGradient(W*.5,H*.38,2,W*.5,H*.38,H*.72);rg.addColorStop(0,rgba(col,.11));rg.addColorStop(1,rgba(col,0));c.fillStyle=rg;c.fillRect(0,0,W,H);
      // fine drifting motes with stable positions and smooth motion
      for(let i=0;i<28;i++){const x=(hash(i*19+2)*W+Math.sin(t*.3+i)*8+W)%W,y=(hash(i*31+7)*H-t*(5+hash(i*11)*9)+H*4)%(H*.8);const a=.12+.18*(.5+.5*Math.sin(t*1.5+i));c.globalAlpha=a;c.fillStyle=Z.lava?'#ffbd7a':Z.ice?'#d9f5ff':Z.rift?TC[Z.t]||'#e5c8ff':'#fff2c7';c.beginPath();c.arc(x,y,Math.max(.7,u*(.7+hash(i*5)*.9)),0,6.283);c.fill()}
      c.globalAlpha=1;c.restore();
      // projected grass / snow glints at ground level
      c.save();c.globalCompositeOperation='screen';const p=r.p;
      for(let i=0;i<30;i++){const ang=hash(i*13+4)*6.283,d=2+hash(i*23+6)*12,x=p.x+Math.cos(ang)*d,z=p.z+Math.sin(ang)*d,o={};a3P(x,a3H(x,z)+.035,z,o);if(o.z<1||o.x<0||o.x>W||o.y<0||o.y>H)continue;const k=clamp(o.k*.012,.35,1.4),a=.12+.16*(.5+.5*Math.sin(t*2+i));c.globalAlpha=a;c.strokeStyle=Z.ice?'#e6f8ff':Z.lava?'#ffb46c':Z.dark?'#b7a6ed':'#d9f5b0';c.lineWidth=Math.max(.5,u*.7);c.beginPath();c.moveTo(o.x,o.y);c.lineTo(o.x+Math.sin(t+i)*k,o.y-k*(1.5+hash(i)*2));c.stroke()}
      c.globalAlpha=1;c.restore();
    })};
  }

  // --- 3D 野外招式命中：按屬性增加第二層衝擊、地面波紋、元素碎片與尾跡 ---
  if(typeof fbFxDraw==='function'){
    const old=fbFxDraw;
    fbFxDraw=function(c,f,t){
      old.apply(this,arguments);
      safe(()=>{
        const p=clamp(f.t/f.d,0,1),fade=1-p,o={},col=TC[f.ty]||'#fff';o3P(f.x,f.y,f.z,o);if(o.z<0)return;
        const k=o.k,ground={},gy=o3G(f.x,f.z)+.035;o3P(f.x,gy,f.z,ground);c.save();c.globalCompositeOperation='lighter';
        // double shock ring and thin expanding radial rays
        if(ground.z>0){const q=clamp(p*1.7,0,1),rr=(f.big?2.9:1.8)*k*q;c.globalAlpha=.48*fade;c.strokeStyle=col;c.lineWidth=Math.max(1,k*.035);c.beginPath();c.ellipse(ground.x,ground.y,rr,rr*.34,0,0,6.283);c.stroke();c.globalAlpha=.28*fade;c.strokeStyle='#fff';c.beginPath();c.ellipse(ground.x,ground.y,rr*.62,rr*.2,0,0,6.283);c.stroke();}
        const cx=ground.z>0?ground.x:o.x,cy=ground.z>0?ground.y:o.y;
        if(f.ty===4){ // electric: branching arcs
          c.globalAlpha=.8*fade;c.strokeStyle='#fff4a0';c.lineWidth=Math.max(1,k*.025);
          for(let j=0;j<3;j++){const a=j*2.094+p*3,rr=k*(.7+p*1.2);c.beginPath();c.moveTo(cx+Math.cos(a)*rr*.2,cy+Math.sin(a)*rr*.08);c.lineTo(cx+Math.cos(a+.25)*rr*.65,cy+Math.sin(a+.25)*rr*.22-rr*.3);c.lineTo(cx+Math.cos(a-.18)*rr,cy+Math.sin(a-.18)*rr*.3);c.stroke()}
        }else if(f.ty===1||f.ty===10){ // fire / light: flame tongues and luminous star core
          c.globalAlpha=.34*fade;const g=c.createRadialGradient(cx,cy,1,cx,cy,k*(f.big?2.5:1.8));g.addColorStop(0,'#fff');g.addColorStop(.24,col);g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.arc(cx,cy,k*(f.big?2.5:1.8),0,6.283);c.fill();
          if(f.ty===1){for(let j=0;j<5;j++){const a=j*1.256+p*4,rr=k*(.55+p*1.1);c.globalAlpha=.5*fade;c.fillStyle=j%2?'#ffcc62':'#ff7646';c.beginPath();c.ellipse(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.25,Math.max(1,k*.08),k*(.22+.15*Math.sin(p*8+j)),a,0,6.283);c.fill()}}
        }else if(f.ty===2||f.ty===5){ // water / ice: crystal shards and droplets
          c.globalAlpha=.65*fade;c.strokeStyle='#e6faff';c.lineWidth=Math.max(1,k*.025);for(let j=0;j<6;j++){const a=j*1.047+p*2,rr=k*(.4+p*1.3);c.beginPath();c.moveTo(cx+Math.cos(a)*rr*.45,cy+Math.sin(a)*rr*.16);c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.35-k*.12);c.lineTo(cx+Math.cos(a)*rr*1.1,cy+Math.sin(a)*rr*.35);c.stroke()}
        }else if(f.ty===3){ // grass: leaf-like streaks
          c.globalAlpha=.55*fade;c.strokeStyle='#c9ff9c';c.lineWidth=Math.max(1,k*.025);for(let j=0;j<7;j++){const a=j*.897+p*2,rr=k*(.35+p*1.1);c.beginPath();c.moveTo(cx,cy);c.quadraticCurveTo(cx+Math.cos(a)*rr*.55,cy-k*.18,cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.28);c.stroke()}
        }else{ // neutral / other types: crisp radial energy splinters
          c.globalAlpha=.32*fade;c.strokeStyle=col;c.lineWidth=Math.max(1,k*.022);for(let j=0;j<8;j++){const a=j*.785+p*1.4,rr=k*(.5+p*1.2);c.beginPath();c.moveTo(cx+Math.cos(a)*rr*.35,cy+Math.sin(a)*rr*.12);c.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.3);c.stroke()}
        }
        c.restore();
      });
    };
  }

  // --- 2D 招式卡面／一般戰鬥特效：補足施放前聚能與命中後粒子層 ---
  if(typeof vfxMake==='function'&&typeof MO!=='undefined'){
    const old=vfxMake;
    vfxMake=function(type,kind,seed,sf,name,fo){
      const base=old.apply(this,arguments),R=()=>{let x=(seed|0)+0x6d2b79f5;return()=>{x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296}};
      const rand=R(),bits=Array.from({length:18},()=>({a:rand()*6.283,d:20+rand()*68,s:1.2+rand()*3,phase:rand()*6.283}));
      return(c,p)=>{base(c,p);const fade=1-clamp((p-.58)/.42,0,1),q=clamp(p/.72,0,1),h=(typeof VP!=='undefined'&&VP[type])?VP[type][0]:200;
        c.save();c.globalCompositeOperation='lighter';
        if(p<.72){const r=12+q*50,g=c.createRadialGradient(96,96,0,96,96,r*1.6);g.addColorStop(0,`hsla(${h},95%,82%,${.16*fade})`);g.addColorStop(1,`hsla(${h},90%,60%,0)`);c.fillStyle=g;c.beginPath();c.arc(96,96,r*1.6,0,6.283);c.fill()}
        for(const b of bits){const d=b.d*(.25+q),a=b.a+p*(kind==='swirl'?3:1.4);c.globalAlpha=fade*(.24+.5*Math.sin(p*10+b.phase)**2);c.fillStyle='#fff';c.beginPath();c.arc(96+Math.cos(a)*d,96+Math.sin(a)*d*.65,b.s*(.5+q*.45),0,6.283);c.fill()}
        c.restore();
      };
    };
  }

  // --- 競技場天候固定種子已在 v124 改善；此處加柔和天際暈光，不再使用隨機閃點 ---
  if(typeof a3Weath==='function'){
    const old=a3Weath;
    a3Weath=function(c,r,W,H,u){old.apply(this,arguments);c.save();c.globalCompositeOperation='screen';const Z=a3Zone(r),col=Z.lava?'255,130,70':Z.ice?'190,230,255':Z.dark?'170,150,230':'220,238,255';const g=c.createRadialGradient(W*.5,H*.42,1,W*.5,H*.42,H*.8);g.addColorStop(0,`rgba(${col},.055)`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()};
  }

  // version tag for QA / future patches
  document.documentElement.dataset.visualBuild='125';
})();
