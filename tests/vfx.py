# 統一特效系統測試：12 種打法 × 18 屬性，在魔王對決／3D 競技場／橫向對戰各出一次招，檢查沒有錯誤且特效有生成。
# python3 tests/vfx.py [mode,...] [shotdir]    （three.js 由 /tmp/cdn/three 供應，見 shot3d.py）
import sys, os, threading, http.server, functools, re, json
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODES = (sys.argv[1] if len(sys.argv) > 1 else 'sv,duel,a3').split(','); SHOT = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def route(rt):
    u = rt.request.url; m = re.search(r'three@0\.147\.0/(.*)$', u)
    if m and os.path.exists('/tmp/cdn/three/' + m.group(1)): return rt.fulfill(path='/tmp/cdn/three/' + m.group(1), content_type='application/javascript')
    if '127.0.0.1' in u: return rt.continue_()
    return rt.fulfill(status=404, body='')
NAMES = {'xslash': '暗影十字', 'crescent': '鐮刀切', 'beam': '破壞光線', 'meteor': '流星', 'storm': '暴風雪', 'erupt': '地震', 'vortex': '精神漩渦', 'petal': '飛葉', 'rush': '猛撞', 'bubble': '毒泡', 'shards': '鑽石', 'orb': '能量球'}
SETUP = {'sv': "go('world');setTimeout(()=>{try{start('wild',[mk(448,30)])}catch(e){console.error(e)}},1500)",
         'duel': "window.DC_AUTO=1;G.tu={off:1,duel:1};duFightD(0);setTimeout(()=>{document.querySelectorAll('.duOrb')[0]&&document.querySelectorAll('.duOrb')[0].click();setTimeout(()=>{document.querySelector('.duOv')&&document.querySelector('.duOv').click()},300)},800)",
         'a3': "go('a3');setTimeout(()=>{try{A3.mode=A3.mode||'n';a3Go();let n=0;const iv=setInterval(()=>{const c=document.querySelector('.a3orb [data-i]');if(c){c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));clearInterval(iv)}if(++n>40)clearInterval(iv)},200)}catch(e){console.error(e)}},500)"}
FIRE = {
 'sv': "(n,t,i)=>{vxSvPlay([n,t,85],i%2)}",
 'duel': "(n,t,i)=>{DU.sk[0]=[n,t,90];DU.p.s1=0;DU.p.dash=0;DU.p.hp=DU.p.mx||DU.p.hp;if(DU.b){DU.b.hp=Math.max(DU.b.hp,DU.b.mx*.9||1e6)}duSkill(1)}",
 'a3': "(n,t,i)=>{const r=A3.run;r.p.hp=r.p.mx;if(r.E.filter(e=>!e.dead).length<2)for(let k=0;k<2;k++)a3SpawnOne(r,'m',r.p.x+3+k,r.p.z+4);r.E.forEach(e=>{if(!e.dead)e.hp=1e12});const tg=a3Near(r.p.x,r.p.z,30);const s=Object.assign({},r.SL[0],{n,ty:t});a3Fire(s,tg)}"}
