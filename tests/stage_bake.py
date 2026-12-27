import sys,os
R0=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 站位格圖重烤：輸出 /tmp/stage_grid.json → 貼成 layer_stage_data.js 的 STGG
sys.argv=['x','/tmp/x']
exec(open(R0+'/tests/story.py').read().split("with sync_playwright")[0].replace("OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)","OUT='/tmp/x'").replace("os.path.dirname(os.path.dirname(os.path.abspath(__file__)))","repr(R0)"))
import json,os,time
DRY="""()=>{const out=[];const at={};SXC.forEach((C,ci)=>C.steps.forEach((st,si)=>{for(const s of[st.id,st.scene,st.pre,st.post,st.done])if(s)at[s]={ci,si,at:st.at,who:st.who,k2:st.k2,k:st.k}}));
 const P0={x:OW.px,y:OW.py};let last=null;
 for(const id of Object.keys(SXS)){SXR.act={};const a=at[id];try{if(a&&a.at){const p=sxAt(a.at);OW.px=p.x+1.2;OW.py=p.y+1.2;if(a.k=='talk')SXR.act[a.k2||a.who]={x:p.x,y:p.y}}}catch(e){}
  let i=0;const snap=t=>{const A=[['pc',OW.px,OW.py]];for(const k in SXR.act)A.push([k,SXR.act[k].x,SXR.act[k].y]);out.push({id,i,t,ci:a?a.ci:-1,A})};
  let dirty=false;for(const st of SXS[id]){i++;try{if(st.spawn)for(const o of[].concat(st.spawn)){const p=sxAt(o.at);const k=o.k||(o.pk?'pk'+o.pk:o.who);SXR.act[k]={x:p.x,y:p.y,pk:o.pk};dirty=true}
   else if(st.despawn)[].concat(st.despawn).forEach(k=>delete SXR.act[k]);
   else if(st.place){for(const k in st.place){const p=sxAt(st.place[k]);if(k=='pc'){OW.px=p.x;OW.py=p.y}else if(SXR.act[k]){SXR.act[k].x=p.x;SXR.act[k].y=p.y}}dirty=true}
   else if(st.move){for(const m of[].concat(st.move)){const p=sxAt(m.to);if(m.who=='pc'){OW.px=p.x;OW.py=p.y}else if(SXR.act[m.who]){SXR.act[m.who].x=p.x;SXR.act[m.who].y=p.y}}dirty=true}
   else if(st.say&&dirty){snap();dirty=false}}catch(e){}}
  }
 SXR.act={};OW.px=P0.x;OW.py=P0.y;return out}"""
