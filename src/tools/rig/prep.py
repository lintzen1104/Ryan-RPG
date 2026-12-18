import bpy, sys, os, time
src, dst, target = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
t=time.time()
bpy.ops.import_scene.fbx(filepath=src)
me=[o for o in bpy.data.objects if o.type=='MESH'][0]
# remove armature if any
for o in list(bpy.data.objects):
    if o.type=='ARMATURE':
        me.parent=None
        bpy.data.objects.remove(o)
me.modifiers.clear(); me.vertex_groups.clear()
bpy.context.view_layer.objects.active=me; me.select_set(True)
bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.00005);bpy.ops.object.mode_set(mode='OBJECT')
n=len(me.data.polygons)
print('WELD',len(me.data.vertices))
m=me.modifiers.new("dec",'DECIMATE'); m.ratio=min(1,target/n)
bpy.ops.object.modifier_apply(modifier="dec")
for im in bpy.data.images:
    im.pack() if not im.packed_file else None
bpy.ops.wm.save_as_mainfile(filepath=dst, compress=True)
print("DONE",n,len(me.data.polygons),time.time()-t)
