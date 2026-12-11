import bpy,math,random,sys
kind=sys.argv[-2];out=sys.argv[-1];random.seed(hash(kind)%1000)
P={ # sky_top, sky_hz, ground, ground2, tree, accent, sun
 'grass':((.25,.55,1),(.75,.9,1),(.22,.55,.15),(.35,.68,.2),'round',(.15,.45,.12),(1,.95,.85)),
 'autumn':((.4,.45,.85),(1,.75,.5),(.55,.4,.15),(.7,.5,.2),'round',(.9,.35,.08),(1,.8,.6)),
 'desert':((.35,.6,1),(1,.88,.65),(.85,.7,.42),(.92,.8,.55),'cactus',(.25,.5,.2),(1,.92,.75)),
 'snow':((.45,.6,.9),(.9,.95,1),(.9,.93,1),(.8,.86,.95),'pine',(.12,.3,.22),(1,1,1)),
 'volcano':((.12,.04,.06),(.7,.22,.08),(.12,.09,.09),(.2,.14,.12),'rock',(1,.3,.05),(1,.5,.3)),
 'swamp':((.3,.4,.35),(.65,.75,.6),(.18,.28,.14),(.25,.35,.18),'round',(.12,.25,.1),(.9,.95,.8)),
 'sakura':((.45,.6,1),(1,.85,.92),(.35,.62,.3),(.5,.75,.35),'round',(1,.55,.75),(1,.95,.95)),
 'crystal':((.12,.12,.35),(.45,.55,.95),(.25,.28,.45),(.35,.38,.6),'crystal',(.55,.85,1),(.8,.85,1)),
 'beach':((.2,.55,1),(.75,.92,1),(.92,.84,.62),(.96,.9,.72),'palm',(.15,.5,.2),(1,.97,.88)),
}[kind]
skyT,skyH,gnd,gnd2,tree,acc,sun=P
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
w=bpy.data.worlds.new("w");sc.world=w;w.use_nodes=True;nt=w.node_tree;bg=nt.nodes["Background"]
tc=nt.nodes.new("ShaderNodeTexCoord");sep=nt.nodes.new("ShaderNodeSeparateXYZ");cr=nt.nodes.new("ShaderNodeValToRGB")
cr.color_ramp.elements[0].position=0.0;cr.color_ramp.elements[0].color=(*skyH,1);cr.color_ramp.elements[1].position=0.45;cr.color_ramp.elements[1].color=(*skyT,1)
nt.links.new(tc.outputs["Generated"],sep.inputs[0]);nt.links.new(sep.outputs[2],cr.inputs[0]);nt.links.new(cr.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
def mat(n,c,r=.8,e=0,em=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes["Principled BSDF"];b.inputs["Base Color"].default_value=(*c,1);b.inputs["Roughness"].default_value=r
    if e:b.inputs["Emission Color"].default_value=(*(em or c),1);b.inputs["Emission Strength"].default_value=e
    return m
def ground(z,size,col,amp,sub,name,loc=(0,0)):
    bpy.ops.mesh.primitive_plane_add(size=size,location=(loc[0],loc[1],z));o=bpy.context.object
    md=o.modifiers.new("s","SUBSURF");md.subdivision_type='SIMPLE';md.levels=sub;md.render_levels=sub
    t=bpy.data.textures.new(name,"CLOUDS");t.noise_scale=size/6
    d=o.modifiers.new("d","DISPLACE");d.texture=t;d.strength=amp
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;b=n["Principled BSDF"];b.inputs["Roughness"].default_value=.9
    nz=n.new("ShaderNodeTexNoise");nz.inputs["Scale"].default_value=0.35;nz.inputs["Detail"].default_value=6;r=n.new("ShaderNodeValToRGB");r.color_ramp.elements[0].color=(*col,1);r.color_ramp.elements[1].color=(*gnd2,1);r.color_ramp.elements[0].position=.4;r.color_ramp.elements[1].position=.62
    m.node_tree.links.new(nz.outputs["Fac"],r.inputs[0]);m.node_tree.links.new(r.outputs[0],b.inputs["Base Color"])
    o.data.materials.append(m);bpy.ops.object.shade_flat();return o
ground(0,120,gnd,0.6,6,"g")
# distant mountains
mcol={'snow':(.75,.8,.92),'volcano':(.18,.1,.1),'desert':(.8,.6,.4),'crystal':(.3,.3,.6)}.get(kind,(.35,.5,.6))
for i in range(0 if kind=='beach' else 9):
    x=-60+i*15+random.uniform(-4,4);h=random.uniform(8,18)
    bpy.ops.mesh.primitive_cone_add(vertices=5,radius1=random.uniform(9,14),depth=h,location=(x,60+random.uniform(0,15),h/2-1));bpy.context.object.data.materials.append(mat("mt",mcol,.9))
    if kind in('snow','grass','sakura','autumn'):
        bpy.ops.mesh.primitive_cone_add(vertices=5,radius1=3,depth=h*.25,location=(x,60,h-1-h*.12));bpy.context.object.data.materials.append(mat("cap",(1,1,1),.6))
if kind=='volcano':
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=22,radius2=4,depth=20,location=(6,70,9));bpy.context.object.data.materials.append(mat("v",(.14,.08,.08)))
    bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=3.8,depth=.4,location=(6,70,19.2));bpy.context.object.data.materials.append(mat("lava",(1,.3,.05),.5,25))
    for i in range(10):
        bpy.ops.mesh.primitive_plane_add(size=random.uniform(1,3),location=(random.uniform(-14,14),random.uniform(4,30),.15),rotation=(0,0,random.random()*3));bpy.context.object.data.materials.append(mat("lv",(1,.35,.05),.5,12))
