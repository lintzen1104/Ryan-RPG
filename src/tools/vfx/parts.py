# Blender (bpy) VFX parts: renders grayscale glow sprite sequences (luminance = intensity) for the unified VFX system.
# usage: python3 parts.py OUTDIR [part,part,...]
# Each part is built procedurally per frame (curves with tapered radius, spheres, cones) with an additive
# Emission+Transparent shader, rendered with an orthographic front camera on black. post.py packs/blooms them.
import bpy, math, random, sys, os
from mathutils import Vector

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
OUT = A[0]; ONLY = A[1].split(',') if len(A) > 1 else None
os.makedirs(OUT, exist_ok=True)
TAU = math.tau


def scene_setup(w, h, ortho):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 10; sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 0; sc.cycles.transparent_max_bounces = 48
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.resolution_percentage = 100
    sc.render.film_transparent = False; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'BW'
    wd = bpy.data.worlds.new('W'); sc.world = wd; wd.use_nodes = True
    wd.node_tree.nodes['Background'].inputs[1].default_value = 0
    cd = bpy.data.cameras.new('cam'); cd.type = 'ORTHO'; cd.ortho_scale = ortho
    cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
    cam.location = (0, -8, 0); cam.rotation_euler = (math.pi / 2, 0, 0)
    return sc


def clear():
    sc = bpy.context.scene
    for o in list(sc.objects):
        if o.type != 'CAMERA': bpy.data.objects.remove(o, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials):
        for d in list(coll):
            if d.users == 0: coll.remove(d)


def glow(s, p=1.4, edge=False, noise=None):
    """Additive glow material. s=strength. p=core falloff power (higher = thinner bright core).
    edge=True: fresnel rim instead of core. noise=(scale, w, lo, hi) multiplies a wispy mask."""
    m = bpy.data.materials.new('g'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); add = N.new('ShaderNodeAddShader'); em = N.new('ShaderNodeEmission'); tr = N.new('ShaderNodeBsdfTransparent')
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5
    f = lw.outputs['Facing']
    if not edge:
        inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L.new(f, inv.inputs[1]); f = inv.outputs[0]
    pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; L.new(f, pw.inputs[0]); pw.inputs[1].default_value = p
    mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; L.new(pw.outputs[0], mul.inputs[0]); mul.inputs[1].default_value = s
    v = mul.outputs[0]
    if noise:
        sc_, w, lo, hi = noise
        tc = N.new('ShaderNodeTexCoord'); nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'
        nz.inputs['Scale'].default_value = sc_; nz.inputs['Detail'].default_value = 4; nz.inputs['W'].default_value = w
        L.new(tc.outputs['Object'], nz.inputs['Vector'])
        mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = lo; mr.inputs[2].default_value = hi; L.new(nz.outputs['Fac'], mr.inputs[0])
        m2 = N.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; L.new(v, m2.inputs[0]); L.new(mr.outputs[0], m2.inputs[1]); v = m2.outputs[0]
    sm = N.new('ShaderNodeMath'); sm.operation = 'MULTIPLY'; L.new(v, sm.inputs[0]); sm.inputs[1].default_value = .42; v = sm.outputs[0]
    L.new(v, em.inputs['Strength']); em.inputs['Color'].default_value = (1, 1, 1, 1)
    L.new(em.outputs[0], add.inputs[0]); L.new(tr.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])
    return m


def link(ob, mat):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat); return ob


def tube(pts, rad, s, p=1.4, noise=None):
    if len(pts) < 2: return
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1.0; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, q in enumerate(pts):
        sp.points[i].co = (q[0], q[1], q[2], 1); sp.points[i].radius = max(1e-4, rad[i] if isinstance(rad, (list, tuple)) else rad)
    return link(bpy.data.objects.new('c', cu), glow(s, p, noise=noise))


def sphere(c, r, s, p=1.0, edge=False, noise=None, sc=(1, 1, 1), sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=c)
    ob = bpy.context.object; ob.scale = sc
    for f in ob.data.polygons: f.use_smooth = True
    ob.data.materials.append(glow(s, p, edge, noise)); return ob


