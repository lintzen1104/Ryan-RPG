# 角色頭像（人物誌／對話用）：chars/<id>.glb → chars/pt/<id>.png（512×640，透明底，正面半身）
# usage: python3 render.py ROOT id1 id2 ...
import bpy, sys, os, math
from mathutils import Vector
ROOT = sys.argv[1]; IDS = sys.argv[2:]
def setup():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
    sc.render.resolution_x, sc.render.resolution_y = 512, 640; sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.55, .58, .68, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .45
    return sc
def light(sc, name, loc, energy, color=(1, 1, 1), size=1.5):
    L = bpy.data.lights.new(name, 'AREA'); L.energy = energy; L.color = color; L.size = size
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    d = Vector((0, 0, 1.45)) - o.location; o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); return o
for cid in IDS:
    sc = setup()
    bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'chars', cid + '.glb'))
    arm = next((o for o in sc.objects if o.type == 'ARMATURE'), None)
    if arm and arm.animation_data:
        act = next((a for a in bpy.data.actions if a.name.lower().startswith('idle')), None)
        if act: arm.animation_data.action = act; sc.frame_set(int(act.frame_range[0]) + 12)
    bpy.context.view_layer.update()
    meshes = [o for o in sc.objects if o.type == 'MESH']
    # 用評估後（套骨架）的頂點算包圍盒
    dg = bpy.context.evaluated_depsgraph_get(); zs = []; xs = []
    for o in meshes:
        e = o.evaluated_get(dg); m = e.to_mesh()
        for v in m.vertices:
            w = e.matrix_world @ v.co; zs.append(w.z); xs.append(w.x)
        e.to_mesh_clear()
    top, bot = max(zs), min(zs); H = top - bot; cx = (max(xs) + min(xs)) / 2
    hz = None
    if arm:
        pb = next((b for b in arm.pose.bones if b.name.lower().endswith('head')), None)
        if pb: hw = arm.matrix_world @ pb.head; hz = hw.z; cx = hw.x
    if hz is None: hz = top - H * .12
    S = 1.0  # 模型都是真實尺寸（主角 1.75 m）
    fz = hz - .07
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = .7
    co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
    co.location = (cx, -6, fz); co.rotation_euler = (math.radians(90), 0, 0)
    for L in [('key', (cx - 1.4, -2.2, hz + .9), 70, (1, .96, .9)), ('fill', (cx + 1.8, -1.8, hz), 22, (.85, .9, 1)), ('rim', (cx + .3, 2.2, hz + .6), 120, (1, .95, .85))]:
        o = light(sc, *L); o.rotation_euler = (Vector((cx, 0, hz)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(ROOT, 'chars', 'pt', cid + '.png'); bpy.ops.render.render(write_still=True)
    print('done', cid, round(H, 2), hz)
