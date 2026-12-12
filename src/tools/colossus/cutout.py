# 神域巨像主圖去背：MobileSAM（框選整張＋中心點提示）→ 最大連通區塊、補洞、羽化
# usage: python3 -I cutout.py MOBILESAM_DIR IN_DIR OUT_DIR key1 key2 ...
import sys, os
import numpy as np
from PIL import Image, ImageFilter
MS, IN, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; KEYS = sys.argv[4:]
sys.path.insert(0, MS)
import torch
from mobile_sam import sam_model_registry, SamPredictor
from scipy import ndimage
sam = sam_model_registry['vit_t'](checkpoint=os.path.join(MS, 'weights/mobile_sam.pt')); sam.eval()
P = SamPredictor(sam)
os.makedirs(OUT, exist_ok=True)
for k in KEYS:
    im = Image.open(os.path.join(IN, k + '.webp')).convert('RGB'); a = np.asarray(im); H, W = a.shape[:2]
    P.set_image(a)
    box = np.array([W * .04, H * .03, W * .96, H * .98])
    pts = np.array([[W * .5, H * .45], [W * .5, H * .6], [W * .42, H * .35], [W * .58, H * .35]]); lab = np.array([1, 1, 1, 1])
    with torch.no_grad():
        ms, sc, _ = P.predict(point_coords=pts, point_labels=lab, box=box, multimask_output=True)
    # 選面積 15%~85% 之間分數最高的
    best = None
    for m, s in zip(ms, sc):
        f = m.mean()
        if .12 < f < .9 and (best is None or s > best[1]): best = (m, s)
    m = (best or (ms[int(np.argmax(sc))], 0))[0]
    lb, n = ndimage.label(m)
    if n > 1:
        sz = ndimage.sum(m, lb, range(1, n + 1)); keep = np.isin(lb, 1 + np.where(sz > sz.max() * .06)[0]); m = keep
    m = ndimage.binary_fill_holes(m)
    m = ndimage.binary_closing(m, iterations=2)
    al = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6))
    out = im.convert('RGBA'); out.putalpha(al)
    bb = out.getbbox(); out = out.crop(bb)
    out.save(os.path.join(OUT, k + '_c.webp'), 'WEBP', quality=86)
    print(k, round(float(m.mean()), 2), out.size, flush=True)
