import bpy, sys, math, json
from mathutils import Matrix, Vector
blend,out,spec=sys.argv[-3],sys.argv[-2],sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=blend)
sc=bpy.context.scene
arm=[o for o in sc.objects if o.type=='ARMATURE'][0]
me=[o for o in sc.objects if o.type=='MESH'][0]
bpy.context.view_layer.objects.active=arm; bpy.ops.object.mode_set(mode='POSE')
def rot(n,axis,deg):
    pb=arm.pose.bones["mixamorig:"+n]; M=pb.matrix.copy(); p=M.translation.copy()
    R=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,axis)@Matrix.Translation(-p)
    pb.matrix=R@M; bpy.context.view_layer.update()
for n,ax,d in json.loads(spec): rot(n,ax,d)
bpy.ops.object.mode_set(mode='OBJECT')
sc.render.engine='CYCLES'; sc.cycles.samples=12
sc.render.resolution_x=700; sc.render.resolution_y=800
w=bpy.data.worlds.new("w"); sc.world=w; w.use_nodes=True; w.node_tree.nodes["Background"].inputs[0].default_value=(1,1,1,1)
cam=bpy.data.objects.new("c",bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera=cam
cam.data.type='ORTHO'; cam.data.ortho_scale=2.2
for nm,a in [("f",0),("s",90),("q",35)]:
    r=math.radians(a); cam.location=(5*math.sin(r),-5*math.cos(r),0.95); cam.rotation_euler=(math.radians(90),0,r)
    sc.render.filepath=out+"_"+nm+".png"; bpy.ops.render.render(write_still=True)