def cone(base, h, r, s, p=.6, tilt=0, verts=6):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=0, depth=h, location=(base[0] + math.sin(tilt) * h / 2, 0, base[2] + math.cos(tilt) * h / 2), rotation=(0, tilt, 0))
    ob = bpy.context.object; ob.data.materials.append(glow(s, p)); return ob


def circ(r, n=64, a0=0, a1=TAU, y=0, cx=0, cz=0, sy=1.0):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * r, y, cz + math.sin(a0 + (a1 - a0) * i / n) * r * sy) for i in range(n + 1)]


ease = lambda t: 1 - (1 - min(1, max(0, t))) ** 3
cl = lambda t: min(1, max(0, t))
fade = lambda u, a=.55: 1 - cl((u - a) / (1 - a))


# ---------------- parts: f(u, i) builds frame u∈[0,1] ----------------
def p_slash(u, i):
    hd = math.radians(160) - math.radians(250) * ease(u * 1.5); tl = math.radians(160) + math.radians(30) * 0 - 0
    span = math.radians(150) * min(1, u * 3 + .2)
    n = 48; a0 = hd + span
    for k, (R, w, s) in enumerate([(.82, .13, 4.5), (.72, .05, 3), (.9, .022, 2.2)]):
        pts = [(math.cos(a0 - (a0 - hd) * j / n) * R, 0, math.sin(a0 - (a0 - hd) * j / n) * R * .78) for j in range(n + 1)]
        rad = [w * (j / n) ** 1.6 * fade(u, .45) + .002 for j in range(n + 1)]
        tube(pts, rad, s * fade(u, .5), 1.2)
    rnd = random.Random(int(u * 99))
    hx, hz = math.cos(hd) * .82, math.sin(hd) * .82 * .78
    for k in range(6):
        a = rnd.uniform(0, TAU); d = rnd.uniform(.05, .25) * (1 + u)
        tube([(hx + math.cos(a) * d, 0, hz + math.sin(a) * d), (hx + math.cos(a) * (d + .08), 0, hz + math.sin(a) * (d + .08))], .008, 3 * fade(u, .3))


def p_claw(u, i):
    for k in range(3):
        o = (k - 1) * .3; t = cl((u * 1.8 - k * .14) / .45); fd = fade(u, .55)
        if t <= 0: continue
        n = 24; pts = []; rad = []
        for j in range(n + 1):
            q = j / n * t; x = -.75 + 1.5 * q; z = .75 - 1.5 * q
            pts.append((x + o * .7, 0, z + o * .7 + math.sin(q * math.pi) * .08)); rad.append(.055 * math.sin(math.pi * j / n) ** .7 * fd + .002)
        tube(pts, rad, 4.5 * fd, 1.3)


def p_beam(u, i):
    ph = u * TAU
    tube([(-2.1, 0, 0), (2.1, 0, 0)], .12 + .02 * math.sin(ph * 2), 3.2, 2.2)
    tube([(-2.1, 0, 0), (2.1, 0, 0)], .3 + .03 * math.sin(ph * 3), .45, 1.6, noise=(2.5, u * 3, .3, .8))
    for k in range(3):
        n = 120; pts = []
        for j in range(n + 1):
            x = -2.1 + 4.2 * j / n; a = x * 5 - ph * 2 + k * TAU / 3
            pts.append((x, math.sin(a) * .32, math.cos(a) * .32))
        tube(pts, .02, 2.4, 1.4)


def p_orb(u, i):
    ph = u * TAU
    sphere((0, 0, 0), .42 + .02 * math.sin(ph * 2), .9, .9, noise=(3, u * 2, .3, .8))
    sphere((0, 0, 0), .26, 4.5, .8)
    sphere((0, 0, 0), .5, 1.6, 2.5, edge=True)
    for k, (tx, ty) in enumerate([(.5, .2), (-.4, .9)]):
        pts = []
        for j in range(97):
            a = j / 96 * TAU + ph * (1 if k else -1)
            v = Vector((math.cos(a) * .7, math.sin(a) * .7, 0)); v.rotate(__import__('mathutils').Euler((tx + 1.2, ty, 0)))
            pts.append(tuple(v))
        tube(pts, .012, 3)
    for k in range(6):
        a = ph * 2 + k * TAU / 6; sphere((math.cos(a) * .62, -.1, math.sin(a) * .62 * .5), .03, 5, .5, sub=1)


