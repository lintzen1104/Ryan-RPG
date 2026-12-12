# Shiny recolor: learn per-Pokemon colour clusters from bundled pixel sprites (spr/front vs spr/sfront,
# pixel-aligned), then transfer them onto 3D renders that have no shiny model.
# usage: python3 shiny.py learn  -> writes m3/shp.json
#        python3 shiny.py apply IN.png OUT.png ID
import sys, json, os
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '../../..')


def srgb2lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.9505, 1.0, 1.089])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab2srgb(lab):
    fy = (lab[..., 0] + 16) / 116; fx = fy + lab[..., 1] / 500; fz = fy - lab[..., 2] / 200
    f = np.stack([fx, fy, fz], -1)
    xyz = np.where(f > 0.2069, f ** 3, (f - 16 / 116) / 7.787) * np.array([0.9505, 1.0, 1.089])
    Mi = np.array([[3.2406, -1.5372, -0.4986], [-0.9689, 1.8758, 0.0415], [0.0557, -0.2040, 1.0570]])
    c = xyz @ Mi.T
    c = np.where(c > 0.0031308, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(c * 255, 0, 255)


def kmeans(X, k, it=12):
    rng = np.random.default_rng(1)
    C = X[rng.choice(len(X), k, replace=False)]
    for _ in range(it):
        d = ((X[:, None] - C[None]) ** 2).sum(-1); a = d.argmin(1)
        for j in range(k):
            m = a == j
            if m.any(): C[j] = X[m].mean(0)
    return C, a


def learn():
    F = np.asarray(Image.open(f'{ROOT}/spr/front.webp').convert('RGBA')).astype(np.float64)
    S = np.asarray(Image.open(f'{ROOT}/spr/sfront.webp').convert('RGBA')).astype(np.float64)
    out = {}
    for id in range(1, 1026):
        x, y = ((id - 1) % 32) * 96, ((id - 1) // 32) * 96
        a = F[y:y + 96, x:x + 96]; b = S[y:y + 96, x:x + 96]
        m = (a[..., 3] > 128) & (b[..., 3] > 128)
        if m.sum() < 30: continue
        A = srgb2lab(a[..., :3][m]); B = srgb2lab(b[..., :3][m])
        # skip outline/near-black pixels for clustering weight (they rarely change)
        k = min(8, max(2, len(np.unique(np.round(A / 6), axis=0)) // 3))
        C, lab = kmeans(A.copy(), k)
        P = []
        for j in range(k):
            mm = lab == j
            if mm.sum() < 4: continue
            P.append([*np.round(A[mm].mean(0), 1), *np.round(B[mm].mean(0), 1), int(mm.sum())])
        out[id] = P
    json.dump(out, open(f'{ROOT}/m3/shp.json', 'w'), separators=(',', ':'))
    print('learned', len(out))


def apply(src, dst, id, P=None):
    if P is None: P = json.load(open(f'{ROOT}/m3/shp.json'))[str(id)]
    im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float64)
    al = im[..., 3]; m = al > 0
    L = srgb2lab(im[..., :3][m])
    P = np.array(P, dtype=np.float64)
    cN, cS = P[:, 0:3], P[:, 3:6]
    # distance mostly on chroma (a,b) – renders have different shading than sprites
    w = np.array([0.35, 1.0, 1.0])
    d = (((L[:, None, :] - cN[None]) * w) ** 2).sum(-1)
    W = np.exp(-(d - d.min(1, keepdims=True)) / (2 * 9.0 ** 2))
    W /= W.sum(1, keepdims=True)
    out = np.zeros_like(L)
    for j in range(len(P)):
        dev = L - cN[j]
        cn = np.hypot(*cN[j, 1:3]); cs = np.hypot(*cS[j, 1:3])
        k_ab = min(1.3, (cs + 6) / (cn + 6)); k_L = (cS[j, 0] + 12) / (cN[j, 0] + 12)
        t = np.empty_like(L)
        t[:, 0] = cS[j, 0] + dev[:, 0] * k_L
        t[:, 1:3] = cS[j, 1:3] + dev[:, 1:3] * k_ab
        out += W[:, j:j + 1] * t
    out[:, 0] = np.clip(out[:, 0], 0, 100)
    res = im.copy(); res[..., :3][m] = lab2srgb(out)
    Image.fromarray(res.astype(np.uint8), 'RGBA').save(dst)


if __name__ == '__main__':
    if sys.argv[1] == 'learn': learn()
    else: apply(sys.argv[2], sys.argv[3], int(sys.argv[4]))
