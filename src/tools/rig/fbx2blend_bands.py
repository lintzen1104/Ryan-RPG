import sys, os, gc, time, numpy as np
sys.path.insert(0,'/home/claude/fbxr'); import fbxbin
src,dst,target=sys.argv[-3],sys.argv[-2],int(sys.argv[-1]); K=int(os.environ.get("BANDS","5"))
t0=time.time()
top=fbxbin.read(src); objs=[t for t in top if t[0]=="Objects"][0]
geo=[c for c in objs[2] if c[0]=="Geometry"][0]; g=lambda n,name:[c for c in n[2] if c[0]==name][0]
V=g(geo,"Vertices")[1][0].reshape(-1,3).astype(np.float32); PI=g(geo,"PolygonVertexIndex")[1][0].astype(np.int64)
uvl=g(geo,"LayerElementUV"); UV=g(uvl,"UV")[1][0].reshape(-1,2).astype(np.float32); UVI=g(uvl,"UVIndex")[1][0].astype(np.int64)
imgs=[];os.makedirs(dst+"_tex",exist_ok=True)
for i,vd in enumerate([c for c in objs[2] if c[0]=="Video"]):
    cont=[c for c in vd[2] if c[0]=="Content"]
    if cont and cont[0][1] and len(cont[0][1][0])>100:
        b=cont[0][1][0];p=f"{dst}_tex/{i}"+(".png" if b[:4]==b"\x89PNG" else ".jpg");open(p,"wb").write(b);imgs.append(p)
del top,objs,geo;gc.collect()
corner=np.where(PI<0,-PI-1,PI);del PI
key=np.round(V/0.00005).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
NV=V[first];corner=inv[corner];del key,V,inv,first;gc.collect()
tri=corner.reshape(-1,3);UVI=UVI.reshape(-1,3)
good=(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2]);tri=tri[good];UVI=UVI[good];del corner,good;gc.collect()
zc=NV[tri].mean(1)[:,2];edges=np.quantile(zc,np.linspace(0,1,K+1));band=np.clip(np.searchsorted(edges,zc,side='right')-1,0,K-1);del zc
# 邊界頂點：出現在兩個以上 band 的頂點
vb=np.full(len(NV),-1,np.int64);shared=np.zeros(len(NV),bool)
for b in range(K):
    vs=np.unique(tri[band==b]);shared[vs[vb[vs]>=0]]=True;vb[vs]=b
print("WELD",len(NV),"tris",len(tri),"shared",int(shared.sum()),flush=True)
import bpy, bmesh
bpy.context.preferences.edit.undo_steps=0;bpy.ops.wm.read_factory_settings(use_empty=True);bpy.context.preferences.edit.undo_steps=0
mat=bpy.data.materials.new("Material_0");mat.use_nodes=True;nt=mat.node_tree;bs=nt.nodes["Principled BSDF"]
if imgs:t=nt.nodes.new("ShaderNodeTexImage");t.image=bpy.data.images.load(imgs[0]);nt.links.new(t.outputs[0],bs.inputs["Base Color"])
if len(imgs)>1:
    t2=nt.nodes.new("ShaderNodeTexImage");t2.image=bpy.data.images.load(imgs[1]);t2.image.colorspace_settings.name="Non-Color"
    nm=nt.nodes.new("ShaderNodeNormalMap");nt.links.new(t2.outputs[0],nm.inputs["Color"]);nt.links.new(nm.outputs[0],bs.inputs["Normal"])
parts=[];ntot=len(tri)
for b in range(K):
    T=tri[band==b];U=UVI[band==b];vs,loc=np.unique(T,return_inverse=True);loc=loc.reshape(-1,3)
    me=bpy.data.meshes.new(f"p{b}");me.vertices.add(len(vs));me.vertices.foreach_set("co",NV[vs].ravel())
    me.loops.add(loc.size);me.loops.foreach_set("vertex_index",loc.ravel().astype(np.int32))
    me.polygons.add(len(loc));me.polygons.foreach_set("loop_start",(np.arange(len(loc))*3).astype(np.int32))
    ul=me.uv_layers.new(name="UVMap");ul.data.foreach_set("uv",UV[U.ravel()].ravel());me.update(calc_edges=True)
    ob=bpy.data.objects.new(f"p{b}",me);bpy.context.scene.collection.objects.link(ob);me.materials.append(mat)
    vg=ob.vertex_groups.new(name="lock");lk=np.where(shared[vs])[0].tolist()
    if lk: vg.add(lk,1.0,'REPLACE')
    bpy.context.view_layer.objects.active=ob;[o.select_set(False) for o in bpy.data.objects];ob.select_set(True)
    m=ob.modifiers.new("d",'DECIMATE');m.ratio=target/ntot;m.vertex_group="lock";m.invert_vertex_group=True
    bpy.ops.object.modifier_apply(modifier="d");ob.vertex_groups.clear();parts.append(ob);gc.collect()
    print("BAND",b,len(T),"->",len(me.polygons),flush=True)
del tri,UVI,NV;gc.collect()
for o in bpy.data.objects:o.select_set(o in parts)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join()
ob=bpy.context.view_layer.objects.active;ob.name="Mesh_0"
bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=0.00006);bm.to_mesh(ob.data);bm.free()
cur=len(ob.data.polygons)
if cur>target*1.15:
    m=ob.modifiers.new("d",'DECIMATE');m.ratio=target/cur;bpy.ops.object.modifier_apply(modifier="d")
for im in bpy.data.images:im.pack()
bpy.ops.wm.save_as_mainfile(filepath=dst,compress=True)
print("DONE",ntot,len(ob.data.polygons),round(time.time()-t0,1))
