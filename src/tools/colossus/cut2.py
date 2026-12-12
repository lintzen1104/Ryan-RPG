# 使用者第二批巨像設定圖（白底／假棋盤格底／真透明）→ 去背主圖 col/<k>_c.webp
# usage: python3 cut2.py UPLOAD_DIR OUT_DIR
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
U, OUT = sys.argv[1], sys.argv[2]
# 檔名前綴, 巨像 key, 主圖裁切 (x0,y0,x1,y1) 比例
S = [('2430a704', 'ryu', (0, 0, .48, .53)), ('27e992c9', 'kage', (0, .02, .44, .78)), ('06f82609', 'umi', (0, 0, .36, .35)),
     ('c8a4a215', 'kokuryu', (0, 0, .38, .45)), ('b1211fce', 'tenryu', (0, 0, .49, .54)), ('6aac518f', 'shingetsu', (0, 0, .42, .54)),
     ('27b69169', 'kaiten', (0, 0, .45, .58)), ('9fb768d3', 'enma', (0, 0, .56, .58)), ('f9e7ea34', 'nisshoku', (0, 0, .585, .65)),
     ('dfb4e80c', 'raijin', (0, 0, .545, .65)), ('4312ae9b', 'rinne', (0, 0, .52, .52))]
for f, k, b in S:
    im = Image.open(os.path.join(U, f + '-image.png')); W, H = im.size
    im = im.crop((int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H)))
    if im.mode == 'RGBA' and np.asarray(im)[..., 3].min() < 250:
        a = np.asarray(im)[..., 3].astype(np.float64) / 255; rgb = np.asarray(im.convert('RGB')).astype(np.float64)
    else:
        rgb = np.asarray(im.convert('RGB')).astype(np.float64)
        mx, mn = rgb.max(-1), rgb.min(-1)
        bgc = (mx - mn < 20) & (mn > 196)   # 白底與淺灰棋盤格
        lb, n = ndimage.label(bgc)
        sz = ndimage.sum(bgc, lb, range(1, n + 1))
        edge = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
        keep = np.zeros(n + 1, bool)
        for i in range(1, n + 1):
            if i in edge or sz[i - 1] > 260: keep[i] = True
        bg = keep[lb]
        bg = ndimage.binary_opening(bg, iterations=1) | (bg & ndimage.binary_erosion(bg, iterations=1))
        a = 1 - bg.astype(np.float64)
        a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float64) / 255
        # 邊緣去白邊：半透明處把顏色往暗推
        e = (a > 0) & (a < .98); rgb[e] = rgb[e] * (.55 + .45 * a[e, None])
    # 只留大塊（去掉旁邊被切到的碎片）
    m = a > .5; lb, n = ndimage.label(m)
    if n:
        sz = ndimage.sum(m, lb, range(1, n + 1)); big = np.isin(lb, 1 + np.where(sz > sz.max() * .02)[0])
        big = ndimage.binary_dilation(big, iterations=3); a = a * big
    out = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    bb = out.getbbox(); out = out.crop(bb); out.thumbnail((900, 900))
    out.save(os.path.join(OUT, k + '_c.webp'), 'WEBP', quality=88)
    print(k, out.size)

# 輪迴神鳥：同一張設定圖的招式插圖 → col/rinne_m<i>.webp（白底保留，與其他招式圖一致）
MV = {'rinne': ('4312ae9b', [(.33, .73, .72, 1), (.35, .52, .615, .71), (.61, .53, 1, .72), (0, .52, .36, .70), (.71, .69, 1, 1)])}
for k, (f, bs) in MV.items():
    im = Image.open(os.path.join(U, f + '-image.png')).convert('RGB'); W, H = im.size
    for i, b in enumerate(bs):
        c = im.crop((int(b[0] * W), int(b[1] * H), int(b[2] * W), int(b[3] * H))); c.thumbnail((640, 360))
        c.save(os.path.join(OUT, '%s_m%d.webp' % (k, i)), 'WEBP', quality=86); print(k, i, c.size)
