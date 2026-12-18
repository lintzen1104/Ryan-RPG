import bpy, sys, json, statistics
blend,out=sys.argv[-2],sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=blend)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.type=='MESH'][0]
import os
CID=os.environ.get("CID","num12"); TEX=int(os.environ.get("TEX","2048"))
arm.name=CID; me.name=CID+"_body"
P=arm.pose.bones; sc=bpy.context.scene; sc.render.fps=30
meta={"fps":30,"clips":{}}
for act in [a for a in bpy.data.actions]:
    arm.animation_data.action=act
    f0,f1=map(int,act.frame_range); n=f1-f0+1
    m={"frames":n,"dur":round((n-1)/30,3)}
    if act.name in("Walk","Run","Sprint","StartWalk","StopWalk"):
        vs=[]
        prev=None
        for f in range(f0,f1+1):
            sc.frame_set(f)
            L=P["mixamorig:LeftToeBase"].head.copy(); R=P["mixamorig:RightToeBase"].head.copy()
            c=L if L.z<R.z else R; side=L.z<R.z
            if prev and prev[0]==side and min(L.z,R.z)<0.06: vs.append((prev[1].y-c.y)*-30)
            prev=(side,c)
        # character faces -y; planted foot moves +y relative => speed = dy*30
        vs=[v for v in vs if v>0.05]
        m["stride_speed"]=round(statistics.median(vs),3) if vs else 0
    meta["clips"][act.name]=m
arm.animation_data.action=None
for pb in P: pb.location=(0,0,0); pb.rotation_quaternion=(1,0,0,0)
for im in bpy.data.images:
    if im.size[0]>TEX: im.scale(TEX,TEX)
# push every action to NLA so exporter includes all
for a in bpy.data.actions: a.use_fake_user=True
bpy.ops.object.select_all(action='DESELECT'); arm.select_set(True); me.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_animations=True, export_animation_mode='ACTIONS',
  export_image_format='WEBP', export_image_quality=88, export_skins=True, export_def_bones=False, export_optimize_animation_size=True,
  export_force_sampling=True, export_frame_step=1, export_yup=True, export_apply=False, export_draco_mesh_compression_enable=False)
json.dump(meta,open(out.replace('.glb','.json'),'w'),indent=1)
print("META",json.dumps({k:v for k,v in meta["clips"].items() if "stride_speed" in v}))
