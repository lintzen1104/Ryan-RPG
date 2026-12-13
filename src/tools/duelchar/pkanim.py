# 魔王對決租借寶可夢：在 Blender 幫沒有動作的寶可夢模型（使用者的 assets-main，先用 gltf-transform 解 draco）K 16 個戰鬥動作
# 動作庫與人形角色共用（build.py 的 base_pose/anims），骨頭名依寶可夢骨架對應（BM），T 字手臂先修正成自然下垂（qcorr）。
# 用法：python3 src/tools/duelchar/pkanim.py ROOT 解碼後的.glb 輸出鍵 體型(knight|mage|rogue|great)
import sys, os, math, re
import bpy
from mathutils import Vector, Quaternion, Matrix
ROOT, SRC, KEY, ST = sys.argv[1:5]
src = open(os.path.join(os.path.dirname(__file__), "build.py"), encoding="utf-8").read()
lib = src[src.index("def qw("):src.index("# ---------------- 角色 ----------------")]
exec(lib)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)
ar = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
bpy.context.view_layer.update()
W = ar.matrix_world
def wpos(b, tail=False): return W @ (b.tail_local if tail else b.head_local)
names = {b.name: b for b in ar.data.bones}
def find(*pats):
    for p in pats:
        for n in names:
            if re.fullmatch(p, n, re.I): return n
    return None
# 依頭部 x 判斷左右（角色左＝+x）
def side(lp, rp):
    a, b = find(lp), find(rp)
    if a and b and wpos(names[a]).x < wpos(names[b]).x: a, b = b, a
    return a, b
BM = {}
for pair, (lp, rp) in {"uarm": (r"LArm", r"RArm"), "farm": (r"LForeArm", r"RForeArm"), "hand": (r"LHand", r"RHand"), "thigh": (r"LThigh", r"RThigh"), "shin": (r"LLeg", r"RLeg"), "foot": (r"LFoot", r"RFoot")}.items():
    a, b = side(lp, rp)
    if a: BM[pair + ".L"] = a
    if b: BM[pair + ".R"] = b
for k, pats in {"spine": [r"Spine1", r"Spine", r"Waist"], "chest": [r"Spine2", r"Chest"], "neck": [r"Neck"], "head": [r"Head"], "hips": [r"Hips", r"Waist", r"Spine1"]}.items():
    n = find(*pats)
    if n: BM[k] = n
if BM.get("hips") == BM.get("spine"): BM.pop("spine")
print("BM", BM)
# 高度
mins, maxs = Vector((1e9,) * 3), Vector((-1e9,) * 3)
for o in bpy.data.objects:
    if o.type != "MESH": continue
    for v in o.data.vertices:
        p = o.matrix_world @ v.co; mins = Vector(map(min, mins, p)); maxs = Vector(map(max, maxs, p))
H = maxs.z - mins.z; print("H", H)
# 匯入後的「姿勢」才是站立姿勢（這批模型的綁定姿勢是躺著的，靠節點旋轉站起來）→ 一律以目前姿勢為基準疊加
PB0 = {pb.name: (pb.rotation_quaternion.copy() if pb.rotation_mode == "QUATERNION" else pb.matrix_basis.to_quaternion(), pb.location.copy(), pb.scale.copy()) for pb in ar.pose.bones}
Rw = {pb.name: (W @ pb.matrix).to_quaternion() for pb in ar.pose.bones}
Mloc = {pb.name: (W @ pb.matrix @ pb.matrix_basis.inverted()).to_3x3() for pb in ar.pose.bones}
def ppos(bn, tail=False): pb = ar.pose.bones[bn]; return W @ (pb.tail if tail else pb.head)
# T 字修正：上臂方向 → 往下（外張 8°）
qcorr = {}
for s, sg in (("L", 1), ("R", -1)):
    b = BM.get("uarm." + s)
    if not b: continue
    d = (ppos(b, True) - ppos(b)).normalized(); t = Vector((sg * math.sin(math.radians(8)), 0, -math.cos(math.radians(8))))
    if d.dot(t) < .9: qcorr["uarm." + s] = d.rotation_difference(t)
root = BM.get("hips")
RB = {v: k for k, v in BM.items()}
def key_action(arm, name, keys, fps=30, loop=True):
    act = bpy.data.actions.new(name); act.use_fake_user = True; ar.animation_data.action = act
    for tm, pose in keys:
        fr = round(tm * fps) + 1
        for pb in ar.pose.bones:
            bn = pb.name; q0, l0, s0 = PB0[bn]; k = RB.get(bn)
            pb.rotation_mode = "QUATERNION"
            if k:
                v = pose.get(k, (0, 0, 0)); R = Rw[bn]; q = qw(*v) @ qcorr.get(k, Quaternion())
                pb.rotation_quaternion = q0 @ (R.inverted() @ q @ R)
            else: pb.rotation_quaternion = q0
            pb.keyframe_insert("rotation_quaternion", frame=fr)
            if bn == root:
                l = pose.get("_loc", (0, 0, 0)); pb.location = l0 + Mloc[bn].inverted() @ Vector(l)
            else: pb.location = l0
            pb.keyframe_insert("location", frame=fr)
            pb.scale = s0; pb.keyframe_insert("scale", frame=fr)
    tr = ar.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act); tr.mute = True
    ar.animation_data.action = None
ar.animation_data_create()
anims(ar, ST, H)
os.makedirs(f"{ROOT}/duelc", exist_ok=True); fn = f"{ROOT}/duelc/{KEY}.glb"
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=fn, export_format="GLB", use_selection=True, export_animations=True, export_animation_mode="NLA_TRACKS", export_yup=True, export_image_format="WEBP")
print(KEY, os.path.getsize(fn))