# water
if kind in('beach','swamp'):
    wc=(.05,.35,.6) if kind=='beach' else (.12,.2,.12)
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,60 if kind=='beach' else 30,.25));bpy.context.object.data.materials.append(mat("water",wc,.05))
    if kind=='beach':bpy.ops.object.select_all(action='DESELECT')
if kind=='beach':
    bpy.data.objects['Plane'].location.y=0  # ground stays
    for o in bpy.data.objects:
        if o.data and hasattr(o.data,'materials') and o.data.materials and o.data.materials[0].name.startswith('water'):o.location=(0,78,.35);o.scale=(1,.5,1)
# props
def tree_at(x,y,s):
    if tree=='round':
        bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.25*s,depth=2*s,location=(x,y,s));bpy.context.object.data.materials.append(mat("tr",(.35,.22,.12)))
        for k in range(2):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(1.1,1.6)*s,location=(x+random.uniform(-.4,.4)*s,y,2.3*s+k*.8*s));o=bpy.context.object;o.data.materials.append(mat("lf",acc if k==0 else tuple(min(1,c*1.25) for c in acc)))
    elif tree=='pine':
        bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=.2*s,depth=1.2*s,location=(x,y,.6*s));bpy.context.object.data.materials.append(mat("tr",(.3,.2,.12)))
        for k in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=(1.5-k*.4)*s,depth=1.6*s,location=(x,y,(1.3+k*1)*s));bpy.context.object.data.materials.append(mat("pn",acc))
            bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=(1.0-k*.3)*s,depth=.6*s,location=(x,y,(1.9+k*1)*s));bpy.context.object.data.materials.append(mat("sn",(1,1,1),.5))
    elif tree=='cactus':
        bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.35*s,depth=3*s,location=(x,y,1.5*s));bpy.context.object.data.materials.append(mat("ca",acc))
        for sgn in(-1,1):
            bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.22*s,depth=1.3*s,location=(x+sgn*.6*s,y,(1.6+(sgn+1)*.3)*s));bpy.context.object.data.materials.append(mat("ca",acc))
    elif tree=='palm':
        for k in range(6):
            bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=(.28-k*.02)*s,depth=.8*s,location=(x+k*k*.04*s,y,(.4+k*.75)*s));bpy.context.object.data.materials.append(mat("pt",(.5,.35,.2)))
        top=(x+1.0*s,y,4.6*s)
        for k in range(7):
            a=k/7*6.283;bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.5*s,depth=2.8*s,location=(top[0]+math.cos(a)*1.2*s,y+math.sin(a)*1.2*s,top[2]-.3*s),rotation=(math.radians(100)*math.sin(a),math.radians(100)*-math.cos(a)*-1,a));o=bpy.context.object;o.scale[1]=.25;o.data.materials.append(mat("pf",acc))
    elif tree=='crystal':
        for k in range(3):
            bpy.ops.mesh.primitive_cone_add(vertices=6,radius1=.5*s,depth=(2.5+k)*s,location=(x+k*.6*s,y,(1.2+k*.5)*s),rotation=(random.uniform(-.3,.3),random.uniform(-.3,.3),0));bpy.context.object.data.materials.append(mat("cr",acc,.1,1.2))
    elif tree=='rock':
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1.2*s,location=(x,y,.5*s));bpy.context.object.data.materials.append(mat("rk",(.2,.15,.14)))
for i in range(26):
    side=random.choice([-1,1]);x=side*random.uniform(9,26);y=random.uniform(6,40 if kind!='beach' else 24)
    tree_at(x,y,random.uniform(.8,1.4))
