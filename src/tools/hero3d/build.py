# 主角 3D 模型：從設定圖（正面／側面／背面去背圖）在 Blender 重建可動 3D 角色
#   1. 輪廓重建（visual hull）：每一列把「正面輪廓區段 × 側面輪廓區段」填成超橢圓截面 → 平滑 → marching cubes
#   2. Blender：減面、平滑著色、建立骨架（髖／脊椎／胸／頸／頭／大腿／小腿／上臂／前臂）、依區域自動算權重
#   3. 動作（Blender action）：idle walk run climb glide ride throw jump
#   4. 匯出 GLB（只有幾何＋骨架＋動作；貼圖在遊戲裡用三張設定圖投影，見 layer_hero3d.js）＋投影參數 hero3d/meta.json
# 用法：python3 src/tools/hero3d/build.py ROOT   （ROOT=repo 根目錄，讀 hero/*.webp，寫 hero3d/）
import sys, os, json, math
import numpy as np, cv2
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
import bpy, bmesh
from mathutils import Quaternion, Vector, Matrix

ROOT = sys.argv[1]; HD = f"{ROOT}/hero"; OUT = f"{ROOT}/hero3d"; os.makedirs(OUT, exist_ok=True)
HAS = {0: 1, 2: 1, 3: 1, 4: 1, 5: 1, 7: 1}          # 有泳裝的角色（HERO[i][3]）
HAS_WB = {0: 1, 2: 1, 3: 1, 5: 1}
NY = 190; DS = .72                                   # 高度方向體素數；側面圖是 3/4 視角 → 深度壓縮
ONLY = os.environ.get("ONLY")

