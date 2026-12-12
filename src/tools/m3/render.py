# Blender (bpy) batch renderer: Pokemon 3D models (.glb, draco-decoded) -> sprites
# usage: python3 render.py OUTDIR SIZE file1.glb file2.glb ...
# writes OUTDIR/<name>_f.png (front 3/4, facing screen-left) and OUTDIR/<name>_b.png (back 3/4)
import bpy, sys, math, os, mathutils, re, time

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT, SIZE, FILES = args[0], int(args[1]), args[2:]
os.makedirs(OUT, exist_ok=True)

IDLE = re.compile(r'(battlewait|defaultwait|wait|idle|idol|stand)', re.I)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 16; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 16; sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = SIZE
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0
    try:
        sc.eevee.taa_render_samples = 16
        sc.eevee.use_shadows = True
    except Exception:
        pass
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.78, 0.8, 0.86, 1); bg.inputs[1].default_value = 0.9
    return sc


def light(name, typ, energy, rot, color=(1, 1, 1), size=None):
    d = bpy.data.lights.new(name, typ); d.energy = energy; d.color = color
    if size is not None and hasattr(d, 'angle'): d.angle = size
    o = bpy.data.objects.new(name, d); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler = [math.radians(a) for a in rot]
    return o


def pose(sc):
    acts = list(bpy.data.actions)
    if not acts: return
    pick = next((a for a in acts if 'battlewait' in a.name.lower()), None) or next((a for a in acts if IDLE.search(a.name)), None) or acts[0]
    fr = pick.frame_range
    for o in bpy.data.objects:
        if o.animation_data or o.type == 'ARMATURE':
            if not o.animation_data: o.animation_data_create()
            try: o.animation_data.action = pick
            except Exception: pass
            try:
                if hasattr(o.animation_data, 'action_slot') and pick.slots:
                    o.animation_data.action_slot = pick.slots[0]
            except Exception: pass
    sc.frame_set(int(fr[0] + (fr[1] - fr[0]) * 0.3))


def bbox(sc):
    dg = bpy.context.evaluated_depsgraph_get()
    mn = mathutils.Vector((1e9,) * 3); mx = -mn
    pts = []
    for o in sc.objects:
        if o.type != 'MESH' or o.hide_render: continue
        e = o.evaluated_get(dg); me = e.to_mesh()
        M = o.matrix_world
        vs = me.vertices
        step = max(1, len(vs) // 4000)
        for i in range(0, len(vs), step):
            p = M @ vs[i].co
            pts.append(p)
            mn = mathutils.Vector(map(min, mn, p)); mx = mathutils.Vector(map(max, mx, p))
        e.to_mesh_clear()
    return mn, mx, pts


def outline(sc, thick):
    m = bpy.data.materials.new('OL'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (0.04, 0.035, 0.06, 1); em.inputs[1].default_value = 1
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); geo = nt.nodes.new('ShaderNodeNewGeometry'); mx = nt.nodes.new('ShaderNodeMixShader')
    lp = nt.nodes.new('ShaderNodeLightPath'); inv = nt.nodes.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
    nt.links.new(lp.outputs['Is Camera Ray'], inv.inputs[1]); mxm = nt.nodes.new('ShaderNodeMath'); mxm.operation = 'MAXIMUM'
    nt.links.new(geo.outputs['Backfacing'], mxm.inputs[0]); nt.links.new(inv.outputs[0], mxm.inputs[1])
    nt.links.new(mxm.outputs[0], mx.inputs[0]); nt.links.new(em.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2])
    out = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(mx.outputs[0], out.inputs[0])
    m.use_backface_culling = True
    try: m.use_backface_culling_shadow = True
    except Exception: pass
    for o in sc.objects:
        if o.type != 'MESH': continue
        o.data.materials.append(m)
        mod = o.modifiers.new('ol', 'SOLIDIFY'); mod.thickness = -thick / max(1e-6, max(o.matrix_world.to_scale()))
        mod.use_flip_normals = True; mod.material_offset = len(o.data.materials) - 1; mod.use_rim = False
        mod.offset = 1


