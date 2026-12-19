# pokelegend（legendary_pokemon_artwork）去背傳說圖 → lgd/<id>.webp ＋ lgd/index.json
# 外緣若是白色描邊（第 8 世代官方圖風格），逐圈剝掉近白色的外圈像素（最多 7 圈），避免深色橫幅上出現白邊。
import sys, os, glob, json
import numpy as np
from PIL import Image
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]; idx = []
for f in sorted(glob.glob(os.path.join(SRC, '*', '*.png'))):
    cat = os.path.basename(os.path.dirname(f)); base = os.path.basename(f)[:-4]; pid = int(base.split('_')[0]); en = base.split('_', 1)[1]
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); al = a[..., 3]
    edge = (al > 20) & (al < 200); white = 0
    if edge.any() and a[..., :3][edge].mean() > 200:
        white = 1
        for _ in range(7):
            m = al > 10; rim = m & ~ndimage.binary_erosion(m)
            wr = rim & (a[..., :3].min(-1) > 205)
            if wr.sum() < rim.sum() * .25: break
            al[wr] = 0
        # 新邊緣柔化
        m = al > 10; rim = m & ~ndimage.binary_erosion(m); al[rim] = (al[rim] * .55).astype(np.uint8)
        a[..., 3] = al
    im = Image.fromarray(a, 'RGBA'); bb = im.getbbox(); im = im.crop(bb)
    im.save(os.path.join(OUT, '%d.webp' % pid), 'WEBP', quality=90, method=6)
    idx.append({'id': pid, 'en': en, 'cat': cat, 'w': im.width, 'h': im.height, 'white': white, 'edge': int(bb[0] == 0 or bb[1] == 0 or bb[2] == 475 or bb[3] == 475)})
json.dump(idx, open(os.path.join(OUT, 'index.json'), 'w'), ensure_ascii=False)
print(len(idx), 'white-rim fixed', [i['id'] for i in idx if i['white']], 'touch border', [i['id'] for i in idx if i['edge']])
