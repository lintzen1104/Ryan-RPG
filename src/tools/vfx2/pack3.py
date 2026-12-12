# v186 第二批（pack3.py）：把使用者下載的特效素材（Painted Spells 試用版、Craftpix 斬擊、VFX Free Pack、SovDigital、Ashen Wilds）
# 裁切、縮小、加泛光／銳化，合併成一張 RGBA 貼圖集 vfx/fx3.webp ＋ src/layers/layer_vfxdata3.js（VXB 格子表）。
# 原始大圖不進 repo（授權：可改圖、可隨遊戲發佈，不可單獨轉發素材）。
# usage: python3 pack.py UPLOADS_DIR REPO_ROOT
import cv2, numpy as np, json, os, sys, re
UP, ROOT = sys.argv[1], sys.argv[2]
PS = UP + '/PaintedSpells_FreeSample/Painted Spells Free Sample/'
VF = UP + '/VFX Free Pack/'
CR = UP + '/VFX Free Pack/_claude_out/'
SV = UP + '/free-spell-effects-spelleffectsfree-v1-0-1/effects/'
AW = UP + '/ashen-wilds-spellcraft-starter-1.0.0-art/effects/'
P = []


def add(name, f, cols, cw, ch, idx, md, **k): P.append(dict(name=name, f=f, cols=cols, cw=cw, ch=ch, idx=list(idx), md=md, **k))


# v186 第二批：VFX Free Pack 其餘 7 種＋Ashen Wilds 其餘 14 種
for nm, key, W, H, n, st, md in [('worm', 'Worm', 413, 369, 30, 2, 176), ('tentacles', 'Tentacles', 453, 337, 30, 2, 176), ('chords', 'PowerChords', 517, 353, 30, 2, 176),
                                  ('kabooms', 'Kabooms', 401, 325, 30, 2, 176), ('pxfire', 'FastPixelFire', 173, 193, 30, 2, 128), ('dfire', 'DitheredFire', 517, 246, 30, 2, 176),
                                  ('const', 'Constellation', 299, 313, 30, 2, 160)]:
    f = '%sEffect_%s/30fps/Spritesheets/Effect_%s_1_%dx%d.png' % (VF, key, key, W, H)
    cols = (cv2.imread(f, cv2.IMREAD_UNCHANGED).shape[1]) // W
    add('vf_' + nm, f, cols, W, H, range(0, n, st), md)
for nm, d in [('aw_arcane', 'arcane-missile'), ('aw_arrowimp', 'arrow-impact'), ('aw_burn', 'burning-aura'), ('aw_dust', 'dust-kick'), ('aw_trail', 'enchanted-arrow-trail'),
              ('aw_frost', 'frost-lance'), ('aw_grave', 'grave-summoning'), ('aw_beacon', 'loot-beacon'), ('aw_poison', 'poison-orb'), ('aw_resto', 'restoration-circle'),
              ('aw_shield', 'shield-block'), ('aw_steel', 'steel-sword-arc'), ('aw_stun', 'stun-stars'), ('aw_tele', 'teleport-arrival')]:
    add(nm, AW + d + '/atlas.png', 4, 256, 256, range(8), 144)


def polish(fr, glow=.5):
    """fr: float32 premultiplied RGBA frames (list). 泛光＋銳化＋略提飽和，讓小圖放大後也有質感"""
    out = []
    for f in fr:
        rgb, a = f[..., :3], f[..., 3:]
        s = max(2.0, f.shape[1] / 70)
        bl = cv2.GaussianBlur(rgb, (0, 0), s); bl2 = cv2.GaussianBlur(rgb, (0, 0), s * 2.6)
        sh = cv2.GaussianBlur(rgb, (0, 0), 1.0)
        rgb2 = np.clip(rgb + (rgb - sh) * .5 + bl * glow * .6 + bl2 * glow * .5, 0, 1)
        g = rgb2.mean(axis=2, keepdims=True); rgb2 = np.clip(g + (rgb2 - g) * 1.12, 0, 1)
        a2 = np.clip(np.maximum(a, rgb2.max(axis=2, keepdims=True) * .9), 0, 1)
        rgb2 = np.minimum(rgb2, a2)  # premultiplied 保持 rgb<=a
        out.append(np.concatenate([rgb2, a2], axis=2))
    return out


