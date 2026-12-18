import bpy, sys, math, json
from mathutils import Matrix, Vector, Quaternion
b=sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=b)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
P=arm.pose.bones; B=arm.data.bones; sc=bpy.context.scene
for n in ["JumpStart","JumpAir","FallLoop","Land","LandHeavy","Ride","Victory"]:
    if n in bpy.data.actions: bpy.data.actions.remove(bpy.data.actions[n])
arm.animation_data.action=bpy.data.actions["Idle"]; sc.frame_set(1)
base={pb.name:(pb.rotation_quaternion.copy(),pb.location.copy()) for pb in P}
arm.animation_data.action=None
A=(B["mixamorig:LeftUpLeg"].head_local-B["mixamorig:LeftLeg"].head_local).length
Bl=(B["mixamorig:LeftLeg"].head_local-B["mixamorig:LeftFoot"].head_local).length
def legs(d,side="Both",extra=0):
    h=A+Bl-0.002-d
    al=math.degrees(math.acos(max(-1,min(1,(A*A+h*h-Bl*Bl)/(2*A*h)))))
    ga=math.degrees(math.acos(max(-1,min(1,(Bl*Bl+h*h-A*A)/(2*Bl*h)))))
    out=[]
    for s in (["Left","Right"] if side=="Both" else [side]):
        out+=[[s+"UpLeg","X",-al-extra],[s+"Leg","X",al+ga],[s+"Foot","X",-ga+extra]]
    return out
def setpose(rots,dz=0,dy=0):
    for pb in P:
        q,l=base[pb.name]; pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=q; pb.location=l
    bpy.context.view_layer.update()
    hp=P["mixamorig:Hips"]; Rr=B["mixamorig:Hips"].matrix_local.to_3x3().inverted()
    hp.location=hp.location+Rr@Vector((0,dy,dz)); bpy.context.view_layer.update()
    for n,ax,deg in rots:
        pb=P["mixamorig:"+n]; M=pb.matrix.copy(); p=M.translation.copy()
        pb.matrix=Matrix.Translation(p)@Matrix.Rotation(math.radians(deg),4,ax)@Matrix.Translation(-p)@M
        bpy.context.view_layer.update()
def key(f):
    for pb in P:
        pb.keyframe_insert("rotation_quaternion",frame=f)
    P["mixamorig:Hips"].keyframe_insert("location",frame=f)
def clip(name,keys,noground=False):
    act=bpy.data.actions.new(name); act.use_fake_user=True
    arm.animation_data.action=act
    for f,rots,dz in keys:
        setpose(rots,dz); key(f)
    # ease in/out: bezier default; set auto-clamped
    for L in act.layers:
        for st in L.strips:
            for cb in st.channelbags:
                for fc in cb.fcurves:
                    for k in fc.keyframe_points: k.interpolation='BEZIER'; k.handle_left_type=k.handle_right_type='AUTO_CLAMPED'
    if noground: act["grounded"]=1
    arm.animation_data.action=None
    print("AUTH",name)
ARMB=lambda a,r=None:[["LeftArm","X",a],["RightArm","X",a if r is None else r]]
SP=lambda a:[["Spine","X",a*.4],["Spine1","X",a*.35],["Spine2","X",a*.25]]
# JumpStart: anticipation crouch -> explosive takeoff (30fps)
clip("JumpStart",[
 (1, [], 0),
 (5, legs(.10)+SP(14)+ARMB(28)+[["Head","X",-6]], -.10),
 (8, legs(.15)+SP(20)+ARMB(40)+[["Head","X",-10]], -.15),
 (11,[["LeftUpLeg","X",8],["RightUpLeg","X",8],["LeftFoot","X",35],["RightFoot","X",35]]+SP(-6)+ARMB(-70,-55)+[["LeftArm","Y",-25],["RightArm","Y",25],["LeftForeArm","Z",-20],["RightForeArm","Z",20]], .04),
 (13,[["LeftUpLeg","X",-20],["LeftLeg","X",35],["RightUpLeg","X",4],["RightFoot","X",30]]+SP(-4)+ARMB(-55,-40)+[["LeftArm","Y",-45],["RightArm","Y",42],["LeftForeArm","Z",-22],["RightForeArm","Z",25]], .06)],noground=False)