READY = {'sv': "()=>!!document.querySelector('.svS')&&VX.ok", 'duel': "()=>!!(typeof DU!='undefined'&&DU&&DU.p&&D3&&D3.ok&&!DU.res)&&VX.ok", 'a3': "()=>!!(A3&&A3.run&&A3.run.SL&&A3.run.SL.length&&!A3.run.pause)&&VX.ok"}
ok = True
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for M in MODES:
        pg = b.new_page(viewport={'width': 430, 'height': 900}); err = []
        pg.on('pageerror', lambda e: err.append(str(e))); pg.on('console', lambda m: err.append('console:' + m.text) if m.type == 'error' else None)
        pg.route('**/*', route); pg.goto('http://127.0.0.1:%d/index.html' % srv.server_port); pg.wait_for_timeout(1500)
        pg.evaluate("()=>{try{G.tu={off:1,duel:1};G.dex=G.dex||{};G.mgv=1;G.ow=G.ow||{};G.ow.sg=Object.assign(G.ow.sg||{},{p0:1});if(!G.team.length){const m=newMon(6,40);G.team=[m.u]}" + SETUP[M] + "}catch(e){console.error(e)}}")
        try: pg.wait_for_function(READY[M], timeout=25000)
        except Exception: print(M, 'NOT READY', err[:5]); ok = False; pg.close(); continue
        if M == 'a3': pg.evaluate("()=>{A3.run.p.inv=1e9;A3.run.p.mx=A3.run.p.hp=1e9}")
        if M == 'duel': pg.evaluate("()=>{DU.p.inv=1e9;DU.boss.max=DU.boss.hp=1e12}")
        n0 = len(err); res = pg.evaluate("""async(arg)=>{const[names,fire]=arg;const F=eval(fire),out={n:0,peak:0,arch:{},eng:null};let i=0;
          for(const[a,n]of Object.entries(names)){out.arch[a]=0;for(let t=0;t<18;t++){try{F(n,t,i++);out.n++}catch(e){out.err=(out.err||'')+a+t+':'+e.message+';'}
            await new Promise(r=>setTimeout(r,70));const E=VXE[%s];if(E){out.peak=Math.max(out.peak,E.I.length);out.arch[a]=Math.max(out.arch[a],E.I.length+E.Q.length);out.eng=E.ad.draw?'2d':'three'}}}
          await new Promise(r=>setTimeout(r,1500));return out}""" % ("'du'" if M == 'duel' else repr(M)), [NAMES, FIRE[M]])
        if SHOT:
            pg.evaluate("async(fire)=>{const F=eval(fire);F('破壞光線',1,1);await new Promise(r=>setTimeout(r,300));F('流星',4,1);}", FIRE[M]); pg.wait_for_timeout(650); pg.screenshot(path=os.path.join(SHOT, M + '.png'))
        if M == 'duel':  # v178 動作庫：每種動作都在玩家與魔王身上播一次
            mv = pg.evaluate("""async()=>{window._hsI=setInterval(()=>{DU.hs=0;DU.slow=0;DU.b.cd=99;DU.b.st="chase"},16);await new Promise(r=>setTimeout(r,800));const out={},A=D3.A[0];
              if(A.cls){for(const k of Object.keys(A.ca)){dcPlay(A,k,0);A.cm.update(.2);out[k]=A.ck==k?1:0}out.leap=1;out.rest=[0,1];out.cls=A.cls;return out}
              for(const k of Object.keys(MVK)){mvPlay(A,k,mvDuO(0,{pri:9}));const d=A.mv.d;mvApply(A,d*.45);out[k]=A.mg?[+A.mg.position.y.toFixed(2),+A.mg.rotation.x.toFixed(2),+A.mg.rotation.y.toFixed(2),+A.mg.scale.y.toFixed(2)]:null;mvApply(A,d);mvApply(A,.01)}
              out.rest=A.mg?[A.mg.rotation.x,A.mg.scale.y]:null;out.qd=A.qd;return out}""")
            print('moves', mv)
            if not mv or mv.get('leap') is None or abs(mv['rest'][0] % 6.283) > .01 and abs(mv['rest'][0] % 6.283 - 6.283) > .01: ok = False
            if SHOT:
                pg.evaluate("()=>{if(D3.A[0].cls)return;mvPlay(D3.A[0],'leap',mvDuO(0,{pri:9}));mvPlay(D3.A[1],'stomp',mvDuO(1,{pri:9}))}"); pg.wait_for_timeout(420); pg.screenshot(path=os.path.join(SHOT, 'move_leap.png'))
                pg.evaluate("()=>{if(D3.A[0].cls)return;mvPlay(D3.A[0],'dash',mvDuO(0,{pri:9}));DU.p.vx=14;DU.p.dash=.25}"); pg.wait_for_timeout(160); pg.screenshot(path=os.path.join(SHOT, 'move_dash.png'))
        e2 = [e for e in err[n0:] if 'Failed to load resource' not in e and '404' not in e]
        bad = [a for a, v in res['arch'].items() if v == 0]
        print(M, 'casts', res['n'], 'peak', res['peak'], 'engine', res['eng'], 'no-fx', bad, 'err', res.get('err'), e2[:6])
        if res.get('err') or e2 or bad or res['n'] < 216: ok = False
        pg.close()
    b.close()
print('PASS' if ok else 'FAIL')
