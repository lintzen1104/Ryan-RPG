# 使用者提供的角色設定圖（1536×1024）→ 大世界主角立繪。
# 每張圖取：著裝三視圖（正／側(朝左)／背）＋有的話泳裝三視圖（泳裝是另一套服裝，抽到角色後可切換）。
# 只取全身站姿視圖；仰角圖與局部特寫不需要（遊戲用不到）。x 範圍與泳裝側面朝向寫在表 T（手動對照圖面）。
# 去背：真透明用 alpha；白底／假棋盤格用「低彩度＋高亮度＋與邊界連通」。
# usage: python3 cut.py UPLOADS_DIR OUTDIR
import cv2, numpy as np, sys, os
UP, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
# (檔名前綴, {視圖: (x0,x1[,翻轉])})   視圖 f s b = 著裝；wf ws wb = 泳裝
T = [("694a01e9", dict(f=(10, 300), s=(300, 520), b=(520, 760), ws=(745, 905), wf=(905, 1035), wb=(1035, 1165))),
     ("709cf980", dict(f=(10, 325), s=(325, 520), b=(520, 745))),
     ("5357a3d2", dict(f=(8, 320), s=(320, 535), b=(535, 780), wf=(760, 945), ws=(940, 1090), wb=(1090, 1232))),
     ("d99edf66", dict(f=(8, 325), s=(325, 540), b=(540, 775), wf=(755, 925), ws=(925, 1090), wb=(1090, 1255))),
     ("33ce782f", dict(f=(6, 320), s=(320, 520), b=(520, 740), wf=(755, 905), ws=(905, 1060, 1))),
     ("51c4be24", dict(f=(14, 330), s=(330, 540), b=(540, 775), wf=(760, 935), ws=(935, 1090), wb=(1090, 1260))),
     ("8b065fdc", dict(f=(12, 335), s=(335, 540), b=(540, 775))),
     ("4a33791c", dict(f=(6, 345), s=(345, 555), b=(555, 790), wf=(775, 975), ws=(975, 1132, 1)))]
for i, (fn, V) in enumerate(T):
    im = cv2.imread(f"{UP}/{fn}-image.png", cv2.IMREAD_UNCHANGED)
    if im.shape[2] == 4 and (im[..., 3] < 250).mean() > .2:
        a = (im[..., 3] > 30).astype(np.uint8); rgb = im[..., :3]
    else:
        rgb = im[..., :3]; hsv = cv2.cvtColor(rgb, cv2.COLOR_BGR2HSV); g = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY)
        m = ((hsv[..., 1] < 22) & (g > 178)).astype(np.uint8); n, lab = cv2.connectedComponents(m, connectivity=4)
        border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        a = (~np.isin(lab, list(border))).astype(np.uint8)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); a[880:] = 0
    for v, r in V.items():
        x0, x1 = r[0], r[1]; fl = len(r) > 2 and r[2]; sub = a[:, x0:x1].copy()
        n, l, st, cen = cv2.connectedComponentsWithStats(sub, connectivity=8)
        if n < 2: continue
        big = 1 + int(np.argmax(st[1:, 4])); W = x1 - x0; keep = []
        for j in range(1, n):
            x, y, w, h, ar = st[j]
            if y > 760 and h < 200: continue  # 下排頭像
            if j == big or (ar > 30 and W * .08 < cen[j][0] < W * .92): keep.append(j)
        mask = np.isin(l, keep).astype(np.uint8); ys, xs = np.where(mask > 0)
        X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        al = cv2.GaussianBlur(mask * 255, (3, 3), 0)[Y0:Y1, X0:X1]; out = np.dstack([rgb[Y0:Y1, x0 + X0:x0 + X1], al])
        if fl: out = out[:, ::-1]
        H = min(1024, out.shape[0]); Wd = int(round(out.shape[1] * H / out.shape[0])); out = cv2.resize(out, (Wd, H), interpolation=cv2.INTER_AREA); out[out[..., 3] < 14] = 0
        name = v if v[0] != "w" else "w" + v[1]
        cv2.imwrite(f"{OUT}/h{i}_{name}.webp", out, [cv2.IMWRITE_WEBP_QUALITY, 90])
        if v == "f":  # 頭像
            S = int((Y1 - Y0) * .17); cx = x0 + (X0 + X1) // 2; xs_ = max(0, cx - S // 2)
            ic = rgb[Y0:Y0 + S, xs_:xs_ + S].astype(np.float32); ia = a[Y0:Y0 + S, xs_:xs_ + S].astype(np.float32)[..., None]
            gy = np.linspace(0, 1, ic.shape[0])[:, None, None]; bg = np.array([70, 40, 30]) * (1 - gy) + np.array([30, 18, 14]) * gy
            cv2.imwrite(f"{OUT}/h{i}_i.webp", cv2.resize((ic * ia + bg * (1 - ia)).astype(np.uint8), (128, 128), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 88])
    print(i, fn, list(V))
