# 魔王對決角色（魂系／法師）：Blender 程序化建模＋骨架＋動作 → duelc/<key>.glb
# 每個角色由多個硬表面零件（盔甲、袍子、武器）綁在骨頭上（bone parent，不需權重），動作直接 K 骨頭旋轉。
# 玩家租借職業：knight 誓約騎士、mage 星詠法師、rogue 影刃獵人；魔王：ashen 灰燼王、lich 虛空巫妖、reaper 血月死神。
# 動作：idle run atk1 atk2 atk3 cast skill ult dodge block dmg die ＋ 魔王用 wind slam sweep thrust
# 用法：python3 src/tools/duelchar/build.py ROOT [key,...]
import sys, os, math
import bpy, bmesh
from mathutils import Vector, Quaternion, Matrix, Euler

ROOT = sys.argv[1]; OUT = f"{ROOT}/duelc"; os.makedirs(OUT, exist_ok=True)
ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None

# ---------------- 材質 ----------------
MATS = {}
def mat(name, col, met=0., rough=.5, em=None, es=0.):
    k = name; met = min(met, .6)  # 遊戲場景沒有環境貼圖：金屬度太高會整片發黑
    if k in MATS: return MATS[k]
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*col, 1); b.inputs["Metallic"].default_value = met; b.inputs["Roughness"].default_value = rough
    if em:
        b.inputs["Emission Color"].default_value = (*em, 1); b.inputs["Emission Strength"].default_value = es
    MATS[k] = m; return m

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c)

# ---------------- 幾何零件 ----------------
PARTS = []
def _fin(o, m, bone, bev=0, sub=0, smooth=True):
    if bev:
        md = o.modifiers.new("b", "BEVEL"); md.width = bev; md.segments = 2; md.limit_method = "ANGLE"
    if sub:
        md = o.modifiers.new("s", "SUBSURF"); md.levels = sub; md.render_levels = sub
    o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    PARTS.append((o, bone)); return o

def box(sx, sy, sz, loc, m, bone, rot=(0, 0, 0), bev=.012, sub=0, taper=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if taper:  # 上下寬度比例（z>0 那面縮放 taper）
        for v in o.data.vertices:
            if v.co.z > 0: v.co.x *= taper[0]; v.co.y *= taper[1]
    return _fin(o, m, bone, bev, sub, smooth=bool(sub))

def cyl(r1, r2, h, loc, m, bone, rot=(0, 0, 0), n=16, sub=0, smooth=True):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=h, location=loc, rotation=rot); o = bpy.context.object
    return _fin(o, m, bone, 0, sub, smooth)

def sph(r, loc, m, bone, sc=(1, 1, 1), rot=(0, 0, 0), seg=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc, rotation=rot); o = bpy.context.object; o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return _fin(o, m, bone)

def torus(R, r, loc, m, bone, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=28, minor_segments=8); o = bpy.context.object
    return _fin(o, m, bone)

def poly(pts, th, loc, m, bone, rot=(0, 0, 0), bev=.006):
    """平面多邊形（x,z）擠出厚度 th（y 方向）"""
    me = bpy.data.meshes.new("p"); bm = bmesh.new()
    vs = [bm.verts.new((x, -th / 2, z)) for x, z in pts]; f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); ex = [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, verts=ex, vec=(0, th, 0)); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("p", me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    return _fin(o, m, bone, bev, 0, False)

def tube(path, r, m, bone, n=10):
    """沿折線的管子（彎刀、鐮刀、角）"""
    cu = bpy.data.curves.new("c", "CURVE"); cu.dimensions = "3D"; sp = cu.splines.new("POLY"); sp.points.add(len(path) - 1)
    for i, (p, rr) in enumerate(path): sp.points[i].co = (*p, 1); sp.points[i].radius = rr
    cu.bevel_depth = r; cu.bevel_resolution = 3; cu.use_fill_caps = True
    o = bpy.data.objects.new("t", cu); bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.convert(target="MESH"); o = bpy.context.object
    return _fin(o, m, bone)

def cloth(w, h, loc, m, bone, curl=.08, rag=0, rot=(0, 0, 0), segs=(6, 8)):
    """披風／袍擺：彎曲平面，可撕裂下緣"""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=segs[0], y_subdivisions=segs[1], size=1, location=(0, 0, 0)); o = bpy.context.object
    import random; random.seed(len(PARTS))
    for v in o.data.vertices:
        x, y = v.co.x, v.co.y; zz = (y + .5) * h - h; xx = x * w * (1 + (.5 - (y + .5)) * .25)
        yy = curl * (1 - (2 * x) ** 2) + (.5 - (y + .5)) * .05
        if rag and y < -.42: zz += random.uniform(0, rag)
        v.co = (xx, yy, zz)
    o.location = loc; o.rotation_euler = rot
    md = o.modifiers.new("s", "SOLIDIFY"); md.thickness = .012
    return _fin(o, m, bone)

