# Gothic cathedral duel arena (PokeBorne-like) built procedurally in Blender, then
#   preview: render a third-person preview still
#   bake:    bake lighting (floor lightmap + architecture atlas) and export GLB + textures for three.js
# usage: python3 arena3d.py THEME MODE OUTDIR [RES]
#   THEME: dungeon | crimson | cosmic
import bpy, bmesh, math, random, sys, os, json
from mathutils import Vector, Matrix, Euler

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
TH, MODE, OUT = A[0], A[1], A[2]
RES = int(A[3]) if len(A) > 3 else 2048
os.makedirs(OUT, exist_ok=True)
random.seed(11)

T = {
    'dungeon': dict(sun=(1.0, .78, .52), sunE=7.5, sunEl=36, sunAz=12, sky=(.035, .06, .12), skyE=1.0,
                    stone=(.42, .40, .37), stone2=(.30, .29, .29), ban=(.42, .05, .05), glass='warm', candle=(1, .55, .2)),
    'crimson': dict(sun=(1.0, .28, .2), sunE=5.0, sunEl=30, sunAz=-18, sky=(.08, .015, .02), skyE=1.0,
                    stone=(.36, .31, .30), stone2=(.25, .21, .21), ban=(.08, .06, .07), glass='blood', candle=(1, .35, .15)),
    'cosmic': dict(sun=(.62, .5, 1.0), sunE=6.0, sunEl=48, sunAz=25, sky=(.05, .03, .12), skyE=1.4,
                   stone=(.33, .32, .40), stone2=(.22, .21, .30), ban=(.18, .08, .35), glass='astral', candle=(.6, .5, 1)),
}[TH]

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = (int(A[4]) if len(A) > 4 else 64) if MODE == 'preview' else 128
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 3
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Punchy'
except Exception: pass

W = bpy.data.worlds.new('W'); sc.world = W; W.use_nodes = True
W.node_tree.nodes['Background'].inputs[0].default_value = (*T['sky'], 1)
W.node_tree.nodes['Background'].inputs[1].default_value = T['skyE']

COL = sc.collection
ARCH, GLASS, FLOOR = [], [], []
MARK = {'flame': [], 'window': [], 'rose': None, 'chand': None}


# ---------------- materials ----------------
def nodes(m):
    m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return nt, nt.nodes, nt.links


