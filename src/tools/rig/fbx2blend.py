# 低記憶體 FBX→blend：自寫二進位解析＋numpy 焊接＋bpy foreach_set 建網格＋兩段減面
import sys, os, gc, time, numpy as np
sys.path.insert(0,'/home/claude/fbxr'); import fbxbin
src,dst,target=sys.argv[-3],sys.argv[-2],int(sys.argv[-1])
t0=time.time()
top=fbxbin.read(src); objs=[t for t in top if t[0]=="Objects"][0]
geo=[c for c in objs[2] if c[0]=="Geometry"][0]
g=lambda n,name:[c for c in n[2] if c[0]==name][0]
V=g(geo,"Vertices")[1][0].reshape(-1,3).astype(np.float32)
PI=g(geo,"PolygonVertexIndex")[1][0].astype(np.int64)
uvl=g(geo,"LayerElementUV"); UV=g(uvl,"UV")[1][0].reshape(-1,2).astype(np.float32); UVI=g(uvl,"UVIndex")[1][0]
vids=[c for c in objs[2] if c[0]=="Video"]; imgs=[]
os.makedirs(dst+"_tex",exist_ok=True)
for i,vd in enumerate(vids):
    cont=[c for c in vd[2] if c[0]=="Content"]
    if cont and cont[0][1] and len(cont[0][1][0])>100:
        b=cont[0][1][0]; ext=".png" if b[:4]==b"\x89PNG" else ".jpg"
        p=f"{dst}_tex/{i}{ext}"; open(p,"wb").write(b); imgs.append(p)
del top,objs,geo; gc.collect()
ends=PI<0; assert ends[2::3].all(), "non-triangle mesh"
corner=np.where(ends,-PI-1,PI)
# 焊接＋頂點群集（格子大小 CELL，超大模型先粗簡化；UV 跟著每個角點）
CELL=float(os.environ.get("CELL","0.00005"))
key=np.floor(V/CELL).astype(np.int64)
_,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1)
cnt=np.bincount(inv).astype(np.float32)
NV=np.stack([np.bincount(inv,weights=V[:,a])/cnt for a in range(3)],1).astype(np.float32)
corner=inv[corner]; del key,V,PI,cnt; gc.collect()
tri=corner.reshape(-1,3); good=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])
loopuv=UV[UVI].reshape(-1,3,2)[good].reshape(-1,2); tri=tri[good]
print("WELD",len(NV),"tris",len(tri),flush=True)
import bpy
bpy.context.preferences.edit.undo_steps=0
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new("Mesh_0")
me.vertices.add(len(NV)); me.vertices.foreach_set("co",NV.ravel())
nl=tri.size; me.loops.add(nl); me.loops.foreach_set("vertex_index",tri.ravel().astype(np.int32))
nf=len(tri); me.polygons.add(nf); me.polygons.foreach_set("loop_start",(np.arange(nf)*3).astype(np.int32))
uvlay=me.uv_layers.new(name="UVMap"); uvlay.data.foreach_set("uv",loopuv.ravel())
me.update(calc_edges=True); del NV,tri,loopuv,UV,UVI; gc.collect()
ob=bpy.data.objects.new("Mesh_0",me); bpy.context.scene.collection.objects.link(ob)
bpy.context.view_layer.objects.active=ob; ob.select_set(True)
mat=bpy.data.materials.new("Material_0"); mat.use_nodes=True; nt=mat.node_tree; bs=nt.nodes["Principled BSDF"]
if imgs:
    t=nt.nodes.new("ShaderNodeTexImage"); t.image=bpy.data.images.load(imgs[0]); nt.links.new(t.outputs[0],bs.inputs["Base Color"])
if len(imgs)>1:
    t2=nt.nodes.new("ShaderNodeTexImage"); t2.image=bpy.data.images.load(imgs[1]); t2.image.colorspace_settings.name="Non-Color"
    nm=nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(t2.outputs[0],nm.inputs["Color"]); nt.links.new(nm.outputs[0],bs.inputs["Normal"])
me.materials.append(mat)
n=len(me.polygons)
for r in [0.25,None]:
    cur=len(me.polygons); ratio=r if r else target/cur
    if ratio>=1: continue
    m=ob.modifiers.new("dec",'DECIMATE'); m.ratio=ratio; bpy.ops.object.modifier_apply(modifier="dec"); gc.collect()
    for mm in list(bpy.data.meshes):
        if mm.users==0: bpy.data.meshes.remove(mm)
for im in bpy.data.images: im.pack()
bpy.ops.wm.save_as_mainfile(filepath=dst,compress=True)
print("DONE",n,len(me.polygons),round(time.time()-t0,1))
