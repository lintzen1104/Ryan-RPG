# 把使用者下載的特效素材（Painted Spells 試用版、Craftpix 斬擊、VFX Free Pack、SovDigital、Ashen Wilds）
# 裁切、縮小、加泛光／銳化，合併成一張 RGBA 貼圖集 vfx/fx2.webp ＋ src/layers/layer_vfxdata2.js（VXB 格子表）。
# 原始大圖不進 repo（授權：可改圖、可隨遊戲發佈，不可單獨轉發素材）。
# usage: python3 pack.py UPLOADS_DIR REPO_ROOT
import cv2, numpy as np, json, os, sys, re
UP, ROOT = sys.argv[1], sys.argv[2]
PS = UP + '/PaintedSpells_FreeSample/Painted Spells Free Sample/'
VF = UP + '/VFX Free Pack/'
CR = UP + '/VFX Free Pack/_claude_out/'
SV = UP + '/free-spell-effects-spelleffectsfree-v1-0-1/effects/'
AW = UP + '/ashen-wilds-spellcraft-starter-1.0.0-art/effects/'
cm = json.load(open(CR + 'craft_meta.json'))
P = []  # name, file, cols, cw, ch, idx, maxdim, extra


def add(name, f, cols, cw, ch, idx, md, **k): P.append(dict(name=name, f=f, cols=cols, cw=cw, ch=ch, idx=list(idx), md=md, **k))


# Painted Spells（高品質手繪）
add('pt_frost_hit', PS + '01_FrostBurst/Hit/FrostBurst_Hit_sheet.png', 4, 320, 320, range(16), 176)
add('pt_ember_hit', PS + '02_EmberCrescent/Hit/EmberCrescent_Hit_sheet.png', 4, 320, 320, range(16), 176)
add('pt_gild_hit', PS + '04_GildedDeflection/Hit/GildedDeflection_Hit_sheet.png', 4, 320, 320, range(16), 176)
add('pt_ember_fly', PS + '02_EmberCrescent/Spritesheet/EmberCrescent_sheet.png', 6, 682, 388, range(0, 26), 224, canvas=(1264, 720), tf=(809, 584))
add('pt_frost_fly', PS + '01_FrostBurst/Spritesheet/FrostBurst_sheet.png', 6, 682, 409, range(0, 26), 224, canvas=(1280, 768), tf=(777, 600))
add('pt_verdant', PS + '03_VerdantMend/Spritesheet/VerdantMend_sheet.png', 10, 409, 417, range(0, 84, 2), 192)
add('pt_gild', PS + '04_GildedDeflection/Spritesheet/GildedDeflection_sheet.png', 7, 585, 351, range(0, 63, 2), 224, canvas=(1120, 672), tf=(793, 488))
# Craftpix 斬擊（已在電腦端裁成聯集範圍）
for k, m in cm.items():
    add('cr_' + k.split('_')[0].lower() + ('_' + k.split('_')[1].lower() if k.startswith('Double') else ''), CR + 'craft_%s.png' % k, m['cols'], m['w'], m['h'], range(m['n']), 176)
# VFX Free Pack（卡通爆炸、衝擊、漩渦…；每隔一格取一格）
for nm, key, W, H, n, st, md in [('explosion', 'Explosion', 517, 517, 30, 2, 160), ('explosion2', 'Explosion2', 355, 355, 30, 2, 160), ('bighit', 'BigHit', 557, 553, 30, 2, 160),
                                  ('smallhit', 'SmallHit', 532, 528, 30, 2, 128), ('impact', 'Impact', 291, 301, 30, 2, 128), ('vortex', 'TheVortex', 427, 431, 30, 2, 160),
                                  ('wheel', 'Wheel', 273, 273, 30, 2, 128), ('elden', 'EldenRing', 421, 425, 30, 2, 160), ('eshield', 'ElectricShield', 265, 265, 30, 2, 128),
                                  ('hyper', 'Hyperspeed', 517, 515, 30, 3, 192), ('magma', 'Magma', 381, 186, 30, 2, 160), ('charged', 'Charged', 321, 371, 40, 2, 160),
                                  ('anima', 'Anima', 437, 437, 30, 3, 160), ('puff', 'PuffAndStars', 120, 109, 40, 2, 96)]:
    f = '%sEffect_%s/30fps/Spritesheets/Effect_%s_1_%dx%d.png' % (VF, key, key, W, H)
    cols = (cv2.imread(f, cv2.IMREAD_UNCHANGED).shape[1]) // W
    add('vf_' + nm, f, cols, W, H, range(0, n, st), md)
# SovDigital / Ashen Wilds（橫條／小圖）
add('sv_energy', SV + 'energy_burst/effect.png', 6, 600, 600, range(6), 128)
add('sv_shadow', SV + 'shadow_orb/effect.png', 6, 256, 256, range(6), 96)
add('sv_frostcast', SV + 'frost/cast.png', 6, 304, 304, range(6), 96)
add('sv_frostimp', SV + 'frost/impact.png', 8, 304, 304, range(8), 128)
for nm, d in [('aw_fireball', 'ember-fireball'), ('aw_holy', 'holy-bolt'), ('aw_magic', 'magic-impact'), ('aw_sword', 'amplified-sword')]:
    add(nm, AW + d + '/atlas.png', 4, 256, 256, range(8), 128)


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
cv2.imwrite(ROOT + '/vfx/fx2.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 80])
cv2.imwrite('/tmp/fx2_preview.png', np.dstack([out[..., :3] * (out[..., 3:] / 255.0).astype(np.float32) if False else (out[..., :3].astype(np.float32) * out[..., 3:] / 255).astype(np.uint8)]))
with open(ROOT + '/src/layers/layer_vfxdata2.js', 'w') as f:
    f.write('// 由 src/tools/vfx2/pack.py 產生：vfx/fx2.webp（RGBA 彩色特效）格子表。span 類（ox,oy,cw,ch,tf）以原畫布座標描述「施法者在左、目標腳點在 tf」\n')
    f.write('const VXB=' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('atlas', AWID, AH, os.path.getsize(ROOT + '/vfx/fx2.webp'), 'parts', len(meta))