def mat_stone(name, base, base2, brick=True, scale=1.0):
    m = bpy.data.materials.new(name); nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Roughness'].default_value = .88
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
    L.new(tc.outputs['Object'], mp.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.2; nz.inputs['Detail'].default_value = 8
    L.new(mp.outputs[0], nz.inputs[0])
    nz2 = N.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 14; nz2.inputs['Detail'].default_value = 4
    L.new(mp.outputs[0], nz2.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*base2, 1); ramp.color_ramp.elements[1].color = (*base, 1)
    ramp.color_ramp.elements[0].position = .35; ramp.color_ramp.elements[1].position = .68
    L.new(nz.outputs['Fac'], ramp.inputs[0])
    mul = N.new('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs[0].default_value = .35
    L.new(ramp.outputs[0], mul.inputs[6]); L.new(nz2.outputs['Color'], mul.inputs[7])
    col = mul.outputs[2]
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .35
    if brick:
        br = N.new('ShaderNodeTexBrick'); br.inputs['Scale'].default_value = 1.0
        br.inputs['Mortar Size'].default_value = .018; br.inputs['Brick Width'].default_value = .9; br.inputs['Row Height'].default_value = .42
        br.inputs['Color1'].default_value = (1, 1, 1, 1); br.inputs['Color2'].default_value = (.82, .8, .78, 1); br.inputs['Mortar'].default_value = (.25, .24, .24, 1)
        # walls: use XZ / YZ projection by object coords – brick node uses x,y so swap y<->z
        sep = N.new('ShaderNodeSeparateXYZ'); com = N.new('ShaderNodeCombineXYZ'); L.new(mp.outputs[0], sep.inputs[0])
        add = N.new('ShaderNodeMath'); add.operation = 'ADD'; L.new(sep.outputs[0], add.inputs[0]); L.new(sep.outputs[1], add.inputs[1])
        L.new(add.outputs[0], com.inputs[0]); L.new(sep.outputs[2], com.inputs[1]); L.new(com.outputs[0], br.inputs[0])
        m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = 1
        L.new(col, m2.inputs[6]); L.new(br.outputs['Color'], m2.inputs[7]); col = m2.outputs[2]
        L.new(br.outputs['Fac'], bump.inputs['Height'])
    else:
        L.new(nz2.outputs['Fac'], bump.inputs['Height'])
    L.new(col, bs.inputs['Base Color']); L.new(bump.outputs[0], bs.inputs['Normal']); L.new(bs.outputs[0], out.inputs[0])
    return m


def mat_flat(name, c, rough=.8, metal=0, em=None, emE=0):
    m = bpy.data.materials.new(name); nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial'); bs = N.new('ShaderNodeBsdfPrincipled')
    bs.inputs['Base Color'].default_value = (*c, 1); bs.inputs['Roughness'].default_value = rough; bs.inputs['Metallic'].default_value = metal
    if em: bs.inputs['Emission Color'].default_value = (*em, 1); bs.inputs['Emission Strength'].default_value = emE
    L.new(bs.outputs[0], out.inputs[0]); return m


def mat_glass(name, kind, rose=False):
    m = bpy.data.materials.new(name); nt, N, L = nodes(m)
    out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); em.inputs[1].default_value = 3.2 if rose else 2.4
    tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 3.2 if rose else 2.2
    L.new(tc.outputs['Object'], vo.inputs[0])
    ramp = N.new('ShaderNodeValToRGB'); cr = ramp.color_ramp
    pal = {'warm': [(.9, .18, .08), (.95, .62, .12), (.1, .3, .85), (.15, .55, .25), (.95, .85, .55)],
           'blood': [(.8, .03, .03), (.45, .0, .05), (.95, .3, .1), (.3, .02, .08), (.9, .55, .3)],
           'astral': [(.35, .1, .9), (.1, .4, 1.0), (.8, .3, 1.0), (.15, .9, .95), (.95, .85, 1.0)]}[kind]
    for i, c in enumerate(pal):
        e = cr.elements[i] if i < 2 else cr.elements.new(0)
        e.position = i / (len(pal) - 1); e.color = (*c, 1)
    cr.interpolation = 'CONSTANT'
    L.new(vo.outputs['Color'], ramp.inputs[0])
    # lead came (dark lines) from voronoi distance-to-edge
    vo2 = N.new('ShaderNodeTexVoronoi'); vo2.feature = 'DISTANCE_TO_EDGE'; vo2.inputs['Scale'].default_value = vo.inputs['Scale'].default_value
    L.new(tc.outputs['Object'], vo2.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .02; mr.inputs[2].default_value = .06
    L.new(vo2.outputs['Distance'], mr.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.01, .01, .01, 1)
    L.new(mr.outputs[0], mx.inputs[0]); L.new(ramp.outputs[0], mx.inputs[7])
    L.new(mx.outputs[2], em.inputs[0]); L.new(em.outputs[0], out.inputs[0])
    return m


M_WALL = mat_stone('wall', T['stone'], T['stone2'], True, .9)
M_COL = mat_stone('column', tuple(min(1, c * 1.08) for c in T['stone']), T['stone2'], False, 1.0)
M_DARK = mat_flat('dark', (.04, .035, .035), .9)
M_IRON = mat_flat('iron', (.06, .06, .065), .45, .9)
M_BAN = mat_flat('banner', T['ban'], .9)
M_GOLD = mat_flat('gold', (.8, .58, .2), .35, 1)
M_WAX = mat_flat('wax', (.85, .8, .68), .6)
M_FLAME = mat_flat('flame', (1, .6, .2), .5, 0, T['candle'], 25)
M_GLASS = mat_glass('glass', T['glass'])
M_ROSE = mat_glass('rose', T['glass'], True)
M_FLOOR = mat_flat('floorw', (.75, .75, .75), .9)


# ---------------- geometry helpers ----------------
def obj(name, me, mat, lst=ARCH):
    o = bpy.data.objects.new(name, me); COL.objects.link(o)
    if mat: o.data.materials.append(mat)
    lst.append(o); return o


def box(name, c, s, mat=M_WALL, lst=ARCH, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = obj(name, me, mat, lst); o.location = c; o.rotation_euler = rot; return o


def cyl(name, c, r, h, mat=M_COL, seg=16, lst=ARCH, rot=(0, 0, 0), r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = obj(name, me, mat, lst); o.location = c; o.rotation_euler = rot; return o


def boolean(target, cutters):
    for ct in cutters:
        md = target.modifiers.new('b', 'BOOLEAN'); md.object = ct; md.solver = 'EXACT'; md.operation = 'DIFFERENCE'
        ct.hide_render = True; ct.hide_viewport = True
    bpy.context.view_layer.objects.active = target
    for md in list(target.modifiers):
        with bpy.context.temp_override(object=target, active_object=target):
            bpy.ops.object.modifier_apply(modifier=md.name)
    for ct in cutters:
        if ct in ARCH: ARCH.remove(ct)
        bpy.data.objects.remove(ct)


def lancet(name, cx, cy, cz0, w, h, depth, axis):
    """pointed-arch window cutter (rect + two intersecting cylinders approximated by a pointed prism)"""
    bm = bmesh.new()
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, h)]
    # pointed arch: arc from right side to apex
    R = w * .85
    for i in range(1, 9):
        a = math.radians(180 - (180 - math.degrees(math.acos((R - w) / R))) * i / 8)
        pass
    # simpler: gothic point using two arcs centred at +-(R - w/2)
    arc = []
    cxr = -(R - w / 2)
    ang0 = 0; ang1 = math.acos((0 - cxr) / R) if abs(cxr / R) <= 1 else math.pi / 2
    apex = math.sqrt(max(0, R * R - cxr * cxr))
    for i in range(9):
        a = ang0 + (ang1 - ang0) * i / 8
        arc.append((cxr + R * math.cos(a), h + R * math.sin(a)))
    left = [(-x, y) for (x, y) in reversed(arc)]
    pts = [(-w / 2, 0), (w / 2, 0)] + arc + left[1:]
    verts2 = []
    for (x, y) in pts:
        if axis == 'x': verts2.append(((0, x, y)))
        else: verts2.append(((x, 0, y)))
    vs = [bm.verts.new(v) for v in verts2]
    f = bm.faces.new(vs)
    ext = bmesh.ops.extrude_face_region(bm, geom=[f])
    dv = (depth, 0, 0) if axis == 'x' else (0, depth, 0)
    bmesh.ops.translate(bm, vec=dv, verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); COL.objects.link(o)
    o.location = (cx - (depth / 2 if axis == 'x' else 0), cy - (depth / 2 if axis == 'y' else 0), cz0)
    return o, apex


# ---------------- build ----------------
X0, Y0, ZH = 10.5, 16.5, 17.0
# floor (lightmap target)
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=40, y_segments=60, size=1)
bmesh.ops.scale(bm, vec=(X0, Y0, 1), verts=bm.verts)
me = bpy.data.meshes.new('floor'); bm.to_mesh(me); bm.free()
floor = obj('floor', me, M_FLOOR, FLOOR)
uv0 = me.uv_layers.new(name='uv'); uv1 = me.uv_layers.new(name='lm')
for l in me.loops:
    v = me.vertices[l.vertex_index].co
    uv0.data[l.index].uv = (v.x / 4, v.y / 4)
    uv1.data[l.index].uv = ((v.x + Y0) / (2 * Y0), (v.y + Y0) / (2 * Y0))

# side walls with lancet windows
BAYS = [-12, -8, -4, 0, 4, 8, 12]
for side in (-1, 1):
    wl = box(f'wall{side}', (side * (X0 + .4), 0, ZH / 2), (.8, 2 * Y0 + 1.6, ZH))
    cuts = []
    for by in BAYS:
        c, apex = lancet(f'cut{side}{by}', side * (X0 + .4), by, 3.2, 2.0, 8.0, 2.4, 'x')
        cuts.append(c)
        MARK['window'].append(dict(x=side * X0, y=by, z0=3.2, z1=3.2 + 8 + apex, w=2.0, side=side))
        # glass + mullion + tracery
        g, _ = lancet(f'glass{side}{by}', side * (X0 + .55), by, 3.2, 2.0, 8.0, .05, 'x')
        g.data.materials.append(M_GLASS); GLASS.append(g)
        box(f'mull{side}{by}', (side * (X0 + .3), by, 3.2 + 4.6), (.14, .12, 9.0), M_WALL)
        box(f'tran{side}{by}', (side * (X0 + .3), by, 9.2), (.14, 2.0, .12), M_WALL)
        box(f'sill{side}{by}', (side * (X0 - .05), by, 3.05), (.5, 2.5, .3), M_WALL)
    boolean(wl, cuts)
# end walls
for end in (-1, 1):
    wl = box(f'end{end}', (0, end * (Y0 + .4), ZH / 2), (2 * X0 + 1.6, .8, ZH))
    cuts = []
    if end == 1:
        rc = cyl('rosecut', (0, Y0 + .4, 11.0), 3.6, 2.4, None, 48, ARCH, (math.radians(90), 0, 0))
        cuts.append(rc)
        g = cyl('roseglass', (0, Y0 + .6, 11.0), 3.6, .05, M_ROSE, 48, GLASS, (math.radians(90), 0, 0))
        MARK['rose'] = dict(x=0, y=Y0, z=11.0, r=3.6)
        # tracery: rings + spokes
        for r in (3.55, 1.25):
            bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.13, major_segments=48, minor_segments=8, location=(0, Y0 + .35, 11.0), rotation=(math.radians(90), 0, 0))
            t = bpy.context.active_object; t.data.materials.append(M_WALL); ARCH.append(t)
        for i in range(12):
            a = i / 12 * math.tau
            box(f'spoke{i}', (math.cos(a) * 2.4, Y0 + .35, 11 + math.sin(a) * 2.4), (2.3, .16, .14), M_WALL, rot=(0, -a, 0))
            bpy.ops.mesh.primitive_torus_add(major_radius=.55, minor_radius=.07, major_segments=24, minor_segments=6, location=(math.cos(a + .26) * 2.75, Y0 + .35, 11 + math.sin(a + .26) * 2.75), rotation=(math.radians(90), 0, 0))
            t = bpy.context.active_object; t.data.materials.append(M_WALL); ARCH.append(t)
        # lancets either side of rose
        for sx in (-6.5, 6.5):
            c, apex = lancet(f'ecut{sx}', sx, Y0 + .4, 4.0, 1.6, 7.5, 2.4, 'y'); cuts.append(c)
            g, _ = lancet(f'eglass{sx}', sx, Y0 + .55, 4.0, 1.6, 7.5, .05, 'y'); g.data.materials.append(M_GLASS); GLASS.append(g)
    door, apex = lancet(f'door{end}', 0, end * (Y0 + .4), 0, 4.2, 4.5, 2.4, 'y'); cuts.append(door)
    boolean(wl, cuts)
    box(f'doorfill{end}', (0, end * (Y0 + 1.0), 4), (4.4, .2, 8), M_DARK)
    # door frame mouldings
    for dx in (-2.35, 2.35):
        cyl(f'jamb{end}{dx}', (dx, end * (Y0 - .05), 2.3), .22, 4.6, M_COL, 12)