# ---------------- 骨架 ----------------
def skeleton(P):
    """P：比例參數 h 身高、sh 肩寬、hip 髖寬"""
    h = P["h"]; ad = bpy.data.armatures.new("rig"); ar = bpy.data.objects.new("rig", ad); bpy.context.scene.collection.objects.link(ar)
    bpy.context.view_layer.objects.active = ar; bpy.ops.object.mode_set(mode="EDIT")
    E = ad.edit_bones
    def b(n, hd, tl, par=None):
        x = E.new(n); x.head = Vector(hd); x.tail = Vector(tl); x.roll = 0
        if par: x.parent = E[par]
        return x
    hy = h * .53; ch = h * .72; sh = P["sh"]; hp = P["hip"]
    b("root", (0, 0, 0), (0, 0, .1 * h))
    b("hips", (0, 0, hy), (0, 0, hy + .06 * h), "root")
    b("spine", (0, 0, hy + .06 * h), (0, 0, ch), "hips")
    b("chest", (0, 0, ch), (0, 0, h * .82), "spine")
    b("neck", (0, 0, h * .82), (0, 0, h * .86), "chest")
    b("head", (0, 0, h * .86), (0, 0, h * .98), "neck")
    for s, sg in (("L", 1), ("R", -1)):
        b(f"thigh.{s}", (sg * hp, 0, hy), (sg * hp, 0, h * .28), "hips")
        b(f"shin.{s}", (sg * hp, 0, h * .28), (sg * hp, .01, h * .05), f"thigh.{s}")
        b(f"foot.{s}", (sg * hp, .01, h * .05), (sg * hp, -.08 * h, h * .02), f"shin.{s}")
        b(f"uarm.{s}", (sg * sh, 0, h * .8), (sg * (sh + .02), 0, h * .63), "chest")
        b(f"farm.{s}", (sg * (sh + .02), 0, h * .63), (sg * (sh + .025), -.01, h * .48), f"uarm.{s}")
        b(f"hand.{s}", (sg * (sh + .025), -.01, h * .48), (sg * (sh + .025), -.02, h * .43), f"farm.{s}")
    b("cape1", (0, .1 * h * P.get("cd", 1), h * .8), (0, .12 * h, h * .55), "chest")
    b("cape2", (0, .12 * h, h * .55), (0, .14 * h, h * .25), "cape1")
    bpy.ops.object.mode_set(mode="OBJECT"); return ar

def attach(ar):
    bpy.context.view_layer.update()
    for o, bn in PARTS:
        # 先套用修改器，避免匯出時重複計算
        bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers):
            try: bpy.ops.object.modifier_apply(modifier=md.name)
            except Exception: pass
        M = o.matrix_world.copy(); o.parent = ar; o.parent_type = "BONE"; o.parent_bone = bn; bpy.context.view_layer.update(); o.matrix_world = M

# ---------------- 動作 ----------------
def qw(p=0, r=0, y=0):
    return Quaternion((0, 0, 1), math.radians(y)) @ Quaternion((0, 1, 0), math.radians(r)) @ Quaternion((1, 0, 0), math.radians(p))
# 姿勢 = {骨頭: (pitch, roll, yaw)}；pitch 負＝往前；手臂 roll：L 往外為負、R 往外為正；yaw 正＝往角色左轉
# 「_loc」= root 位移 (x, y 前負, z)
def lerp_pose(a, b, u):
    out = {}
    for k in set(a) | set(b):
        va = a.get(k, (0, 0, 0)); vb = b.get(k, (0, 0, 0)); out[k] = tuple(va[i] + (vb[i] - va[i]) * u for i in range(3))
    return out

def key_action(ar, name, keys, fps=30, loop=True):
    """keys：[(秒, pose)]"""
    act = bpy.data.actions.new(name); act.use_fake_user = True; ar.animation_data.action = act
    rest = {b.name: b.matrix_local.to_quaternion() for b in ar.data.bones}
    for tm, pose in keys:
        fr = round(tm * fps) + 1
        for pb in ar.pose.bones:
            v = pose.get(pb.name, (0, 0, 0)); R = rest[pb.name]
            pb.rotation_mode = "QUATERNION"; pb.rotation_quaternion = R.inverted() @ qw(*v) @ R
            pb.keyframe_insert("rotation_quaternion", frame=fr)
            if pb.name == "root":
                l = pose.get("_loc", (0, 0, 0)); pb.location = Vector((l[0], l[2], -l[1]))  # root 骨頭朝上：local y=世界 z、local z=世界 -y
                pb.keyframe_insert("location", frame=fr)
    tr = ar.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); tr.mute = True
    ar.animation_data.action = None

def base_pose(st):
    """每種體型的預設持武器姿勢"""
    P = {"uarm.L": (-8, -10, 0), "uarm.R": (-8, 10, 0), "farm.L": (-20, 0, 0), "farm.R": (-25, 0, 0), "thigh.L": (-4, -3, 0), "thigh.R": (6, 3, 0), "shin.L": (6, 0, 0), "shin.R": (8, 0, 0)}
    if st == "knight": P.update({"uarm.L": (-30, -14, 0), "farm.L": (-55, 0, 0), "uarm.R": (-14, 10, 0), "farm.R": (-45, 0, 0), "spine": (-4, 0, 6)})
    if st == "mage": P.update({"uarm.R": (-20, 12, 0), "farm.R": (-60, 0, 0), "uarm.L": (-10, -14, 0), "farm.L": (-30, 0, 0)})
    if st == "rogue": P.update({"uarm.L": (-20, -16, 0), "farm.L": (-70, 0, -20), "uarm.R": (-15, 18, 0), "farm.R": (-60, 0, 20), "spine": (-12, 0, 0), "thigh.L": (-18, -4, 0), "shin.L": (30, 0, 0), "thigh.R": (12, 4, 0), "shin.R": (22, 0, 0), "_loc": (0, 0, -.06)})
    if st == "great": P.update({"uarm.R": (-20, 12, 0), "farm.R": (-50, 0, 0), "uarm.L": (-25, -10, 0), "farm.L": (-50, 0, 0), "spine": (-6, 0, 0)})
    return P

