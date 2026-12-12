# Blender: stylised low-poly world props (trees, cactus, rocks, bushes) rendered as billboard sprites for the 2.5D world.
# usage: python3 props.py OUTDIR
# Each sprite: ortho frame FW x FH world units, base point at (centre, BASE units above the bottom edge).
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, noise

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = A[0]; ONLY = A[1].split(',') if len(A) > 1 else None
os.makedirs(OUT, exist_ok=True)
EL = math.radians(28); PX = 72  # pixels per world unit
FR = {'tree': (3.6, 4.6, .3), 'pine': (3.0, 5.0, .3), 'cactus': (2.4, 3.2, .25), 'rock': (1.6, 1.4, .2), 'bush': (1.6, 1.3, .2)}


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 48; sc.cycles.use_denoising = True
    sc.render.film_transparent = True; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
    sc.cycles.max_bounces = 3
    w = bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.62, .75, 1.0, 1); bg.inputs[1].default_value = .32
    sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = 5.0; sd.color = (1, .95, .86); sd.angle = math.radians(8)
    s = bpy.data.objects.new('sun', sd); sc.collection.objects.link(s); s.rotation_euler = (math.radians(42), 0, math.radians(-38))
    return sc


def mat(name, c, c2=None, rough=.85, em=None, emE=0, scale=3.0, snow=False, trans=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    bs = N['Principled BSDF']; bs.inputs['Roughness'].default_value = rough
    if c2:
        tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 3
        L.new(tc.outputs['Object'], nz.inputs[0]); rp = N.new('ShaderNodeValToRGB')
        rp.color_ramp.elements[0].color = (*c2, 1); rp.color_ramp.elements[1].color = (*c, 1); rp.color_ramp.elements[0].position = .38; rp.color_ramp.elements[1].position = .62
        L.new(nz.outputs['Fac'], rp.inputs[0]); col = rp.outputs[0]
        if snow:
            gm = N.new('ShaderNodeNewGeometry'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(gm.outputs['Normal'], sp.inputs[0])
            mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .35; mr.inputs[2].default_value = .6; L.new(sp.outputs[2], mr.inputs[0])
            mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (.93, .96, 1, 1)
            L.new(mr.outputs[0], mx.inputs[0]); L.new(col, mx.inputs[6]); col = mx.outputs[2]
        L.new(col, bs.inputs['Base Color'])
    else:
        bs.inputs['Base Color'].default_value = (*c, 1)
    if em: bs.inputs['Emission Color'].default_value = (*em, 1); bs.inputs['Emission Strength'].default_value = emE
    if trans: bs.inputs['Transmission Weight'].default_value = trans; bs.inputs['Roughness'].default_value = .15
    try: bs.inputs['Subsurface Weight'].default_value = .0
    except Exception: pass
    return m


def lump(name, loc, r, m, sub=2, amt=.22, seed=0, sc=(1, 1, 1)):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    for v in bm.verts:
        n = noise.noise(v.co * 2.2 + Vector((seed, seed * 2, 0)))
        v.co *= 1 + amt * n
        v.co.x *= sc[0]; v.co.y *= sc[1]; v.co.z *= sc[2]
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = False
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
    return o


def cone(name, loc, r1, r2, h, m, seg=10, rot=(0, 0, 0), jit=0):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r1, radius2=r2, depth=h)
    if jit:
        for v in bm.verts:
            if abs(v.co.z + h / 2) < 1e-3 and r1 > .2:
                a = math.atan2(v.co.y, v.co.x); v.co.x *= 1 + jit * math.sin(a * 5 + loc[2]); v.co.y *= 1 + jit * math.sin(a * 5 + loc[2]); v.co.z += random.uniform(-.06, .06)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; o.data.materials.append(m)
    return o


def branch(p0, p1, r0, r1, m):
    d = Vector(p1) - Vector(p0); L = d.length; c = (Vector(p0) + Vector(p1)) / 2
    o = cone('br', c, r0, r1, L, m, 8); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o


BARK = lambda: mat('bark', (.30, .2, .12), (.18, .12, .08), .9, scale=8)


def broadleaf(pal, seed, droop=False, bare=False, crystal=False):
    random.seed(seed); bk = BARK() if not bare else mat('char', (.08, .07, .07), (.03, .03, .03), .9, em=(1, .3, .05), emE=0)
    h = random.uniform(1.5, 1.8)
    cone('trunk', (0, 0, h / 2), .2, .11, h, bk, 10)
    tops = [(0, 0, h)]
    for i in range(4 if not bare else 6):
        a = i / 4 * math.tau + random.uniform(-.4, .4); z0 = h * random.uniform(.45, .8); L = random.uniform(.5, .85)
        p1 = (math.cos(a) * L, math.sin(a) * L, z0 + L * .8); branch((0, 0, z0), p1, .08, .04, bk); tops.append(p1)
        if bare:
            for k in range(2):
                b2 = (p1[0] + random.uniform(-.4, .4), p1[1] + random.uniform(-.4, .4), p1[2] + random.uniform(.2, .5)); branch(p1, b2, .04, .015, bk)
    if bare:
        # embers
        em = mat('ember', (1, .4, .1), None, .5, em=(1, .35, .05), emE=8)
        for k in range(5): lump('em', (random.uniform(-.6, .6), random.uniform(-.6, .6), random.uniform(.3, 2.2)), .05, em, 1, 0)
        return
    if crystal:
        cm = mat('cry', pal[1], pal[0], .1, em=pal[2], emE=1.2, scale=2, trans=.4)
        for k in range(9):
            a = random.uniform(0, math.tau); r = random.uniform(0, .7)
            o = cone('cr', (math.cos(a) * r, math.sin(a) * r, h + random.uniform(.2, 1.3)), random.uniform(.14, .26), 0, random.uniform(.8, 1.6), cm, 6,
                     rot=(random.uniform(-.5, .5), random.uniform(-.5, .5), 0))
        return
    lm = mat('leaf', pal[2], pal[0], .8, scale=2.5)
    lm2 = mat('leaf2', pal[1], pal[0], .8, scale=3.5)
    cnt = 0
    for (x, y, z) in tops:
        for k in range(2 if (x, y) != (0, 0) else 3):
            r = random.uniform(.5, .72) * (1.25 if (x, y) == (0, 0) else 1)
            lump('cl', (x * 1.05 + random.uniform(-.2, .2), y * 1.05 + random.uniform(-.2, .2), z + random.uniform(.05, .45)), r, lm if cnt % 3 else lm2, 2, .28, seed + cnt,
                 (1, 1, .78 if not droop else 1.25)); cnt += 1
    if droop:  # willow strands
        for k in range(26):
            a = random.uniform(0, math.tau); r = random.uniform(.6, 1.05)
            cone('st', (math.cos(a) * r, math.sin(a) * r, h + .1), .07, .01, 1.3, lm2, 5, rot=(0, 0, 0))


def pine(pal, seed, snow=False):
    random.seed(seed); bk = BARK(); cone('trunk', (0, 0, .5), .16, .1, 1.0, bk, 8)
    lm = mat('needle', pal[1], pal[0], .85, scale=4, snow=snow)
    n = 5; z = .55
    for i in range(n):
        r = 1.05 * (1 - i / (n + .6)); hh = 1.15 - i * .08
        cone('tier', (0, 0, z + hh / 2), r, r * .12, hh, lm, 12, jit=.12); z += hh * .55
    if snow:
        sm = mat('snow', (.95, .97, 1), None, .6)
        cone('cap', (0, 0, z + .2), .16, 0, .35, sm, 8)


def cactus(seed):
    random.seed(seed); m = mat('cac', (.24, .55, .28), (.14, .4, .2), .7, scale=10)
    def col(loc, r, h):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=r, radius2=r, depth=h)
        for v in bm.verts:
            a = math.atan2(v.co.y, v.co.x); k = 1 + .08 * math.cos(a * 7)
            if v.co.z > h / 2 - 1e-3: k *= .55
            v.co.x *= k; v.co.y *= k
        me = bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free()
        for p in me.polygons: p.use_smooth = True
        o = bpy.data.objects.new('c', me); bpy.context.scene.collection.objects.link(o); o.location = loc; o.data.materials.append(m)
        sp = lump('top', (loc[0], loc[1], loc[2] + h / 2), r * .92, m, 2, .02); return o
    col((0, 0, 1.15), .26, 2.3)
    for s in (-1, 1):
        z = random.uniform(.9, 1.4); col((s * .55, 0, z + .4), .17, .8); branch((0, 0, z), (s * .55, 0, z), .16, .16, m)
    fl = mat('flw', (1, .4, .6), None, .5)
    lump('flower', (0, 0, 2.36), .1, fl, 1, .1)


