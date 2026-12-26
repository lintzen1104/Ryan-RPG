# 劇情測試：python3 tests/story.py OUTDIR [W H] [最多截圖數]
#   進大世界 → 序章自動開始 → 每次點擊前截圖；名字／選夥伴／戰鬥自動處理（戰鬥直接判勝）。
#   環境變数 PRE：開始前執行的 JS（例如把 G.ow.sx 設到某章）；EVERY：每 N 句截一次（預設 1）
import sys, os, threading, http.server, functools, re
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (430, 900)
MAXS = int(sys.argv[4]) if len(sys.argv) > 4 else 200
EVERY = int(os.environ.get('EVERY', '1'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
def route(rt):
    u = rt.request.url
    m = re.search(r'three@0\.147\.0/(.*)$', u)
    if m and os.path.exists('/tmp/cdn/three/' + m.group(1)):
        return rt.fulfill(path='/tmp/cdn/three/' + m.group(1), content_type='application/javascript')
    m = re.search(r'draco/versioned/decoders/[^/]+/(.*)$', u)
    if m: return rt.fulfill(path='/tmp/cdn/draco/' + m.group(1), content_type='application/wasm' if u.endswith('wasm') else 'application/javascript')
    m = re.search(r'models/opt/(.*\.glb)', u)
    if m:
        p = '/tmp/p3d/models/opt/' + m.group(1)
        return rt.fulfill(path=p, content_type='model/gltf-binary') if os.path.exists(p) else rt.fulfill(status=404, body='')
    if '127.0.0.1' in u: return rt.continue_()
    return rt.fulfill(status=404, body='')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1)
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.on('console', lambda m: err.append('console:' + m.text) if m.type == 'error' else (print(m.text, flush=True) if 'SXD' in m.text else None))
    pg.route('**/*', route)
    pg.goto('http://127.0.0.1:%d/index.html' % srv.server_port); pg.wait_for_timeout(1500); pg.wait_for_function('typeof G!="undefined"')
    pg.evaluate("()=>{G.mgv=1;G.ow=G.ow||{};G.tu={off:1};if(!G.team.length){const m=newMon(6,20);G.team=[m.u]};" + os.environ.get('PRE', '') + ";go('world')}")
    n = 0; k = 0; idle = 0; log = []
    while n < MAXS and idle < 60:
        pg.wait_for_timeout(700)
        st = pg.evaluate("""()=>{const r={on:SXR.on,S,c:G.ow.sx&&G.ow.sx.c,s:G.ow.sx&&G.ow.sx.s};
          const box=document.getElementById('sxBox');r.box=box&&box.classList.contains('on');r.tx=box?document.getElementById('sxTx').textContent:'';
          const inp=document.getElementById('sxIn');r.inp=inp&&inp.style.display=='block'?(document.getElementById('sxNmI')?'sxNmI':'pick'):'';
          const nr=document.getElementById('sxNr');r.nr=nr&&+nr.style.opacity>0;return r}""")
        if st['S'] != 'world' and st['S'] != 'svx':
            # 戰鬥：直接判勝
            pg.wait_for_timeout(1500)
            pg.screenshot(path='%s/%03d_battle.png' % (OUT, n)); n += 1
            pg.evaluate("()=>{try{B.foes.forEach(f=>f.hp=0);win()}catch(e){console.error('winfail',e)}}")
            pg.wait_for_timeout(2500)
            pg.evaluate("()=>{try{if(S!='world')go('world')}catch(e){}}")
            idle = 0; continue
        if not st['on']:
            idle += 1
            if os.environ.get('AUTO'):
                if os.environ.get('SQ'):
                    g = pg.evaluate("""()=>{try{const b=document.getElementById('sqTalk');if(b&&b.style.display=='block'){b.click();return 'sqtalk'}
                      const c=sqCur();let p=null,w='';if(c&&c.step){const st=c.step;w=c.Q.id+':'+st.k;if(st.k=='talk'){const A=SXR.act[sqKey(c.Q,st.who)];p=A?{x:A.x,y:A.y}:sxAt(st.at)}else p=sxAt(st.at)}
                      else{const Q=sqList().find(sqAvail);if(!Q)return 'none';w=Q.id+':giver';const A=SXR.act[sqKey(Q,Q.who)];p=A?{x:A.x,y:A.y}:sxAt(Q.at)}
                      OW.px=p.x+.8;OW.py=p.y+.8;try{N12.lp=null}catch(e){}return 'go '+w}catch(e){return 'err '+e}}""")
                    if idle % 5 == 1: print('auto', g, flush=True)
                    if g == 'none': break
                    continue
                g = pg.evaluate("""()=>{try{const st=sxStepNow();if(!st)return 'none';if(st.k=='ruin'){const r=RU[st.ruin];const g=ruG();g.c=g.c||{};g.c[r.id]=1;return 'ruin'}
                  const g=sxGoal();if(!g||!g.at)return 'nogoal '+st.k;const p=sxAt(g.at);OW.px=p.x+.6;OW.py=p.y+.6;try{N12.lp=null}catch(e){}
                  const b=document.getElementById('sxTalk');if(b&&b.style.display=='block'){b.click();return 'talk'}return 'go '+st.k+' '+Math.round(p.x)+','+Math.round(p.y)}catch(e){return 'err '+e}}""")
                if idle % 5 == 1: print('auto', g, flush=True)
                if g == 'none': break
            continue
        idle = 0
        if st['inp']:
            if 'sxNmI' in st['inp']:
                pg.screenshot(path='%s/%03d_name.png' % (OUT, n)); n += 1
                pg.evaluate("()=>{document.getElementById('sxNmI').value='星野';document.getElementById('sxNmOk').click()}")
            else:
                pg.screenshot(path='%s/%03d_pick.png' % (OUT, n)); n += 1
                pg.evaluate("()=>document.querySelector('.sxCard').click()")
            continue
        if st['box'] or st['nr']:
            pg.wait_for_timeout(900)
            k += 1
            if k % EVERY == 0:
                pg.screenshot(path='%s/%03d.png' % (OUT, n)); n += 1
            log.append(st['tx'][:30])
            if os.environ.get('HOOK'): print('H',n,pg.evaluate(os.environ['HOOK']),flush=True)
            pg.evaluate("()=>{SXR.tap&&SXR.tap(1)}")
    print('final', pg.evaluate("()=>JSON.stringify({sx:G.ow.sx,S,team:G.team.length})"))
    print('errors:', [e for e in err if '404' not in e][:10])
    b.close()
