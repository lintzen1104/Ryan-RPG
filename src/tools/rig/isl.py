import bpy, bmesh, sys
bpy.ops.wm.open_mainfile(filepath=sys.argv[-1])
me=[o for o in bpy.data.objects if o.type=='MESH'][0]
bm=bmesh.new(); bm.from_mesh(me.data); bm.verts.ensure_lookup_table()
seen=[0]*len(bm.verts); isl=[]
for v in bm.verts:
    if seen[v.index]: continue
    st=[v]; seen[v.index]=1; c=[]
    while st:
        x=st.pop(); c.append(x.index)
        for e in x.link_edges:
            o=e.other_vert(x)
            if not seen[o.index]: seen[o.index]=1; st.append(o)
    isl.append(c)
isl.sort(key=len,reverse=True)
print("ISL",len(isl),[len(i) for i in isl[:15]])
for i in isl[:8]:
    co=[me.data.vertices[k].co for k in i]
    print("I",len(i),[round(min(c[a] for c in co),2) for a in range(3)],[round(max(c[a] for c in co),2) for a in range(3)])
nm=sum(1 for e in bm.edges if not e.is_manifold); print("nonmanifold edges",nm,len(bm.edges))
