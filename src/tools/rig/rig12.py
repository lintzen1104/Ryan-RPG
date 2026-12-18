import bpy, sys, json, math, mathutils
from mathutils import Vector
blend, mixfbx, jfile, out = sys.argv[-4:]
J=json.load(open(jfile))
bpy.ops.wm.open_mainfile(filepath=blend)
me=[o for o in bpy.data.objects if o.type=='MESH'][0]
dz=J.get("dz",0)
me.location.z+=dz
bpy.context.view_layer.objects.active=me; me.select_set(True)
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.import_scene.fbx(filepath=mixfbx)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
for a in list(bpy.data.actions): bpy.data.actions.remove(a)
arm.animation_data_clear()
for pb in arm.pose.bones:
    pb.location=(0,0,0); pb.rotation_quaternion=(1,0,0,0); pb.rotation_euler=(0,0,0); pb.scale=(1,1,1)
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); bpy.context.view_layer.objects.active=arm
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT')
eb=arm.data.edit_bones
P={k:Vector(v)+Vector((0,0,dz)) for k,v in J["j"].items()}
def mir(k): return k.replace("Left","Right")
for k in list(P):
    if "Left" in k: v=P[k]; P[mir(k)]=Vector((-v.x,v.y,v.z))
# store old rolls via z-axis then set head/tail
for b in eb:
    n=b.name.replace("mixamorig:","")
    if n in P: 
        za=b.z_axis.copy(); b.head=P[n]
        # tail = child's head
        ch=[c for c in b.children if c.name.replace("mixamorig:","") in P]
        if ch: b.tail=P[ch[0].name.replace("mixamorig:","")]
        b.align_roll(za)
for b in eb:
    n=b.name.replace("mixamorig:","")
    if n.endswith("_End") or n.endswith("4"):
        par=b.parent; d=(par.tail-par.head)
        b.head=par.tail; b.tail=par.tail+d*0.6
for b in eb:
    if b.name.endswith("Thumb4") or b.name.endswith("Index4") or b.name.endswith("_End"):
        b.use_deform=False
bpy.ops.object.mode_set(mode='OBJECT')
arm.name="num12_rig"
bpy.ops.object.select_all(action='DESELECT')
me.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active=arm
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
empty=[v.index for v in me.data.vertices if len(v.groups)==0]
if len(empty)>len(me.data.vertices)*0.3:
    # 備援：體素重建封閉替身 → 熱擴散 → 權重傳回原網格
    print("PROXY fallback")
    me.vertex_groups.clear()
    for m in list(me.modifiers): me.modifiers.remove(m)
    bpy.ops.object.select_all(action='DESELECT')
    px=me.copy(); px.data=me.data.copy(); bpy.context.scene.collection.objects.link(px); px.parent=None; px.modifiers.clear()
    px.matrix_world=me.matrix_world.copy()
    bpy.context.view_layer.objects.active=px; px.select_set(True)
    rm=px.modifiers.new("v",'REMESH'); rm.mode='VOXEL'; rm.voxel_size=float(__import__('os').environ.get('VOX','0.012')); bpy.ops.object.modifier_apply(modifier="v")
    print("PROXY verts",len(px.data.vertices))
    bpy.ops.object.select_all(action='DESELECT'); px.select_set(True); arm.select_set(True); bpy.context.view_layer.objects.active=arm
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')
    pe=sum(1 for v in px.data.vertices if len(v.groups)==0); print("PROXY unweighted",pe)
    for g in px.vertex_groups: me.vertex_groups.new(name=g.name)
    dt=me.modifiers.new("dt",'DATA_TRANSFER'); dt.object=px; dt.use_vert_data=True; dt.data_types_verts={'VGROUP_WEIGHTS'}; dt.vert_mapping='POLYINTERP_NEAREST'
    dt.layers_vgroup_select_src='ALL'; dt.layers_vgroup_select_dst='NAME'
    bpy.ops.object.select_all(action='DESELECT'); me.select_set(True); bpy.context.view_layer.objects.active=me
    bpy.ops.object.modifier_apply(modifier="dt")
    bpy.data.objects.remove(px)
    if not any(m.type=='ARMATURE' for m in me.modifiers):
        am=me.modifiers.new("Armature",'ARMATURE'); am.object=arm
    empty=[v.index for v in me.data.vertices if len(v.groups)==0]
n0=len(empty)
if 0<n0<len(me.data.vertices)*0.03:
    from mathutils import kdtree
    W=[v for v in me.data.vertices if len(v.groups)>0]
    kd=kdtree.KDTree(len(W))
    for i,v in enumerate(W): kd.insert(v.co,i)
    kd.balance()
    for idx in empty:
        co,i,d=kd.find(me.data.vertices[idx].co); src=W[i]
        for g in src.groups: me.vertex_groups[g.group].add([idx],g.weight,'REPLACE')
    print("FIXED_ISLANDS",n0)
    empty=[]
print("UNWEIGHTED",len(empty),len(me.data.vertices))
bpy.ops.wm.save_as_mainfile(filepath=out,compress=True)