def p_burst(u, i):
    e = ease(u * 1.3); fd = (1 - u) ** 1.4
    sphere((0, 0, 0), .15 + .7 * e, 1.6 * fd, 1.1, noise=(2.6, u * 1.5, .35, .85))
    if u < .35: sphere((0, 0, 0), .25 + .4 * e, 4 * (1 - u / .35), 1.8)
    rnd = random.Random(7)
    for k in range(16):
        a = k / 16 * TAU + rnd.uniform(-.15, .15); r0 = .2 + .65 * e; L = (.35 + rnd.uniform(0, .25)) * (1 - u)
        if L < .01: continue
        tube([(math.cos(a) * r0, 0, math.sin(a) * r0), (math.cos(a) * (r0 + L), 0, math.sin(a) * (r0 + L))], [.03 * fd + .002, .002], 4 * fd, 1.2)


def p_shock(u, i):
    e = ease(u); fd = (1 - u) ** 1.2
    tube(circ(.1 + .85 * e, 96), .06 * fd + .006, 4 * fd, 1.2, noise=(5, 1.3, .2, .6))
    tube(circ(.05 + .7 * ease(u * .9), 96), .02 * fd + .003, 3 * fd, 1.5)
    if u < .3: sphere((0, 0, 0), .2 + .5 * u, 3 * (1 - u / .3), 1.5)


def p_spike(u, i):
    rnd = random.Random(3); g = ease(u / .25) if u < .25 else 1; sh = 1 - cl((u - .7) / .3)
    for k in range(7):
        x = rnd.uniform(-.75, .75); h = rnd.uniform(.7, 1.6) * (1.2 - abs(x)) * g * (.3 + .7 * sh); t = x * .45 + rnd.uniform(-.15, .15)
        if h < .02: continue
        cone((x, 0, -.9), h, .09 + .07 * rnd.random(), (2.2 + 1.5 * rnd.random()) * (.4 + .6 * sh), .4, t, verts=5)
    if u < .3: sphere((0, 0, -.95), .5 * ease(u / .3) + .05, 3 * (1 - u / .3), 1, sc=(1.5, 1, .4))


def p_tornado(u, i):
    ph = u * TAU
    for k in range(7):
        n = 80; pts = []; rad = []
        for j in range(n + 1):
            t = j / n; z = -.95 + 1.9 * t; R = .08 + .62 * t ** 1.3
            a = t * 9 + ph * 2 + k * TAU / 7
            pts.append((math.cos(a) * R, math.sin(a) * R, z)); rad.append(.012 + .03 * math.sin(math.pi * t))
        tube(pts, rad, 1.5, 1.4)
    sphere((0, 0, 0), .5, .35, 1.2, noise=(3, u * 1.2, .4, .75), sc=(.8, .8, 1.9))


def p_bolt(u, i):
    rnd = random.Random(int(i / 2) * 31 + 5); fl = [1, .35, .9, .2, .8, .5, 1, .3, .7, .15, .6, .3, .45, .1, .25, .05][i]

    def seg(a, b, d, depth):
        if depth == 0: return [a, b]
        m = ((a[0] + b[0]) / 2 + rnd.uniform(-d, d), 0, (a[2] + b[2]) / 2 + rnd.uniform(-d * .3, d * .3))
        return seg(a, m, d / 2, depth - 1)[:-1] + seg(m, b, d / 2, depth - 1)
    main = seg((rnd.uniform(-.2, .2), 0, 1.05), (rnd.uniform(-.15, .15), 0, -1), .55, 6)
    tube(main, .03, 6 * fl, 1.6); tube(main, .09, 1.2 * fl, .6)
    for b in range(3):
        j = rnd.randint(8, 50); a = main[j]; L = rnd.uniform(.3, .6); ang = rnd.choice([-1, 1]) * rnd.uniform(.4, 1.1)
        br = seg(a, (a[0] + math.sin(ang) * L, 0, a[2] - math.cos(ang) * L), .2, 4)
        tube(br, .014, 4 * fl, 1.6)
    sphere((main[-1][0], 0, -1), .25, 3 * fl, 1, sc=(1.6, 1, .5))