def rock(seed, pal):
    random.seed(seed); m = mat('rock', pal[0], pal[1], .9, scale=4)
    lump('r', (0, 0, .28), .5, m, 2, .35, seed, (1.15, .9, .62)); lump('r2', (.45, .2, .14), .26, m, 1, .3, seed + 3, (1, 1, .7))
    mm = mat('moss', (.3, .5, .22), (.2, .36, .16), .9)
    if pal[2]: lump('moss', (-.1, 0, .5), .3, mm, 1, .2, seed, (1.2, .9, .25))


def bush(seed, pal):
    random.seed(seed); m = mat('bush', pal[1], pal[0], .8, scale=4)
    for k in range(5):
        a = k / 5 * math.tau; lump('b', (math.cos(a) * .3, math.sin(a) * .2, .32 + random.uniform(0, .1)), random.uniform(.3, .42), m, 2, .25, seed + k)
    if pal[2]:
        b = mat('berry', pal[2], None, .4)
        for k in range(7): lump('be', (random.uniform(-.5, .5), random.uniform(-.4, -.1), random.uniform(.25, .7)), .05, b, 1, 0)


def shoot(name, kind):
    sc = bpy.context.scene
    fw, fh, base = FR[kind]
    cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cd.ortho_scale = max(fw, fh)
    cam = bpy.data.objects.new('c', cd); sc.collection.objects.link(cam); sc.camera = cam
    sc.render.resolution_x = int(fw * PX); sc.render.resolution_y = int(fh * PX)
    fwd = Vector((0, math.cos(EL), -math.sin(EL)))  # camera looks toward +y and down
    up = Vector((0, math.sin(EL), math.cos(EL)))
    # base point (0,0,0) must land at (centre, base) in the frame: frame centre is base + (fh/2 - base) along 'up'
    ctr = up * (fh / 2 - base)
    cam.location = ctr - fwd * 30; cam.rotation_euler = fwd.to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)