# ceiling + ribs
box('ceil', (0, 0, ZH + .3), (2 * X0 + 1.6, 2 * Y0 + 1.6, .6), M_WALL)
for by in BAYS + [-16, 16]:
    box(f'rib{by}', (0, by + 2 if by < 16 else by, ZH - .35), (2 * X0, .5, .6), M_COL)
for i, by in enumerate(BAYS):
    for d in (-1, 1):
        L = math.hypot(2 * X0, 4); a = math.atan2(4, 2 * X0) * d
        box(f'diag{by}{d}', (0, by, ZH - .45), (L, .3, .4), M_COL, rot=(0, 0, a))
# nave columns (outside gameplay radius 7.3) + pointed arcade arches between them
CX = 8.4
for side in (-1, 1):
    for i, cy in enumerate([-14, -10, -6, -2, 2, 6, 10, 14]):
        x = side * CX
        box(f'plinth{side}{i}', (x, cy, .35), (1.5, 1.5, .7), M_COL)
        box(f'plinth2{side}{i}', (x, cy, .85), (1.25, 1.25, .3), M_COL)
        cyl(f'col{side}{i}', (x, cy, 6.0), .5, 10.4, M_COL, 20)
        for k in range(4):
            a = k * math.pi / 2 + math.pi / 4
            cyl(f'shaft{side}{i}{k}', (x + math.cos(a) * .5, cy + math.sin(a) * .5, 6.0), .17, 10.4, M_COL, 10)
        box(f'cap{side}{i}', (x, cy, 11.35), (1.35, 1.35, .5), M_COL)
        box(f'cap2{side}{i}', (x, cy, 11.75), (1.6, 1.6, .3), M_COL)
        # column also reaches the vault
        cyl(f'upper{side}{i}', (x, cy, 14.5), .32, 5.2, M_COL, 12)
    # arcade arches (pointed) spanning y between columns
    for cy in [-12, -8, -4, 0, 4, 8, 12]:
        for t in range(15):
            a0 = t / 14 * math.pi
            yy = cy - 2.0 * math.cos(a0); zz = 11.9 + 2.3 * math.sin(a0)
            box(f'arch{side}{cy}{t}', (side * CX, yy, zz), (.7, .55, .45), M_COL, rot=(-math.atan2(math.cos(a0) * 2.3, math.sin(a0) * 2.0) * 0 + (a0 - math.pi / 2), 0, 0))
        box(f'spandrel{side}{cy}', (side * CX, cy, 15.4), (.6, 4.0, 2.4), M_WALL)
