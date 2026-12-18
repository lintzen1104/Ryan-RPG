import bpy, sys, math
blend,out,act,n,ang=sys.argv[-5],sys.argv[-4],sys.argv[-3],int(sys.argv[-2]),float(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath=blend)
sc=bpy.context.scene
arm=[o for o in sc.objects if o.type=='ARMATURE'][0]
a=bpy.data.actions[act]; arm.animation_data.action=a
f0,f1=map(int,a.frame_range)
sc.render.engine='CYCLES'; sc.cycles.samples=6
sc.render.resolution_x=330; sc.render.resolution_y=440
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(1,1,1,1)
cam=bpy.data.objects.new("c",bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=2.3
r=math.radians(ang); cam.location=(5*math.sin(r),-5*math.cos(r),1.0); cam.rotation_euler=(math.radians(90),0,r)
for i in range(n):
    f=round(f0+(f1-f0)*i/max(1,n-1)) if n>1 else f0
    sc.frame_set(f); sc.render.filepath=f"{out}_{i}.png"; bpy.ops.render.render(write_still=True)
