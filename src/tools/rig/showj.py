import sys,json
from PIL import Image,ImageDraw
jf,front,side,cz,osc,out=sys.argv[1:7];cz=float(cz);osc=float(osc)
J=json.load(open(jf));j=J["j"];P={}
for k,v in j.items():
    P[k]=v
    if k.startswith("Left"): P[k.replace("Left","Right")]=[-v[0],v[1],v[2]]
ims=[]
for f,ax in[(front,0),(side,1)]:
    im=Image.open(f).convert('RGB');W=im.width;s=W/osc;d=ImageDraw.Draw(im)
    for k,v in P.items():
        X=W/2+v[ax]*s;Y=W/2-(v[2]-cz)*s
        c=(255,40,40) if "Left" in k else (40,200,40) if "Right" in k else (255,200,0)
        d.ellipse([X-4,Y-4,X+4,Y+4],fill=c)
    ims.append(im)
c=Image.new('RGB',(ims[0].width*2,ims[0].height));c.paste(ims[0],(0,0));c.paste(ims[1],(ims[0].width,0));c.save(out,quality=85)
