import bpy, sys
from mathutils import Vector
b=sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=b)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
P=arm.pose.bones; B=arm.data.bones
def contact():
    return min(P['mixamorig:LeftToeBase'].head.z,P['mixamorig:RightToeBase'].head.z,P['mixamorig:LeftFoot'].head.z-B['mixamorig:LeftFoot'].head_local.z+B['mixamorig:LeftToeBase'].head_local.z,P['mixamorig:RightFoot'].head.z-B['mixamorig:RightFoot'].head_local.z+B['mixamorig:RightToeBase'].head_local.z)
rest=B['mixamorig:LeftToeBase'].head_local.z
Rr=B['mixamorig:Hips'].matrix_local.to_3x3().inverted()
for act in [a for a in bpy.data.actions if not a.name.startswith('Armature')]:
    if act.get("grounded"): continue
    arm.animation_data.action=act
    mins=[]
    for f in range(int(act.frame_range[0]),int(act.frame_range[1])+1):
        bpy.context.scene.frame_set(f); mins.append(contact())
    m=min(mins); d=rest-m
    if act.get("noground"): d=0
    dl=Rr@Vector((0,0,d))
    fcs=[fc for L in act.layers for st in L.strips for cb in st.channelbags for fc in cb.fcurves]
    for fc in fcs:
        if fc.data_path=='pose.bones["mixamorig:Hips"].location':
            for k in fc.keyframe_points:
                k.co.y+=dl[fc.array_index]; k.handle_left.y+=dl[fc.array_index]; k.handle_right.y+=dl[fc.array_index]
    act["grounded"]=1
    print("G",act.name,round(d,3))
arm.animation_data.action=None
bpy.ops.wm.save_mainfile(compress=True)
