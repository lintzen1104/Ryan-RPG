# 使用者提供的劇情角色設定圖（末代王之影／末代王／原初之神／被強行拼合的神）→ sart/<key>_<view>.webp
# usage: python3 cut.py SRC_DIR OUT_DIR   （SRC_DIR 內放 king_sh.png king.png god.png fgod.png，1536×1024）
import sys, os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
# key: 檔名, {view: (x0,y0,x1,y1) 像素}, 去背（cut）或保留底（raw）
T = {
 'king_sh': ('king_sh', {'f': (40, 88, 515, 692), 's': (512, 80, 802, 692), 'b': (800, 80, 1128, 692)},
             {'head': (1156, 120, 1317, 322), 'mark': (1338, 120, 1512, 322), 'charge': (925, 712, 1142, 1004), 'sweep': (438, 712, 704, 1004), 'gone': (1338, 712, 1536, 1004)}),
 'king': ('king', {'f': (0, 92, 425, 702), 's': (400, 92, 640, 702), 'b': (612, 92, 1010, 702), 'q': (1032, 722, 1205, 990), 'q2': (1195, 722, 1378, 990)},
          {'head': (908, 15, 1248, 372), 'mark': (1265, 50, 1520, 370), 'think': (395, 735, 590, 1000)}),
 'god': ('god', {'f': (18, 92, 330, 606), 's': (336, 92, 700, 606), 'b': (640, 92, 1000, 606)},
         {'head': (1003, 55, 1258, 298), 'cores': (1003, 340, 1258, 596), 'bloom': (1120, 650, 1532, 1010), 'kneel': (480, 670, 760, 1000)}),
 'fgod': ('fgod', {'f': (18, 105, 428, 645), 's': (405, 100, 772, 645), 'b': (755, 100, 992, 645)},
          {'head': (1022, 50, 1273, 312), 'hole': (1280, 50, 1522, 312), 'over': (940, 690, 1158, 1010), 'back': (1335, 690, 1536, 1010)}),
}
# 擋到隔壁格子的區域（原圖座標）
EX = {'king': [(905, 0, 1260, 380)], 'god_b': [(600, 440, 728, 610)], 'god_s': [(330, 360, 392, 610)]}
def cut(im, center_keep=True, grad=False, top=0):
    rgb = np.asarray(im.convert('RGB')).astype(np.float64)
    mx, mn = rgb.max(-1), rgb.min(-1)
    if grad:   # 淡紫漸層＋筆刷底：亮、彩度中低的都算底（角色是深紫／黑／洋紅）
        lum = rgb.mean(-1); sat = mx - mn
        cool = rgb[..., 2] >= rgb[..., 0] - 6
        bgc = (((lum > 150) & (sat < 95)) | ((lum > 120) & (sat < 45)) | ((lum > 70) & (sat < 36))) & cool
        if top > 0: bgc[:top] |= ((lum[:top] > 52) & (lum[:top] < 140) & (sat[:top] < 62) & (rgb[:top, :, 2] > rgb[:top, :, 0] + 8))   # 上方深色筆刷帶
    else:
        bgc = (mx - mn < 34) & (mn > 196)          # 白底／淡紫底
    lb, n = ndimage.label(bgc); sz = ndimage.sum(bgc, lb, range(1, n + 1))
    edge = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
    keep = np.zeros(n + 1, bool)
    for i in range(1, n + 1):
        if i in edge or sz[i - 1] > 220: keep[i] = True
    bg = keep[lb]
    a = 1 - bg.astype(np.float64)
    # 發光／半透明區：亮度很高但不是底色 → 部分透明，保留光暈
    lum = rgb.mean(-1); glow = (~bg) & (lum > 205)
    a[glow] = np.clip((255 - lum[glow]) / 50 + .25, .25, 1)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8))).astype(np.float64) / 255
    e = (a > 0) & (a < .98); rgb[e] = rgb[e] * (.6 + .4 * a[e, None])
    m = a > .4; lb, n = ndimage.label(ndimage.binary_dilation(m, iterations=2))
    if n:
        sz = ndimage.sum(m, lb, range(1, n + 1)); H, W = m.shape
        if center_keep:   # 只留跟畫面中央那一欄相連的大塊（避免隔壁視圖的碎片）
            col = lb[:, int(W * .35):int(W * .65)]; ids = set(np.unique(col)) - {0}
            ids = [i for i in ids if sz[i - 1] > sz.max() * .03]
            big = np.isin(lb, ids) if ids else np.isin(lb, 1 + np.where(sz > sz.max() * .05)[0])
        else:
            big = np.isin(lb, 1 + np.where(sz > sz.max() * .02)[0])
        a = a * big
    out = Image.fromarray(np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())
for k, (f, views, raws) in T.items():
    im = Image.open(os.path.join(SRC, f + '.png'))
    for v, b in views.items():
        c = im.crop(b).convert('RGB')
        for ex in EX.get(k, []) + EX.get(k + '_' + v, []):   # 隔壁格子塗成白底
            x0, y0, x1, y1 = [ex[0] - b[0], ex[1] - b[1], ex[2] - b[0], ex[3] - b[1]]
            if x1 > 0 and y1 > 0 and x0 < c.width and y0 < c.height: c.paste((255, 255, 255), (max(0, x0), max(0, y0), min(c.width, x1), min(c.height, y1)))
        o = cut(c, center_keep=True, grad=(k == 'fgod'), top=max(0, 235 - b[1]) if k == 'fgod' else 0)
        if k == 'god' and v == 's':   # 尾巴被裁切的那一側淡出
            A = np.asarray(o).copy(); w = A.shape[1]; ramp = np.clip((w - np.arange(w)) / 46, 0, 1); A[..., 3] = (A[..., 3] * ramp[None, :]).astype(np.uint8); o = Image.fromarray(A, 'RGBA')
        o.save(os.path.join(OUT, '%s_%s.webp' % (k, v)), 'WEBP', quality=90); print(k, v, o.size)
    for v, b in raws.items():
        o = im.crop(b).convert('RGB'); o.save(os.path.join(OUT, '%s_%s.webp' % (k, v)), 'WEBP', quality=88); print(k, v, o.size)
