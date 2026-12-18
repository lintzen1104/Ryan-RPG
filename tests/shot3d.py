# 3D 模式截圖檢查：python3 tests/shot3d.py MODE OUT.png [W H] [秒數]
#   MODE: a3（3D 競技場）| duel（魔王對決）| czduel（巨像）| world | sv（橫向對戰）| m3v（3D 檢視）
# 外部 CDN（three.js、draco、寶可夢模型）改由本機檔案供應：/tmp/cdn、/tmp/p3d（測試環境沒有對外網路時使用）
import sys, os, threading, http.server, functools, re
from playwright.sync_api import sync_playwright
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODE, OUT = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (430, 900)
SEC = float(sys.argv[5]) if len(sys.argv) > 5 else 6
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Hd = functools.partial(Q, directory=root)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Hd); threading.Thread(target=srv.serve_forever, daemon=True).start()


def route(rt):
    u = rt.request.url
    m = re.search(r'three@0\.147\.0/(.*)$', u)
    if m and os.path.exists('/tmp/cdn/three/' + m.group(1)):
        return rt.fulfill(path='/tmp/cdn/three/' + m.group(1), content_type='application/javascript')
    m = re.search(r'draco/versioned/decoders/[^/]+/(.*)$', u)
    if m: return rt.fulfill(path='/tmp/cdn/draco/' + m.group(1), content_type='application/wasm' if u.endswith('wasm') else 'application/javascript')
    m = re.search(r'models/opt/(.*\.glb)', u)
    if m:
        p = (os.environ.get('GLBDIR') or '/tmp/p3d/models/opt/') + m.group(1)
        return rt.fulfill(path=p, content_type='model/gltf-binary') if os.path.exists(p) else rt.fulfill(status=404, body='')
    if '127.0.0.1' in u: return rt.continue_()
    return rt.fulfill(status=404, body='')


with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1)
    err = []
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.on('console', lambda m: err.append('console:' + m.text) if m.type == 'error' else None)
    pg.route('**/*', route)
    pg.goto('http://127.0.0.1:%d/index.html' % srv.server_port); pg.wait_for_timeout(1500)
    setup = {
        'a3': "G.tu={off:1};go('a3');setTimeout(()=>{try{A3.mode=A3.mode||'n';a3Go();let n=0;const iv=setInterval(()=>{const c=document.querySelector('.a3orb [data-i]');if(c){c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));clearInterval(iv)}if(++n>40)clearInterval(iv)},200)}catch(e){console.error(e)}},500)",
        'duel': "G.tu={off:1,duel:1};duFightD(0);setTimeout(()=>{document.querySelectorAll('.duOrb')[0]&&document.querySelectorAll('.duOrb')[0].click();setTimeout(()=>{document.querySelector('.duOv')&&document.querySelector('.duOv').click()},300)},800)",
        'czduel': "G.tu={off:1,duel:1};duelStart({cz:CZ[0].k});setTimeout(()=>{document.querySelectorAll('.duOrb')[0]&&document.querySelectorAll('.duOrb')[0].click()},800)",
        'duelC': "G.tu={off:1,duel:1};const d=Object.assign({},duDaily()[1],{th:os_TH});duelStart({d});setTimeout(()=>{document.querySelectorAll('.duOrb')[0]&&document.querySelectorAll('.duOrb')[0].click();setTimeout(()=>{document.querySelector('.duOv')&&document.querySelector('.duOv').click()},300)},800)".replace('os_TH','"%s"'%os.environ.get('TH','crimson')),
        'duelTu': "G.tu={off:1};duFightD(0)",
        'world': "G.tu={off:1};go('world')",
        'sv': "G.tu={off:1};go('world');setTimeout(()=>{try{const f=mk(448,30);start('wild',[f])}catch(e){console.error(e)}},1500)",
        'box': "G.tu={off:1};go('box')",
        'm3v': "window.D3NOPOSE=%s;const m=newMon(+(window.ID||%s),40);m3View(m.u)" % (os.environ.get('NF','0'), os.environ.get('ID','6')),
    }[MODE]
    pg.evaluate("()=>{try{window.DC_AUTO=1;G.ow=G.ow||{};G.dex=G.dex||{};G.mgv=1;G.ow=G.ow||{};G.ow.sg=Object.assign(G.ow.sg||{},{p0:1});if(!G.team.length){const m=newMon(6,40);G.team=[m.u]}" + setup + "}catch(e){console.error(e)}}")
    if os.environ.get('JS'): pg.wait_for_timeout(2500); pg.evaluate("()=>{try{" + os.environ['JS'] + "}catch(e){console.error(e)}}")
    if os.environ.get('ZI'): pg.wait_for_timeout(5000); pg.evaluate("()=>{if(A3.run)A3.run.zi=%s}" % os.environ['ZI'])
    pg.wait_for_timeout(int(SEC * 1000))
    if MODE == 'a3' or MODE == 'duel':
        pg.evaluate("()=>{try{if(window.A3&&A3.run){A3.joy={x:.4,y:-.6}}if(window.DU){DU.joy={x:.3,y:-.8,ox:100,oy:600};duAtk()}}catch(e){}}")
        pg.wait_for_timeout(1200)
    if os.environ.get('DBG'): print('DBG', pg.evaluate(os.environ['DBG']))
    pg.screenshot(path=OUT)
    print('errors:', [e for e in err if '404' not in e][:8])
    b.close()
