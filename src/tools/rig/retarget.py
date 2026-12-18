import bpy, sys, json, math
from mathutils import Matrix, Vector, Quaternion
# usage: retarget.py rig.blend out.blend anims.json
rigb,outb,af=sys.argv[-3:]
A=json.load(open(af))
bpy.ops.wm.open_mainfile(filepath=rigb)
tgt=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]
TB=tgt.data.bones
def wrot(m): return m.to_quaternion()
info={}
for key,path,opt in A:
    before=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=path)
    new=[o for o in bpy.data.objects if o not in before]
    src=[o for o in new if o.type=='ARMATURE'][0]
    act=src.animation_data.action
    f0,f1=map(int,act.frame_range)
    SW=src.matrix_world
    names=[b.name for b in TB if b.name in src.pose.bones]
    srest={n:(SW@src.data.bones[n].matrix_local) for n in names}
    hips="mixamorig:Hips"
    def leg(get):
        return (get("mixamorig:LeftUpLeg")-get("mixamorig:LeftLeg")).length+(get("mixamorig:LeftLeg")-get("mixamorig:LeftFoot")).length
    s_l=leg(lambda n:(SW@src.data.bones[n].matrix_local).translation)
    t_l=leg(lambda n:TB[n].head_local)
    ratio=t_l/s_l
    sc=bpy.context.scene
    frames=list(range(f0,f1+1))
    data={n:[] for n in names}; hp=[]
    for f in frames:
        sc.frame_set(f)
        for n in names:
            pb=src.pose.bones[n]; data[n].append(SW@pb.matrix)
    # target world rotations
    tq={}
    for n in names:
        Rs=wrot(srest[n]); Rt=wrot(TB[n].matrix_local)
        tq[n]=[ (wrot(M)@Rs.inverted()) @ Rt for M in data[n] ]
    newact=bpy.data.actions.new(key)
    if not tgt.animation_data: tgt.animation_data_create()
    tgt.animation_data.action=newact
    # root positions
    p0=data[hips][0].translation.copy(); p0.z=0
    pos=[(M.translation-p0)*ratio for M in data[hips]]
    rh=TB[hips].head_local
    pos=[Vector((p.x+rh.x,p.y+rh.y,p.z))-rh for p in pos]
    n_=len(pos)
    inplace=opt.get("inplace",True)
    vx=vy=0
    if inplace=='zero':
        x0,y0=pos[0].x,pos[0].y; vx=(pos[-1].x-x0)/(n_-1); vy=(pos[-1].y-y0)/(n_-1)
        pos=[Vector((0,0,p.z)) for p in pos]
    elif inplace and n_>1:
        # remove linear horizontal drift
        vx=(pos[-1].x-pos[0].x)/(n_-1); vy=(pos[-1].y-pos[0].y)/(n_-1)
        x0,y0=pos[0].x,pos[0].y
        pos=[Vector((p.x-x0-vx*i, p.y-y0-vy*i, p.z)) for i,p in enumerate(pos)]
    for i,f in enumerate(frames):
        for n in names:
            b=TB[n]; Rr=wrot(b.matrix_local); Q=tq[n][i]
            if b.parent and b.parent.name in tq:
                Rp=wrot(b.parent.matrix_local); Qp=tq[b.parent.name][i]
                L=Rr.inverted()@Rp@Qp.inverted()@Q
            else:
                L=Rr.inverted()@Q
            pb=tgt.pose.bones[n]; pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=L
            pb.keyframe_insert("rotation_quaternion",frame=i+1)
            if n==hips:
                pb.location=Rr.to_matrix().inverted()@pos[i]; pb.keyframe_insert("location",frame=i+1)
    newact.use_fake_user=True
    if opt.get('noground'): newact['noground']=1
    info[key]={"frames":n_,"speed":round(math.hypot(vx,vy)*30,3),"src":path.split('/')[-1]}
    for o in new: bpy.data.objects.remove(o)
    for a in list(bpy.data.actions):
        if a!=newact and a.users==0 and not a.use_fake_user: bpy.data.actions.remove(a)
    print("RT",key,info[key])
for a in list(bpy.data.actions):
    if a.name.startswith('Armature'): bpy.data.actions.remove(a)
tgt.animation_data.action=None
for pb in tgt.pose.bones: pb.location=(0,0,0); pb.rotation_quaternion=(1,0,0,0)
bpy.ops.wm.save_as_mainfile(filepath=outb,compress=True)
json.dump(info,open(outb+".json","w"),indent=1)
