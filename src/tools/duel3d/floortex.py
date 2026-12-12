# Tileable gothic flagstone texture (albedo + normal) for the 3D duel arena floor.
# usage: python3 floortex.py OUTDIR [theme]
import sys, os, numpy as np
from PIL import Image, ImageFilter

OUT = sys.argv[1]; TH = sys.argv[2] if len(sys.argv) > 2 else 'dungeon'
os.makedirs(OUT, exist_ok=True)
N = 1024; rng = np.random.default_rng(7)
PAL = {
    'dungeon': ((0.47, 0.44, 0.40), (0.36, 0.34, 0.33), (0.10, 0.09, 0.09)),
    'crimson': ((0.40, 0.33, 0.31), (0.30, 0.25, 0.25), (0.09, 0.06, 0.06)),
    'cosmic': ((0.36, 0.35, 0.44), (0.27, 0.26, 0.35), (0.06, 0.05, 0.10)),
}[TH]


def tnoise(n, oct=5, base=4):
    """tileable value noise"""
    out = np.zeros((n, n))
    amp = 1; tot = 0
    for o in range(oct):
        g = base * 2 ** o
        r = rng.random((g, g))
        im = Image.fromarray((r * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC)
        # make tileable: wrap-resize by tiling 3x then crop centre
        big = np.tile(r, (3, 3)); im = Image.fromarray((big * 255).astype(np.uint8)).resize((n * 3, n * 3), Image.BICUBIC)
        a = np.asarray(im, dtype=np.float64)[n:2 * n, n:2 * n] / 255
        out += a * amp; tot += amp; amp *= .5
    return out / tot


# stone layout: rows of varying height, stones of varying width, periodic in both axes
H = np.zeros((N, N)); ID = np.zeros((N, N), dtype=np.int32); tone = {}
y = 0; sid = 0
rows = []
while y < N:
    h = int(rng.integers(150, 260));
    if N - y < 150: h = N - y
    rows.append((y, min(N, y + h))); y += h
if rows[-1][1] - rows[-1][0] < 120 and len(rows) > 1:
    a, _ = rows.pop(); rows[-1] = (rows[-1][0], N)
for (y0, y1) in rows:
    x = int(rng.integers(0, 200)); start = x
    xs = []
    while x < start + N:
        w = int(rng.integers(160, 340)); xs.append((x, min(start + N, x + w))); x += w
    if start + N - xs[-1][0] < 100 and len(xs) > 1: a, _ = xs.pop(); xs[-1] = (xs[-1][0], start + N)
    for (x0, x1) in xs:
        sid += 1; tone[sid] = rng.normal(0, 1)
        cols = np.arange(x0, x1) % N
        ID[y0:y1][:, cols] = sid
# distance to stone edge (for bevel) – compute via edge map + blur trick
edge = np.zeros((N, N), bool)
edge[:, :] |= ID != np.roll(ID, 1, 0); edge |= ID != np.roll(ID, 1, 1)
edge |= ID != np.roll(ID, -1, 0); edge |= ID != np.roll(ID, -1, 1)
E = Image.fromarray((edge * 255).astype(np.uint8))
# tile blur to keep periodic
big = Image.fromarray(np.tile(np.asarray(E), (3, 3)))
d1 = np.asarray(big.filter(ImageFilter.GaussianBlur(6)), dtype=np.float64)[N:2 * N, N:2 * N] / 255
d2 = np.asarray(big.filter(ImageFilter.GaussianBlur(3)), dtype=np.float64)[N:2 * N, N:2 * N] / 255
n1 = tnoise(N, 6, 4); n2 = tnoise(N, 4, 16)
bevel = np.clip(1 - d1 * 3.2, 0, 1)
T = np.vectorize(tone.get)(ID)
height = bevel * (0.75 + 0.25 * n1) + 0.08 * T - d2 * 0.6
# cracks: thin random walks
crack = np.zeros((N, N))
for _ in range(26):
    x, y = rng.random() * N, rng.random() * N; a = rng.random() * 6.28
    for s in range(int(rng.integers(40, 160))):
        a += rng.normal(0, .18); x = (x + np.cos(a) * 2) % N; y = (y + np.sin(a) * 2) % N
        crack[int(y), int(x)] = 1
cb = np.asarray(Image.fromarray(np.tile((crack * 255).astype(np.uint8), (3, 3))).filter(ImageFilter.GaussianBlur(1.1)), dtype=np.float64)[N:2 * N, N:2 * N] / 255
height -= cb * 0.9
c0, c1, cm = map(np.array, PAL)
n3 = tnoise(N, 3, 64)
mix = np.clip(.5 + .42 * T + (n1 - .5) * 1.1, 0, 1)[..., None]
alb = c1 + (c0 - c1) * mix
alb *= (0.72 + 0.42 * n2[..., None]) * (0.88 + 0.24 * n3[..., None])
hue = np.stack([np.vectorize(lambda t: 1 + .05 * np.sin(t * 3))(T), np.ones_like(T), np.vectorize(lambda t: 1 - .05 * np.sin(t * 3))(T)], -1); alb *= hue
alb = alb * (1 - np.clip(d2 * 2.4, 0, 1)[..., None] * .85) + cm * np.clip(d2 * 2.4, 0, 1)[..., None] * .85
alb *= (1 - cb[..., None] * .7)
# grime in corners/low parts
alb *= (0.62 + 0.38 * np.clip(height + .2, 0, 1))[..., None]
alb *= (1 - (1 - bevel)[..., None] * .25)
Image.fromarray((np.clip(alb * 1.05, 0, 1) * 255).astype(np.uint8)).save(f'{OUT}/floor_{TH}.jpg', quality=88)
# normal from height (periodic gradient)
gx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * 2.2
gy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * 2.2
nz = np.ones_like(gx); L = np.sqrt(gx ** 2 + gy ** 2 + 1)
nm = np.stack([-gx / L, gy / L, nz / L], -1) * .5 + .5
Image.fromarray((nm * 255).astype(np.uint8)).save(f'{OUT}/floorn_{TH}.jpg', quality=90)
print('ok')
