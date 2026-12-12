# Post-process Blender renders -> game sprites (m3/*.webp) + JS data layer.
# usage: python3 post.py RENDER_DIR (contains regular/ and shiny/ with <id>_f.png/<id>_b.png)
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance
sys.path.insert(0, os.path.dirname(__file__))
from shiny import apply as recolor

RD = sys.argv[1]
ROOT = os.path.join(os.path.dirname(__file__), '../../..')
OUT = os.path.join(ROOT, 'm3'); os.makedirs(OUT, exist_ok=True)
SZ = 256
BAD = set(int(x) for x in os.environ.get('M3BAD', '').split(',') if x)


def finish(src, dst):
    im = Image.open(src).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    if len(xs) < 50: return False
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    im = im.crop((x0, y0, x1 + 1, y1 + 1))
    w, h = im.size; S = max(w, h)
    c = Image.new('RGBA', (S, S)); c.paste(im, ((S - w) // 2, S - h))  # feet at the bottom
    c = c.resize((SZ, SZ), Image.LANCZOS)
    # slight punch: saturation/contrast like official HOME renders
    rgb = Image.merge('RGB', c.split()[:3]); al = c.split()[3]
    rgb = ImageEnhance.Color(rgb).enhance(1.12); rgb = ImageEnhance.Contrast(rgb).enhance(1.05)
    rgb = rgb.filter(ImageFilter.UnsharpMask(1.2, 40, 2))
    out = Image.merge('RGBA', (*rgb.split(), al))
    out.save(dst, 'WEBP', quality=84, method=5)
    return True


def sil(p):
    a = np.asarray(Image.open(p).convert('RGBA').resize((64, 64)))[..., 3] > 20
    return a


names = {}
for p in glob.glob(f'{RD}/regular/*_f.png'):
    n = os.path.basename(p)[:-6]; k = int(n.split('-')[0])
    if k not in names or n == str(k) or (n.endswith('-M') and names[k] != str(k)): names[k] = n
reg = sorted(names)
GEN = {k: v for k, v in names.items() if v != str(k)}
BAD |= {632, 288, 770, 95, 914, 837, 1025, 805, 23}
ok = []; shm = []
for id in reg:
    if id in BAD: continue
    nm = names[id]; f, b = f'{RD}/regular/{nm}_f.png', f'{RD}/regular/{nm}_b.png'
    bb = Image.open(f).getbbox()
    if not bb or max((bb[2]-bb[0])/(bb[3]-bb[1]+1), (bb[3]-bb[1])/(bb[2]-bb[0]+1)) > 7: continue
    if not (os.path.exists(f) and os.path.exists(b)): continue
    if not finish(f, f'{OUT}/{id}.webp') or not finish(b, f'{OUT}/{id}b.webp'): continue
    ok.append(id)
    # shiny: a real shiny model if it looks like the same Pokemon (silhouette IoU), else recolour
    sf, sb = f'{RD}/shiny/{nm}_f.png', f'{RD}/shiny/{nm}_b.png'
    use = False
    if os.path.exists(sf) and os.path.exists(sb):
        A, B = sil(f), sil(sf); iou = (A & B).sum() / max(1, (A | B).sum())
        use = iou > .55
    if use:
        finish(sf, f'{OUT}/s{id}.webp'); finish(sb, f'{OUT}/s{id}b.webp'); shm.append(id)
    else:
        recolor(f, '/tmp/_sf.png', id); recolor(b, '/tmp/_sb.png', id)
        finish('/tmp/_sf.png', f'{OUT}/s{id}.webp'); finish('/tmp/_sb.png', f'{OUT}/s{id}b.webp')
    if len(ok) % 100 == 0: print(len(ok), flush=True)
js = ('// 由 src/tools/m3/post.py 產生：有 Blender 3D 渲染圖的寶可夢（m3/<id>.webp）與可用的色違 3D 模型\n'
      f'const M3IDS=new Set({json.dumps(ok, separators=(",", ":"))}),M3SH=new Set({json.dumps(shm, separators=(",", ":"))}),M3GEN={json.dumps({str(k): v for k, v in GEN.items()})};\n')
open(os.path.join(ROOT, 'src/layers/layer_m3data.js'), 'w').write(js)
tot = sum(os.path.getsize(p) for p in glob.glob(f'{OUT}/*.webp'))
print('done', len(ok), 'shiny models', len(shm), 'MB', round(tot / 1e6, 1))