# dais with steps at far end + altar + throne
for k in range(3):
    box(f'step{k}', (0, 12.2 + k * .7 + (2.2 - k * .7) / 2 + 0.0, .18 + k * .36), (14 - k * 1.4, 4.4 - k * 1.4 + 2.0, .36), M_COL)
box('altar', (0, 14.6, 1.55), (4.2, 1.6, 1.1), M_COL)
box('altartop', (0, 14.6, 2.15), (4.6, 1.9, .16), M_GOLD)
box('throneback', (0, 15.6, 3.2), (2.2, .4, 4.2), M_DARK)
for k, sx in enumerate((-5.6, 5.6)):
    box(f'statueb{k}', (sx, 14.6, 1.6), (1.6, 1.6, 2.2), M_COL)
    cyl(f'statue{k}', (sx, 14.6, 4.1), .55, 2.8, M_COL, 14, r2=.4)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.55, location=(sx, 14.6, 5.9)); s = bpy.context.active_object; s.data.materials.append(M_COL); ARCH.append(s)
    box(f'sword{k}', (sx + (.55 if sx < 0 else -.55), 14.3, 4.4), (.12, .12, 3.6), M_IRON)
    box(f'wing{k}', (sx, 15.0, 5.3), (2.6, .2, 1.6), M_COL, rot=(0, (-.4 if sx < 0 else .4), 0))