MEAS="""A=>{const R=new THREE.Raycaster(),D=new THREE.Vector3(0,-1,0),res=[];R.layers.enableAll();R.camera=W3.cam;
 const ms=[];W3.sc.children.forEach(o=>{if(!o.visible||o.isPoints||o.isSprite||(o.userData&&o.userData.base)||o===W3.tg||o===W3.wp||o===W3.sky)return;let sk=0;o.traverse(m=>{if(m.isSkinnedMesh)sk=1});if(sk)return;o.traverse(m=>{if(m.isMesh&&m.visible&&!m.isPoints)ms.push(m)})});
 const tr=[];for(const k in FLR.mesh){const m=FLR.mesh[k].m,e=m.instanceMatrix.array;for(let i=0;i<m.count;i++)tr.push([e[i*16+12],e[i*16+14],Math.hypot(e[i*16+4],e[i*16+5],e[i*16+6])])}
 for(const [k,x,y] of A){const g=o3G(x,y);let top=0,nm='';for(const [dx,dy] of[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){R.set(new THREE.Vector3(x+dx,g+2.2,y+dy),D);R.far=2.4;for(const h of R.intersectObjects(ms,false)){const mt=Array.isArray(h.object.material)?h.object.material[0]:h.object.material;if(mt&&(mt.blending===THREE.AdditiveBlending||(mt.transparent&&mt.opacity<.45)))continue;const t=h.point.y-o3G(x+dx,y+dy);if(t>top){top=t;nm=(h.object.name||h.object.parent&&h.object.parent.name||'?')+'/'+(h.object.isInstancedMesh?'I'+h.object.count:'')+(h.object.geometry.type||'')+':'+(mt&&mt.name||'')}}}
  let sl=0;for(let a=0;a<8;a++){sl=Math.max(sl,Math.abs(o3G(x+Math.cos(a*.785)*.6,y+Math.sin(a*.785)*.6)-g))}
  let t3=0,t7=0;for(const t of tr){const d=Math.hypot(t[0]-x,t[1]-y);if(d<t[2]*.3+.3)t3++;if(d<8)t7++}
  let md=99;for(const b of A)if(b[0]!=k)md=Math.min(md,Math.hypot(b[1]-x,b[2]-y));
  res.push([k,+x.toFixed(1),+y.toFixed(1),owT(Math.floor(x),Math.floor(y)),owFree(x,y)?1:0,+top.toFixed(2),nm,+sl.toFixed(2),t3,t7,+md.toFixed(2)])}return res}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':320,'height':240}); pg.route('**/*',route)
    pg.goto('http://127.0.0.1:%d/index.html'%srv.server_port); pg.wait_for_timeout(1500); pg.wait_for_function('typeof G!="undefined"')
    pg.evaluate("()=>{G.mgv=1;G.ow=G.ow||{};G.tu={off:1};G.ow.sx={c:99,s:0,f:{starter:252},nm:'a',seen:{},dn:{},q:{}};if(!G.team.length){const m=newMon(6,30);G.team=[m.u]};go('world')}")
    pg.wait_for_function("()=>typeof N12!='undefined'&&N12.R&&W3.on",timeout=180000); pg.wait_for_timeout(3000)
    pg.evaluate("()=>{OW.dk=0;O3.fixdk=0;window.WX_FORCE=0;try{owDismount()}catch(e){}}")
    L=pg.evaluate(DRY)
    T={}
    for l in L:
        for k,x,y in l['A']:
            for dx in(-5,0,5):
                for dy in(-5,0,5): T[(int((x+dx)//16),int((y+dy)//16))]=1
    T=sorted(T); print(len(T),'tiles',flush=True); pg.set_default_timeout(180000)
    BK="""([tx,ty])=>{const X=tx*16,Y=ty*16,R=new THREE.Raycaster(),D=new THREE.Vector3(0,-1,0),ms=[];R.layers.enableAll();R.camera=W3.cam;const bb=new THREE.Box3();const skip=new Set();
     for(const k in OW)0;
     W3.sc.updateMatrixWorld(true);W3.sc.children.forEach(o=>{if(!o.visible||o.isPoints||o.isSprite||(o.userData&&o.userData.base)||o===W3.tg||o===W3.wp||o===W3.sky||o===W3.gi)return;let sk=0;o.traverse(m=>{if(m.isSkinnedMesh)sk=1});if(sk)return;if(SXR.mk===o)return;o.traverse(m=>{if(!m.isMesh||!m.visible||m.isInstancedMesh||!m.geometry.attributes.position||m.geometry.attributes.position.count<5)return;const mt=Array.isArray(m.material)?m.material[0]:m.material;if(mt&&(mt.blending===THREE.AdditiveBlending||(mt.transparent&&mt.opacity<.45)))return;bb.setFromObject(m);if(bb.max.x<X||bb.min.x>X+16||bb.max.z<Y||bb.min.z>Y+16)return;ms.push(m)})});
     const im=[];W3.sc.traverse(m=>{if(m.isInstancedMesh&&m.visible&&m.count<400&&!m.userData.ild&&m.count>0&&m.parent!==W3.sc)im.push(m)});
     const all=ms.concat(im);const B=new Uint8Array(128),names={};let n=0;
     for(let j=0;j<32;j++)for(let i=0;i<32;i++){const x=X+i*.5+.25,y=Y+j*.5+.25,g=o3G(x,y);R.set(new THREE.Vector3(x,g+2.2,y),D);R.far=1.95;const h=R.intersectObjects(all,false)[0];if(h){B[(j*32+i)>>3]|=1<<((j*32+i)&7);n++;const nm=(h.object.name||'?')+'^'+(h.object.parent&&h.object.parent.name)+(h.object.isInstancedMesh?'I':'')+h.object.geometry.attributes.position.count;names[nm]=(names[nm]||0)+1}}
     return[btoa(String.fromCharCode(...B)),n,names,all.length]}"""
    O={};last=None;t0=time.time()
    for q,(a,b2) in enumerate(T):
        c=(a*16+8,b2*16+8)
        pg.evaluate("a=>{OW.px=a[0];OW.py=a[1];W3.lastC='';W3.lastP='';W3.lastG=''}",list(c)); pg.wait_for_timeout(6000)
        r=pg.evaluate(BK,[a,b2])
        if r[1]: O['%d,%d'%(a,b2)]=r[0]
        print(q,a,b2,r[1],r[3],sorted(r[2].items(),key=lambda z:-z[1])[:3],int(time.time()-t0),flush=True)
        json.dump(O,open('/tmp/stage_grid.json','w'))
    print('DONE'); b.close()