def p_circle(u, i):
    for r, w, s in [(.96, .012, 3), (.9, .007, 2.6), (.62, .01, 3), (.56, .005, 2), (.24, .008, 3)]: tube(circ(r, 160), w, s, 1)
    for k in range(2):
        pts = [(math.cos(TAU * j / 3 + k * math.pi / 3 + math.pi / 2) * .62, 0, math.sin(TAU * j / 3 + k * math.pi / 3 + math.pi / 2) * .62) for j in range(4)]
        tube(pts, .007, 2.6, 1)
    rnd = random.Random(11)
    for g in range(24):  # rune glyphs in the outer band
        a = g / 24 * TAU; ca, sa = math.cos(a), math.sin(a)
        def P(x, y): r = .93 + y * .045; aa = a + x * .045; return (math.cos(aa) * r, 0, math.sin(aa) * r)
        for st in range(3):
            x0, y0 = rnd.uniform(-1, 1), rnd.uniform(-1, 1); x1, y1 = rnd.uniform(-1, 1), rnd.uniform(-1, 1)
            tube([P(x0 * .55, y0 * .32), P(x1 * .55, y1 * .32)], .0045, 3, 1)
    for k in range(6):
        a = k / 6 * TAU + math.pi / 2; tube(circ(.07, 32, cx=math.cos(a) * .62, cz=math.sin(a) * .62), .005, 2.6, 1)
    for k in range(12):
        a = k / 12 * TAU; tube([(math.cos(a) * .25, 0, math.sin(a) * .25), (math.cos(a) * .55, 0, math.sin(a) * .55)], .003, 1.4, 1)


def p_vortex(u, i):
    ph = u * TAU / 5
    for k in range(5):
        n = 70; pts = []; rad = []
        for j in range(n + 1):
            t = j / n; r = .04 + .92 * t; a = -t * 5.2 + k * TAU / 5 + ph
            pts.append((math.cos(a) * r, 0, math.sin(a) * r)); rad.append(.05 * math.sin(math.pi * t ** .7) + .003)
        tube(pts, rad, 2.6, 1.1)
    sphere((0, 0, 0), .22, 4, 1.2)


def p_flame(u, i):
    ph = u * TAU; rnd = random.Random(5)
    for k in range(9):
        x0 = rnd.uniform(-.45, .45); H = rnd.uniform(1.0, 1.75) * (1 - abs(x0)); f = rnd.uniform(1.5, 3); ofs = rnd.uniform(0, TAU)
        n = 30; pts = []; rad = []
        for j in range(n + 1):
            t = j / n; z = -.95 + H * t
            pts.append((x0 * (1 - t * .6) + math.sin(t * f * 3 + ph * (1 + k % 3) + ofs) * .09 * t, rnd.uniform(-.05, .05), z)); rad.append((.2 - .06 * abs(x0)) * (1 - t) ** .8 + .004)
        tube(pts, rad, .55 + .45 * rnd.random(), 1.5, noise=(4, u * 2 + k, .3, .8))
    sphere((0, 0, -.65), .3, 1.6, 1.4, sc=(1.2, 1, 1))
    for k in range(10):
        z = -.8 + ((rnd.random() + u) % 1) * 1.8; x = rnd.uniform(-.5, .5) + math.sin(z * 4 + k) * .1
        sphere((x, -.2, z), .02, 4 * (1 - (z + .8) / 1.8), .5, sub=1)


