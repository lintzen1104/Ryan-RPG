import bpy, sys, math, mathutils
blend,out,cx,cz,osc,res=sys.argv[-6],sys.argv[-5],float(sys.argv[-4]),float(sys.argv[-3]),float(sys.argv[-2]),int(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath=blend)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=8
sc.render.resolution_x=res; sc.render.resolution_y=res
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(1,1,1,1)
cam=bpy.data.objects.new("c",bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=osc; cam.data.clip_end=100
for nm,ang in [("front",0),("side",90)]:
    a=math.radians(ang); d=5
    if nm=="front": cam.location=(cx,-d,cz)
    else: cam.location=(d,cx,cz)
    cam.rotation_euler=(math.radians(90),0,a)
    sc.render.filepath=out+"_"+nm+".png"; bpy.ops.render.render(write_still=True)
