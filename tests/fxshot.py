# 單招截圖（乾淨場景、時間序列拼成一張）：python3 tests/fxshot.py MODE 招式名 屬性 out.png [時間ms,...]
import sys, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vfx.py'), encoding='utf-8').read(); src = src[:src.index('ok = True')]
M, NM, TY, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; TS = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else '150,400,700,1100').split(',')]
sys.argv = [sys.argv[0], M]; exec(src)
from PIL import Image
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 430, 'height': 900}); err = []
    pg.on('pageerror', lambda e: err.append(str(e))); pg.route('**/*', route); pg.goto('http://127.0.0.1:%d/index.html' % srv.server_port); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{try{G.tu={off:1,duel:1};G.dex=G.dex||{};G.mgv=1;G.ow=G.ow||{};G.ow.sg=Object.assign(G.ow.sg||{},{p0:1});if(!G.team.length){const m=newMon(6,40);G.team=[m.u]}" + SETUP[M] + "}catch(e){console.error(e)}}")
    pg.wait_for_function(READY[M], timeout=30000); pg.wait_for_timeout(2500)
    if M == 'duel': pg.evaluate("()=>{DU.p.inv=1e9;DU.boss.max=DU.boss.hp=1e12;setInterval(()=>{DU.b.cd=99;DU.b.st='chase'},50)}")
    if M == 'a3': pg.evaluate("()=>{A3.run.p.inv=1e9;A3.run.p.mx=A3.run.p.hp=1e9}")
    if os.environ.get("PRE"): pg.evaluate(os.environ["PRE"])
    pg.evaluate("(a)=>{const F=eval(a[0]);F(a[1],a[2],1)}", [FIRE[M], NM, TY]); t0 = 0; ims = []
    for t in TS:
        pg.wait_for_timeout(t - t0); t0 = t; fn = '/tmp/_fs.png'; pg.screenshot(path=fn); ims.append(Image.open(fn).convert('RGB').resize((215, 450)))
    sh = Image.new('RGB', (215 * len(ims), 450)); [sh.paste(im, (i * 215, 0)) for i, im in enumerate(ims)]; sh.save(OUT); print('err', err[:3])
