import bpy, sys, json, mathutils
p=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=p)
out={"file":p,"objs":[]}
for o in bpy.data.objects:
    d={"name":o.name,"type":o.type}
    if o.type=='MESH':
        me=o.data; d["verts"]=len(me.vertices); d["faces"]=len(me.polygons)
        d["mats"]=[m.name for m in me.materials if m]
        d["uv"]=len(me.uv_layers); d["vgroups"]=len(o.vertex_groups)
        bb=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box]
        d["min"]=[round(min(v[i] for v in bb),3) for i in range(3)]
        d["max"]=[round(max(v[i] for v in bb),3) for i in range(3)]
        d["parent"]=o.parent.name if o.parent else None
    if o.type=='ARMATURE':
        d["bones"]=[b.name for b in o.data.bones][:80]; d["nb"]=len(o.data.bones)
    out["objs"].append(d)
out["actions"]=[(a.name,list(map(int,a.frame_range))) for a in bpy.data.actions]
out["images"]=[(i.name,list(i.size)) for i in bpy.data.images]
print("JSON"+json.dumps(out,ensure_ascii=False))
