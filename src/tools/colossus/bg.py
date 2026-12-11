import bpy,math,random,sys
theme=sys.argv[-2];out=sys.argv[-1]
C={'purple':((0.55,0.25,1.0),(1.0,0.35,0.8),(0.02,0.01,0.06)),'gold':((1.0,0.7,0.2),(1.0,0.9,0.5),(0.04,0.02,0.01)),'blue':((0.2,0.6,1.0),(0.6,0.9,1.0),(0.0,0.02,0.06)),'crimson':((1.0,0.15,0.1),(1.0,0.5,0.2),(0.05,0.0,0.01))}[theme]
main,acc,sky=C
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;random.seed(7)
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes["Background"];bg.inputs[1].default_value=1
tc=nt.nodes.new("ShaderNodeTexCoord");nz=nt.nodes.new("ShaderNodeTexNoise");nz.inputs["Scale"].default_value=2.2;nz.inputs["Detail"].default_value=10;nz.inputs["Roughness"].default_value=0.62
cr=nt.nodes.new("ShaderNodeValToRGB");e=cr.color_ramp.elements;e[0].position=0.42;e[0].color=(*sky,1);e[1].position=0.78;e[1].color=(main[0]*.5,main[1]*.5,main[2]*.5,1)
m3=e.new(0.62);m3.color=(acc[0]*.18,acc[1]*.18,acc[2]*.18,1)
nt.links.new(tc.outputs["Generated"],nz.inputs["Vector"]);nt.links.new(nz.outputs["Fac"],cr.inputs["Fac"]);nt.links.new(cr.outputs["Color"],bg.inputs["Color"])
def emis(name,col,stren):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;n.clear()
    o=n.new("ShaderNodeOutputMaterial");e=n.new("ShaderNodeEmission");e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=stren
    m.node_tree.links.new(e.outputs[0],o.inputs[0]);return m
def pbr(name,col,rough,metal=0.0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*col,1);b.inputs["Roughness"].default_value=rough;b.inputs["Metallic"].default_value=metal;return m
# floor (glossy dark)
bpy.ops.mesh.primitive_plane_add(size=80);fl=bpy.context.object;fl.data.materials.append(pbr("fl",(0.02,0.02,0.03),0.12,0.9))
# floor rings
for r,t,s in [(4,0.05,6),(5.2,0.03,4),(7.5,0.04,5),(11,0.05,3),(16,0.03,2)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(0,0,0.02));o=bpy.context.object;o.scale[2]=0.2;o.data.materials.append(emis("r",main if r!=7.5 else acc,s))
# pillars
for i in range(10):
    a=i/10*2*math.pi+0.3;x,y=math.cos(a)*24,math.sin(a)*24+10
    if y<-4:continue
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=0.9,depth=16,location=(x,y,8));p=bpy.context.object;p.data.materials.append(pbr("p",(0.12,0.11,0.16),0.35,0.3))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=0.18,depth=16,location=(x*0.95,y*0.95,8));q=bpy.context.object;q.data.materials.append(emis("pl",main,4))
# sky halo rings
for r,z,s,t in [(4.5,6,8,0.14),(6.2,6,4,0.05),(9,7,2.5,0.04)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(0,26,z),rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(emis("h",acc if r>5 else main,s))
for i in range(16):
    a=i/16*2*math.pi
    bpy.ops.mesh.primitive_cube_add(size=1,location=(math.cos(a)*6,math.sin(a)*6,0.02),rotation=(0,0,a));o=bpy.context.object;o.scale=(2.2,0.03,0.01);o.data.materials.append(emis("sk",main,3))
# floating rocks
for i in range(40):
    x=random.uniform(-26,26);y=random.uniform(4,40);z=random.uniform(2,20)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(0.2,1.2),location=(x,y,z),rotation=(random.random()*3,random.random()*3,random.random()*3));bpy.context.object.data.materials.append(pbr("k",(0.08,0.07,0.1),0.7))
# stars / sparks
st=emis("s",(1,1,1),8);sp=emis("sp",acc,12)
for i in range(260):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(0.03,0.09),location=(random.uniform(-40,40),random.uniform(10,60),random.uniform(1,35)));bpy.context.object.data.materials.append(st if i%3 else sp)
# central light beam
bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=1.6,depth=60,location=(0,26,30));b=bpy.context.object
m=bpy.data.materials.new("beam");m.use_nodes=True;n=m.node_tree.nodes;n.clear();o=n.new("ShaderNodeOutputMaterial");e=n.new("ShaderNodeEmission");e.inputs[0].default_value=(*main,1);e.inputs[1].default_value=1.5;tr=n.new("ShaderNodeBsdfTransparent");mx=n.new("ShaderNodeMixShader");mx.inputs[0].default_value=0.25
L=m.node_tree.links;L.new(tr.outputs[0],mx.inputs[1]);L.new(e.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o.inputs[0]);b.data.materials.append(m)
try:m.surface_render_method='BLENDED'
except Exception:pass
# lights
bpy.ops.object.light_add(type='POINT',location=(0,22,10));l=bpy.context.object.data;l.energy=2500;l.color=main;l.shadow_soft_size=3
bpy.ops.object.light_add(type='AREA',location=(-6,-4,14));l=bpy.context.object.data;l.energy=1500;l.color=acc;l.size=10
# camera
bpy.ops.object.camera_add(location=(0,-14,4.5),rotation=(math.radians(82),0,0));cam=bpy.context.object;cam.data.lens=24;sc.camera=cam
sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=1280;sc.render.resolution_y=720
try:sc.eevee.taa_render_samples=24
except Exception:pass
for k in ['use_raytracing']:
    try:setattr(sc.eevee,k,True)
    except Exception:pass
sc.view_settings.view_transform='Standard'

sc.render.filepath=out;bpy.ops.render.render(write_still=True);print("DONE",out)