def anims(ar, st, H):
    B = base_pose(st); A = lambda d: {**B, **d}; L = lambda x, y, z: {"_loc": (x * H, y * H, z * H)}
    def breathe(n=4):
        return [(i / n * 2, A({"chest": (-2 * math.sin(i / n * 2 * math.pi), 0, 0), "head": (2 * math.sin(i / n * 2 * math.pi), 0, 0), "cape1": (3 * math.sin(i / n * 2 * math.pi), 0, 0)})) for i in range(n + 1)]
    key_action(ar, "idle", breathe())
    rk = []
    for i in range(9):
        t = i / 8; s = math.sin(2 * math.pi * t); c = math.cos(2 * math.pi * t)
        rk.append((t * .6, A({"thigh.L": (-38 * s, -3, 0), "thigh.R": (38 * s, 3, 0), "shin.L": (60 * max(0, -math.sin(2 * math.pi * t - .8)), 0, 0), "shin.R": (60 * max(0, math.sin(2 * math.pi * t - .8)), 0, 0),
                              "spine": (-14, 0, 6 * s), "hips": (0, 0, -6 * s), "uarm.L": (B["uarm.L"][0] + 20 * s, B["uarm.L"][1], B["uarm.L"][2]), "uarm.R": (B["uarm.R"][0] - 20 * s, B["uarm.R"][1], B["uarm.R"][2]),
                              "cape1": (25, 0, 0), "cape2": (20 + 6 * s, 0, 0), "_loc": (0, 0, .03 * H * abs(c))})))
    key_action(ar, "run", rk)
    # 普攻三段：右橫斬、反手、跳劈
    key_action(ar, "atk1", [(0, B), (.1, A({"uarm.R": (-90, 20, -80), "farm.R": (-20, 0, 0), "spine": (0, 0, -35), "chest": (0, 0, -15)})),
                            (.22, A({"uarm.R": (-85, 0, 85), "farm.R": (-10, 0, 0), "spine": (-10, 0, 35), "chest": (0, 0, 15), "thigh.L": (-30, 0, 0), "shin.L": (20, 0, 0)})), (.45, B)], loop=False)
    key_action(ar, "atk2", [(0, B), (.1, A({"uarm.R": (-80, -10, 90), "farm.R": (-60, 0, 0), "spine": (0, 0, 35)})),
                            (.22, A({"uarm.R": (-70, 30, -80), "farm.R": (-10, 0, 0), "spine": (-10, 0, -40), "thigh.R": (-25, 0, 0), "shin.R": (15, 0, 0)})), (.45, B)], loop=False)
    key_action(ar, "atk3", [(0, B), (.18, A({"uarm.R": (-170, 0, 0), "farm.R": (-30, 0, 0), "uarm.L": (-170, 0, 0), "farm.L": (-30, 0, 0), "spine": (12, 0, 0), "thigh.L": (-50, 0, 0), "shin.L": (60, 0, 0), "_loc": (0, 0, .25 * H)})),
                            (.32, A({"uarm.R": (-55, 0, 0), "farm.R": (-5, 0, 0), "uarm.L": (-55, 0, 0), "spine": (-35, 0, 0), "thigh.L": (-60, 0, 0), "shin.L": (70, 0, 0), "thigh.R": (20, 0, 0), "shin.R": (60, 0, 0), "_loc": (0, -.15 * H, -.12 * H)})),
                            (.6, B)], loop=False)
    key_action(ar, "cast", [(0, B), (.15, A({"uarm.R": (-110, 10, 0), "farm.R": (-10, 0, 0), "uarm.L": (-80, -25, 0), "farm.L": (-20, 0, 0), "spine": (8, 0, 0), "head": (-10, 0, 0)})),
                            (.32, A({"uarm.R": (-95, 5, 0), "farm.R": (0, 0, 0), "uarm.L": (-95, -5, 0), "farm.L": (0, 0, 0), "spine": (-14, 0, 0), "thigh.L": (-25, 0, 0), "shin.L": (20, 0, 0)})), (.6, B)], loop=False)
    key_action(ar, "skill", [(0, B), (.12, A({"uarm.R": (-90, 40, -60), "spine": (0, 0, -60), "thigh.L": (-20, 0, 0)})), (.3, A({"uarm.R": (-90, 0, 90), "spine": (0, 0, 180), "hips": (0, 0, 120)})),
                             (.42, A({"uarm.R": (-90, 0, 80), "spine": (0, 0, 300), "hips": (0, 0, 240)})), (.6, B)], loop=False)
    key_action(ar, "ult", [(0, B), (.3, A({"uarm.R": (-175, 0, 0), "farm.R": (0, 0, 0), "uarm.L": (-175, 0, 0), "farm.L": (0, 0, 0), "spine": (18, 0, 0), "head": (-25, 0, 0), "_loc": (0, 0, .5 * H)})),
                           (.7, A({"uarm.R": (-178, 0, 0), "uarm.L": (-178, 0, 0), "spine": (20, 0, 0), "head": (-30, 0, 0), "_loc": (0, 0, .65 * H)})),
                           (.85, A({"uarm.R": (-45, 0, 0), "uarm.L": (-45, 0, 0), "spine": (-40, 0, 0), "thigh.L": (-70, 0, 0), "shin.L": (80, 0, 0), "thigh.R": (30, 0, 0), "shin.R": (90, 0, 0), "_loc": (0, -.1 * H, -.2 * H)})), (1.25, B)], loop=False)
    key_action(ar, "dodge", [(0, B), (.08, A({"spine": (-40, 0, 0), "thigh.L": (-80, 0, 0), "thigh.R": (-80, 0, 0), "shin.L": (110, 0, 0), "shin.R": (110, 0, 0), "uarm.L": (-60, 0, 0), "uarm.R": (-60, 0, 0), "hips": (-90, 0, 0), "_loc": (0, 0, -.3 * H)})),
                             (.2, A({"spine": (-40, 0, 0), "thigh.L": (-90, 0, 0), "thigh.R": (-90, 0, 0), "shin.L": (120, 0, 0), "shin.R": (120, 0, 0), "hips": (-250, 0, 0), "_loc": (0, 0, -.25 * H)})),
                             (.3, A({"hips": (-360, 0, 0), "thigh.L": (-40, 0, 0), "shin.L": (60, 0, 0), "_loc": (0, 0, -.1 * H)})), (.4, B)], loop=False)
    key_action(ar, "block", [(0, B), (.08, A({"uarm.L": (-80, -10, 50), "farm.L": (-60, 0, 30), "uarm.R": (-40, 20, 30), "farm.R": (-80, 0, 0), "spine": (6, 0, 15), "thigh.R": (25, 0, 0), "shin.R": (25, 0, 0)})), (.35, A({"uarm.L": (-80, -10, 50), "farm.L": (-60, 0, 30), "spine": (6, 0, 15)})), (.5, B)], loop=False)
    key_action(ar, "dmg", [(0, B), (.06, A({"spine": (25, 0, 8), "head": (25, 0, 0), "uarm.L": (-30, -30, 0), "uarm.R": (-30, 30, 0), "_loc": (0, .08 * H, 0)})), (.35, B)], loop=False)
    key_action(ar, "die", [(0, B), (.2, A({"spine": (25, 0, 0), "head": (30, 0, 0), "thigh.L": (-60, 0, 0), "shin.L": (100, 0, 0), "thigh.R": (-60, 0, 0), "shin.R": (100, 0, 0), "_loc": (0, 0, -.3 * H)})),
                           (.6, A({"hips": (-80, 0, 0), "spine": (-10, 0, 0), "uarm.L": (-150, -40, 0), "uarm.R": (-150, 40, 0), "thigh.L": (-10, 0, 0), "thigh.R": (-10, 0, 0), "_loc": (0, -.2 * H, -.42 * H)})), (1.2, A({"hips": (-88, 0, 0), "uarm.L": (-160, -50, 0), "uarm.R": (-160, 50, 0), "_loc": (0, -.25 * H, -.45 * H)}))], loop=False)
    # 魔王：蓄力（循環）、砸地、橫掃、突刺、施法
    key_action(ar, "wind", [(0, A({"uarm.R": (-160, 10, 20), "uarm.L": (-150, -10, -20), "farm.R": (-30, 0, 0), "farm.L": (-30, 0, 0), "spine": (16, 0, 0), "head": (-12, 0, 0), "thigh.L": (-25, 0, 0), "shin.L": (35, 0, 0), "thigh.R": (15, 0, 0), "shin.R": (35, 0, 0), "_loc": (0, 0, -.06 * H)})),
                            (.3, A({"uarm.R": (-168, 10, 20), "uarm.L": (-158, -10, -20), "farm.R": (-30, 0, 0), "spine": (20, 0, 0), "head": (-15, 0, 0), "thigh.L": (-25, 0, 0), "shin.L": (35, 0, 0), "thigh.R": (15, 0, 0), "shin.R": (35, 0, 0), "_loc": (0, 0, -.07 * H)})),
                            (.6, A({"uarm.R": (-160, 10, 20), "uarm.L": (-150, -10, -20), "farm.R": (-30, 0, 0), "farm.L": (-30, 0, 0), "spine": (16, 0, 0), "head": (-12, 0, 0), "thigh.L": (-25, 0, 0), "shin.L": (35, 0, 0), "thigh.R": (15, 0, 0), "shin.R": (35, 0, 0), "_loc": (0, 0, -.06 * H)}))])
    key_action(ar, "slam", [(0, A({"uarm.R": (-165, 10, 20), "uarm.L": (-155, -10, -20), "spine": (18, 0, 0)})), (.14, A({"uarm.R": (-40, 0, 0), "uarm.L": (-40, 0, 0), "farm.R": (0, 0, 0), "farm.L": (0, 0, 0), "spine": (-45, 0, 0), "head": (-10, 0, 0), "thigh.L": (-70, 0, 0), "shin.L": (70, 0, 0), "thigh.R": (25, 0, 0), "shin.R": (70, 0, 0), "_loc": (0, -.1 * H, -.22 * H)})),
                            (.45, A({"uarm.R": (-40, 0, 0), "uarm.L": (-40, 0, 0), "spine": (-40, 0, 0), "thigh.L": (-65, 0, 0), "shin.L": (70, 0, 0), "thigh.R": (25, 0, 0), "shin.R": (70, 0, 0), "_loc": (0, -.1 * H, -.2 * H)})), (.8, B)], loop=False)
    key_action(ar, "sweep", [(0, A({"uarm.R": (-90, 30, -100), "spine": (0, 0, -70), "hips": (0, 0, -20)})), (.16, A({"uarm.R": (-90, 0, 100), "spine": (-10, 0, 80), "hips": (0, 0, 30), "thigh.L": (-30, 0, 0), "shin.L": (30, 0, 0)})), (.45, A({"uarm.R": (-80, 0, 95), "spine": (-8, 0, 70)})), (.8, B)], loop=False)
    key_action(ar, "thrust", [(0, A({"uarm.R": (-60, 30, 0), "farm.R": (-110, 0, 0), "spine": (6, 0, -30), "thigh.R": (20, 0, 0)})), (.1, A({"uarm.R": (-90, 0, 0), "farm.R": (0, 0, 0), "spine": (-25, 0, 10), "thigh.L": (-55, 0, 0), "shin.L": (40, 0, 0), "thigh.R": (30, 0, 0), "_loc": (0, -.5 * H, -.08 * H)})), (.45, A({"uarm.R": (-90, 0, 0), "spine": (-22, 0, 10), "thigh.L": (-50, 0, 0), "shin.L": (40, 0, 0), "thigh.R": (30, 0, 0), "_loc": (0, -.5 * H, -.08 * H)})), (.8, B)], loop=False)

