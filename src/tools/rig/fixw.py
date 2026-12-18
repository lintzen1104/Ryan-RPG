# 裙擺／披風／長髮：遠離腿骨軸線的頂點，腿骨權重轉給髖部（保留下限 FMIN）
import bpy, sys, numpy as np
blend=sys.argv[-1]; FMIN=0.25
bpy.ops.wm.open_mainfile(filepath=blend)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.type=='MESH'][0]
if me.get("fixw"): print("FIXW skip"); sys.exit(0)
B=arm.data.bones; P=lambda n:np.array(B["mixamorig:"+n].head_local)
H=B["mixamorig:HeadTop_End"].head_local.z; s=H/1.9; r1,r2=0.07*s,0.13*s
def segd(p,a,b):
    ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-(a+np.outer(t,ab)),axis=1)
V=np.array([v.co for v in me.data.vertices])
gi={g.name:g.index for g in me.vertex_groups}
hips=me.vertex_groups["mixamorig:Hips"]
D={}
for side in["Left","Right"]:
    D[side]=np.minimum(segd(V,P(side+"UpLeg"),P(side+"Leg")),segd(V,P(side+"Leg"),P(side+"Foot")))
legs={gi.get(f"mixamorig:{sd}{b}"):sd for sd in["Left","Right"] for b in["UpLeg","Leg"] if gi.get(f"mixamorig:{sd}{b}") is not None}
nfix=0
for v in me.data.vertices:
    moved=0
    for g in v.groups:
        if g.group in legs and g.weight>0:
            d=D[legs[g.group]][v.index]; x=min(1,max(0,(d-r1)/(r2-r1))); f=1-x*x*(3-2*x); f=FMIN+(1-FMIN)*f
            if f<0.999: nw=g.weight*f; moved+=g.weight-nw; g.weight=nw
    if moved>1e-4: hips.add([v.index],moved,'ADD'); nfix+=1
print("FIXW",nfix,len(me.data.vertices)); me["fixw"]=1
bpy.ops.wm.save_mainfile(compress=True)
