# Bloom + downscale the Blender VFX frames and pack them into one atlas (vfx/fx.webp) + layer_vfxdata.js (frame layout).
# usage: python3 post.py RENDERDIR REPO_ROOT
import cv2, numpy as np, sys, os, json, glob
sys.path.insert(0, os.path.dirname(__file__))
RD, ROOT = sys.argv[1], sys.argv[2]
# same table as parts.py (frames, out w, h); read without importing bpy
P = {'slash': (16, 128, 128), 'claw': (12, 128, 128), 'beam': (16, 256, 64), 'orb': (16, 128, 128), 'burst': (16, 128, 128), 'shock': (16, 128, 128),
     'spike': (16, 128, 128), 'tornado': (16, 128, 128), 'bolt': (16, 128, 128), 'circle': (1, 256, 256), 'vortex': (16, 128, 128), 'flame': (16, 128, 128),
     'splash': (16, 128, 128), 'smoke': (16, 128, 128), 'shield': (16, 128, 128), 'pillar': (16, 128, 128), 'spark': (12, 128, 128), 'star': (8, 64, 64),
     'leaf': (8, 64, 64), 'comet': (8, 128, 128), 'crack': (12, 128, 128), 'bubble': (1, 64, 64)}
AW = 2048


def bloom(f):
    v = cv2.imread(f, cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    h, w = v.shape
    q = cv2.resize(v, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    b1 = cv2.resize(cv2.GaussianBlur(q, (0, 0), 1.6), (w, h)); b2 = cv2.resize(cv2.GaussianBlur(q, (0, 0), 5), (w, h))
    o = v + .55 * b1 + .45 * b2
    o = 1 - np.exp(-1.6 * o)  # soft roll-off
    return o / (1 - np.exp(-1.6 * 1.6))


rows = []; meta = {}; y = 0; x = 0; rowh = 0; tiles = []
for name, (n, w, h) in P.items():
    cols = min(n, AW // w)
    if x + cols * w > AW: y += rowh; x = 0; rowh = 0
    meta[name] = {'x': x, 'y': y, 'w': w, 'h': h, 'n': n, 'c': cols}
    for i in range(n):
        im = bloom(os.path.join(RD, f'{name}_{i:02d}.png'))
        im = np.clip(cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA), 0, 1)
        if name in ('circle', 'shock', 'vortex', 'crack', 'bubble', 'orb', 'shield'):  # kill frame-edge leaks on round parts
            yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx - w / 2 + .5) / (w / 2), (yy - h / 2 + .5) / (h / 2)); im *= np.clip((1.02 - r) / .06, 0, 1)
        else:
            e = np.ones((h, w), np.float32); m = max(2, w // 32)
            for k in range(m): a = (k + .5) / m; e[k, :] *= a; e[-1 - k, :] *= a; e[:, k] *= a; e[:, -1 - k] *= a
            im *= e
        tiles.append((x + (i % cols) * w, y + (i // cols) * h, im))
    rows_n = (n + cols - 1) // cols
    if rows_n > 1: y += rows_n * h; x = 0; rowh = 0
    else: x += cols * w; rowh = max(rowh, h)
H = y + rowh
H = (H + 3) // 4 * 4
at = np.zeros((H, AW), np.float32)
for tx, ty, im in tiles: at[ty:ty + im.shape[0], tx:tx + im.shape[1]] = im
g = (at * 255 + .5).astype(np.uint8)
os.makedirs(os.path.join(ROOT, 'vfx'), exist_ok=True)
cv2.imwrite(os.path.join(ROOT, 'vfx', 'fx.webp'), cv2.cvtColor(g, cv2.COLOR_GRAY2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90])
cv2.imwrite('/tmp/vfx_atlas.png', g)
with open(os.path.join(ROOT, 'src', 'layers', 'layer_vfxdata.js'), 'w') as f:
    f.write('// 由 src/tools/vfx/post.py 產生：Blender 特效零件貼圖集 vfx/fx.webp 的格子位置（灰階＝亮度，遊戲端依屬性上色）\n')
    f.write('const VXA=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('atlas', AW, H, os.path.getsize(os.path.join(ROOT, 'vfx', 'fx.webp')))
