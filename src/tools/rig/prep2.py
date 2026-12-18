import bpy, bmesh, sys, time, gc
src, dst, target = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
bpy.context.preferences.edit.undo_steps=0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.undo_steps=0
t=time.time()
bpy.ops.import_scene.fbx(filepath=src)
me=[o for o in bpy.data.objects if o.type=='MESH'][0]
for o in list(bpy.data.objects):
    if o.type=='ARMATURE': me.parent=None; bpy.data.objects.remove(o)
me.modifiers.clear(); me.vertex_groups.clear()
bpy.context.view_layer.objects.active=me; me.select_set(True)
bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
bm=bmesh.new(); bm.from_mesh(me.data)
bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00005)
bm.to_mesh(me.data); bm.free(); gc.collect()
print('WELD',len(me.data.vertices))
n=len(me.data.polygons)
for r in [0.25, None]:
    cur=len(me.data.polygons); ratio=r if r else target/cur
    if ratio>=1: continue
    m=me.modifiers.new("dec",'DECIMATE'); m.ratio=ratio
    bpy.ops.object.modifier_apply(modifier="dec"); gc.collect()
    for mm in list(bpy.data.meshes):
        if mm.users==0: bpy.data.meshes.remove(mm)
for im in bpy.data.images:
    if not im.packed_file: im.pack()
bpy.ops.wm.save_as_mainfile(filepath=dst, compress=True)
print("DONE",n,len(me.data.polygons),time.time()-t)