def p_splash(u, i):
    rnd = random.Random(9)
    for k in range(22):
        a = rnd.uniform(-1.25, 1.25); v = rnd.uniform(1.6, 2.6); vx, vz = math.sin(a) * v * .55, math.cos(a) * v; t = u * 1.15
        x, z = vx * t, -.85 + vz * t - 2.4 * t * t; x2, z2 = vx * (t - .05), -.85 + vz * (t - .05) - 2.4 * (t - .05) ** 2
        if z < -1: continue
        tube([(x2, 0, z2), (x, 0, z)], [.004, .035 * (1 - u * .6)], 3.2 * fade(u, .6), 1)
    tube(circ(.2 + .7 * ease(u), 64, sy=.25, cz=-.88), .03 * (1 - u) + .004, 3 * (1 - u), 1.2)
    if u < .35: sphere((0, 0, -.85), .4 * ease(u / .35) + .05, 3 * (1 - u / .35), .8, sc=(1.6, 1, .6))


def p_smoke(u, i):
    e = ease(u * 1.2)
    sphere((0, 0, 0), .25 + .6 * e, 1.6 * (1 - u) ** 1.3, .25, noise=(2.2, u * .8 + 3, .35, .72), sub=4)


def p_shield(u, i):
    g = ease(u / .3) if u < .3 else 1; pl = 1 + .15 * math.sin(u * TAU * 2)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.85 * (.6 + .4 * g))
    ob = bpy.context.object; wm = ob.modifiers.new('w', 'WIREFRAME'); wm.thickness = .014
    ob.data.materials.append(glow(3 * g * pl, .8))
    sphere((0, 0, 0), .86 * (.6 + .4 * g), 1.2 * g * pl, 3, edge=True)
    band = -.9 + 1.8 * ((u * 1.5) % 1)
    tube(circ(math.sqrt(max(0, .86 ** 2 - band ** 2)) * (.6 + .4 * g), 64, sy=.25, cz=band), .012, 3 * g, 1)


def p_pillar(u, i):
    tube([(0, 0, -1), (0, 0, 1)], .26, .5, 2.6, noise=(3, u * 2, .3, .8))
    tube([(0, 0, -1), (0, 0, 1)], .08, 2.6, 1.8)
    for k in range(4):
        z = -1 + ((k / 4 + u) % 1) * 2; s = math.sin(math.pi * (z + 1) / 2)
        tube(circ(.3 + .1 * s, 48, sy=.22, cz=z), .012, 3 * s, 1)
    tube(circ(.55, 64, sy=.22, cz=-.95), .02, 2.5, 1)


def p_spark(u, i):
    rnd = random.Random(21); e = ease(u)
    for k in range(22):
        a = rnd.uniform(0, TAU); sp = rnd.uniform(.5, 1); r0 = .05 + .85 * e * sp; L = .3 * (1 - u) * sp
        if L < .01: continue
        tube([(math.cos(a) * r0, 0, math.sin(a) * r0), (math.cos(a) * (r0 + L), 0, math.sin(a) * (r0 + L))], [.016 * (1 - u) + .002, .002], 5 * (1 - u * .8), 1.4)


def p_star(u, i):
    s = math.sin(math.pi * u) ** 1.2
    for a, L in [(0, .95), (math.pi / 2, .95), (math.pi / 4, .45), (3 * math.pi / 4, .45)]:
        tube([(-math.cos(a) * L * s, 0, -math.sin(a) * L * s), (0, 0, 0), (math.cos(a) * L * s, 0, math.sin(a) * L * s)], [.003, .05 * s + .003, .003], 5 * s, 1.4)
    sphere((0, 0, 0), .12 * s + .01, 5 * s, 1)


def p_leaf(u, i):
    a = u * TAU
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=.6)
    ob = bpy.context.object; ob.scale = (1, .08, .38); ob.rotation_euler = (a, math.sin(a) * .8, a * .5)
    ob.data.materials.append(glow(1.6, .3))
    tube([(-.6, 0, 0), (.6, 0, 0)], .015, 3, 1).rotation_euler = (a, math.sin(a) * .8, a * .5)