# ---------------- 角色 ----------------
def limb(p0, p1, r0, r1, m, bone, n=14):
    """兩點之間的錐柱（保證關節相接）"""
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0; L = d.length
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r0, radius2=r1, depth=L, location=(p0 + p1) / 2); o = bpy.context.object
    o.rotation_mode = "QUATERNION"; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(d.normalized())
    return _fin(o, m, bone)

def hood(r, loc, m, bone, sc=(1, 1.1, 1.15), cut=.25):
    """前面開口的兜帽：球體刪掉臉前方的面＋加厚"""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=r, location=loc); o = bpy.context.object; o.scale = sc
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bm = bmesh.new(); bm.from_mesh(o.data)
    dead = [f for f in bm.faces if f.calc_center_median().y < -r * cut and f.calc_center_median().z < r * .55]
    bmesh.ops.delete(bm, geom=dead, context="FACES"); bm.to_mesh(o.data); bm.free()
    md = o.modifiers.new("so", "SOLIDIFY"); md.thickness = .015
    return _fin(o, m, bone)

def joints(P):
    H = P["h"]; hy = H * .53; sh = P["sh"]; hp = P["hip"]; J = {}
    for s, sg in (("L", 1), ("R", -1)):
        J["hip" + s] = (sg * hp, 0, hy); J["knee" + s] = (sg * hp, 0, H * .28); J["ank" + s] = (sg * hp, .01, H * .05)
        J["sho" + s] = (sg * sh, 0, H * .8); J["elb" + s] = (sg * (sh + .02), 0, H * .63); J["wri" + s] = (sg * (sh + .025), -.01, H * .48)
    return J

