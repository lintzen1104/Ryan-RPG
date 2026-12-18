import bpy, sys, json, numpy as np
blend,out=sys.argv[-2],sys.argv[-1]
T=json.load(open('/home/claude/rig/j12.json'))["j"]; TZ0=-0.952; TH=1.904; TX=0.814; THZ=0.497
bpy.ops.wm.open_mainfile(filepath=blend)
me=[o for o in bpy.data.objects if o.type=='MESH'][0]
V=np.array([me.matrix_world@v.co for v in me.data.vertices])
zmin,zmax=V[:,2].min(),V[:,2].max();H=zmax-zmin
xmax=max(V[:,0].max(),-V[:,0].min())
hand=V[np.abs(V[:,0])>0.93*xmax]; hz=float(np.median(hand[:,2])); hy=float(np.median(hand[:,1]))
span=xmax/H
s=H/TH
J={}
def tz(z): return zmin+(z-TZ0)*s
for k,(x,y,z) in T.items():
    if any(a in k for a in["Arm","Hand","Shoulder"]) and k!="LeftShoulder":
        # along arm: scale x by arm reach, z offset relative to hand line
        J[k]=[x*xmax/TX, y*s+hy*0, hz+(z-THZ)*s]
    else:
        J[k]=[x*s, y*s, tz(z)]
J["LeftShoulder"]=[T["LeftShoulder"][0]*s, T["LeftShoulder"][1]*s, (tz(T["LeftShoulder"][2])+hz+(T["LeftShoulder"][2]-THZ)*s)/2]
def sl(cx,cz,rx,rz,ry=None,cy=None):
    m=(np.abs(V[:,0]-cx)<rx)&(np.abs(V[:,2]-cz)<rz)
    if ry is not None: m&=np.abs(V[:,1]-cy)<ry
    return V[m]
# 手臂：肩用身體比例，手腕用實測截面中心，手肘沿連線；手掌／手指依手臂角度旋轉
import math
sh=np.array(J["LeftArm"],float); sh=np.array([T["LeftArm"][0]*s,T["LeftArm"][1]*s,tz(T["LeftArm"][2])])
wx=xmax-(TX-T["LeftHand"][0])*s
P=sl(wx,hz,0.006*H,0.07*H)
wr=np.array([wx,float((P[:,1].min()+P[:,1].max())/2) if len(P)>8 else hy,float((P[:,2].min()+P[:,2].max())/2) if len(P)>8 else hz])
ang=math.atan2(wr[2]-sh[2],wr[0]-sh[0]); tang=math.atan2(T["LeftHand"][2]-T["LeftArm"][2],T["LeftHand"][0]-T["LeftArm"][0])
da=ang-tang; ca,sa=math.cos(da),math.sin(da)
J["LeftArm"]=sh.tolist()
fe=(T["LeftForeArm"][0]-T["LeftArm"][0])/(T["LeftHand"][0]-T["LeftArm"][0])
J["LeftForeArm"]=(sh+(wr-sh)*fe).tolist(); J["LeftForeArm"][1]=float(sh[1]+(wr[1]-sh[1])*fe)
J["LeftHand"]=wr.tolist()
TH0=np.array(T["LeftHand"])
for k in T:
    if k.startswith("LeftHand") and k!="LeftHand":
        d=(np.array(T[k])-TH0)*s; x=d[0]*ca-d[2]*sa; z=d[0]*sa+d[2]*ca
        J[k]=[wr[0]+x,wr[1]+d[1],wr[2]+z]
J["LeftShoulder"]=[T["LeftShoulder"][0]*s,T["LeftShoulder"][1]*s,tz(T["LeftShoulder"][2])]
# legs: ankle & knee x,y center
for k,r in [("LeftFoot",0.05),("LeftLeg",0.06)]:
    x,y,z=J[k]; P=sl(x,z,r*H,0.006*H,0.08*H,y)
    P=P[P[:,0]>0.005*H]
    if len(P)>8: J[k][0]=float((P[:,0].min()+P[:,0].max())/2); J[k][1]=float((P[:,1].min()+P[:,1].max())/2)
J["LeftUpLeg"][0]=(J["LeftUpLeg"][0]+J["LeftLeg"][0])/2
for k in ["LeftToeBase","LeftToe_End"]: J[k][0]=J["LeftFoot"][0]
# feet bottom / toes from lowest verts on left side
P=V[(V[:,0]>0)&(V[:,2]<zmin+0.03*H)]
if len(P)>8:
    J["LeftToe_End"][1]=float(P[:,1].min())+0.01*H; J["LeftToeBase"][1]=(J["LeftToe_End"][1]*0.55+J["LeftFoot"][1]*0.45)
# spine y centers
for k in ["Hips","Spine","Spine1","Spine2","Neck","Head"]:
    x,y,z=J[k]; P=sl(0,z,0.03*H,0.006*H,0.12*H,y)
    if len(P)>8: J[k][1]=float((P[:,1].min()+P[:,1].max())/2)
J["HeadTop_End"][1]=J["Head"][1]; J["HeadTop_End"][2]=zmax-0.005*H
dz=-zmin
info={"H":round(float(H),3),"span":round(float(span),3),"hz":round(float((hz-zmin)/H),3),"pose":"T" if span>0.38 else "A/other"}
json.dump({"dz":float(dz),"j":{k:[round(float(a),4) for a in v] for k,v in J.items() if not k.startswith("Right")},"info":info},open(out,"w"),indent=0)
print("AJ",json.dumps(info))
