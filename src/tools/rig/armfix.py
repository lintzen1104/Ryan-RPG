import bpy, sys, numpy as np
blend,XT,ZT=sys.argv[-3],float(sys.argv[-2]),float(sys.argv[-1])
bpy.ops.wm.open_mainfile(filepath=blend)
arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.type=='MESH'][0]
B=arm.data.bones; P=lambda n:np.array(B["mixamorig:"+n].head_local)
def segd(p,a,b):
    ab=b-a; t=np.clip(((p-a)@ab)/(ab@ab),0,1); return np.linalg.norm(p-(a+np.outer(t,ab)),axis=1)
V=np.array([v.co for v in me.data.vertices]); n=0
for side,sg in[("Left",1),("Right",-1)]:
    m=(V[:,0]*sg>XT)&(V[:,2]>ZT); idx=np.where(m)[0]
    if not len(idx): continue
    segs=[("Arm",P(side+"Arm"),P(side+"ForeArm")),("ForeArm",P(side+"ForeArm"),P(side+"Hand")),("Hand",P(side+"Hand"),P(side+"HandIndex4"))]
    D=np.stack([segd(V[idx],a,b) for _,a,b in segs],1)+1e-3; W=1/D**4; W/=W.sum(1,keepdims=True)
    for g in list(me.vertex_groups): g.remove(idx.tolist())
    for k,(nm,_,_) in enumerate(segs):
        vg=me.vertex_groups["mixamorig:"+side+nm]
        for i,w in zip(idx,W[:,k]):
            if w>0.01: vg.add([int(i)],float(w),'REPLACE')
    n+=len(idx)
print("ARMFIX",n); bpy.ops.wm.save_mainfile(compress=True)