GREEN = [(.10, .30, .10), (.20, .50, .16), (.32, .62, .2)]
SET = {
    'tree0': ('tree', lambda: broadleaf(GREEN, 1)), 'tree1': ('tree', lambda: broadleaf([(.08, .26, .1), (.16, .44, .16), (.26, .56, .18)], 7)),
    'tree2': ('tree', lambda: broadleaf([(.12, .32, .08), (.26, .54, .14), (.42, .66, .2)], 13)),
    'pine0': ('pine', lambda: pine([(.03, .16, .05), (.08, .3, .1)], 2)), 'pine1': ('pine', lambda: pine([(.04, .18, .06), (.11, .34, .12)], 9)),
    'snow0': ('pine', lambda: pine([(.04, .16, .12), (.1, .28, .18)], 4, True)), 'snow1': ('pine', lambda: pine([(.05, .18, .13), (.12, .3, .2)], 11, True)),
    'autumn0': ('tree', lambda: broadleaf([(.42, .12, .03), (.78, .32, .06), (.92, .55, .12)], 3)), 'autumn1': ('tree', lambda: broadleaf([(.5, .18, .04), (.86, .42, .08), (.95, .7, .2)], 17)),
    'sakura0': ('tree', lambda: broadleaf([(.75, .36, .5), (.95, .6, .72), (1, .8, .88)], 5)), 'sakura1': ('tree', lambda: broadleaf([(.8, .42, .56), (.98, .68, .8), (1, .86, .92)], 21)),
    'swamp0': ('tree', lambda: broadleaf([(.08, .16, .07), (.16, .26, .12), (.24, .34, .16)], 6, droop=True)),
    'crystal0': ('tree', lambda: broadleaf([(.2, .45, .9), (.5, .8, 1), (.3, .6, 1)], 8, crystal=True)),
    'volc0': ('tree', lambda: broadleaf(None, 10, bare=True)),
    'cactus0': ('cactus', lambda: cactus(1)), 'cactus1': ('cactus', lambda: cactus(4)),
    'rock0': ('rock', lambda: rock(1, [(.46, .46, .48), (.3, .3, .32), 1])), 'rock1': ('rock', lambda: rock(5, [(.5, .47, .42), (.32, .3, .28), 0])),
    'bush0': ('bush', lambda: bush(2, [(.1, .3, .1), (.22, .52, .18), (.9, .15, .2)])), 'bush1': ('bush', lambda: bush(8, [(.12, .32, .1), (.26, .56, .2), None])),
}
meta = {}
for k, (kind, fn) in SET.items():
    if ONLY and k not in ONLY: continue
    reset(); fn(); shoot(k, kind); fw, fh, base = FR[kind]; meta[k] = [fw, fh, base]
    print('OK', k, flush=True)
json.dump(meta, open(os.path.join(OUT, 'props.json'), 'w'))
