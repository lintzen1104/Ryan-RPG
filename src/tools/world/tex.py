# Blender（bpy）程序化材質 → 大世界 3D 建築用的無縫貼圖（512²，正交俯視算繪）。
# usage: python3 tex.py OUTDIR
import bpy, sys, os
OUT = sys.argv[-1]; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = "CYCLES"; sc.cycles.samples = 24; sc.cycles.device = "CPU"; sc.render.resolution_x = sc.render.resolution_y = 512
sc.view_settings.view_transform = "Standard"; sc.render.image_settings.file_format = "PNG"
bpy.ops.mesh.primitive_plane_add(size=2); pl = bpy.context.object
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); cam.data.type = "ORTHO"; cam.data.ortho_scale = 2; cam.location = (0, 0, 3); sc.collection.objects.link(cam); sc.camera = cam
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[1].default_value = 0
def mat(name, build):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); nt.links.new(e.outputs[0], o.inputs[0])
    tc = nt.nodes.new("ShaderNodeTexCoord"); col = build(nt, tc.outputs["Generated"]); nt.links.new(col, e.inputs[0]); return m
def N(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items():
        if k in n.inputs: n.inputs[k].default_value = v
        else: setattr(n, k, v)
    return n
def ramp(nt, fac, stops):
    r = N(nt, "ShaderNodeValToRGB"); el = r.color_ramp.elements
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1); el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]: x = el.new(p); x.color = (*c, 1)
    nt.links.new(fac, r.inputs[0]); return r.outputs[0]
def mix(nt, a, b, f, mode="MULTIPLY"):
    m = N(nt, "ShaderNodeMix", data_type="RGBA", blend_type=mode); m.inputs[0].default_value = f; nt.links.new(a, m.inputs[6]); nt.links.new(b, m.inputs[7]); return m.outputs[2]
def stone(nt, uv):
    b = N(nt, "ShaderNodeTexBrick", offset=.5, squash=1); b.inputs["Scale"].default_value = 4; b.inputs["Mortar Size"].default_value = .025; b.inputs["Color1"].default_value = (.62, .6, .56, 1); b.inputs["Color2"].default_value = (.5, .48, .45, 1); b.inputs["Mortar"].default_value = (.28, .26, .24, 1)
    nt.links.new(uv, b.inputs["Vector"]); n = N(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 18; n.inputs["Detail"].default_value = 8; nt.links.new(uv, n.inputs["Vector"])
    return mix(nt, b.outputs[0], ramp(nt, n.outputs[0], [(0, (.75, .75, .75)), (1, (1.1, 1.1, 1.1))]), .9)
def plaster(nt, uv):
    n = N(nt, "ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 9; n.inputs["Detail"].default_value = 10; n.inputs["Roughness"].default_value = .6; nt.links.new(uv, n.inputs["Vector"])
    return ramp(nt, n.outputs[0], [(.3, (.86, .84, .8)), (.7, (1, .99, .96))])
def roof(nt, uv):
    b = N(nt, "ShaderNodeTexBrick", offset=.5, squash=1); b.inputs["Scale"].default_value = 6; b.inputs["Mortar Size"].default_value = .04; b.inputs["Brick Width"].default_value = .5; b.inputs["Row Height"].default_value = .25
    b.inputs["Color1"].default_value = (.95, .95, .95, 1); b.inputs["Color2"].default_value = (.8, .8, .8, 1); b.inputs["Mortar"].default_value = (.35, .35, .35, 1); nt.links.new(uv, b.inputs["Vector"])
    w = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="Y"); w.inputs["Scale"].default_value = 12; nt.links.new(uv, w.inputs["Vector"])
    return mix(nt, b.outputs[0], ramp(nt, w.outputs[1], [(0, (.78, .78, .78)), (1, (1, 1, 1))]), .8)
def wood(nt, uv):
    w = N(nt, "ShaderNodeTexWave", wave_type="BANDS", bands_direction="X"); w.inputs["Scale"].default_value = 3; w.inputs["Distortion"].default_value = 6; w.inputs["Detail"].default_value = 6; nt.links.new(uv, w.inputs["Vector"])
    return ramp(nt, w.outputs[1], [(0, (.32, .2, .12)), (.5, (.46, .3, .18)), (1, (.38, .24, .14))])
for nm, f in [("stone", stone), ("plaster", plaster), ("roof", roof), ("wood", wood)]:
    pl.data.materials.clear(); pl.data.materials.append(mat(nm, f)); sc.render.filepath = f"{OUT}/{nm}.png"; bpy.ops.render.render(write_still=True); print("ok", nm)
