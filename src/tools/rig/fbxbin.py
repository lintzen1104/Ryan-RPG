import struct, zlib, numpy as np, sys
def read(path):
    f=open(path,'rb'); data=f.read(); f.close()
    assert data[:20]==b'Kaydara FBX Binary  '
    ver=struct.unpack('<I',data[23:27])[0]; big=ver>=7500
    def node(o):
        if big: end,np_,pl=struct.unpack('<QQQ',data[o:o+24]); o+=24
        else: end,np_,pl=struct.unpack('<III',data[o:o+12]); o+=12
        nl=data[o]; o+=1
        if end==0: return None,o
        name=data[o:o+nl].decode('latin1'); o+=nl
        props=[]
        for _ in range(np_):
            t=chr(data[o]); o+=1
            if t in 'YCILFD':
                fmt={'Y':'<h','C':'<?','I':'<i','L':'<q','F':'<f','D':'<d'}[t]; sz=struct.calcsize(fmt)
                props.append(struct.unpack(fmt,data[o:o+sz])[0]); o+=sz
            elif t in 'fdlibc':
                ln,enc,cl=struct.unpack('<III',data[o:o+12]); o+=12
                raw=data[o:o+cl]; o+=cl
                if enc==1: raw=zlib.decompress(raw)
                dt={'f':'<f4','d':'<f8','l':'<i8','i':'<i4','b':'?','c':'u1'}[t]
                props.append(np.frombuffer(raw,dtype=dt))
            elif t in 'SR':
                ln=struct.unpack('<I',data[o:o+4])[0]; o+=4; props.append(data[o:o+ln]); o+=ln
        ch=[]
        while o<end:
            c,o2=node(o)
            if c is None: o=o2; break
            ch.append(c); o=o2
        return (name,props,ch),end
    o=27; top=[]
    while o<len(data)-160:
        n,o2=node(o)
        if n is None: break
        top.append(n); o=o2
    return top
def find(n,name): return [c for c in n[2] if c[0]==name]
if __name__=="__main__":
    top=read(sys.argv[1])
    for t in top: print(t[0],len(t[2]))
    objs=[t for t in top if t[0]=="Objects"][0]
    for c in objs[2]:
        if c[0]=="Geometry":
            for g in c[2]:
                v=g[1][0] if g[1] else None
                print(" G",g[0],getattr(v,'shape',v if not isinstance(v,bytes) else v[:20]))
                for h in g[2]: print("   ",h[0],[getattr(x,'shape',x if not isinstance(x,bytes) else x[:30]) for x in h[1]][:2])
        else: print(c[0],c[1][1][:40] if len(c[1])>1 else '')