# candles: on altar, steps and column plinths
def candle(x, y, z, h=None):
    h = h or random.uniform(.25, .6)
    cyl('cand', (x, y, z + h / 2), .07, h, M_WAX, 8)
    MARK['flame'].append((x, y, z + h + .09))
for i in range(9): candle(-1.8 + i * .45, 14.3 + random.uniform(-.25, .25), 2.23)
for k in range(28):
    a = random.uniform(-1, 1); candle(a * 6.2, 12.0 + random.uniform(-.2, .3), .36, random.uniform(.2, .5))
for side in (-1, 1):
    for cy in [-14, -10, -6, -2, 2, 6, 10, 14]:
        for k in range(3): candle(side * (CX - .45 + random.uniform(-.2, .2)), cy + random.uniform(-.5, .5), 1.0)
# candelabra stands (tall) along the nave
for side in (-1, 1):
    for cy in (-8, 0, 8):
        x = side * 6.9
        cyl('stand', (x, cy, 1.2), .06, 2.4, M_IRON, 8)
        cyl('standb', (x, cy, .1), .35, .2, M_IRON, 12)
        box('standarm', (x, cy, 2.35), (.9, .08, .06), M_IRON)
        for dx in (-.42, 0, .42): candle(x + dx, cy, 2.4, .3)
# banners hanging on the columns facing the nave
for side in (-1, 1):
    for cy in [-10, -2, 6]:
        x = side * (CX - .62)
        bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=10, size=1)
        for v in bm.verts:
            u = (v.co.x + 1) / 2; t = (v.co.y + 1) / 2
            v.co = Vector((0, (u - .5) * 1.5, 3.2 * t + (0 if .3 < u < .7 else 0)))
            if t < .02: v.co.z -= (.45 if abs(u - .5) < .1 else 0)
            v.co.x = math.sin(t * 5 + cy) * .05
        me = bpy.data.meshes.new('ban'); bm.to_mesh(me); bm.free()
        o = obj('banner', me, M_BAN); o.location = (x, cy, 6.8)
        box('banrod', (x, cy, 10.05), (.08, 1.8, .08), M_GOLD)
        box('banemb', (x - side * .02, cy, 8.6), (.02, .5, .7), M_GOLD)