def arms_legs(J, P, mu, ml, mj, mh, mfoot, legs=True, ar=(.055, .048, .045), lr=(.08, .062, .05), hand="box"):
    H = P["h"]
    for s in ("L", "R"):
        limb(J["sho" + s], J["elb" + s], ar[0], ar[1], mu, f"uarm.{s}"); sph(ar[1] * 1.12, J["elb" + s], mj, f"farm.{s}")
        limb(J["elb" + s], J["wri" + s], ar[1], ar[2], ml, f"farm.{s}")
        w = J["wri" + s]
        if hand == "box": box(.075, .085, .085, (w[0], w[1] - .01, w[2] - .04), mh, f"hand.{s}", bev=.012)
        else: sph(.038, (w[0], w[1] - .01, w[2] - .035), mh, f"hand.{s}", sc=(1, 1.1, 1.3))
        if legs:
            limb(J["hip" + s], J["knee" + s], lr[0], lr[1], mu, f"thigh.{s}"); sph(lr[1] * 1.15, J["knee" + s], mj, f"shin.{s}")
            limb(J["knee" + s], J["ank" + s], lr[1], lr[2], ml, f"shin.{s}")
            a = J["ank" + s]; box(.095, .21, .075, (a[0], a[1] - .06, H * .035), mfoot, f"foot.{s}", bev=.02)