# JumpAir: airborne loop with overlapping motion (tuck + slight flail)
air=lambda t:[["LeftUpLeg","X",-38-6*t],["LeftLeg","X",62+8*t],["RightUpLeg","X",-12+5*t],["RightLeg","X",35-6*t],["LeftFoot","X",15],["RightFoot","X",20]]+SP(4+2*t)+[["LeftArm","Y",-62+6*t],["RightArm","Y",55-8*t],["LeftArm","X",-30-6*t],["RightArm","X",-18+5*t],["LeftForeArm","Z",-25-8*t],["RightForeArm","Z",30+6*t],["Head","X",-4]]
clip("JumpAir",[(1,air(0),0),(11,air(1),0),(21,air(0),0)],noground=True)
# Fall: legs reach down, arms out for balance
fall=lambda t:[["LeftUpLeg","X",-18-4*t],["LeftLeg","X",25+6*t],["RightUpLeg","X",-6+3*t],["RightLeg","X",15-4*t],["LeftFoot","X",10],["RightFoot","X",12]]+SP(-4)+[["LeftArm","Y",-55+6*t],["RightArm","Y",55-6*t],["LeftForeArm","Z",-15],["RightForeArm","Z",15],["Head","X",12]]
clip("FallLoop",[(1,fall(0),0),(13,fall(1),0),(25,fall(0),0)],noground=True)
# Land (soft) and LandHeavy: impact compression, follow-through, recover
clip("Land",[
 (1, legs(.0,extra=10)+SP(2)+ARMB(-30), 0.0),
 (4, legs(.13)+SP(16)+ARMB(-38,-30)+[["Head","X",8]], -.13),
 (7, legs(.10)+SP(12)+ARMB(-10)+[["Head","X",4]], -.10),
 (12,legs(.02)+SP(3)+ARMB(4), -.02),
 (16,[],0)])
clip("LandHeavy",[
 (1, legs(.0,extra=10)+SP(2)+ARMB(-40), 0.0),
 (4, legs(.30)+SP(34)+ARMB(-30,-25)+[["LeftForeArm","Y",-30],["RightForeArm","Y",30],["Head","X",14]], -.30),
 (9, legs(.30)+SP(30)+ARMB(-20)+[["Head","X",10]], -.30),
 (16,legs(.12)+SP(14)+ARMB(5), -.12),
 (24,[],0)])
ride=lambda t:[["LeftUpLeg","Y",-24],["RightUpLeg","Y",24],["LeftUpLeg","X",-78],["RightUpLeg","X",-78],["LeftLeg","X",72],["RightLeg","X",72],["LeftFoot","X",-8],["RightFoot","X",-8]]+SP(10+3*t)+[["LeftArm","Y",30],["RightArm","Y",-30],["LeftArm","X",-38],["RightArm","X",-38],["LeftForeArm","Z",-40],["RightForeArm","Z",40],["Head","X",-8-2*t]]
clip("Ride",[(1,ride(0),0),(16,ride(1),.015),(31,ride(0),0)],noground=True)
vic=lambda u,l:[["RightArm","Y",u],["RightArm","X",-15],["RightForeArm","Y",-l*0.6],["LeftArm","Y",-22],["LeftForeArm","Z",-25],["Head","X",-12]]+SP(-8)
clip("Victory",[(1,[],0),(6,legs(.07)+vic(40,60),-.07),(11,vic(165,10)+[["Spine2","Y",-10]],.02),(18,vic(158,25)+[["Spine2","Y",-12]],0),(30,vic(150,30)+[["Spine2","Y",-8]],0),(44,vic(155,22)+[["Spine2","Y",-10]],0)])
bpy.ops.wm.save_mainfile(compress=True)