def load(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    return a

def mask(a, h, sx=1.0):
    H, W = a.shape[:2]; w = max(2, int(round(W * h / H * sx)))
    m0 = (a[..., 3] > 110).astype(np.uint8) * 255; k = max(3, H // 60) | 1
    m0 = cv2.morphologyEx(m0, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    n, lb, st, _ = cv2.connectedComponentsWithStats(m0); big = st[1:, 4].max() if n > 1 else 0
    m0 = np.isin(lb, [j for j in range(1, n) if st[j, 4] > big * .02]).astype(np.uint8) * 255
    m = cv2.resize(m0, (w, h), interpolation=cv2.INTER_AREA) > 127
    return m[::-1]                                   # row 0 = 腳底

def runs(row):
    r = []; i = 0; n = len(row)
    while i < n:
        if row[i]:
            j = i
            while j < n and row[j]: j += 1
            if j - i >= 3: r.append((i, j - 1))
            i = j
        else: i += 1
    return r

def hull(F, S, cf, cs):
    Ny, Wx = F.shape; Wz = S.shape[1]; P = 6
    V = np.zeros((Wx + 2 * P, Ny + 2 * P, Wz + 2 * P), np.float32)
    xs = np.arange(Wx + 2 * P)[:, None] - P; zs = np.arange(Wz + 2 * P)[None, :] - P
    for y in range(Ny):
        for (a, b) in runs(F[y]):
            xc = (a + b) / 2; rx = (b - a) / 2 + .5
            for (c, d) in runs(S[y]):
                zc = (c + d) / 2; rz = (d - c) / 2 + .5
                e = np.abs((xs - xc) / rx) ** 2.4 + np.abs((zs - zc) / rz) ** 2.4
                V[:, y + P, :] = np.maximum(V[:, y + P, :], (e <= 1).astype(np.float32))
    V = gaussian_filter(V, 1.75)
    v, f, n, _ = marching_cubes(V, .5)
    v -= P
    # 模型座標（三.js：y 上、+z 朝前、單位＝身高）
    x = (v[:, 0] - cf) / Ny; y = v[:, 1] / Ny; z = (cs - v[:, 2]) / Ny
    return np.stack([x, y, z], 1), f

def bone_plan(F, cf):
    Ny = F.shape[0]
    def ry(t): return F[min(Ny - 1, int(t * Ny))]
    r = runs(ry(.18)); r = sorted(r, key=lambda q: q[1] - q[0], reverse=True)[:2]
    if len(r) == 2:
        lx = sorted([((a + b) / 2 - cf) / Ny for a, b in r])
    else:
        a, b = r[0]; w = (b - a) / Ny; lx = [-w / 4, w / 4]
    mid = (lx[0] + lx[1]) / 2; cr = .3
    for t in np.arange(.08, .6, .005):
        row = ry(t); c = int(round(mid * Ny + cf))
        if 0 <= c < len(row) and not row[max(0, c - 1):c + 2].any(): cr = t
        elif t > .2: break
    hip = float(np.clip(cr + .03, .44, .53))
    # 手臂：腰部高度不含中心的區段
    arm = []
    for t in (.56, .6, .64):
        row = ry(t); c = int(round(cf))
        for a, b in runs(row):
            if not (a <= c <= b): arm.append(((a + b) / 2 - cf) / Ny)
    ax = [min([v for v in arm if v < 0], default=-.085), max([v for v in arm if v > 0], default=.085)]
    # 軀幹半寬（肩下）
    row = ry(.72); c = int(round(cf)); tw = .07
    for a, b in runs(row):
        if a <= c <= b: tw = max(.05, min(.11, (b - a) / 2 / Ny))
    return dict(lx=lx, mid=mid, hip=hip, knee=hip * .52, ax=ax, tw=tw)

def runs_x(F, cf, y, x):
    """體素座標：此點在正面圖那一列屬於哪一段；回傳 (是否在含中心的段, 段)"""
    Ny = F.shape[0]; row = F[int(np.clip(y * Ny, 0, Ny - 1))]; col = x * Ny + cf; c = int(round(cf))
    for a, b in runs(row):
        if a - 2 <= col <= b + 2: return (a <= c <= b)
    return True

def smooth(e0, e1, t):
    u = np.clip((t - e0) / (e1 - e0), 0, 1); return u * u * (3 - 2 * u)

def weights(P, B, F, cf):
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; n = len(P); W = {}
    hip, knee, mid = B["hip"], B["knee"], B["mid"]
    legW = smooth(hip + .035, hip - .07, y)
    side = np.where(x > mid, "L", "R")
    lxL, lxR = B["lx"][1], B["lx"][0]
    far = np.where(side == "L", np.abs(x - lxL), np.abs(x - lxR))
    legW = legW * np.where((far > .055) & (y > knee + .03), .55, 1.)          # 裙襬：跟腿但比較少
    shin = smooth(knee + .045, knee - .045, y)
    inC = np.array([runs_x(F, cf, y[i], x[i]) for i in range(n)])
    arm = (~inC) & (y > .36) & (y < .8)
    armW = arm.astype(float) * smooth(.8, .74, y)
    fore = smooth(.645, .6, y)
    for s in ("L", "R"):
        k = (side == s)
        W[f"thigh.{s}"] = legW * (1 - shin) * k
        W[f"shin.{s}"] = legW * shin * k
        ka = ((x > 0) if s == "L" else (x <= 0))
        W[f"upperarm.{s}"] = armW * (1 - fore) * ka
        W[f"forearm.{s}"] = armW * fore * ka
    rest = 1 - legW - armW; rest = np.clip(rest, 0, 1)
    # 軀幹鏈：依高度在骨頭中心之間線性分配
    cs = [("hips", hip + .02), ("spine", .64), ("chest", .76), ("neck", .845), ("head", .92)]
    tw = np.zeros((n, len(cs)))
    for i in range(n):
        yy = y[i]
        if yy <= cs[0][1]: tw[i, 0] = 1
        elif yy >= cs[-1][1]: tw[i, -1] = 1
        else:
            for j in range(len(cs) - 1):
                if cs[j][1] <= yy <= cs[j + 1][1]:
                    u = (yy - cs[j][1]) / (cs[j + 1][1] - cs[j][1]); tw[i, j] = 1 - u; tw[i, j + 1] = u; break
    for j, (nm, _) in enumerate(cs): W[nm] = rest * tw[:, j]
    S = sum(W.values()) + 1e-6
    return {k: v / S for k, v in W.items()}

# ---------- 動作：以「世界軸角度」描述（pitch 繞 X、負值＝往前；roll 繞 Y；yaw 繞 Z），轉成骨頭區域旋轉 ----------
def qw(p=0, r=0, yw=0):
    return (Quaternion((0, 0, 1), math.radians(yw)) @ Quaternion((0, 1, 0), math.radians(r)) @ Quaternion((1, 0, 0), math.radians(p)))

def anim_defs():
    D = {}
    def cyc(name, n, f, loop=True): D[name] = (n, f, loop)
    def walk(t, A=1.0, run=False):
        s = math.sin(2 * math.pi * t); c = math.cos(2 * math.pi * t)
        th = (31 if run else 21) * A; kn = (62 if run else 36) * A; ar = (20 if run else 13) * A
        P = {"thigh.L": qw(-th * s), "thigh.R": qw(th * s),
             "shin.L": qw(kn * max(0, -math.sin(2 * math.pi * t - .9))), "shin.R": qw(kn * max(0, math.sin(2 * math.pi * t - .9))),
             "upperarm.L": qw(ar * s, -8), "upperarm.R": qw(-ar * s, 8),
             "forearm.L": qw(-(28 if run else 10) - 8 * max(0, s)), "forearm.R": qw(-(28 if run else 10) - 8 * max(0, -s)),
             "spine": qw(-(12 if run else 4), 0, 6 * s), "chest": qw(0, 0, -9 * s), "head": qw(3 if run else 0, 0, 4 * s),
             "hips": qw(0, 3 * c, -5 * s), "_z": (.035 if run else .02) * abs(c) - (.03 if run else .01)}
        return P
    cyc("walk", 28, lambda t: walk(t))
    cyc("run", 18, lambda t: walk(t, 1, True))
    def idle(t):
        s = math.sin(2 * math.pi * t)
        return {"chest": qw(-1.5 * s), "head": qw(1.5 * s, 0, 3 * math.sin(2 * math.pi * t * 2)), "upperarm.L": qw(-2, -6 - 2 * s), "upperarm.R": qw(-2, 6 + 2 * s),
                "forearm.L": qw(-8), "forearm.R": qw(-8), "hips": qw(0, 1.5 * s), "thigh.L": qw(0, -1.5 * s), "thigh.R": qw(0, -1.5 * s), "_z": .004 * s}
    cyc("idle", 80, idle)
    def climb(t):
        s = math.sin(2 * math.pi * t)
        return {"upperarm.L": qw(-150 - 25 * s, -10), "upperarm.R": qw(-150 + 25 * s, 10), "forearm.L": qw(-30 + 25 * s), "forearm.R": qw(-30 - 25 * s),
                "thigh.L": qw(-35 + 35 * s), "thigh.R": qw(-35 - 35 * s), "shin.L": qw(70 - 30 * s), "shin.R": qw(70 + 30 * s),
                "spine": qw(-8), "head": qw(-20), "_z": .03 * abs(s)}
    cyc("climb", 36, climb)
    def glide(t):
        s = math.sin(2 * math.pi * t)
        return {"hips": qw(-58), "upperarm.L": qw(-10, -80 - 4 * s), "upperarm.R": qw(-10, 80 + 4 * s), "forearm.L": qw(-6), "forearm.R": qw(-6),
                "thigh.L": qw(12 + 8 * s, -6), "thigh.R": qw(14 - 8 * s, 6), "shin.L": qw(20 + 8 * s), "shin.R": qw(22 - 8 * s), "head": qw(40), "spine": qw(8)}
    cyc("glide", 48, glide)
    def ride(t):
        s = math.sin(2 * math.pi * t)
        return {"thigh.L": qw(-78, -24), "thigh.R": qw(-78, 24), "shin.L": qw(85), "shin.R": qw(85),
                "upperarm.L": qw(-38, -6), "upperarm.R": qw(-38, 6), "forearm.L": qw(-50), "forearm.R": qw(-50),
                "spine": qw(-8 - 3 * s), "head": qw(6), "_z": .006 * s}
    cyc("ride", 30, ride)
    def throw(t):
        a = min(1, t / .55); b = max(0, (t - .55) / .45)
        rp = -150 * a + 210 * b if t < 1 else 60
        return {"upperarm.R": qw(-140 * a + 200 * min(1, b * 1.6), 25 * a), "forearm.R": qw(-60 * a + 50 * b),
                "upperarm.L": qw(-40 * a + 50 * b, -20), "spine": qw(10 * a - 22 * b, 0, -25 * a + 40 * b), "chest": qw(0, 0, -15 * a + 25 * b),
                "thigh.L": qw(-25 * a + 10 * b), "thigh.R": qw(15 * a), "shin.R": qw(20 * a)}
    cyc("throw", 22, throw, False)
    def jump(t):
        a = math.sin(math.pi * t)
        return {"thigh.L": qw(-55 * a), "thigh.R": qw(-30 * a), "shin.L": qw(90 * a), "shin.R": qw(60 * a), "upperarm.L": qw(-60 * a, -30 * a), "upperarm.R": qw(-30 * a, 40 * a)}
    cyc("jump", 20, jump, False)
    return D

def build(i, o):
    pre = "" if o == 0 else "w"
    fF = f"{HD}/h{i}_{pre}f.webp"
    if not os.path.exists(fF): return None
    fS = f"{HD}/h{i}_{pre}s.webp"; fB = f"{HD}/h{i}_{pre}b.webp" if (o == 0 or i in HAS_WB) else None
    A = load(fF); S_ = load(fS); Bk = load(fB) if fB else None
    F = mask(A, NY); S = mask(S_, NY, DS)
    cf = float(np.where(F)[1].mean()); cs = float(np.where(S)[1].mean())
    P, faces = hull(F, S, cf, cs)
    B = bone_plan(F, cf)
    # 投影參數（單位＝身高；u 是影像寬度比例）
    def cent(a): m = a[..., 3] > 110; return float(np.where(m)[1].mean()) / a.shape[0], a.shape[1] / a.shape[0]
    meta = {"f": cent(A), "s": cent(S_), "ds": DS}
    if Bk is not None: meta["b"] = cent(Bk)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    me = bpy.data.meshes.new("hero"); bv = [(p[0], -p[2], p[1]) for p in P]
    me.from_pydata(bv, [], [tuple(int(k) for k in f) for f in faces]); me.update()
    ob = bpy.data.objects.new("hero", me); bpy.context.scene.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    m = ob.modifiers.new("dec", "DECIMATE"); m.ratio = min(1, 9000 / len(faces))
    bpy.ops.object.modifier_apply(modifier="dec")
    m = ob.modifiers.new("sm", "SMOOTH"); m.factor = .5; m.iterations = 3
    bpy.ops.object.modifier_apply(modifier="sm")
    bpy.ops.object.shade_smooth()
    mat = bpy.data.materials.new("hero"); me.materials.append(mat)
    # 骨架
    ad = bpy.data.armatures.new("rig"); ar = bpy.data.objects.new("rig", ad); bpy.context.scene.collection.objects.link(ar)
    bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode="EDIT")
    hip, knee = B["hip"], B["knee"]; lx = B["lx"]; ax = B["ax"]; tw = B["tw"]
    def bone(n, h, t, par=None):
        b = ad.edit_bones.new(n); b.head = Vector(h); b.tail = Vector(t); b.roll = 0
        if par: b.parent = ad.edit_bones[par]; b.use_connect = False
        return b
    bone("hips", (0, 0, hip), (0, 0, hip + .08))
    bone("spine", (0, 0, hip + .08), (0, 0, .7), "hips")
    bone("chest", (0, 0, .7), (0, 0, .8), "spine")
    bone("neck", (0, 0, .8), (0, 0, .85), "chest")
    bone("head", (0, 0, .85), (0, 0, .98), "neck")
    for s, lxx, axx in (("L", lx[1], ax[1]), ("R", lx[0], ax[0])):
        sg = 1 if s == "L" else -1
        bone(f"thigh.{s}", (lxx, 0, hip), (lxx, 0, knee), "hips")
        bone(f"shin.{s}", (lxx, 0, knee), (lxx, -.02, .04), f"thigh.{s}")
        bone(f"upperarm.{s}", (sg * tw * .95, 0, .79), (axx, 0, .635), "chest")
        bone(f"forearm.{s}", (axx, 0, .635), (axx * 1.05, -.01, .47), f"upperarm.{s}")
    bpy.ops.object.mode_set(mode="OBJECT")
    # 權重
    vv = np.array([(v.co.x, v.co.z, -v.co.y) for v in me.vertices])
    W = weights(vv, B, F, cf)
    for k, w in W.items():
        g = ob.vertex_groups.new(name=k)
        for vi in np.where(w > .01)[0]: g.add([int(vi)], float(w[vi]), "REPLACE")
    ob.parent = ar; md = ob.modifiers.new("arm", "ARMATURE"); md.object = ar
    # 動作
    ar.animation_data_create(); rest = {b.name: b.matrix_local.to_quaternion() for b in ad.bones}
    D = anim_defs()
    for name, (n, f, loop) in D.items():
        act = bpy.data.actions.new(name); act.use_fake_user = True; ar.animation_data.action = act
        for fr in range(n + 1):
            t = fr / n; Pz = f(t)
            for pb in ar.pose.bones:
                q = Pz.get(pb.name, Quaternion())
                R = rest[pb.name]; ql = R.inverted() @ q @ R
                pb.rotation_mode = "QUATERNION"; pb.rotation_quaternion = ql
                pb.keyframe_insert("rotation_quaternion", frame=fr + 1)
                if pb.name == "hips":
                    pb.location = Vector((0, Pz.get("_z", 0), 0)); pb.keyframe_insert("location", frame=fr + 1)
        if hasattr(act, "slots") and len(act.slots): pass
        tr = ar.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); tr.mute = True
    ar.animation_data.action = None
    fn = f"{OUT}/h{i}_{o}.glb"
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=fn, export_format="GLB", use_selection=True, export_animations=True, export_animation_mode="NLA_TRACKS",
                              export_skins=True, export_morph=False, export_materials="PLACEHOLDER", export_apply=False, export_yup=True, export_texcoords=False, export_normals=True)
    meta["bones"] = B; meta["tris"] = len(me.polygons)
    return meta

META = {}
mp = f"{OUT}/meta.json"
if os.path.exists(mp): META = json.load(open(mp))
for i in range(8):
    for o in (0, 1):
        k = f"{i}_{o}"
        if ONLY and k not in ONLY.split(","): continue
        r = build(i, o)
        if r: META[k] = {kk: r[kk] for kk in ("f", "s", "b", "ds") if kk in r}; print(k, r["tris"], {kk: (round(v, 3) if isinstance(v, float) else v) for kk, v in r["bones"].items()})
json.dump(META, open(mp, "w"))