def lit():
    # glTF 'unlit' materials (emission + lightpath trick) -> principled so they get the same shading as the rest
    for m in bpy.data.materials:
        if not m.node_tree: continue
        nt = m.node_tree; N = nt.nodes
        em = next((n for n in N if n.bl_idname == 'ShaderNodeEmission'), None)
        if not em or any(n.bl_idname == 'ShaderNodeBsdfPrincipled' for n in N): continue
        out = next((n for n in N if n.bl_idname == 'ShaderNodeOutputMaterial'), None)
        pr = N.new('ShaderNodeBsdfPrincipled'); pr.inputs['Roughness'].default_value = .75
        pr.inputs['Specular IOR Level'].default_value = .3
        if em.inputs[0].is_linked:
            nt.links.new(em.inputs[0].links[0].from_socket, pr.inputs['Base Color'])
        else:
            pr.inputs['Base Color'].default_value = em.inputs[0].default_value
        tex = next((n for n in N if n.bl_idname == 'ShaderNodeTexImage'), None)
        if tex and m.blend_method != 'OPAQUE' and tex.outputs['Alpha'].is_linked:
            nt.links.new(tex.outputs['Alpha'], pr.inputs['Alpha'])
        nt.links.new(pr.outputs[0], out.inputs[0])


def render(path):
    t0 = time.time()
    sc = reset()
    bpy.ops.import_scene.gltf(filepath=path)
    # hide obvious helper geometry (shadow planes / collision spheres)
    for o in list(sc.objects):
        if o.type == 'MESH' and re.search(r'(shadow|icosphere|collision|_bb$)', o.name, re.I) and len(o.data.vertices) < 700:
            o.hide_render = True
    lit()
    pose(sc)
    mn, mx, pts = bbox(sc)
    if not pts: return None
    c = (mn + mx) / 2; ext = mx - mn; R = max(ext) * 0.5
    outline(sc, R * 0.012)
    cam_d = bpy.data.cameras.new('C'); cam_d.lens = 70; cam_d.clip_start = R * 0.01; cam_d.clip_end = R * 100
    cam = bpy.data.objects.new('C', cam_d); sc.collection.objects.link(cam); sc.camera = cam
    light('key', 'SUN', 3.2, (50, 0, 35), (1, .97, .92), .2)
    light('fill', 'SUN', 1.0, (60, 0, -120), (.85, .9, 1))
    light('rim', 'SUN', 2.6, (110, 0, 180), (1, 1, 1))
    res = {}
    for tag, az, el in (('f', 30, 12), ('b', 180 + 30, 16)):
        a = math.radians(az); e = math.radians(el)
        # glTF forward (+Z) becomes Blender -Y; camera in front of model sits at -Y
        dirv = mathutils.Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        # fit: project points onto camera plane
        fwd = -dirv; up = mathutils.Vector((0, 0, 1)); right = fwd.cross(up).normalized(); upv = right.cross(fwd).normalized()
        xs = [(p - c).dot(right) for p in pts]; ys = [(p - c).dot(upv) for p in pts]; zs = [(p - c).dot(fwd) for p in pts]
        cx = (max(xs) + min(xs)) / 2; cy = (max(ys) + min(ys)) / 2
        half = max(max(xs) - min(xs), max(ys) - min(ys)) / 2 * 1.08
        fov = 2 * math.atan(18 / cam_d.lens)  # sensor 36mm
        dist = half / math.tan(fov / 2) + max(zs) * 0 + R
        tgt = c + right * cx + upv * cy
        cam.location = tgt - fwd * dist
        cam.rotation_euler = fwd.to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(OUT, os.path.splitext(os.path.basename(path))[0] + '_' + tag + '.png')
        bpy.ops.render.render(write_still=True)
    print('OK', path, round(time.time() - t0, 2), flush=True)


for f in FILES:
    try:
        render(f)
    except Exception as ex:
        print('ERR', f, ex, flush=True)