# hanging chandelier above the arena centre (iron ring with candles)
bpy.ops.mesh.primitive_torus_add(major_radius=2.6, minor_radius=.08, major_segments=40, minor_segments=6, location=(0, 1.0, 11.0))
t = bpy.context.active_object; t.data.materials.append(M_IRON); ARCH.append(t)
bpy.ops.mesh.primitive_torus_add(major_radius=1.4, minor_radius=.06, major_segments=30, minor_segments=6, location=(0, 1.0, 10.6))
t = bpy.context.active_object; t.data.materials.append(M_IRON); ARCH.append(t)
for i in range(4):
    a = i / 4 * math.tau
    box('chain', (math.cos(a) * 1.3, 1.0 + math.sin(a) * 1.3, 14.0), (.05, .05, 6.0), M_IRON, rot=(math.sin(a) * .21, -math.cos(a) * .21, 0))
for i in range(16):
    a = i / 16 * math.tau; candle(math.cos(a) * 2.6, 1.0 + math.sin(a) * 2.6, 11.08, .22)
MARK['chand'] = dict(x=0, y=1.0, z=11.0, r=2.6)
# rubble along the walls
for k in range(70):
    side = random.choice((-1, 1)); y = random.uniform(-15.5, 15.5)
    x = side * random.uniform(9.2, 10.3)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(.12, .45), location=(x, y, .1))
    r = bpy.context.active_object; r.scale = (1, random.uniform(.7, 1.3), random.uniform(.4, .8))
    r.rotation_euler = (random.random(), random.random(), random.random()); r.data.materials.append(M_COL); ARCH.append(r)
# a thin worn ring inlay marking the duel circle (r=7.3)
bpy.ops.mesh.primitive_torus_add(major_radius=7.45, minor_radius=.07, major_segments=96, minor_segments=4, location=(0, 0, .0))
t = bpy.context.active_object; t.scale = (1, 1, .25); t.data.materials.append(M_GOLD if TH != 'crimson' else M_IRON); ARCH.append(t)

# ---------------- lights ----------------
sd = bpy.data.lights.new('sun', 'SUN'); sd.energy = T['sunE']; sd.color = T['sun']; sd.angle = math.radians(1.2)
sun = bpy.data.objects.new('sun', sd); COL.objects.link(sun)
el, az = math.radians(T['sunEl']), math.radians(T['sunAz'])
dirv = Vector((math.cos(el) * math.cos(az), math.cos(el) * math.sin(az), -math.sin(el)))  # light travels toward +x
sun.rotation_euler = (-dirv).to_track_quat('Z', 'Y').to_euler()
for (x, y, z) in MARK['flame'][::3]:
    pd = bpy.data.lights.new('c', 'POINT'); pd.energy = 14; pd.color = T['candle']; pd.shadow_soft_size = .1
    p = bpy.data.objects.new('c', pd); COL.objects.link(p); p.location = (x, y, z + .1)
for (x, y, z) in MARK['flame']:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.05, location=(x, y, z)); f = bpy.context.active_object
    f.scale = (1, 1, 1.8); f.data.materials.append(M_FLAME); f.visible_shadow = False; f['flame'] = 1
for g in GLASS: g.visible_shadow = False

meta = dict(theme=TH, sun=list(dirv), sunColor=T['sun'], X0=X0, Y0=Y0, ZH=ZH, windows=MARK['window'], rose=MARK['rose'],
            flames=[list(f) for f in MARK['flame']], chand=MARK['chand'], candle=T['candle'])

if MODE == 'preview':
    cd = bpy.data.cameras.new('cam'); cd.lens = 24
    cam = bpy.data.objects.new('cam', cd); COL.objects.link(cam); sc.camera = cam
    cam.location = (0.6, -11.5, 5.2)
    cam.rotation_euler = (Vector((0, 3, 2.2)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
    # volumetric god rays for the preview only
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, ZH / 2)); v = bpy.context.active_object; v.scale = (2 * X0, 2 * Y0, ZH)
    vm = bpy.data.materials.new('vol'); nt, N, L = nodes(vm); out = N.new('ShaderNodeOutputMaterial'); vs = N.new('ShaderNodeVolumePrincipled')
    vs.inputs['Density'].default_value = .012; L.new(vs.outputs[0], out.inputs['Volume']); v.data.materials.append(vm)
    sc.render.resolution_x, sc.render.resolution_y = (int(A[3]) if len(A) > 3 else 540), int((int(A[3]) if len(A) > 3 else 540) * 1.6)
    sc.render.filepath = f'{OUT}/preview_{TH}.png'
    bpy.ops.render.render(write_still=True)
    print('PREVIEW DONE'); sys.exit(0)

