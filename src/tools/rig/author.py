import bpy, sys, math, json
from mathutils import Matrix, Vector, Quaternion
b=sys.argv[-1]
bpy.ops.wm.open_mainfile(filepath=b)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
P=arm.pose.bones; B=arm.data.bones; sc=bpy.context.scene
for n in ["JumpStart","JumpAir","FallLoop","Land","LandHeavy","Ride","Victory","ClimbUp","ClimbIdle"]:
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
# ---- 原神風跳躍：預備極短、起跳輕快、空中跨步收腿、下墜張手 ----
clip("JumpStart",[
 (1, [], 0),
 (3, legs(.05)+SP(8)+ARMB(14)+[["Head","X",-4]], -.05),
 (6, [["LeftUpLeg","X",-30],["LeftLeg","X",40],["RightUpLeg","X",6],["RightFoot","X",30],["LeftFoot","X",15]]+SP(-3)+[["LeftArm","X",22],["RightArm","X",-40],["LeftArm","Y",-18],["RightArm","Y",14],["LeftForeArm","Z",-15],["RightForeArm","Z",30]], .03)])
air=lambda t:[["LeftUpLeg","X",-62-6*t],["LeftLeg","X",78+6*t],["LeftFoot","X",18],["RightUpLeg","X",14+4*t],["RightLeg","X",58-6*t],["RightFoot","X",28]]+SP(6)+[["LeftArm","X",24-4*t],["LeftArm","Y",-24],["RightArm","X",-38+5*t],["RightArm","Y",22],["LeftForeArm","Z",-18],["RightForeArm","Z",34+4*t],["Head","X",-3]]
clip("JumpAir",[(1,air(0),0),(10,air(1),0),(19,air(0),0)],noground=True)
fall=lambda t:[["LeftUpLeg","X",-24-5*t],["LeftLeg","X",32+8*t],["RightUpLeg","X",-4+4*t],["RightLeg","X",22-5*t],["LeftFoot","X",14],["RightFoot","X",18],["LeftUpLeg","Y",-6],["RightUpLeg","Y",6]]+SP(-2)+[["LeftArm","Y",-62+8*t],["RightArm","Y",62-8*t],["LeftArm","X",-10],["RightArm","X",-10],["LeftForeArm","Y",-22-6*t],["RightForeArm","Y",22+6*t],["Head","X",10]]
clip("FallLoop",[(1,fall(0),0),(9,fall(1),0),(17,fall(0),0)],noground=True)
clip("Land",[
 (1, legs(.0,extra=8)+SP(2)+[["LeftArm","Y",-35],["RightArm","Y",35]], 0.0),
 (3, legs(.08)+SP(9)+[["LeftArm","Y",-28],["RightArm","Y",28],["LeftArm","X",-12],["RightArm","X",-12],["Head","X",5]], -.08),
 (7, legs(.03)+SP(3)+[["LeftArm","Y",-8],["RightArm","Y",8]], -.03),
 (11,[],0)])
clip("LandHeavy",[
 (1, legs(.0,extra=8)+SP(2)+[["LeftArm","Y",-45],["RightArm","Y",45]], 0.0),
 (3, legs(.22)+SP(26)+[["RightArm","X",-55],["RightForeArm","Z",25],["LeftArm","Y",-40],["LeftArm","X",15],["Head","X",12]], -.22),
 (8, legs(.20)+SP(22)+[["RightArm","X",-45],["LeftArm","Y",-30],["Head","X",8]], -.20),
 (14,legs(.06)+SP(6)+[["LeftArm","Y",-8]], -.06),
 (19,[],0)])
# ---- 原神風攀爬：面向岩壁，手交替往上抓、膝交替上頂；身體由遊戲依坡度傾斜貼壁 ----
def reach(s,o,t):
    # s=伸手那側（同側膝放下）、o=另一側（手在胸前抓握、膝上頂）
    return [[s+"Arm","X",-158],[s+"Arm","Y",(14 if s=="Left" else -14)],[s+"ForeArm","X",-12],
            [o+"Arm","X",-95],[o+"Arm","Y",(-12 if o=="Left" else 12)],[o+"ForeArm","X",-75],
            [o+"UpLeg","X",-72],[o+"Leg","X",98],[o+"Foot","X",-10],[o+"UpLeg","Y",(-14 if o=="Left" else 14)],
            [s+"UpLeg","X",-18],[s+"Leg","X",34],[s+"Foot","X",22],[s+"UpLeg","Y",(-8 if s=="Left" else 8)],
            ["Spine","X",4],["Spine1","X",3],["Head","X",-14],["Spine2","Y",(-6 if s=="Left" else 6)*t]]
clip("ClimbUp",[(1,reach("Right","Left",1),0),(7,reach("Right","Left",.3)+[["Hips","Z",3]],.04),(13,reach("Left","Right",1),0),(19,reach("Left","Right",.3)+[["Hips","Z",-3]],.04),(25,reach("Right","Left",1),0)],noground=True)
hold=lambda t:[["LeftArm","X",-128],["RightArm","X",-136],["LeftArm","Y",16],["RightArm","Y",-16],["LeftForeArm","X",-40],["RightForeArm","X",-34],
  ["LeftUpLeg","X",-48],["LeftLeg","X",70],["RightUpLeg","X",-22],["RightLeg","X",36],["LeftUpLeg","Y",-12],["RightUpLeg","Y",10],["LeftFoot","X",-6],["RightFoot","X",12],["Head","X",-10-4*t],["Spine1","X",2+2*t]]
clip("ClimbIdle",[(1,hold(0),0),(30,hold(1),.008),(60,hold(0),0)],noground=True)
ride=lambda t:[["LeftUpLeg","Y",-24],["RightUpLeg","Y",24],["LeftUpLeg","X",-78],["RightUpLeg","X",-78],["LeftLeg","X",72],["RightLeg","X",72],["LeftFoot","X",-8],["RightFoot","X",-8]]+SP(10+3*t)+[["LeftArm","Y",30],["RightArm","Y",-30],["LeftArm","X",-38],["RightArm","X",-38],["LeftForeArm","Z",-40],["RightForeArm","Z",40],["Head","X",-8-2*t]]
clip("Ride",[(1,ride(0),0),(16,ride(1),.015),(31,ride(0),0)],noground=True)
vic=lambda u,l:[["RightArm","Y",u],["RightArm","X",-15],["RightForeArm","Y",-l*0.6],["LeftArm","Y",-22],["LeftForeArm","Z",-25],["Head","X",-12]]+SP(-8)
clip("Victory",[(1,[],0),(6,legs(.07)+vic(40,60),-.07),(11,vic(165,10)+[["Spine2","Y",-10]],.02),(18,vic(158,25)+[["Spine2","Y",-12]],0),(30,vic(150,30)+[["Spine2","Y",-8]],0),(44,vic(155,22)+[["Spine2","Y",-10]],0)])
bpy.ops.wm.save_mainfile(compress=True)