def build(key):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    PARTS.clear(); MATS.clear()
    def M(n, *a, **k): return mat(f"{key}_{n}", *a, **k)
    if key in ("knight", "ashen"):
        dark = key == "ashen"; H = 1.85 if not dark else 2.05
        P = dict(h=H, sh=.21 if not dark else .25, hip=.1 if not dark else .12); J = joints(P); sh, hp = P["sh"], P["hip"]; k = H / 1.85
        plate = M("plate", srgb("#2c2b31" if dark else "#aeb8c4"), .92, .3 if not dark else .42)
        plate2 = M("plate2", srgb("#1c1b20" if dark else "#7f8a98"), .9, .38)
        trim = M("trim", srgb("#7a2a12" if dark else "#d6ad4e"), 1, .28)
        cl_ = M("cloth", srgb("#3a0c0c" if dark else "#1d3a86"), 0, .85)
        lea = M("lea", srgb("#2a1e18"), 0, .7)
        glow = M("glow", srgb("#ff5a1a" if dark else "#9fe8ff"), 0, .4, em=srgb("#ff6a2a" if dark else "#9fe8ff"), es=8)
        steel = M("steel", srgb("#5a524c" if dark else "#eef3f8"), 1, .16)
        # 軀幹
        box(.34 * k, .23 * k, .2 * k, (0, -.01, H * .755), plate, "chest", bev=.035, taper=(1.12, 1.05))
        box(.3 * k, .2 * k, .12 * k, (0, 0, H * .64), plate2, "spine", bev=.03)
        box(.32 * k, .21 * k, .05 * k, (0, 0, H * .575), trim, "hips", bev=.01)
        cyl(.18 * k, .2 * k, .16 * k, (0, 0, H * .51), plate2, "hips", n=16)
        for sg in (1, -1): box(.13 * k, .03, .17 * k, (sg * .08 * k, -.11 * k, H * .47), plate, "hips", rot=(math.radians(-8), 0, 0), bev=.008)
        box(.12 * k, .025, .34 * k, (0, -.125 * k, H * .44), cl_, "hips", bev=0)
        cyl(.05, .05, .07, (0, 0, H * .825), plate2, "neck")
        for sg, s_ in ((1, "L"), (-1, "R")):
            sph(.1 * k * (1.3 if dark else 1), (sg * (sh + .015), 0, H * .815), plate, "chest", sc=(1.2, 1.05, .75))
            sph(.08 * k * (1.3 if dark else 1), (sg * (sh + .03), 0, H * .79), trim, "chest", sc=(1.15, 1.0, .55))
            if dark: tube([((sg * (sh + .06), 0, H * .84), .03), ((sg * (sh + .15), 0, H * .92), .02), ((sg * (sh + .17), .02, H * 1.0), .003)], .035, trim, "chest")
        arms_legs(J, P, plate, plate2, trim, plate2, plate)
        # 頭盔
        sph(.115 * k, (0, 0, H * .915), plate, "head", sc=(1, 1.08, 1.18))
        box(.16 * k, .04, .02, (0, -.12 * k, H * .925), glow if dark else M("visor", (.01, .01, .012), .5, .3), "head", bev=0)
        box(.025, .23 * k, .05, (0, 0, H * .99), trim, "head", bev=.008)
        if dark:
            for sg in (1, -1): tube([((sg * .08, 0, H * .95), .035), ((sg * .2, -.02, H * 1.01), .022), ((sg * .24, -.07, H * 1.12), .004)], .04, M("horn", srgb("#1a1412"), .2, .6), "head")
            cloth(.6, 1.2, (0, .14, H * .8), cl_, "cape1", curl=.1, rag=.2)
            # 大劍：握在右手，劍尖朝前
            w = J["wriR"]; g0 = (w[0], w[1] - .02, w[2] - .04)
            cyl(.022, .022, .3, (g0[0], g0[1] + .05, g0[2]), lea, "hand.R", rot=(math.radians(90), 0, 0))
            box(.38, .07, .06, (g0[0], g0[1] - .1, g0[2]), trim, "hand.R", bev=.01)
            poly([(-.085, 0), (.085, 0), (.06, 1.25), (0, 1.42), (-.06, 1.25)], .035, (g0[0], g0[1] - .13, g0[2]), steel, "hand.R", rot=(math.radians(90), 0, 0))
            poly([(-.015, .05), (.015, .05), (.012, 1.2), (-.012, 1.2)], .04, (g0[0], g0[1] - .13, g0[2]), glow, "hand.R", rot=(math.radians(90), 0, 0))
        else:
            cyl(.02, .0, .28, (0, .03, H * 1.06), M("plume", srgb("#c8202a"), 0, .8), "head", rot=(math.radians(-25), 0, 0))
            cloth(.46, 1.0, (0, .13, H * .8), cl_, "cape1", curl=.08)
            w = J["wriR"]; g0 = (w[0], w[1] - .02, w[2] - .04)
            cyl(.02, .02, .2, (g0[0], g0[1] + .04, g0[2]), lea, "hand.R", rot=(math.radians(90), 0, 0))
            box(.26, .05, .045, (g0[0], g0[1] - .07, g0[2]), trim, "hand.R", bev=.008)
            poly([(-.04, 0), (.04, 0), (.03, .82), (0, .92), (-.03, .82)], .022, (g0[0], g0[1] - .09, g0[2]), steel, "hand.R", rot=(math.radians(90), 0, 0))
            e = J["elbL"]; f = J["wriL"]; c = ((e[0] + f[0]) / 2 + .07, (e[1] + f[1]) / 2 - .02, (e[2] + f[2]) / 2)
            poly([(-.19, .24), (.19, .24), (.21, 0), (0, -.34), (-.21, 0)], .035, c, M("shield", srgb("#1d3a86"), .3, .5), "farm.L", rot=(0, 0, math.radians(90)))
            poly([(-.035, .2), (.035, .2), (.035, -.26), (-.035, -.26)], .045, (c[0] + .005, c[1], c[2]), trim, "farm.L", rot=(0, 0, math.radians(90)))
            poly([(-.15, .04), (.15, .04), (.15, -.03), (-.15, -.03)], .045, (c[0] + .005, c[1], c[2] + .06), trim, "farm.L", rot=(0, 0, math.radians(90)))
        st = "great" if dark else "knight"
    elif key in ("mage", "lich"):
        lich = key == "lich"; H = 1.8 if not lich else 2.15; P = dict(h=H, sh=.19, hip=.08, cd=.6); J = joints(P); k = H / 1.8; sh = P["sh"]
        robe = M("robe", srgb("#241842" if not lich else "#15180f"), 0, .8)
        robe2 = M("robe2", srgb("#4a3486" if not lich else "#2d3122"), 0, .72)
        gold = M("gold", srgb("#dcb65e" if not lich else "#8c8f68"), 1, .26)
        skin = M("skin", srgb("#eccdb4"), 0, .55)
        bone_ = M("bone", srgb("#d6cdb0"), 0, .6)
        glow = M("glow", srgb("#9a8aff" if not lich else "#5aff9a"), 0, .3, em=srgb("#9a8aff" if not lich else "#5aff9a"), es=9)
        wood = M("wood", srgb("#4a3020" if not lich else "#262218"), 0, .7)
        # 下袍（分前後兩片隨腿擺動）＋腰封
        cyl(.15 * k, .3 * k, H * .5, (0, 0, H * .29), robe, "hips", n=20)
        if lich: cloth(.7, .5, (0, -.03, H * .12), robe2, "hips", curl=.3, rag=.14)
        for s_ in ("L", "R"):
            limb(J["knee" + s_], J["ank" + s_], .05, .04, robe, f"shin.{s_}"); a = J["ank" + s_]; box(.08, .18, .06, (a[0], a[1] - .05, H * .03), robe2, f"foot.{s_}", bev=.02)
        box(.3 * k, .2 * k, .09 * k, (0, 0, H * .575), gold, "hips", bev=.02)
        box(.3 * k, .2 * k, .16 * k, (0, 0, H * .66), robe2, "spine", bev=.05, sub=1)
        box(.33 * k, .22 * k, .19 * k, (0, 0, H * .76), robe, "chest", bev=.05, sub=1, taper=(1.1, 1))
        cyl(.24 * k, .12 * k, .1 * k, (0, 0, H * .815), robe2, "chest", n=20)  # 披肩
        torus(.15 * k, .018, (0, 0, H * .78), gold, "chest")
        poly([(-.03, .2), (.03, .2), (.03, -.35), (0, -.42), (-.03, -.35)], .015, (0, -.13 * k, H * .58), gold, "spine")
        for s_ in ("L", "R"):
            limb(J["sho" + s_], J["elb" + s_], .055, .065, robe, f"uarm.{s_}")
            limb(J["elb" + s_], J["wri" + s_], .07, .13, robe2, f"farm.{s_}")  # 寬袖
            torus(.12, .012, J["wri" + s_], gold, f"farm.{s_}")
            w = J["wri" + s_]; sph(.036, (w[0], w[1] - .01, w[2] - .035), bone_ if lich else skin, f"hand.{s_}", sc=(1, 1.1, 1.3))
        # 頭
        if lich:
            sph(.095 * k, (0, -.01, H * .905), M("skull", srgb("#d9cfb2"), 0, .55), "head", sc=(.9, 1, 1.08))
            for sg in (1, -1): sph(.02, (sg * .035, -.085 * k, H * .915), glow, "head")
            torus(.1 * k, .014, (0, 0, H * .965), gold, "head")
            for i in range(8):
                a = i / 8 * math.pi * 2; cyl(.016, .0, .13, (math.cos(a) * .095 * k, math.sin(a) * .095 * k, H * 1.0), gold, "head")
            sph(.03, (0, -.1 * k, H * .985), glow, "head")
        else:
            sph(.082 * k, (0, -.025, H * .895), skin, "head", sc=(.95, 1, 1.05))
            for sg in (1, -1): sph(.013, (sg * .03, -.1 * k, H * .905), glow, "head")
            cyl(.06, .0, .14, (0, -.005, H * .83), M("hair", srgb("#e8e4f4"), 0, .5), "head", rot=(math.radians(8), 0, 0))
        hood(.13 * k, (0, .015, H * .905), robe2, "head")
        cyl(.1 * k, .0, .3 * k, (0, .1, H * 1.0), robe2, "head", rot=(math.radians(55), 0, 0), n=14)
        cloth(.44, 1.0 if not lich else 1.3, (0, .12, H * .8), robe2, "cape1", curl=.12, rag=.16 if lich else 0)
        # 法杖（右手）
        w = J["wriR"]; x, y0, z0 = w[0], w[1] - .02, w[2] - .04
        cyl(.022, .018, 1.75 * k, (x, y0, z0 + .1 * k), wood, "hand.R", n=10)
        top = z0 + .97 * k
        sph(.075, (x, y0, top), glow, "hand.R")
        torus(.12, .012, (x, y0, top), gold, "hand.R", rot=(math.radians(70), 0, 0))
        torus(.1, .01, (x, y0, top), gold, "hand.R", rot=(0, math.radians(70), 0))
        for i in range(4):
            a = i / 4 * math.pi * 2; tube([((x, y0, top - .2), .012), ((x + math.cos(a) * .09, y0 + math.sin(a) * .09, top - .05), .01), ((x + math.cos(a) * .035, y0 + math.sin(a) * .035, top + .12), .002)], .016, gold, "hand.R")
        st = "mage"
    else:  # rogue / reaper
        rp = key == "reaper"; H = 1.78 if not rp else 2.2; P = dict(h=H, sh=.18, hip=.085); J = joints(P); k = H / 1.78; sh, hp = P["sh"], P["hip"]
        lea = M("lea", srgb("#2d2722" if not rp else "#140d12"), 0, .62)
        lea2 = M("lea2", srgb("#5a4532" if not rp else "#3d0b16"), 0, .58)
        cl_ = M("cl", srgb("#18232e" if not rp else "#0a0608"), 0, .9)
        red = M("red", srgb("#a8202a" if not rp else "#c8102e"), 0, .5, em=srgb("#ff2040") if rp else None, es=3 if rp else 0)
        steel = M("steel", srgb("#d4dbe2" if not rp else "#a0a0ac"), 1, .14)
        glow = M("glow", srgb("#ff3a5a" if rp else "#9affd8"), 0, .3, em=srgb("#ff3a5a" if rp else "#9affd8"), es=8)
        box(.29 * k, .19 * k, .2 * k, (0, 0, H * .755), lea, "chest", bev=.05, sub=1, taper=(1.12, 1))
        box(.05, .2 * k, .22 * k, (.05, -.003, H * .74), lea2, "chest", rot=(0, math.radians(28), 0), bev=.01)
        box(.24 * k, .17 * k, .14 * k, (0, 0, H * .64), lea2, "spine", bev=.04, sub=1)
        box(.27 * k, .18 * k, .045 * k, (0, 0, H * .575), red, "hips", bev=.01)
        cyl(.15 * k, .19 * k, .12 * k, (0, 0, H * .52), lea, "hips", n=14)
        if rp: cyl(.2 * k, .36 * k, H * .45, (0, 0, H * .3), cl_, "hips", n=20)
        for sg in (1, -1): sph(.07 * k, (sg * (sh + .005), 0, H * .805), lea2, "chest", sc=(1.25, 1.05, .7))
        cyl(.075, .09, .08, (0, -.005, H * .83), red, "neck")  # 圍巾
        arms_legs(J, P, lea, lea2, lea2, lea, lea, legs=not rp, ar=(.045, .04, .036), lr=(.065, .05, .04), hand="sph")
        if rp:
            for s_ in ("L", "R"): a = J["ank" + s_]; box(.08, .18, .06, (a[0], a[1] - .05, H * .03), lea, f"foot.{s_}", bev=.02)
        sph(.095 * k, (0, -.005, H * .9), M("face", srgb("#1a1416"), 0, .6), "head", sc=(.95, 1, 1.08))
        hood(.12 * k, (0, .01, H * .905), cl_, "head", cut=.2)
        cyl(.09 * k, .0, .26 * k, (0, .1, H * .99), cl_, "head", rot=(math.radians(50), 0, 0), n=14)
        box(.15 * k, .03, .07 * k, (0, -.095 * k, H * .87), red if not rp else M("mask", srgb("#e8e0d4"), 0, .4), "head", bev=.012)
        for sg in (1, -1): sph(.013, (sg * .032, -.1 * k, H * .912), glow, "head")
        cloth(.36, .8 if not rp else 1.5, (0, .12, H * .8), cl_, "cape1", curl=.1, rag=.22 if rp else .1)
        if rp:
            w = J["wriR"]; x, y0, z0 = w[0], w[1] - .02, w[2] - .04
            cyl(.024, .02, 2.15, (x, y0, z0 + .2), M("pole", srgb("#1a1010"), 0, .6), "hand.R", n=10); top = z0 + 1.25
            tube([((x, y0, top), .05), ((x, y0 - .25, top + .08), .045), ((x, y0 - .55, top), .035), ((x, y0 - .8, top - .2), .02), ((x, y0 - .9, top - .42), .003)], .05, steel, "hand.R")
            tube([((x, y0 - .05, top - .02), .01), ((x, y0 - .5, top - .02), .01), ((x, y0 - .85, top - .4), .003)], .016, glow, "hand.R")
        else:
            for s_ in ("L", "R"):
                w = J["wri" + s_]; g0 = (w[0], w[1] - .02, w[2] - .035)
                box(.1, .03, .025, (g0[0], g0[1] - .05, g0[2]), red, f"hand.{s_}", bev=.005)
                poly([(-.025, 0), (.025, 0), (.012, .34), (0, .4), (-.012, .3)], .012, (g0[0], g0[1] - .06, g0[2]), steel, f"hand.{s_}", rot=(math.radians(90), 0, 0))
        st = "rogue" if not rp else "great"
    ar = skeleton(P); attach(ar); ar.animation_data_create(); anims(ar, st, H)
    bpy.ops.object.select_all(action="SELECT")
    fn = f"{OUT}/{key}.glb"
    bpy.ops.export_scene.gltf(filepath=fn, export_format="GLB", use_selection=True, export_animations=True, export_animation_mode="NLA_TRACKS", export_apply=True, export_yup=True)
    print(key, os.path.getsize(fn), len(PARTS))

if __name__ == "__main__":
    for k in (ONLY or ["knight", "mage", "rogue", "ashen", "lich", "reaper"]): build(k)