def p_comet(u, i):
    ph = u * TAU
    sphere((.62, 0, 0), .2, 5, .8); sphere((.62, 0, 0), .34, 1.6, .5)
    for k in range(5):
        n = 40; pts = []; rad = []
        for j in range(n + 1):
            t = j / n; x = .62 - t * 1.6; pts.append((x, 0, math.sin(t * 6 + ph + k * 1.3) * .07 * t + (k - 2) * .04 * t)); rad.append(.12 * (1 - t) ** 1.2 + .003)
        tube(pts, rad, 1.6, .9)


def p_crack(u, i):
    rnd = random.Random(4); g = ease(u / .45); fd = fade(u, .55)
    for k in range(7):
        a = k / 7 * TAU + rnd.uniform(-.3, .3); pts = [(0, 0, 0)]; x = z = 0; L = rnd.uniform(.6, .95) * g
        for j in range(8):
            a += rnd.uniform(-.5, .5); x += math.cos(a) * L / 8; z += math.sin(a) * L / 8; pts.append((x, 0, z))
        tube(pts, [.03 * (1 - j / 9) + .004 for j in range(9)], 3.5 * fd, 1.2)
        if g > .5:
            j = 4; b = pts[j]; aa = a + rnd.choice([-1, 1]) * .8
            tube([b, (b[0] + math.cos(aa) * .25 * g, 0, b[2] + math.sin(aa) * .25 * g)], [.015, .003], 3 * fd)
    sphere((0, 0, 0), .2, 3 * fd, 1)


def p_bubble(u, i):
    sphere((0, 0, 0), .8, 3.2, 2.2, edge=True); sphere((-.3, -.5, .35), .12, 4, 1, sc=(1.3, 1, .7)); sphere((.32, -.5, -.38), .05, 3, 1)


# name: (fn, frames, render w, h, ortho, out w, h)
P = {'slash': (p_slash, 16, 192, 192, 2.0, 128, 128), 'claw': (p_claw, 12, 192, 192, 2.0, 128, 128), 'beam': (p_beam, 16, 384, 96, 4.2, 256, 64),
     'orb': (p_orb, 16, 192, 192, 2.0, 128, 128), 'burst': (p_burst, 16, 192, 192, 2.0, 128, 128), 'shock': (p_shock, 16, 192, 192, 2.0, 128, 128),
     'spike': (p_spike, 16, 192, 192, 2.0, 128, 128), 'tornado': (p_tornado, 16, 192, 192, 2.0, 128, 128), 'bolt': (p_bolt, 16, 192, 192, 2.1, 128, 128),
     'circle': (p_circle, 1, 384, 384, 2.0, 256, 256), 'vortex': (p_vortex, 16, 192, 192, 2.0, 128, 128), 'flame': (p_flame, 16, 192, 192, 2.0, 128, 128),
     'splash': (p_splash, 16, 192, 192, 2.0, 128, 128), 'smoke': (p_smoke, 16, 192, 192, 2.0, 128, 128), 'shield': (p_shield, 16, 192, 192, 2.0, 128, 128),
     'pillar': (p_pillar, 16, 192, 192, 2.0, 128, 128), 'spark': (p_spark, 12, 192, 192, 2.0, 128, 128), 'star': (p_star, 8, 128, 128, 2.0, 64, 64),
     'leaf': (p_leaf, 8, 96, 96, 1.6, 64, 64), 'comet': (p_comet, 8, 192, 192, 2.0, 128, 128), 'crack': (p_crack, 12, 192, 192, 2.0, 128, 128),
     'bubble': (p_bubble, 1, 128, 128, 2.0, 64, 64)}

if __name__ == '__main__':
    for name, (fn, n, w, h, orth, ow, oh) in P.items():
        if ONLY and name not in ONLY: continue
        sc = scene_setup(w, h, orth)
        for i in range(n):
            clear(); u = i / max(1, n - 1) if n > 1 else 0
            if name in ('beam', 'orb', 'tornado', 'vortex', 'flame', 'pillar', 'leaf', 'comet'): u = i / n  # loops
            fn(u, i)
            sc.render.filepath = os.path.join(OUT, f'{name}_{i:02d}.png'); bpy.ops.render.render(write_still=True)
        print('DONE', name, flush=True)
