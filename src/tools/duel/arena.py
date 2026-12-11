import bpy,math,random,sys
theme=sys.argv[-2];out=sys.argv[-1];random.seed(3)
T={'dungeon':dict(fl=(.16,.2,.32),fl2=(.22,.27,.42),wall=(.14,.16,.26),ban=(.55,.08,.1),fire=(1,.55,.18),amb=(.25,.35,.7),glyph=(.4,.6,1.0)),
   'crimson':dict(fl=(.28,.12,.1),fl2=(.36,.16,.12),wall=(.22,.08,.08),ban=(.1,.1,.12),fire=(1,.4,.12),amb=(.6,.2,.12),glyph=(1,.35,.2)),
   'cosmic':dict(fl=(.1,.07,.18),fl2=(.15,.1,.26),wall=(.12,.08,.2),ban=(.4,.15,.6),fire=(.75,.45,1),amb=(.4,.25,.8),glyph=(.8,.5,1))}[theme]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;w.node_tree.nodes["Background"].inputs[0].default_value=(*[c*.08 for c in T['amb']],1)
def mat(n,c,r=.7,e=0,ec=None,metal=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=r;b.inputs["Metallic"].default_value=metal
    if e:b.inputs["Emission Color"].default_value=(*(ec or c),1);b.inputs["Emission Strength"].default_value=e
    return m
M1=mat("t1",T['fl'],.45);M2=mat("t2",T['fl2'],.55);MG=mat("gr",tuple(c*.5 for c in T['fl']),.9)
# tiled floor 24x24 of 1.5 tiles
N=16;S=1.5
for i in range(N):
    for j in range(N):
        x=(i-N/2+.5)*S;y=(j-N/2+.5)*S
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,random.uniform(-.04,0)));o=bpy.context.object;o.scale=(S*.96,S*.96,.2);o.rotation_euler[2]=random.uniform(-.02,.02);o.data.materials.append(M1 if (i+j)%2 else M2)
bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.12));bpy.context.object.data.materials.append(MG)
# glyph circle
for r,t,s in [(7.6,.06,3),(8.2,.03,2),(3,.04,2)]:
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,location=(0,0,.12));o=bpy.context.object;o.scale[2]=.1;o.data.materials.append(mat("g",T['glyph'],.5,s))
for k in range(12):
    a=k/12*6.283;bpy.ops.mesh.primitive_cube_add(size=1,location=(math.cos(a)*7.9,math.sin(a)*7.9,.12),rotation=(0,0,a));o=bpy.context.object;o.scale=(.5,.12,.02);o.data.materials.append(mat("gg",T['glyph'],.5,2))
# back + side walls
MW=mat("w",T['wall'],.8)
for x in range(-13,14,2):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,13,2.5));o=bpy.context.object;o.scale=(1.9,1,5);o.data.materials.append(MW)
for y in range(-7,13,2):
    for sx in(-13,13):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(sx,y,2.5));o=bpy.context.object;o.scale=(1,1.9,5);o.data.materials.append(MW)
# arches in back wall (dark recesses)
for x in(-8,-3,3,8):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,12.45,1.8));o=bpy.context.object;o.scale=(2.2,.2,3.2);o.data.materials.append(mat("ar",(.02,.02,.03),1))
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=1.1,depth=.2,location=(x,12.45,3.4),rotation=(math.radians(90),0,0));bpy.context.object.data.materials.append(mat("ar2",(.02,.02,.03),1))
# pillars + torches + banners
for (x,y) in [(-10.5,10.5),(10.5,10.5),(-10.5,2),(10.5,2),(-10.5,-6),(10.5,-6),(-5.5,11.5),(5.5,11.5)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.7,depth=6,location=(x,y,3));bpy.context.object.data.materials.append(mat("pl",tuple(c*1.3 for c in T['wall']),.7))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.9,depth=.4,location=(x,y,.2));bpy.context.object.data.materials.append(mat("pb",tuple(c*1.5 for c in T['wall']),.7))
    tx=x*.93;ty=y-.8 if y>0 else y+.8
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.18,depth=.35,location=(tx,ty,2.6));bpy.context.object.data.materials.append(mat("tc",(.25,.2,.15),.6,0,None,.8))
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.2,depth=.6,location=(tx,ty,3.05));bpy.context.object.data.materials.append(mat("fl",T['fire'],.5,10))
    bpy.ops.object.light_add(type='POINT',location=(tx,ty,3.2));l=bpy.context.object.data;l.energy=1800;l.color=T['fire'];l.shadow_soft_size=.3
for x in(-8,8):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,12.3,4.2));o=bpy.context.object;o.scale=(1.4,.05,2.6);o.data.materials.append(mat("bn",T['ban'],.9))
# rubble
for i in range(30):
    a=random.uniform(0,6.283);r=random.uniform(9,11.5)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.15,.45),location=(math.cos(a)*r,math.sin(a)*r,.1));bpy.context.object.data.materials.append(MW)
# moon light / fill
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(55),0,math.radians(25)));l=bpy.context.object.data;l.energy=1.0;l.color=T['amb'];l.angle=.3
bpy.ops.object.light_add(type='AREA',location=(0,-6,10));l=bpy.context.object.data;l.energy=380;l.size=14;l.color=(1,.95,.9)
bpy.ops.object.light_add(type='POINT',location=(0,0,4));l=bpy.context.object.data;l.energy=900;l.color=T['glyph'];l.shadow_soft_size=2
# camera ortho pitch: rot x=40deg
a=math.radians(40);f=(0,math.sin(a),-math.cos(a))
bpy.ops.object.camera_add(location=(-f[0]*30,-f[1]*30,-f[2]*30),rotation=(a,0,0));c=bpy.context.object;c.data.type='ORTHO';c.data.ortho_scale=26;sc.camera=c
sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=1024;sc.render.resolution_y=1024
try:sc.eevee.taa_render_samples=24
except Exception:pass
sc.view_settings.view_transform='Standard';sc.view_settings.exposure=-.2
sc.render.filepath=out;bpy.ops.render.render(write_still=True);print("DONE")