tiles = []
for p in P:
    im = cv2.imread(p['f'], cv2.IMREAD_UNCHANGED)
    if im is None: print('MISSING', p['f']); continue
    if im.shape[2] == 3: im = np.dstack([im, np.full(im.shape[:2], 255, np.uint8)])
    cols, cw, ch = p['cols'], p['cw'], p['ch']
    fr = []
    for k in p['idx']:
        x, y = (k % cols) * cw, (k // cols) * ch
        if y + ch > im.shape[0] or x + cw > im.shape[1]: continue
        c = im[y:y + ch, x:x + cw].astype(np.float32) / 255
        c[..., :3] = c[..., :3][..., ::-1] if False else c[..., :3]  # BGR 維持 BGR
        c[..., :3] *= c[..., 3:]; fr.append(c)
    # 內容聯集範圍
    bb = None
    for c in fr:
        ys, xs = np.where(c[..., 3] > .03)
        if len(xs): b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    pad = 3; bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(cw, bb[2] + pad), min(ch, bb[3] + pad))
    w0, h0 = bb[2] - bb[0], bb[3] - bb[1]; sc = min(1.0, p["md"] * .8 / max(w0, h0)); w, h = max(8, int(round(w0 * sc / 2)) * 2), max(8, int(round(h0 * sc / 2)) * 2)
    fr = [cv2.resize(c[bb[1]:bb[3], bb[0]:bb[2]], (w, h), interpolation=cv2.INTER_AREA) for c in fr]
    fr = polish(fr)
    p['w'], p['h'], p['n'], p['fr'] = w, h, len(fr), fr
    p['sc'] = w / w0; p['bb'] = bb
    print(p['name'], len(fr), w, h)

# shelf 排版（寬 2048）
AWID = 4096; x = y = rh = 0; meta = {}
for p in sorted([q for q in P if 'fr' in q], key=lambda q: -q['h']):
    cols = max(1, min(p["n"], AWID // p["w"], 16))
    rows = (p['n'] + cols - 1) // cols
    if x + cols * p['w'] > AWID: x = 0; y += rh; rh = 0
    p['ax'], p['ay'], p['ac'] = x, y, cols
    x += cols * p['w']; rh = max(rh, rows * p['h'])
    if rows > 1: x = 0; y += rh; rh = 0
AH = (y + rh + 3) // 4 * 4
atlas = np.zeros((AH, AWID, 4), np.float32)
for p in P:
    if 'fr' not in p: continue
    for i, f in enumerate(p['fr']):
        ax, ay = p['ax'] + (i % p['ac']) * p['w'], p['ay'] + (i // p['ac']) * p['h']
        atlas[ay:ay + p['h'], ax:ax + p['w']] = f
    m = {'x': p['ax'], 'y': p['ay'], 'w': p['w'], 'h': p['h'], 'n': p['n'], 'c': p['ac']}
    if 'canvas' in p:  # span 類：記錄在原畫布上的位置，遊戲端依「施法者→目標」距離縮放
        s = p['sc']; m['ox'] = round(p['bb'][0] * s, 1); m['oy'] = round(p['bb'][1] * s, 1); m['cw'] = round(p['canvas'][0] * s * (p['cw'] / p['canvas'][0]) * 0 + p['cw'] * s, 1)
        # tf 與畫布座標同單位（原畫布 → 單格座標 cw×ch 的比例 = cell/canvas 的 1:1，因為格子是畫布的子畫面）
        m['tf'] = [round(p['tf'][0] * s, 1), round(p['tf'][1] * s, 1)]; m['cw'] = round(p['cw'] * s, 1); m['ch'] = round(p['ch'] * s, 1)
    # 平均色相（飽和度×亮度加權），遊戲端依此把素材色相轉到屬性色
    fr0 = np.concatenate([f.reshape(-1, 4) for f in p['fr']]); a_ = fr0[:, 3]; r_ = fr0[:, :3] / np.maximum(a_[:, None], 1e-3)
    mx, mn = r_.max(1), r_.min(1); sat = (mx - mn) / np.maximum(mx, 1e-3); wgt = sat * a_ * (sat > .25)
    b_, g_, rr = r_[:, 0], r_[:, 1], r_[:, 2]  # BGR
    hh = np.arctan2(np.sqrt(3) * (g_ - b_), 2 * rr - g_ - b_)
    m['hu'] = round(float((np.degrees(np.arctan2((np.sin(hh) * wgt).sum(), (np.cos(hh) * wgt).sum())) + 360) % 360), 1) if wgt.sum() > 1e-3 else -1
    meta[p['name']] = m
# 回到 straight alpha 再存 BGRA webp
a = atlas[..., 3:]; rgb = np.where(a > .004, atlas[..., :3] / np.maximum(a, .004), 0)
out = np.concatenate([np.clip(rgb, 0, 1), a], axis=2); out = (out * 255 + .5).astype(np.uint8)
os.makedirs(ROOT + '/vfx', exist_ok=True)
cv2.imwrite(ROOT + '/vfx/fx3.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 80])
cv2.imwrite('/tmp/fx3_preview.png', np.dstack([out[..., :3] * (out[..., 3:] / 255.0).astype(np.float32) if False else (out[..., :3].astype(np.float32) * out[..., 3:] / 255).astype(np.uint8)]))
with open(ROOT + '/src/layers/layer_vfxdata3.js', 'w') as f:
    f.write('// 由 src/tools/vfx2/pack3.py 產生：vfx/fx3.webp（RGBA 彩色特效）格子表。span 類（ox,oy,cw,ch,tf）以原畫布座標描述「施法者在左、目標腳點在 tf」\n')
    f.write('const VXB3=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('atlas', AWID, AH, os.path.getsize(ROOT + '/vfx/fx3.webp'), 'parts', len(meta))
