# 使用者提供的角色設定圖（1536×1024）→ 大世界主角立繪：只取上排「著裝」正面／側面／背面三張全身圖（不取泳裝／身體參考圖），去背後存 hero/h<i>_{f,s,b}.webp 與頭像 h<i>_i.webp。
# usage: python3 cut.py OUTDIR sheet1.png sheet2.png ...
import cv2, numpy as np, sys, os
OUT = sys.argv[1]; DBG = os.environ.get('DBG'); os.makedirs(OUT, exist_ok=True)
for i, f in enumerate(sys.argv[2:]):
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 4 and (im[..., 3] < 250).mean() > .2:
        a = (im[..., 3] > 30).astype(np.uint8); rgb = im[..., :3]
    else:
        rgb = im[..., :3]; hsv = cv2.cvtColor(rgb, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY)
        m = ((hsv[..., 1] < 22) & (g > 178)).astype(np.uint8); n, lab = cv2.connectedComponents(m, connectivity=4)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        a = (~np.isin(lab, list(border))).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    band = a[:870].copy()
    # 三個人物中心：250–650 高度的前景直方圖在各窗口的峰值；分水嶺把黏在一起的頭髮／緞帶分給最近的人
    cs = cv2.GaussianBlur(band[250:650].sum(0).astype(np.float32).reshape(1, -1), (61, 1), 0).ravel()
    W0 = [(60, 280), (300, 540)]; cx = [lo + int(np.argmax(cs[lo:hi])) for lo, hi in W0]; cx.append(cx[1] + 160 + int(np.argmax(cs[cx[1] + 160:cx[1] + 290])))
    cs2 = cv2.GaussianBlur(band[:860].sum(0).astype(np.float32).reshape(1, -1), (31, 1), 0).ravel()
    bd = [cx[0] + int(np.argmin(cs2[cx[0]:cx[1]])), cx[1] + int(np.argmin(cs2[cx[1]:cx[2]]))]; seg = cs2[cx[2] + 60:cx[2] + 220]; low = np.where(seg < cs2[cx[2]] * .06)[0]; bd.append(min(cx[2] + 165, cx[2] + 60 + (int(low[0]) if len(low) else int(np.argmin(seg)))))
    n, l, st, cen = cv2.connectedComponentsWithStats(band, connectivity=8); lab2 = np.zeros(band.shape, np.int32)
    xs_ = np.arange(band.shape[1])[None, :].repeat(band.shape[0], 0); col = np.digitize(xs_, [-1, bd[0], bd[1], bd[2], 10**6]) + 1
    for j in range(1, n):
        x, y, w, h, ar = st[j]
        if ar < 40 or x > bd[2] or y > 760: continue
        spans = sum(1 for c in bd if x + 8 < c < x + w - 8)
        if spans >= 1: lab2[l == j] = col[l == j]
        else: lab2[l == j] = 2 + int(np.argmin([abs(cen[j][0] - c) for c in cx]))
    G = {0: [2], 1: [3], 2: [4]}
    if DBG: print('cx', cx, 'bd', bd)
    for v, nm in enumerate("fsb"):
        mask = np.isin(lab2, G[v]).astype(np.uint8) & band
        if v == 2: mask[:, bd[2]:] = 0  # 背面圖右邊界：不要吃到旁邊的仰角圖／身體參考圖
        n2, l2, st2, _ = cv2.connectedComponentsWithStats(mask); keep = [j for j in range(1, n2) if st2[j][4] > 400]; mask = np.isin(l2, keep).astype(np.uint8)
        ys, xs = np.where(mask > 0)
        if not len(xs): print('EMPTY', i, nm); continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        al = cv2.GaussianBlur((mask * 255).astype(np.uint8), (3, 3), 0)[y0:y1, x0:x1]
        out = np.dstack([rgb[y0:y1, x0:x1], al]); H = 512; W = int(round(out.shape[1] * H / out.shape[0]))
        out = cv2.resize(out, (W, H), interpolation=cv2.INTER_AREA); out[out[..., 3] < 14] = 0; cv2.imwrite(f"{OUT}/h{i}_{nm}.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 90])
        if nm == "f":  # 頭像：正面圖上方
            hh = int((y1 - y0) * .17); cx0 = (x0 + x1) // 2; S = hh; x_ = max(0, cx0 - S // 2)
            ic = rgb[y0:y0 + S, x_:x_ + S].astype(np.float32); ia = (mask[y0:y0 + S, x_:x_ + S].astype(np.float32))[..., None]
            gy = np.linspace(0, 1, ic.shape[0])[:, None, None]; bgc = (np.array([70, 40, 30]) * (1 - gy) + np.array([30, 18, 14]) * gy)
            ic = ic * ia + bgc * (1 - ia); cv2.imwrite(f"{OUT}/h{i}_i.webp", cv2.resize(ic.astype(np.uint8), (128, 128), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(i, f, cx)