for i in range(0 if kind=='beach' else 5):tree_at(random.uniform(-6,6),random.uniform(30,45),1.2)
# near-ground rocks / grass tufts
for i in range(40):
    x=random.uniform(-14,14);y=random.uniform(-6,25)
    if kind in('grass','sakura','autumn','swamp'):
        bpy.ops.mesh.primitive_cone_add(vertices=3,radius1=.12,depth=.5,location=(x,y,.3));bpy.context.object.data.materials.append(mat("gt",gnd2))
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.1,.35),location=(x,y,.15));bpy.context.object.data.materials.append(mat("pb",gnd2))
if kind=='sakura':
    for i in range(80):
        bpy.ops.mesh.primitive_plane_add(size=.12,location=(random.uniform(-10,10),random.uniform(-2,20),random.uniform(.5,6)),rotation=(random.random()*3,random.random()*3,0));bpy.context.object.data.materials.append(mat("pt",(1,.7,.85),.5,1))
# clouds
if kind not in('volcano','crystal'):
    for i in range(9):
        cx,cy,cz=random.uniform(-50,50),random.uniform(70,90),random.uniform(16,30)
        for k in range(4):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(2.5,4.5),location=(cx+k*3.2,cy,cz+random.uniform(-1,1)));o=bpy.context.object;o.scale[2]=.55;o.data.materials.append(mat("cl",(1,1,1),1,.15))
# near framing trees
for x in(-11,-13.5,12,14.5):tree_at(x,random.uniform(0,4),1.6)
# battle pads
def pad(x,y,r,sy):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=.35,location=(x,y,.25));o=bpy.context.object;o.scale[1]=sy;o.data.materials.append(mat("pd",gnd2,.7))
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r*.82,depth=.37,location=(x,y,.27));o=bpy.context.object;o.scale[1]=sy;o.data.materials.append(mat("pd2",tuple(min(1,c*1.15) for c in gnd2),.6))
pad(4.4,7.2,2.4,.55);pad(-2.6,-1.6,2.6,.5)
# light
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(50),math.radians(-20),math.radians(30)));l=bpy.context.object.data;l.energy=3.2 if kind!='volcano' else 1.2;l.color=sun;l.angle=.15
bpy.ops.object.camera_add(location=(0,-9,3.2),rotation=(math.radians(80),0,0));c=bpy.context.object;c.data.lens=26;sc.camera=c
if kind in('swamp','volcano'):
    w.node_tree.nodes["Background"].inputs[1].default_value=.8
sc.render.engine='BLENDER_EEVEE';sc.render.resolution_x=960;sc.render.resolution_y=540
try:sc.eevee.taa_render_samples=16
except Exception:pass
sc.view_settings.view_transform='Standard';sc.view_settings.exposure={'desert':-1.3,'beach':-.75,'snow':-1.6,'sakura':-1.0,'crystal':-.6,'volcano':0,'swamp':-.4,'grass':-.6,'autumn':-.8}[kind]
sc.render.filepath=out;bpy.ops.render.render(write_still=True);print("DONE")