# ---------------- bake ----------------
sc.cycles.samples = int(A[4]) if len(A) > 4 else 96
sc.render.bake.margin = 6
def setimg(o, img):
    for m in o.data.materials:
        if not m or not m.use_nodes: continue
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; m.node_tree.nodes.active = n


# 1) floor lightmap: top-down orthographic render where only the floor is visible to the camera
#    (everything else still casts shadows and bounces light). Encoded: png = sRGB(radiance * 0.35)
LMR = int(A[5]) if len(A) > 5 else 1024
for o in sc.objects:
    if o.type == 'MESH' and o is not floor: o.visible_camera = False
cd = bpy.data.cameras.new('lmcam'); cd.type = 'ORTHO'; cd.ortho_scale = 2 * Y0; cd.clip_start = .1; cd.clip_end = 100
lc = bpy.data.objects.new('lmcam', cd); COL.objects.link(lc); lc.location = (0, 0, 40); lc.rotation_euler = (0, 0, 0); sc.camera = lc
sc.render.resolution_x = sc.render.resolution_y = LMR; sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'
try: sc.view_settings.look = 'None'
except Exception: pass
sc.view_settings.exposure = math.log2(.35)
sc.cycles.samples = int(A[6]) if len(A) > 6 else 48
sc.render.filepath = f'{OUT}/lm_{TH}.png'; sc.render.image_settings.file_format = 'PNG'
bpy.ops.render.render(write_still=True)
sc.view_settings.exposure = 0
for o in sc.objects:
    if o.type == 'MESH': o.visible_camera = True
sc.cycles.samples = int(A[4]) if len(A) > 4 else 96
print('LM DONE', flush=True)

# 2) architecture atlas: join everything, pack UVs, separate glass/flames back, bake COMBINED
arch_objs = [o for o in ARCH if o.name in bpy.data.objects]
bpy.ops.object.select_all(action='DESELECT')
for o in arch_objs: o.select_set(True)
bpy.context.view_layer.objects.active = arch_objs[0]
bpy.ops.object.convert(target='MESH')
bpy.ops.object.join()
arch = bpy.context.active_object; arch.name = 'arch'
# apply transforms
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
gl = [g for g in GLASS if g.name in bpy.data.objects]
bpy.ops.object.select_all(action='DESELECT')
for g in gl: g.select_set(True)
bpy.context.view_layer.objects.active = gl[0]; bpy.ops.object.join(); glass = bpy.context.active_object; glass.name = 'glass'
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in (arch, glass):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=.004, area_weight=0, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
glass.visible_shadow = False
atl = bpy.data.images.new('atlas', RES, RES)
gim = bpy.data.images.new('gatlas', 512, 512)
setimg(arch, atl); setimg(glass, gim)
for o, im, nm in ((arch, atl, 'arch'), (glass, gim, 'glass')):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='COMBINED' if nm == 'arch' else 'EMIT', use_clear=True, margin=4)
    # apply view transform when saving (AgX -> sRGB) by saving as render
    im.filepath_raw = f'{OUT}/{nm}_{TH}.png'; im.file_format = 'PNG'; im.save()
    print('BAKE', nm, flush=True)

# 3) export geometry (materials replaced at runtime by three.js)
for o in list(sc.objects):
    if o.type == 'MESH' and o.get('flame'): bpy.data.objects.remove(o)
bpy.ops.object.select_all(action='DESELECT')
for o in (arch, glass, floor): o.select_set(True)
for o in (arch, glass, floor):
    for m in o.data.materials: pass
bpy.ops.export_scene.gltf(filepath=f'{OUT}/arena_{TH}.glb', use_selection=True, export_format='GLB', export_materials='PLACEHOLDER',
                          export_texcoords=True, export_normals=True, export_apply=True)
json.dump(meta, open(f'{OUT}/arena_{TH}.json', 'w'))
print('ALL DONE', flush=True)
